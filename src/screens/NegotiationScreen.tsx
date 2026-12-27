import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Gavel,
  Gift,
  Loader2,
  PartyPopper,
  RotateCcw,
  ScrollText,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  KundliResult,
  LaptopBiodata,
  NegotiationChoice,
  NegotiationMessage,
  RelativeId,
} from '@/types/rishta';
import {
  DOWRY_ITEMS,
  RELATIVES,
  getRoundChoices,
} from '@/data/negotiationData';
import { fetchNegotiationTurn } from '@/lib/aiClient';
import { sfx } from '@/lib/audio';
import { speakAsPersona, stopSpeech } from '@/lib/speech';
import { createId } from '@/lib/storage';
import { Win98Window } from '@/components/ui/Win98Window';
import { ShubhLabhHeader } from '@/components/ui/SvgMotifs';
import { RelativeCard } from '@/components/negotiation/RelativeCard';
import { DowryLedger } from '@/components/negotiation/DowryLedger';
import { BribeBar } from '@/components/ui/BribeBar';
import {
  BRIBE_ITEMS,
  loadBribeWallet,
  refillCanteen,
  spendBribe,
  type BribeKind,
  type BribeWallet,
} from '@/lib/bribes';

interface NegotiationScreenProps {
  userBiodata: LaptopBiodata | null;
  kundliResult: KundliResult | null;
  voiceEnabled: boolean;
  onEnsureMatch: () => KundliResult;
  onCompleteSettled: (agreedItems: string[], result: KundliResult) => void;
  onCompleteWalkout: (result: KundliResult) => void;
  onSkipToCertificate: (result: KundliResult) => void;
}

const MAX_ROUNDS = 4;
const RELATIVE_ORDER: RelativeId[] = ['mamaji', 'buaji', 'chachaji', 'fufaji'];
const ROUND_OPENERS: Record<number, { relativeId: RelativeId; text: string }> = {
  1: {
    relativeId: 'mamaji',
    text: 'Betho ji, chai thandi ho rahi hai! Pehle yeh batao — is laptop ke liye RAM aur mithai mein kya offer hai?',
  },
  2: {
    relativeId: 'buaji',
    text: 'Spec toh theek hai, par mere bete ne suna hai yeh fan Indigo flight ki tarah cheekhta hai! Cooling ka kya plan hai?',
  },
  3: {
    relativeId: 'chachaji',
    text: 'Ab legal matter pe aate hain. Original dibba, GST bill, 140W GaN charger aur warranty kahan hai?',
  },
  4: {
    relativeId: 'fufaji',
    text: 'Final round hai! Mujhse bina pooche Windows Update mat on karna. Bolo — Fufaji ko kya VIP izzat milegi?',
  },
};

const TONE_BADGES: Record<NegotiationChoice['tone'], { label: string; cls: string }> = {
  generous: { label: 'GENEROUS', cls: 'bg-emerald-100 text-emerald-900 border-emerald-600' },
  charming: { label: 'CHARMING', cls: 'bg-amber-100 text-amber-900 border-amber-600' },
  bribe: { label: 'BRIBE', cls: 'bg-purple-100 text-purple-900 border-purple-600' },
  bluff: { label: 'RISKY BLUFF', cls: 'bg-red-100 text-red-900 border-red-600' },
};

function createInitialMessages(partnerName: string): NegotiationMessage[] {
  const now = new Date().toISOString();
  return [
    {
      id: createId('msg'),
      speaker: 'system',
      text: `Shadi Courtroom convened for "${partnerName}". Keep Fufa ji above 0% mood across ${MAX_ROUNDS} rounds!`,
      timestamp: now,
    },
    {
      id: createId('msg'),
      speaker: 'relative',
      relativeId: 'mamaji',
      text: ROUND_OPENERS[1].text,
      timestamp: now,
    },
  ];
}

function fireConfetti() {
  try {
    confetti({
      particleCount: 95,
      spread: 76,
      origin: { y: 0.62 },
      colors: ['#FFC83D', '#FF2E88', '#FFF4E0', '#008080'],
    });
  } catch {
    // Graceful no-op if canvas unavailable
  }
}

export const NegotiationScreen: React.FC<NegotiationScreenProps> = ({
  userBiodata,
  kundliResult,
  voiceEnabled,
  onEnsureMatch,
  onCompleteSettled,
  onCompleteWalkout,
  onSkipToCertificate,
}) => {
  const ensuredRef = useRef(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const openerTimerRef = useRef<number | null>(null);
  const onEnsureMatchRef = useRef(onEnsureMatch);
  onEnsureMatchRef.current = onEnsureMatch;

  const [localResult, setLocalResult] = useState<KundliResult | null>(kundliResult);

  useEffect(() => {
    if (kundliResult) {
      setLocalResult(kundliResult);
    } else if (!ensuredRef.current) {
      ensuredRef.current = true;
      setLocalResult(onEnsureMatchRef.current());
    }
  }, [kundliResult]);

  const activeResult = kundliResult ?? localResult;
  const partnerName = activeResult?.partnerB.name ?? 'Samdhi ji ka Laptop';

  const [round, setRound] = useState<number>(1);
  const [fufaMood, setFufaMood] = useState<number>(58);
  const [dealScore, setDealScore] = useState<number>(30);
  const [agreedItems, setAgreedItems] = useState<string[]>([]);
  const [status, setStatus] = useState<'active' | 'settled' | 'walkout'>('active');
  const [messages, setMessages] = useState<NegotiationMessage[]>(() => createInitialMessages(partnerName));
  const [activeRelative, setActiveRelative] = useState<RelativeId>('mamaji');
  const [bribeWallet, setBribeWallet] = useState<BribeWallet>(() => loadBribeWallet());
  const [customReply, setCustomReply] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [shaking, setShaking] = useState<boolean>(false);
  const [localMuted, setLocalMuted] = useState<boolean>(false);

  const canSpeak = voiceEnabled && !localMuted;

  useEffect(() => {
    return () => {
      if (openerTimerRef.current !== null) {
        window.clearTimeout(openerTimerRef.current);
      }
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  const choices = useMemo(
    () => getRoundChoices(round, activeResult?.partnerB),
    [round, activeResult?.partnerB]
  );

  const latestLineByRelative = useMemo(() => {
    const map: Partial<Record<RelativeId, string>> = {};
    for (const msg of messages) {
      if (msg.speaker === 'relative' && msg.relativeId) {
        map[msg.relativeId] = msg.text;
      }
    }
    return map;
  }, [messages]);

  const resetTalks = () => {
    if (openerTimerRef.current !== null) {
      window.clearTimeout(openerTimerRef.current);
      openerTimerRef.current = null;
    }
    sfx.unlock();
    sfx.playClick();
    stopSpeech();
    setRound(1);
    setFufaMood(58);
    setDealScore(30);
    setAgreedItems([]);
    setStatus('active');
    setActiveRelative('mamaji');
    setCustomReply('');
    setShaking(false);
    setMessages(createInitialMessages(partnerName));
  };

  const handleTurn = async (choice: NegotiationChoice, customText?: string) => {
    if (loading || status !== 'active' || !activeResult) return;

    sfx.unlock();
    sfx.playClick();
    setLoading(true);

    const userText =
      customText && customText.trim().length > 0
        ? customText.trim()
        : choice.replyPreview;

    const userMsg: NegotiationMessage = {
      id: createId('msg'),
      speaker: 'user',
      text: userText,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setCustomReply('');

    try {
      const response = await fetchNegotiationTurn({
        round,
        choice,
        customText: customText?.trim() || undefined,
        partnerA: userBiodata ?? activeResult.partnerA,
        partnerB: activeResult.partnerB,
        fufaMood,
        dealScore,
      });

      const nextMood = Math.max(0, Math.min(100, fufaMood + response.moodDelta));
      const nextDeal = Math.max(0, Math.min(100, dealScore + response.dealDelta));
      const nextItems =
        response.grantedItem && !agreedItems.includes(response.grantedItem)
          ? [...agreedItems, response.grantedItem]
          : agreedItems;

      setActiveRelative(response.relativeId);
      setFufaMood(nextMood);
      setDealScore(nextDeal);
      setAgreedItems(nextItems);

      const relMsg: NegotiationMessage = {
        id: createId('msg'),
        speaker: 'relative',
        relativeId: response.relativeId,
        text: response.text,
        moodDelta: response.moodDelta,
        dealDelta: response.dealDelta,
        grantedItem: response.grantedItem,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, relMsg]);

      if (canSpeak) {
        speakAsPersona(response.text, 'relative', { enabled: true });
      }

      if (response.moodDelta >= 0) {
        sfx.playWin98Ding();
      } else {
        sfx.playWin98Error();
      }

      // Check immediate walkout
      if (nextMood <= 0) {
        setStatus('walkout');
        setShaking(true);
        sfx.playSadTrombone();
        setMessages((prev) => [
          ...prev,
          {
            id: createId('msg'),
            speaker: 'system',
            text: 'ALERT: Fufa ji reached 0% mood, grabbed the last samosa, and walked out of the mandap!',
            timestamp: new Date().toISOString(),
          },
        ]);
        return;
      }

      // End of round 4 => Settled!
      if (round >= MAX_ROUNDS) {
        setStatus('settled');
        sfx.playShehnaiFanfare();
        fireConfetti();
        setMessages((prev) => [
          ...prev,
          {
            id: createId('msg'),
            speaker: 'system',
            text: `SHUBH VIVAH FIXED! Family negotiated ${nextItems.length} tech shagun item(s) with Fufa ji at ${nextMood}% mood.`,
            timestamp: new Date().toISOString(),
          },
        ]);
        return;
      }

      // Advance to next relative opener
      const nextRound = round + 1;
      setRound(nextRound);
      const opener = ROUND_OPENERS[nextRound];
      if (opener) {
        if (openerTimerRef.current !== null) {
          window.clearTimeout(openerTimerRef.current);
        }
        openerTimerRef.current = window.setTimeout(() => {
          openerTimerRef.current = null;
          setActiveRelative(opener.relativeId);
          setMessages((prev) => [
            ...prev,
            {
              id: createId('msg'),
              speaker: 'relative',
              relativeId: opener.relativeId,
              text: opener.text,
              timestamp: new Date().toISOString(),
            },
          ]);
        }, 420);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = customReply.trim();
    if (!text || loading || status !== 'active') return;

    const lower = text.toLowerCase();
    const inferredTone: NegotiationChoice['tone'] =
      lower.includes('chai') || lower.includes('samosa') || lower.includes('gift') || lower.includes('ssd')
        ? 'bribe'
        : lower.includes('ram') || lower.includes('warranty') || lower.includes('charger') || lower.includes('paste')
        ? 'generous'
        : lower.includes('no') || lower.includes('fake') || lower.includes('never') || lower.includes('linux')
        ? 'bluff'
        : 'charming';

    const customChoice: NegotiationChoice = {
      id: createId('custom'),
      label: text.slice(0, 48),
      tone: inferredTone,
      replyPreview: text,
    };

    void handleTurn(customChoice, text);
  };

  if (!activeResult) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="patrika-card p-8 inline-flex items-center gap-3 text-maroon font-exe text-xl">
          <Loader2 className="h-5 w-5 animate-spin text-rani" />
          <span>Gathering Mama ji, Bua ji, Chacha ji &amp; Fufa ji...</span>
        </div>
      </div>
    );
  }

  const handleCourtBribe = (kind: BribeKind, reaction: string): boolean => {
    const res = spendBribe(bribeWallet, kind);
    if (!res.ok) return false;
    setBribeWallet(res.wallet);
    const meta = BRIBE_ITEMS[kind];
    setFufaMood((m) => Math.min(100, m + meta.moodBoost));
    setDealScore((d) => Math.min(100, d + meta.dealBoost));
    setActiveRelative('fufaji');
    setMessages((prev) => [
      ...prev,
      {
        id: createId('msg'),
        speaker: 'user',
        text: `Served ${meta.emoji} ${meta.label} to Fufa ji & the elders!`,
        timestamp: new Date().toISOString(),
      },
      {
        id: createId('msg'),
        speaker: 'relative',
        relativeId: 'fufaji',
        text: reaction,
        moodDelta: meta.moodBoost,
        dealDelta: meta.dealBoost,
        timestamp: new Date().toISOString(),
      },
    ]);
    return true;
  };

  return (
    <div
      className={`w-full max-w-6xl mx-auto px-3 sm:px-5 pt-4 sm:pt-6 pb-8 space-y-5 ${
        shaking ? 'shake-dramatic' : ''
      }`}
    >
      {/* Courtroom Header */}
      <div className="patrika-card patrika-grain p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="space-y-1">
          <ShubhLabhHeader
            invocation="|| श्री शगुन वार्ता न्यायालय ||"
            className="!px-0 !py-0 justify-start"
          />
          <h1 className="font-display text-2xl sm:text-4xl text-maroon leading-tight">
            AI Family Dowry Courtroom
          </h1>
          <p className="text-xs sm:text-sm text-maroon-soft">
            Convince <strong>{activeResult.partnerA.name}</strong> &amp;{' '}
            <strong>{activeResult.partnerB.name}</strong>&apos;s dramatic relatives (purely RAM, chargers &amp; chai — zero real dowry!).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const nextMuted = !localMuted;
              setLocalMuted(nextMuted);
              if (nextMuted) stopSpeech();
            }}
            className="win98-button px-2.5 py-1.5 text-sm flex items-center gap-1.5 min-h-[40px]"
            title="Toggle relative speech"
          >
            {canSpeak ? (
              <Volume2 className="h-4 w-4 text-emerald-700" />
            ) : (
              <VolumeX className="h-4 w-4 text-red-700" />
            )}
            <span>{canSpeak ? 'Voice ON' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onSkipToCertificate(activeResult);
            }}
            className="btn-gold px-3.5 py-2 text-xs sm:text-sm min-h-[40px] flex items-center gap-1.5"
          >
            <ScrollText className="h-4 w-4" />
            <span>Skip to Certificate</span>
          </button>
        </div>
      </div>

      {/* 4 Courtroom Relatives Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {RELATIVE_ORDER.map((relId) => {
          const info = RELATIVES[relId];
          return (
            <RelativeCard
              key={relId}
              relative={info}
              active={activeRelative === relId}
              latestLine={latestLineByRelative[relId]}
            />
          );
        })}
      </div>

      {/* Bribe Fufa ji with Chai / Samosa */}
      <BribeBar
        target="fufaji"
        title="Serve Chai / Samosa to Fufa ji (Save the Shaadi!)"
        wallet={bribeWallet}
        onBribe={handleCourtBribe}
        onRefill={() => setBribeWallet((w) => refillCanteen(w))}
        disabled={status !== 'active'}
      />

      {/* Main Split: Courtroom Log + Side Dowry Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
        {/* LEFT: Courtroom Transcript + Reply Controls */}
        <Win98Window
          title="DOWRY_COURTROOM.EXE — Live Shagun Log"
          variant="maroon"
          badge={status === 'active' ? `ROUND ${round}/${MAX_ROUNDS}` : status.toUpperCase()}
          icon={<Gavel className="h-4 w-4 text-gold" />}
          className="w-full"
          bodyClassName="p-0"
        >
          <div className="bg-cream-warm/90 p-3 sm:p-4 space-y-4">
            {/* Scrolling Transcript */}
            <div className="win98-inset bg-[#FFFDF7] p-3 sm:p-4 max-h-[340px] sm:max-h-[400px] overflow-y-auto space-y-3">
              {messages.map((msg) => {
                if (msg.speaker === 'system') {
                  return (
                    <div
                      key={msg.id}
                      className="text-center text-[11px] sm:text-xs font-exe tracking-wide bg-maroon/10 text-maroon border border-maroon/20 px-3 py-1.5"
                    >
                      {msg.text}
                    </div>
                  );
                }

                if (msg.speaker === 'user') {
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex justify-end"
                    >
                      <div className="max-w-[88%] sm:max-w-[78%] bg-winteal text-cream border-2 border-maroon px-3 py-2 text-xs sm:text-sm shadow-sm">
                        <div className="font-exe text-[11px] text-gold-pale uppercase mb-0.5">
                          You ({activeResult.partnerA.name})
                        </div>
                        <p className="leading-snug">{msg.text}</p>
                      </div>
                    </motion.div>
                  );
                }

                const rel = msg.relativeId ? RELATIVES[msg.relativeId] : RELATIVES.mamaji;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-2.5"
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-lg border-2 shrink-0 bg-cream"
                      style={{ borderColor: rel.accent }}
                    >
                      {rel.emoji}
                    </div>
                    <div className="max-w-[88%] sm:max-w-[82%] bg-cream border-2 border-gold-antique/50 px-3 py-2 text-xs sm:text-sm shadow-sm space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="font-exe text-xs sm:text-sm font-bold uppercase"
                          style={{ color: rel.accent }}
                        >
                          {rel.name}
                        </span>
                        {typeof msg.moodDelta === 'number' && msg.moodDelta !== 0 && (
                          <span
                            className={`font-exe text-[11px] px-1.5 py-0.5 border ${
                              msg.moodDelta > 0
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                                : 'bg-red-100 text-red-900 border-red-500'
                            }`}
                          >
                            Mood {msg.moodDelta > 0 ? `+${msg.moodDelta}` : msg.moodDelta}%
                          </span>
                        )}
                        {typeof msg.dealDelta === 'number' && msg.dealDelta !== 0 && (
                          <span className="font-exe text-[11px] px-1.5 py-0.5 border bg-amber-100 text-amber-900 border-amber-500">
                            Deal {msg.dealDelta > 0 ? `+${msg.dealDelta}` : msg.dealDelta}%
                          </span>
                        )}
                      </div>
                      <p className="font-aunty text-maroon text-[13px] sm:text-sm leading-snug">
                        &ldquo;{msg.text}&rdquo;
                      </p>
                      {msg.grantedItem && (
                        <div className="inline-flex items-center gap-1.5 bg-gold-pale border border-gold-antique text-maroon px-2 py-0.5 text-[11px] font-bold">
                          <Gift className="h-3.5 w-3.5 text-rani-deep" />
                          <span>Shagun Locked: {msg.grantedItem}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-2 text-xs font-exe text-maroon-soft pl-10">
                  <Loader2 className="h-4 w-4 animate-spin text-rani" />
                  <span>Relatives whispering in WhatsApp group...</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* ACTIVE ROUND CONTROLS */}
            {status === 'active' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-exe text-maroon uppercase tracking-wider">
                  <span>Choose Your Round {round} Defence:</span>
                  <span className="text-rani-deep">
                    {round === MAX_ROUNDS ? 'FINAL BOSS: FUFAJI!' : `On Mic: ${RELATIVES[RELATIVE_ORDER[round - 1]].name.split(' ')[0]}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {choices.map((choice) => {
                    const badge = TONE_BADGES[choice.tone];
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={loading}
                        onClick={() => handleTurn(choice)}
                        className="text-left bg-cream hover:bg-gold-pale/60 disabled:opacity-50 border-2 border-maroon/70 hover:border-rani p-3 transition-all shadow-sm active:translate-y-0.5 cursor-pointer space-y-1 min-h-[72px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-exe text-[10px] px-1.5 py-0.5 border ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="font-exe text-[11px] text-rani-deep">SEND →</span>
                        </div>
                        <p className="font-bold text-xs sm:text-sm text-maroon leading-snug">
                          {choice.label}
                        </p>
                        <p className="text-[11px] text-maroon-soft line-clamp-1 font-aunty">
                          &ldquo;{choice.replyPreview}&rdquo;
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Argument Input */}
                <form
                  onSubmit={handleCustomSubmit}
                  className="pt-2 border-t-2 border-dashed border-gold-antique/40 flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={customReply}
                    onChange={(e) => setCustomReply(e.target.value)}
                    disabled={loading}
                    placeholder="Or argue directly with Mama ji & Fufa ji..."
                    maxLength={140}
                    className="win98-inset flex-1 px-3 py-2.5 text-sm text-maroon placeholder:text-maroon-soft/60 focus:outline-none focus:ring-2 focus:ring-rani min-h-[44px]"
                  />
                  <button
                    type="submit"
                    disabled={loading || customReply.trim().length === 0}
                    className="btn-teal px-4 py-2.5 text-sm min-h-[44px] flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span>Argue!</span>
                  </button>
                </form>
              </div>
            )}

            {/* SETTLED VICTORY BANNER */}
            {status === 'settled' && (
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="patrika-card p-4 sm:p-5 text-center space-y-3 border-4 border-gold"
              >
                <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-950 border-2 border-emerald-600 px-3 py-1 font-exe text-base sm:text-lg">
                  <PartyPopper className="h-5 w-5 text-emerald-700" />
                  <span>RISHTA SETTLED! MITHAI BAATO!</span>
                </div>
                <p className="text-xs sm:text-sm text-maroon-soft max-w-lg mx-auto">
                  Fufa ji survived all 4 rounds at <strong>{fufaMood}%</strong> mood and approved{' '}
                  <strong>{agreedItems.length}</strong> hilarious tech shagun item(s)!
                </p>
                {agreedItems.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {agreedItems.map((item) => (
                      <span
                        key={item}
                        className="text-xs font-bold bg-gold-pale text-maroon border border-gold-antique px-2 py-0.5"
                      >
                        ✓ {item}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playTempleBell();
                      onCompleteSettled(agreedItems, activeResult);
                    }}
                    className="btn-shaadi px-6 py-3 text-base sm:text-lg min-h-[48px] flex items-center gap-2"
                  >
                    <ScrollText className="h-5 w-5 text-gold" />
                    <span>Seal Rishta Certificate →</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetTalks}
                    className="win98-button px-4 py-2.5 text-sm min-h-[44px] flex items-center gap-1.5"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Replay Talks</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* WALKOUT ALERT BANNER */}
            {status === 'walkout' && (
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="win98-surface border-2 border-red-700 p-4 text-center space-y-3 bg-red-50"
              >
                <div className="inline-flex items-center gap-2 bg-sindoor text-cream border border-gold px-3 py-1 font-exe text-base sm:text-lg">
                  <AlertTriangle className="h-5 w-5 text-gold" />
                  <span>FUFA_JI_WALKOUT.EXE — 0% MOOD!</span>
                </div>
                <p className="font-aunty text-sm sm:text-base text-red-950 max-w-md mx-auto">
                  &ldquo;Main ja raha hoon! Bina ginger chai aur original charger ke yeh shaadi nahi hogi!&rdquo;
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={resetTalks}
                    className="btn-gold px-5 py-3 text-sm sm:text-base min-h-[46px] flex items-center gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Beg Fufa ji (Restart Talks)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playWin98Error();
                      onCompleteWalkout(activeResult);
                    }}
                    className="bg-win98-bsod hover:bg-blue-800 text-white border-2 border-gold px-5 py-3 font-exe text-base min-h-[46px] flex items-center gap-2 cursor-pointer"
                  >
                    <AlertTriangle className="h-4 w-4 text-gold" />
                    <span>View Rejection Screen</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </Win98Window>

        {/* RIGHT: Sticky Shagun Ledger + Wishlist */}
        <div className="space-y-4 lg:sticky lg:top-4">
          <DowryLedger
            fufaMood={fufaMood}
            dealScore={dealScore}
            agreedItems={agreedItems}
            round={round}
            maxRounds={MAX_ROUNDS}
          />

          <div className="patrika-card p-3 sm:p-4 space-y-2">
            <p className="font-exe text-xs uppercase tracking-wider text-maroon-soft">
              Relatives&apos; Dream Wishlist:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {DOWRY_ITEMS.slice(0, 6).map((item) => {
                const locked = agreedItems.includes(item);
                return (
                  <span
                    key={item}
                    className={`text-[11px] px-2 py-0.5 border ${
                      locked
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-600 line-through'
                        : 'bg-cream-warm text-maroon-soft border-gold-antique/35'
                    }`}
                  >
                    {locked ? '✓ ' : ''}
                    {item}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
