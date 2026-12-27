import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coffee,
  Heart,
  MessageCircle,
  Send,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { sfx } from '@/lib/audio';
import { sanitizeAuntyText } from '@/lib/safety';
import { Win98Window } from '@/components/ui/Win98Window';
import type { KundliResult } from '@/types/rishta';

interface IcebreakerPrompt {
  id: string;
  question: string;
  quickReplies: string[];
  vibeBoost: number;
  badge: string;
}

interface ChatMessage {
  id: string;
  sender: 'ownerA' | 'ownerB' | 'system';
  author: string;
  text: string;
  timestamp: string;
  tag?: string;
}

export interface OwnerIcebreakerProps {
  result: KundliResult;
  onProceedNegotiation?: () => void;
}

const ICEBREAKER_PROMPTS: IcebreakerPrompt[] = [
  {
    id: 'chrome-tabs',
    question: '50 Chrome tabs + Zoom call ek saath khul jaayein toh kya karoge?',
    quickReplies: [
      'RAM share karunga, bilkul fikar mat karo!',
      'Chai banao, hum dono milke freeze honge.',
      'Sirf 1 tab close karunga — baaki zaroori hain!',
    ],
    vibeBoost: 22,
    badge: 'Tab-Tolerant Partner',
  },
  {
    id: 'charger-date',
    question: 'First date pe charger laana bhool gaye toh?',
    quickReplies: [
      'Apna 140W GaN charger aapse share karunga!',
      'Low Power Mode lagake romance karenge.',
      'Pehle socket dhoondhenge, phir coffee.',
    ],
    vibeBoost: 24,
    badge: 'Charger-Sharing Certified',
  },
  {
    id: 'win-update',
    question: 'Shaadi ke beech "Restart to Update" aa jaaye toh?',
    quickReplies: [
      'Remind Me Later pe click — shaadi pehle!',
      'Dono saath restart honge, romantic reboot.',
      'Bua ji ko bhej denge troubleshoot karne.',
    ],
    vibeBoost: 20,
    badge: 'No-Update-Drama Pact',
  },
  {
    id: 'fan-noise',
    question: 'Jab fan jet-engine ban jaaye toh mood kaise banoge?',
    quickReplies: [
      'AC full pe aur Bollywood playlist on!',
      'Thermal paste gift karunga har anniversary pe.',
      'Usse AC samajhke so jaunga.',
    ],
    vibeBoost: 18,
    badge: 'Cool Under Pressure',
  },
  {
    id: 'wifi-pass',
    question: 'Ghar ka Wi-Fi password aur hotspot ka control kiska hoga?',
    quickReplies: [
      'Joint account — dono 5GHz pe rahenge!',
      'Jiski battery zyada, uska hotspot.',
      'Fufa ji ko Guest Wi-Fi pe rakhenge.',
    ],
    vibeBoost: 21,
    badge: '5GHz Soulmates',
  },
  {
    id: 'bhopal-first-date',
    question: 'Bhopal mein pehli romantic laptop date kahan rakhein?',
    quickReplies: [
      'Lake View par date — thandi hawa, zero overheating!',
      'Indian Tea House par chai — aur battery 100% full!',
      'Manubhavan Tekri par sunset — full cinematic mode!',
    ],
    vibeBoost: 26,
    badge: 'Bhopal Certified Jodi',
  },
  {
    id: 'bhopal-sunday',
    question: 'Sunday subah ka romantic plan kya hoga?',
    quickReplies: [
      'MP Nagar Zone-1 mein Poha-Jalebi + thermal paste check!',
      'DB Mall mein sirf AC khane jaayenge (free cooling!).',
      'Van Vihar morning walk — 100% Airplane Mode!',
    ],
    vibeBoost: 22,
    badge: 'DB Mall AC Lovers',
  },
  {
    id: 'bhopal-rush',
    question: 'Agar shaadi ki baraat 10 No. Market traffic mein phans jaaye toh?',
    quickReplies: [
      'Shahpura Lake ke paas chai break le lenge!',
      'Boat Club pe cruiser book kar lenge — Wi-Fi optional!',
      'New Market se naya USB-C cable leke hi aage badhenge!',
    ],
    vibeBoost: 23,
    badge: 'Lake City Legends',
  },
];

function nowTime(): string {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Now';
  }
}

function buildAutoReply(
  partnerName: string,
  partnerGotra: string,
  userText: string,
  prompt?: IcebreakerPrompt,
): string {
  const lower = userText.toLowerCase();
  if (lower.includes('lake view') || lower.includes('bhojtal') || lower.includes('boat club')) {
    return `${partnerName} (${partnerGotra}) sharma gaya: "Lake View par date?! Upper Lake ki thandi hawa mein CPU temp seedha 32°C ho jayega!"`;
  }
  if (lower.includes('indian tea house') || lower.includes('ith')) {
    return `${partnerName}: "Indian Tea House par chai? Ek adrak chai aur corner charging socket meri taraf se pakka!"`;
  }
  if (lower.includes('manubhavan') || lower.includes('tekri') || lower.includes('sunset')) {
    return `${partnerName} ne screen brightness 100% kar di: "Manubhavan Tekri par sunset! Full golden-hour wallpaper material!"`;
  }
  if (lower.includes('db mall')) {
    return `${partnerName}: "DB Mall ka central AC toh mera free liquid cooling system hai — bas weekend parking se bachke!"`;
  }
  if (lower.includes('poha') || lower.includes('jalebi') || lower.includes('mp nagar')) {
    return `${partnerName}: "MP Nagar mein Poha-Jalebi aur coaching crowd ke beech apni alag ROM-com chalegi!"`;
  }
  if (lower.includes('10 no') || lower.includes('shahpura') || lower.includes('new market')) {
    return `${partnerName}: "10 No. Market ke momos aur Shahpura Lake vibe — dono ka RAM khush ho gaya!"`;
  }
  if (lower.includes('van vihar')) {
    return `${partnerName}: "Van Vihar mein Airplane Mode on — sirf nature aur zero notification drama!"`;
  }
  if (lower.includes('charger') || lower.includes('battery') || lower.includes('socket')) {
    return `${partnerName} (${partnerGotra}) khush ho gaya! "Aisi sanskaari charger-sharing soch kam laptops mein milti hai."`;
  }
  if (lower.includes('chai') || lower.includes('coffee') || lower.includes('samosa')) {
    return `${partnerName} ne garam chai ki haan bol di! "Ek cutting chai aur bina lag wali shaam pakki."`;
  }
  if (lower.includes('update') || lower.includes('restart') || lower.includes('reboot')) {
    return `${partnerName} muskuraaya: "Update toh chalta rahega, pehle humara Bluetooth pairing confirm karte hain."`;
  }
  if (lower.includes('tab') || lower.includes('ram') || lower.includes('chrome')) {
    return `${partnerName} ne tala baja di! "RAM ho ya dil, space bana hi lenge!"`;
  }
  if (prompt?.id === 'fan-noise') {
    return `${partnerName}: "Fan ki awaaz toh dhol jaisi lag rahi hai — baraat mein DJ ki zaroorat nahi!"`;
  }
  return `${partnerName} (${partnerGotra}) ne padhke smile kiya: "Waah! Yeh jawab seedha Sharmaji Aunty ko forward kar raha hoon."`;
}

export function OwnerIcebreaker({ result, onProceedNegotiation }: OwnerIcebreakerProps) {
  const [expanded, setExpanded] = useState(true);
  const [activeSide, setActiveSide] = useState<'ownerA' | 'ownerB'>('ownerA');
  const [promptIndex, setPromptIndex] = useState(0);
  const [draft, setDraft] = useState('');
  const [chaiCount, setChaiCount] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [vibeScore, setVibeScore] = useState(() => (result.matched ? 48 : 30));

  const initialMessages = useMemo<ChatMessage[]>(
    () => [
      {
        id: 'welcome-sys',
        sender: 'system',
        author: 'Sharmaji Aunty',
        text: result.matched
          ? `Kundli (${result.totalScore}/36) mil gayi! Ab dono laptop owners 2 minute chai pe baat karke dekh lo — yeh bilkul optional hai!`
          : `Score thoda tight hai (${result.totalScore}/36), par agar dono owners ki baat ban jaaye toh kya pata rishta bach jaaye!`,
        timestamp: nowTime(),
      },
    ],
    [result.matched, result.totalScore],
  );

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const currentPrompt = ICEBREAKER_PROMPTS[promptIndex % ICEBREAKER_PROMPTS.length];
  const senderLaptop = activeSide === 'ownerA' ? result.partnerA : result.partnerB;
  const otherLaptop = activeSide === 'ownerA' ? result.partnerB : result.partnerA;

  const vibeLabel =
    vibeScore >= 85
      ? 'Made in RAM Heaven'
      : vibeScore >= 65
        ? 'Baraat Ready'
        : vibeScore >= 45
          ? 'Chai Warm-Up'
          : 'Awkward Silence';

  const scrollToBottom = () => {
    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const addMessage = (rawText: string, sourcePrompt?: IcebreakerPrompt) => {
    const cleaned = sanitizeAuntyText(rawText).slice(0, 220);
    if (!cleaned) return;

    sfx.playClick();
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: activeSide,
      author: `${senderLaptop.name} (Owner)`,
      text: cleaned,
      timestamp: nowTime(),
      tag: sourcePrompt?.badge,
    };

    const boost = sourcePrompt ? sourcePrompt.vibeBoost : 12;
    setVibeScore((prev) => Math.min(100, prev + boost));

    if (sourcePrompt?.badge) {
      setUnlockedBadges((prev) =>
        prev.includes(sourcePrompt.badge) ? prev : [...prev, sourcePrompt.badge],
      );
    }

    setMessages((prev) => {
      const next = [...prev, userMsg];
      // Add playful auto-reply only when replying as Owner A so two real owners can take turns smoothly if they switch tabs
      if (activeSide === 'ownerA') {
        next.push({
          id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'ownerB',
          author: otherLaptop.name,
          text: buildAutoReply(otherLaptop.name, otherLaptop.gotra, cleaned, sourcePrompt),
          timestamp: nowTime(),
        });
      }
      return next;
    });

    setDraft('');
    if (sourcePrompt) {
      setPromptIndex((idx) => (idx + 1) % ICEBREAKER_PROMPTS.length);
    }
    scrollToBottom();
  };

  const handleOfferChai = () => {
    sfx.playTempleBell();
    const nextCount = chaiCount + 1;
    setChaiCount(nextCount);
    setVibeScore((prev) => Math.min(100, prev + 8));
    setUnlockedBadges((prev) =>
      prev.includes('Chai & Samosa Host') ? prev : [...prev, 'Chai & Samosa Host'],
    );
    setMessages((prev) => [
      ...prev,
      {
        id: `chai-${Date.now()}`,
        sender: 'system',
        author: 'Chai Counter',
        text: `${senderLaptop.name} ke owner ne ${otherLaptop.name} ke liye Garam Masala Chai + Samosa bheja! (Round #${nextCount})`,
        timestamp: nowTime(),
      },
    ]);
    scrollToBottom();
  };

  const handleReset = () => {
    sfx.playClick();
    setMessages(initialMessages);
    setPromptIndex(0);
    setDraft('');
    setChaiCount(0);
    setUnlockedBadges([]);
    setVibeScore(result.matched ? 48 : 30);
    setActiveSide('ownerA');
  };

  return (
    <Win98Window
      title="PEHLI_MULAQAT.EXE — Owner Chai-Date (Optional)"
      icon={<Coffee className="h-4 w-4 text-gold shrink-0" />}
      className="w-full"
    >
      <div className="p-3 sm:p-4 space-y-3 bg-cream">
        {/* Header / Optional Collapsible Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-dashed border-gold-antique/40 pb-3">
          <div className="space-y-0.5">
            <h3 className="font-display text-lg sm:text-xl text-maroon flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-rani shrink-0" />
              <span>Owner-to-Owner Icebreaker</span>
              <span className="font-exe text-[11px] bg-gold-pale text-maroon border border-gold-antique px-1.5 py-0.5 uppercase">
                Optional
              </span>
            </h3>
            <p className="text-xs sm:text-sm text-maroon-soft">
              Want to break the ice? Answer a quick prompt, send digital chai, or switch sides so both owners can reply!
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="win98-button px-2.5 py-1.5 text-xs flex items-center gap-1"
              title="Reset chat"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setExpanded((v) => !v);
              }}
              className="win98-button px-3 py-1.5 text-xs sm:text-sm flex items-center gap-1 font-exe"
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-4 w-4" />
                  <span>Minimize</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  <span>Start Chat</span>
                </>
              )}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-3 overflow-hidden"
            >
              {/* Chemistry Meter + Active Owner Switcher */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Vibe Meter */}
                <div className="patrika-card p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-exe text-maroon">
                    <span className="flex items-center gap-1.5">
                      <Heart className="h-4 w-4 text-rani fill-rani" />
                      CHAI CHEMISTRY
                    </span>
                    <span className="text-rani-deep font-bold">
                      {vibeScore}% — {vibeLabel}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-cream-warm border border-win98-shadow overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ width: `${vibeScore}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                      className="h-full bg-gradient-to-r from-gold via-marigold to-rani"
                    />
                  </div>
                  {unlockedBadges.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {unlockedBadges.map((badge) => (
                        <span
                          key={badge}
                          className="text-[10px] font-exe bg-gold-pale border border-gold-antique text-maroon px-1.5 py-0.5 flex items-center gap-1"
                        >
                          <Sparkles className="h-2.5 w-2.5 text-rani" />
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Owner Side Switcher */}
                <div className="win98-surface p-3 flex flex-col justify-between gap-2">
                  <p className="font-exe text-[11px] uppercase tracking-wider text-maroon">
                    Replying As (Switch for 2-Owner Demo):
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setActiveSide('ownerA');
                      }}
                      className={`px-2.5 py-2 text-xs font-exe border-2 truncate cursor-pointer transition-colors ${
                        activeSide === 'ownerA'
                          ? 'bg-rani text-cream border-gold shadow-sm'
                          : 'win98-button border-win98-shadow text-maroon'
                      }`}
                    >
                      {result.partnerA.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setActiveSide('ownerB');
                      }}
                      className={`px-2.5 py-2 text-xs font-exe border-2 truncate cursor-pointer transition-colors ${
                        activeSide === 'ownerB'
                          ? 'bg-winteal text-cream border-gold shadow-sm'
                          : 'win98-button border-win98-shadow text-maroon'
                      }`}
                    >
                      {result.partnerB.name}
                    </button>
                  </div>
                </div>
              </div>

              {/* Chat Transcript */}
              <div className="border-2 border-win98-shadow bg-white/95 max-h-60 overflow-y-auto p-3 space-y-2.5">
                {messages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="mx-auto max-w-xl text-center bg-gold-pale/80 border border-dashed border-gold-antique px-3 py-1.5 text-xs text-maroon"
                      >
                        <span className="font-exe uppercase text-rani-deep mr-1.5">
                          [{msg.author}]
                        </span>
                        <span className="font-aunty">{msg.text}</span>
                      </div>
                    );
                  }
                  const isA = msg.sender === 'ownerA';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isA ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] font-exe text-maroon-soft mb-0.5 px-1">
                        {msg.author} • {msg.timestamp}
                      </span>
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] px-3 py-2 text-xs sm:text-sm border-2 ${
                          isA
                            ? 'bg-rani text-cream border-maroon rounded-tl-lg rounded-bl-lg rounded-tr-sm'
                            : 'bg-cream-warm text-maroon border-gold-antique rounded-tr-lg rounded-br-lg rounded-tl-sm'
                        }`}
                      >
                        {msg.text}
                        {msg.tag && (
                          <div className="mt-1 text-[10px] font-exe opacity-90 flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-gold shrink-0" />
                            <span>Unlocked: {msg.tag}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Active Prompt + Quick Replies */}
              <div className="patrika-card p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-aunty text-sm sm:text-base font-bold text-maroon">
                    Q: &ldquo;{currentPrompt.question}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setPromptIndex((idx) => (idx + 1) % ICEBREAKER_PROMPTS.length);
                    }}
                    className="win98-button px-2.5 py-1 text-[11px] font-exe shrink-0"
                  >
                    Next Prompt →
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentPrompt.quickReplies.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => addMessage(reply, currentPrompt)}
                      className="win98-button px-3 py-1.5 text-xs text-maroon hover:bg-gold-pale text-left"
                    >
                      {reply}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleOfferChai}
                    className="btn-gold px-3 py-1.5 text-xs font-exe flex items-center gap-1.5"
                  >
                    <Coffee className="h-3.5 w-3.5" />
                    <span>Send Chai + Samosa</span>
                  </button>
                </div>
              </div>

              {/* Custom Reply Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  addMessage(draft);
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={180}
                  placeholder={`Type as ${senderLaptop.name} owner (laptop banter only)...`}
                  className="flex-1 bg-white border-2 border-win98-shadow px-3 py-2 text-sm text-maroon focus:outline-none focus:border-rani"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="btn-shaadi px-4 py-2 text-sm font-exe flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                  <Send className="h-4 w-4 text-gold" />
                  <span>Send</span>
                </button>
              </form>

              {/* Optional shortcut onward */}
              {onProceedNegotiation && (
                <div className="flex items-center justify-between pt-1 text-xs text-maroon-soft">
                  <span>Done chatting? You can skip or move ahead anytime.</span>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onProceedNegotiation();
                    }}
                    className="font-exe text-rani-deep hover:underline cursor-pointer"
                  >
                    Go to Family Negotiation →
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Win98Window>
  );
}
