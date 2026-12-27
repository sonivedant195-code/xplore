import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Copy,
  Flame,
  HeartHandshake,
  MessageCircleWarning,
  RefreshCw,
  Sparkles,
  Square,
  Volume2,
  ShieldCheck,
} from 'lucide-react';
import type { LaptopBiodata, RoastResponse } from '@/types/rishta';
import { CONSULTING_STEPS } from '@/lib/constants';
import { sfx } from '@/lib/audio';
import { speakAsPersona, stopSpeech, isSpeechSupported } from '@/lib/speech';
import { Win98Window } from '@/components/ui/Win98Window';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import { PaisleyCorner, SparkleCluster } from '@/components/ui/SvgMotifs';
import { StampOverlay } from '@/components/ui/StampOverlay';
import { ProfileArt } from '@/components/ui/ProfileArt';
import { VoiceWaveform } from '@/components/aunty/VoiceWaveform';

export interface AiAuntyPanelProps {
  biodata: LaptopBiodata;
  roast: RoastResponse | null;
  loading: boolean;
  voiceEnabled: boolean;
  onRequestAnother: () => void;
  onSummonGossip: () => void;
  onGoMatches: () => void;
  onGoKundli: () => void;
  onRoastListened?: () => void;
  bribeBar?: React.ReactNode;
}

const MOOD_META: Record<
  RoastResponse['auntyMood'],
  { emoji: string; label: string; bg: string }
> = {
  shocked: {
    emoji: '😱',
    label: 'Haaye Ram! Shocked',
    bg: 'bg-sindoor/15 text-sindoor border-sindoor/40',
  },
  disappointed: {
    emoji: '😒',
    label: 'Log Kya Kahenge Mode',
    bg: 'bg-maroon/10 text-maroon border-maroon/30',
  },
  amused: {
    emoji: '😏',
    label: 'Chai-Sipping Amused',
    bg: 'bg-gold/30 text-maroon-deep border-gold-rich/50',
  },
  dramatic: {
    emoji: '🫠',
    label: 'Peak TV Serial Drama',
    bg: 'bg-rani/15 text-rani-deep border-rani/40',
  },
  blessing: {
    emoji: '🙏',
    label: 'Jeete Raho Beta',
    bg: 'bg-emerald-100 text-emerald-900 border-emerald-500/40',
  },
};

const EMPHASIS_PATTERN =
  /\b(chrome|tabs?|ram|battery|charger|windows|macos|macbook|linux|arch|ubuntu|update|updates|fan|thermal|heat|samosa|hinge|spacebar|trackpad|wifi|wi-fi|storage|gotra|shaadi|rishta|beta|sharma|aunty|chai|bios|cpu|gb|ssd|usb|port|ports|restart|demo|exam)\b/i;

function getScoreSubtitle(score: number): string {
  if (score <= 2) return 'Pandit ji ne phone kaat diya.';
  if (score <= 4) return 'Chai pe bulao, shaadi ki baat mat karo.';
  if (score <= 6) return 'Backup Excel sheet mein naam daal diya.';
  if (score <= 8) return 'Mausaji bol rahe hain: "Ladka/Laptop theek hai."';
  return 'Shubh! Band baaja book kar lo!';
}

function getStampColor(stamp: RoastResponse['verdictStamp']): 'red' | 'gold' | 'green' {
  switch (stamp) {
    case 'PASS':
      return 'green';
    case 'BORDERLINE':
    case 'NEEDS CHAI':
      return 'gold';
    case 'REJECT':
    default:
      return 'red';
  }
}

export const AiAuntyPanel: React.FC<AiAuntyPanelProps> = ({
  biodata,
  roast,
  loading,
  voiceEnabled,
  onRequestAnother,
  onSummonGossip,
  onGoMatches,
  onGoKundli,
  onRoastListened,
  bribeBar,
}) => {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [showStamp, setShowStamp] = useState(false);

  const lastAutoSpokenRef = useRef<string>('');
  const karaokeTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const stampTimerRef = useRef<number | null>(null);

  const speechSupported = useMemo(() => isSpeechSupported(), []);

  const roastWords = useMemo(() => {
    if (!roast?.roast) return [];
    return roast.roast.trim().split(/\s+/);
  }, [roast?.roast]);

  // Cycle consulting status messages while loading
  useEffect(() => {
    if (!loading) {
      setStepIndex(0);
      return;
    }
    const id = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % CONSULTING_STEPS.length);
    }, 1150);
    return () => window.clearInterval(id);
  }, [loading]);

  const stopKaraoke = () => {
    if (karaokeTimerRef.current !== null) {
      window.clearInterval(karaokeTimerRef.current);
      karaokeTimerRef.current = null;
    }
    setActiveWordIdx(-1);
  };

  const handleStopSpeech = () => {
    stopSpeech();
    stopKaraoke();
    setIsSpeaking(false);
  };

  const startKaraokeEstimate = (wordCount: number) => {
    stopKaraoke();
    if (wordCount <= 0) return;
    let idx = 0;
    setActiveWordIdx(0);
    karaokeTimerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= wordCount) {
        stopKaraoke();
        setIsSpeaking(false);
        return;
      }
      setActiveWordIdx(idx);
    }, 340);
  };

  const triggerSpeak = (text: string) => {
    if (!speechSupported) return;
    sfx.unlock();
    handleStopSpeech();
    const words = text.trim().split(/\s+/).length;
    setIsSpeaking(true);
    startKaraokeEstimate(words);
    speakAsPersona(text, 'sharmaji', {
      onStart: () => {
        setIsSpeaking(true);
      },
      onEnd: () => {
        stopKaraoke();
        setIsSpeaking(false);
        onRoastListened?.();
      },
    });
  };

  // Dramatic stamp slam + optional auto-speech when a new roast arrives
  useEffect(() => {
    if (!roast || loading) {
      setShowStamp(false);
      return;
    }

    const roastKey = `${roast.roast}|${roast.scoreOutOf10}|${roast.verdictStamp}`;
    setShowStamp(false);

    if (stampTimerRef.current !== null) {
      window.clearTimeout(stampTimerRef.current);
    }
    stampTimerRef.current = window.setTimeout(() => {
      setShowStamp(true);
      sfx.playStampSlam();
    }, 420);

    if (lastAutoSpokenRef.current !== roastKey) {
      lastAutoSpokenRef.current = roastKey;
      if (voiceEnabled && speechSupported) {
        triggerSpeak(roast.roast);
      } else if (onRoastListened) {
        // Fallback when voice is muted/unsupported so Mission 2 can still be completed by reading
        window.setTimeout(() => onRoastListened(), 1200);
      }
    }

    return () => {
      if (stampTimerRef.current !== null) {
        window.clearTimeout(stampTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roast, loading, voiceEnabled, speechSupported]);

  // Clean up speech & timers on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      if (karaokeTimerRef.current !== null) window.clearInterval(karaokeTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (stampTimerRef.current !== null) window.clearTimeout(stampTimerRef.current);
    };
  }, []);

  const handleCopyRoast = async () => {
    if (!roast?.roast) return;
    sfx.playClick();
    const formatted = `"${roast.roast}" — Sharmaji Aunty (${roast.scoreOutOf10}/10, Verdict: ${roast.verdictStamp}) via Rishta.exe`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const mood = roast ? MOOD_META[roast.auntyMood] : null;
  const clampedScore = roast ? Math.max(0, Math.min(10, roast.scoreOutOf10)) : 0;
  const scorePercent = clampedScore * 10;

  return (
    <motion.div
      initial={{ opacity: 0, x: 70, scale: 0.96, rotate: 1.5 }}
      animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, x: 50, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      className="w-full"
    >
      <Win98Window
        title="SHARMAJI_AUNTY_VERDICT.EXE"
        variant="maroon"
        badge={roast ? (roast.source === 'llm' ? 'LIVE AI' : 'CHAI MODE') : 'BOOTING'}
        className="w-full"
        bodyClassName="p-0"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-exe text-win98-shadow">
            <span>Inspecting: {biodata.name} ({biodata.gotra})</span>
            <span>Status: {loading ? 'Consulting relatives...' : isSpeaking ? 'Aunty speaking...' : 'Verdict logged'}</span>
          </div>
        }
      >
        <div className="relative overflow-hidden patrika-card patrika-grain p-4 sm:p-6">
          {/* Corner paisley flourishes */}
          <PaisleyCorner flip="tl" className="pointer-events-none absolute top-1 left-1 w-10 h-10 opacity-45" />
          <PaisleyCorner flip="tr" className="pointer-events-none absolute top-1 right-1 w-10 h-10 opacity-45" />
          <PaisleyCorner flip="bl" className="pointer-events-none absolute bottom-1 left-1 w-10 h-10 opacity-35" />
          <PaisleyCorner flip="br" className="pointer-events-none absolute bottom-1 right-1 w-10 h-10 opacity-35" />

          {/* Header row with portrait + persona badges */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-4 border-b-2 border-dashed border-gold-antique/40">
            <div className="relative shrink-0">
              <OrnateFrame size="sm" label="Chief Aunty">
                {!portraitFailed ? (
                  <img
                    src="/images/sharmaji-aunty.jpg"
                    alt="Sharmaji Aunty portrait"
                    className="w-full h-full object-cover object-top"
                    onError={() => setPortraitFailed(true)}
                  />
                ) : (
                  <ProfileArt
                    profileKey="sharmaji"
                    name="Sharmaji Aunty"
                    className="w-full h-full"
                  />
                )}
              </OrnateFrame>
              {isSpeaking && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-maroon-deep border border-gold rounded-full px-2 py-0.5 shadow-md">
                  <VoiceWaveform active={true} color="gold" bars={5} className="h-3.5 px-0" />
                </div>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-exe tracking-wider uppercase bg-maroon text-cream border border-gold/60">
                  <Sparkles className="w-3 h-3 text-gold" />
                  Sharmaji Aunty • Live LLM / Hinglish Engine
                </span>
                {roast && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                      roast.source === 'llm'
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                        : 'bg-gold/30 text-maroon-deep border-gold-rich'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        roast.source === 'llm' ? 'bg-emerald-600 animate-pulse' : 'bg-marigold-deep'
                      }`}
                    />
                    {roast.source === 'llm' ? 'LIVE AI' : 'OFFLINE CHAI MODE'}
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl sm:text-3xl text-maroon leading-tight">
                Sharmaji Aunty Ka Faisla
              </h3>
              <p className="text-xs sm:text-sm text-maroon/80 mt-0.5">
                Reviewing <span className="font-semibold text-maroon-deep">{biodata.name}</span> —{' '}
                {biodata.ageYears} yr old {biodata.gotra} {biodata.formFactor}
              </p>

              {mood && !loading && (
                <div className="mt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${mood.bg}`}
                  >
                    <span aria-hidden="true">{mood.emoji}</span>
                    {mood.label}
                  </span>
                  {roast?.provider && (
                    <span className="text-[11px] font-exe text-maroon/65 uppercase">
                      via {roast.provider}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Body: Loading state vs Roast Verdict */}
          <div className="relative z-10 mt-5 min-h-[195px]">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-md bg-white/70 border border-dashed border-gold-antique/50"
                >
                  <div className="relative mb-3">
                    <div className="w-12 h-12 rounded-full border-4 border-gold/40 border-t-rani animate-spin" />
                    <span className="absolute inset-0 flex items-center justify-center text-lg" aria-hidden="true">
                      ☕
                    </span>
                  </div>
                  <p className="font-exe text-lg text-maroon tracking-wide">
                    {CONSULTING_STEPS[stepIndex]}
                  </p>
                  <p className="font-aunty text-sm text-maroon/70 mt-1">
                    Chai thandi hone se pehle kundli nikaal rahi hoon...
                  </p>
                </motion.div>
              ) : roast ? (
                <motion.div
                  key={roast.roast}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                  className="relative"
                >
                  {/* Animated Stamp Overlay */}
                  <div className="pointer-events-none absolute -top-3 right-0 sm:right-2 z-20">
                    <StampOverlay
                      text={roast.verdictStamp}
                      subtext={`${clampedScore}/10 • SHARMAJI SEAL`}
                      color={getStampColor(roast.verdictStamp)}
                      visible={showStamp}
                      rotation={-11}
                    />
                  </div>

                  {/* Roast blockquote with live karaoke & keyword emphasis */}
                  <div className="relative rounded-lg bg-white/85 border-2 border-gold-rich/55 shadow-inner p-4 sm:p-5 pr-4 sm:pr-28">
                    <SparkleCluster className="pointer-events-none absolute -top-3 -left-2 w-8 h-8 text-gold" />
                    <p
                      className="font-aunty text-lg sm:text-[22px] leading-relaxed text-maroon-deep"
                      aria-live="polite"
                    >
                      <span className="text-rani font-bold text-2xl mr-1" aria-hidden="true">
                        “
                      </span>
                      {roastWords.map((word, idx) => {
                        const isActiveKaraoke = isSpeaking && idx === activeWordIdx;
                        const isPastKaraoke = isSpeaking && idx < activeWordIdx;
                        const isKeyTerm = EMPHASIS_PATTERN.test(word);
                        return (
                          <span
                            key={`${idx}-${word}`}
                            className={`inline-block mr-[0.28em] px-[2px] rounded transition-colors duration-150 ${
                              isActiveKaraoke
                                ? 'bg-gold text-maroon-deep scale-105 shadow-sm font-bold'
                                : isKeyTerm
                                  ? 'text-sindoor font-bold underline decoration-gold/80 decoration-2 underline-offset-2'
                                  : isPastKaraoke
                                    ? 'text-maroon'
                                    : ''
                            }`}
                          >
                            {word}
                          </span>
                        );
                      })}
                      <span className="text-rani font-bold text-2xl ml-0.5" aria-hidden="true">
                        ”
                      </span>
                    </p>
                  </div>

                  {/* Score meter */}
                  <div className="mt-4 rounded-lg bg-maroon/5 border border-gold-antique/35 p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-maroon">
                        <Flame className="w-4 h-4 text-rani" />
                        Rishta Rating
                      </span>
                      <span className="font-display text-2xl text-maroon-deep leading-none">
                        {clampedScore}
                        <span className="text-base font-body text-maroon/65"> / 10</span>
                      </span>
                    </div>
                    <div
                      className="w-full h-4 rounded-full bg-maroon/15 border border-maroon/25 overflow-hidden p-[2px]"
                      role="progressbar"
                      aria-valuenow={clampedScore}
                      aria-valuemin={0}
                      aria-valuemax={10}
                      aria-label={`Rishta Rating ${clampedScore} out of 10`}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${scorePercent}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          clampedScore >= 7
                            ? 'bg-gradient-to-r from-gold-rich via-gold to-emerald-500'
                            : clampedScore >= 4
                              ? 'bg-gradient-to-r from-marigold-deep via-gold to-marigold-bright'
                              : 'bg-gradient-to-r from-maroon via-sindoor to-rani'
                        }`}
                      />
                    </div>
                    <p className="font-aunty text-sm text-maroon/80 mt-1.5">
                      {getScoreSubtitle(clampedScore)}
                    </p>
                  </div>

                  {/* Voice & utility controls */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 bg-maroon-deep/5 border border-maroon/20 rounded-md px-2 py-1">
                      <VoiceWaveform active={isSpeaking} color="rani" bars={7} />
                      {speechSupported ? (
                        <>
                          <button
                            type="button"
                            onClick={() => triggerSpeak(roast.roast)}
                            className="win98-button inline-flex items-center gap-1 text-sm py-0.5 px-2.5"
                            aria-label="Speak or replay Sharmaji Aunty roast"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {isSpeaking ? 'Replay' : 'Speak'}
                          </button>
                          <button
                            type="button"
                            onClick={handleStopSpeech}
                            disabled={!isSpeaking}
                            className="win98-button inline-flex items-center gap-1 text-sm py-0.5 px-2"
                            aria-label="Stop voice playback"
                          >
                            <Square className="w-3 h-3" />
                            Stop
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] font-exe text-maroon/70 pr-1">
                          Voice unsupported in browser
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyRoast}
                      className="win98-button inline-flex items-center gap-1.5 text-sm py-1 px-3"
                      aria-label="Copy roast text"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Roast
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        handleStopSpeech();
                        onRequestAnother();
                      }}
                      className="btn-gold inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs sm:text-sm"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Re-consult Aunty (Next Roast)
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-8 text-center"
                >
                  <p className="font-aunty text-lg text-maroon/80">
                    Sharmaji Aunty chashma dhoondh rahi hain...
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onRequestAnother();
                    }}
                    className="btn-shaadi mt-3 rounded-md px-4 py-2 text-sm"
                  >
                    Consult Sharmaji Aunty
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Chai-Samosa bribe bar for Sharmaji Aunty */}
          {bribeBar && <div className="relative z-10 mt-4">{bribeBar}</div>}

          {/* Primary next-step CTAs */}
          <div className="relative z-10 mt-5 pt-4 border-t-2 border-dashed border-gold-antique/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                handleStopSpeech();
                onGoMatches();
              }}
              className="btn-shaadi flex-1 rounded-md px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
            >
              <HeartHandshake className="w-4 h-4" />
              Find Matches (Swipe Bazaar)
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                handleStopSpeech();
                onGoKundli();
              }}
              className="btn-teal flex-1 rounded-md px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-gold" />
              Match 36-Guna Kundli
            </button>
          </div>

          {/* Secondary link to summon Padosi Aunty gossip */}
          <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.playGossipPop();
                handleStopSpeech();
                onSummonGossip();
              }}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-winteal-dark hover:text-rani underline underline-offset-4 decoration-winteal/60 transition-colors"
            >
              <MessageCircleWarning className="w-4 h-4" />
              Summon Padosi Aunty’s Reaction
            </button>

            {/* Mandatory safety footnote */}
            <p className="inline-flex items-center gap-1 text-[11px] text-maroon/70 leading-snug">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              100% laptop-only roasts — zero comments on looks, religion, caste, skin colour, or gender.
            </p>
          </div>
        </div>
      </Win98Window>
    </motion.div>
  );
};

export default AiAuntyPanel;
