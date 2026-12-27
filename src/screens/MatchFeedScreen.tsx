import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Bookmark,
  Heart,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import type { LaptopBiodata, MatchProfile } from '@/types/rishta';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { computeQuickCompatibility } from '@/lib/kundli';
import { sfx } from '@/lib/audio';
import { ToranBanner, PaisleyCorner } from '@/components/ui/SvgMotifs';
import { SwipeCard } from '@/components/match/SwipeCard';
import { MatchDetailModal } from '@/components/match/MatchDetailModal';
import { ShortlistDrawer } from '@/components/match/ShortlistDrawer';

export interface MatchFeedScreenProps {
  userBiodata: LaptopBiodata | null;
  shortlistedKeys: string[];
  rejectedKeys: string[];
  onShortlist: (key: string) => void;
  onReject: (key: string) => void;
  onUndoLast: (key: string, from: 'shortlist' | 'reject') => void;
  onRemoveShortlist: (key: string) => void;
  onUndoReject: (key: string) => void;
  onResetDeck: () => void;
  onMatchKundli: (profile: MatchProfile) => void;
  onNegotiate: (profile: MatchProfile) => void;
  onGoBiodata: () => void;
}

type FilterKey =
  | 'all'
  | 'Windows'
  | 'macOS'
  | 'Linux'
  | 'high-guna'
  | 'peripherals';

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'Windows', label: 'Windows' },
  { key: 'macOS', label: 'macOS' },
  { key: 'Linux', label: 'Linux' },
  { key: 'high-guna', label: 'High Guna 22+' },
  { key: 'peripherals', label: 'Chaos Peripherals' },
];

const DEFAULT_USER_FALLBACK: LaptopBiodata = {
  id: 'default-match-ref',
  name: 'Guest Laptop',
  gotra: 'Windows',
  formFactor: 'Laptop',
  ageYears: 3,
  hobbies: ['Hoarding 64 Chrome tabs'],
  biggestFlaw: 'Dies at 14% battery',
  expectation: 'Charger-sharing soulmate',
  tagline: 'Still waiting for biodata upload',
  cpuCores: 8,
  ramGb: 16,
  storageGb: 512,
  screenSize: '1920 × 1080',
  batteryLevel: 68,
  batteryCharging: false,
  batterySupported: true,
  photoDataUrl: null,
  photoPreset: 'default',
  photoIsLiveCapture: false,
  photoConsentPublic: false,
  frameSticker: 'none',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const JUDGE_LAPTOP_PROFILE: MatchProfile = {
  id: 'judge-audit-laptop',
  profileKey: 'thinkpad-uncle',
  name: "Judge's Laptop",
  gotra: 'Dual-Boot',
  formFactor: 'Ultrabook',
  ageYears: 2,
  city: 'Bhopal (VIP Table)',
  occupation: 'Chief Evaluator of Grand Theft Logic Hacks',
  salaryInCycles: '100/100 Rubric Power',
  familyBackground: 'Prestigious Jury Khandaan. Has seen 42 localhost demos today and only crashes for unstyled divs.',
  hobbies: ['Testing mobile viewport at 390px', 'Spotting fake AI wrappers', 'Appreciating good jokes'],
  biggestFlaw: 'Close to 3% battery after judging round 4.',
  expectation: 'Fast, funny, zero-bug app worthy of first prize!',
  dowryNote: 'One crisp trophy & free samosa.',
  tagline: 'Impressing judges since xplore.exe booted.',
  cpuCores: 12,
  ramGb: 16,
  storageGb: 1024,
  screenSize: '2880 × 1800 OLED',
  batteryLevel: 38,
  batteryCharging: false,
  batterySupported: true,
  photoDataUrl: null,
  photoPreset: 'thinkpad-uncle',
  photoIsLiveCapture: false,
  photoConsentPublic: false,
  frameSticker: 'shades',
  createdAt: '2026-01-01T00:00:00.000Z',
  source: 'judge',
  greenFlags: ['Loves clever engineering', 'Rewards polished UX', 'Laughs at good Hinglish'],
  redFlags: ['Spots console errors instantly', 'Allergic to Lorem Ipsum'],
  auntyOneLiner: 'Arre ye toh Judge sahab ka laptop hai! Seedha 36-guna match karo aur chai pilao!',
  dowryAsk: 'Clean Lighthouse Score + Zero TypeScript Errors',
  accentColor: '#D99B16',
};

function toGunas(score: number): number {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  return safe <= 36 ? Math.round(safe) : Math.round((Math.min(100, safe) / 100) * 36);
}

interface SwipeHistoryEntry {
  key: string;
  from: 'shortlist' | 'reject';
}

interface CelebrationBannerState {
  profile: MatchProfile;
  isSuper: boolean;
}

export const MatchFeedScreen: React.FC<MatchFeedScreenProps> = ({
  userBiodata,
  shortlistedKeys,
  rejectedKeys,
  onShortlist,
  onReject,
  onUndoLast,
  onRemoveShortlist,
  onUndoReject,
  onResetDeck,
  onMatchKundli,
  onNegotiate,
  onGoBiodata,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [flippedKey, setFlippedKey] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<MatchProfile | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [history, setHistory] = useState<SwipeHistoryEntry[]>([]);
  const [celebration, setCelebration] = useState<CelebrationBannerState | null>(null);

  const celebrationTimerRef = useRef<number | null>(null);
  const refLaptop = userBiodata ?? DEFAULT_USER_FALLBACK;

  // Compute scores once per biodata update
  const scoreMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const profile of MATCH_PROFILES) {
      map.set(profile.profileKey, computeQuickCompatibility(refLaptop, profile));
    }
    return map;
  }, [refLaptop]);

  const seenSet = useMemo(() => {
    return new Set<string>([...shortlistedKeys, ...rejectedKeys]);
  }, [shortlistedKeys, rejectedKeys]);

  // Filtered unswiped deck
  const deck = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MATCH_PROFILES.filter((profile) => {
      if (seenSet.has(profile.profileKey)) return false;

      if (filter === 'Windows' && profile.gotra !== 'Windows') return false;
      if (filter === 'macOS' && profile.gotra !== 'macOS') return false;
      if (filter === 'Linux' && profile.gotra !== 'Linux') return false;
      if (filter === 'peripherals' && profile.formFactor !== 'Peripheral') return false;
      if (filter === 'high-guna') {
        const score = scoreMap.get(profile.profileKey) ?? 0;
        if (toGunas(score) < 22) return false;
      }

      if (q) {
        const haystack = [
          profile.name,
          profile.city,
          profile.gotra,
          profile.occupation,
          profile.tagline,
          profile.formFactor,
          ...profile.hobbies,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [seenSet, filter, searchQuery, scoreMap]);

  const topProfile = deck[0] ?? null;
  const visibleStack = deck.slice(0, 3);

  const fireSuperConfetti = () => {
    try {
      void confetti({
        particleCount: 55,
        spread: 68,
        origin: { y: 0.62 },
        colors: ['#FFC83D', '#FF2E88', '#FFF4E0', '#008080'],
      });
    } catch {
      // Ignore confetti errors on restricted canvases.
    }
  };

  const triggerCelebration = (profile: MatchProfile, isSuper: boolean) => {
    setCelebration({ profile, isSuper });
    if (celebrationTimerRef.current !== null) {
      window.clearTimeout(celebrationTimerRef.current);
    }
    celebrationTimerRef.current = window.setTimeout(() => {
      setCelebration(null);
    }, 6500);
  };

  const handleSwipe = useCallback(
    (direction: 'left' | 'right' | 'super', profile?: MatchProfile) => {
      const target = profile ?? topProfile;
      if (!target) return;

      setFlippedKey(null);
      if (direction === 'left') {
        onReject(target.profileKey);
        setHistory((prev) => [...prev, { key: target.profileKey, from: 'reject' }]);
        setCelebration(null);
      } else {
        onShortlist(target.profileKey);
        setHistory((prev) => [...prev, { key: target.profileKey, from: 'shortlist' }]);
        triggerCelebration(target, direction === 'super');
        if (direction === 'super') {
          sfx.playWin98Ding();
          fireSuperConfetti();
        }
      }
    },
    [topProfile, onReject, onShortlist]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFlippedKey(null);
    sfx.playClick();
    onUndoLast(last.key, last.from);
  }, [history, onUndoLast]);

  const handleToggleFlipTop = useCallback(() => {
    if (!topProfile) return;
    sfx.playCardFlip();
    setFlippedKey((prev) => (prev === topProfile.profileKey ? null : topProfile.profileKey));
  }, [topProfile]);

  // Desktop keyboard shortcuts (ArrowLeft, ArrowRight, ArrowUp, Space, u/z)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isTyping || drawerOpen || selectedProfile) return;

      if (e.key === 'ArrowLeft' && topProfile) {
        e.preventDefault();
        sfx.playSwipeLeft();
        handleSwipe('left', topProfile);
      } else if (e.key === 'ArrowRight' && topProfile) {
        e.preventDefault();
        sfx.playSwipeRight();
        handleSwipe('right', topProfile);
      } else if (e.key === 'ArrowUp' && topProfile) {
        e.preventDefault();
        sfx.playSwipeRight();
        handleSwipe('super', topProfile);
      } else if (e.key === ' ' && topProfile) {
        e.preventDefault();
        handleToggleFlipTop();
      } else if ((e.key === 'u' || e.key === 'z') && history.length > 0) {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, selectedProfile, topProfile, history.length, handleSwipe, handleToggleFlipTop, handleUndo]);

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const selectedIsShortlisted = selectedProfile
    ? shortlistedKeys.includes(selectedProfile.profileKey)
    : false;

  return (
    <section className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-shell-safe">
      {/* Festive toran banner */}
      <div className="mb-3 rounded-lg overflow-hidden shadow-md border border-gold/40 bg-maroon-deep/60">
        <ToranBanner className="w-full h-8 sm:h-10 block" />
      </div>

      {/* Screen header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-exe text-sm uppercase tracking-widest text-gold-pale bg-maroon-deep/80 border border-gold/40 px-2.5 py-0.5 rounded-sm mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            MATCHES.EXE • Shaadi Swipe Bazaar
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-gold-foil leading-tight">
            Find Your Laptop’s Jeevansaathi
          </h1>
          <p className="text-xs sm:text-sm text-cream/85 mt-1">
            {userBiodata ? (
              <>
                Matching compatibility live against{' '}
                <strong className="text-gold">{userBiodata.name}</strong> ({userBiodata.gotra})
              </>
            ) : (
              <>
                Showing preview scores —{' '}
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onGoBiodata();
                  }}
                  className="underline text-gold hover:text-rani font-semibold"
                >
                  create your laptop biodata
                </button>{' '}
                for exact 36-Guna rankings!
              </>
            )}
          </p>
        </div>

        {/* Shortlist drawer trigger */}
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            setDrawerOpen(true);
          }}
          className="btn-gold rounded-lg px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto"
          aria-label={`Open shortlist drawer with ${shortlistedKeys.length} shortlisted rishtas`}
        >
          <Bookmark className="w-4 h-4 fill-maroon/20" />
          <span>Shortlist</span>
          <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-rani text-white text-xs font-bold inline-flex items-center justify-center border border-cream">
            {shortlistedKeys.length}
          </span>
        </button>
      </div>

      {/* Filter bar + Search */}
      <div className="win98-surface p-2.5 sm:p-3 mb-4 rounded-sm space-y-2.5">
        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          {/* Filter chips */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 flex-1"
            role="tablist"
            aria-label="Filter match profiles"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    sfx.playClick();
                    setFilter(opt.key);
                    setFlippedKey(null);
                  }}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold transition-all border shrink-0 ${
                    active
                      ? 'bg-maroon text-gold-pale border-gold shadow-sm'
                      : 'bg-white text-maroon border-win98-dark hover:bg-cream-warm'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Search input */}
          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-win98-shadow absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setFlippedKey(null);
              }}
              placeholder="Search name, city, OS..."
              aria-label="Search laptop rishtas"
              className="win98-inset w-full pl-8 pr-3 py-1.5 text-sm font-body bg-white text-[#111111] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-winteal"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-exe text-win98-shadow px-0.5">
          <span>{deck.length} rishta{deck.length === 1 ? '' : 's'} remaining in queue</span>
          <span>Shortlisted: {shortlistedKeys.length} • Passed: {rejectedKeys.length}</span>
        </div>
      </div>

      {/* Celebratory banner after right / super swipe */}
      <AnimatePresence>
        {celebration && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="mb-4 rounded-xl border-2 border-gold bg-gradient-to-r from-rani via-maroon to-winteal p-3 sm:p-4 text-cream shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            role="status"
            aria-live="polite"
          >
            <div className="min-w-0">
              <p className="font-exe text-sm uppercase tracking-wider text-gold-pale flex items-center gap-1.5">
                {celebration.isSuper ? (
                  <>
                    <Star className="w-4 h-4 fill-gold text-gold" />
                    SUPER SHAGUN DISPATCHED!
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 fill-gold text-gold" />
                    MUBARAK HO!
                  </>
                )}
              </p>
              <p className="font-display text-xl sm:text-2xl leading-snug text-white">
                {celebration.isSuper
                  ? `Super Shagun Sent to ${celebration.profile.name}!`
                  : `Rishta Sent to ${celebration.profile.name}!`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onMatchKundli(celebration.profile);
                }}
                className="btn-gold rounded-md px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Match Kundli Now
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setCelebration(null);
                }}
                className="px-3 py-2 rounded-md text-xs font-semibold bg-white/15 hover:bg-white/25 border border-cream/40 text-cream transition-colors"
              >
                Keep Swiping
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Swipe Deck Area */}
      <div className="flex flex-col items-center">
        {deck.length > 0 ? (
          <>
            <div className="relative w-full max-w-[390px] h-[460px] sm:h-[500px] lg:h-[520px] mx-auto my-2">
              <AnimatePresence initial={false}>
                {visibleStack
                  .slice()
                  .reverse()
                  .map((profile) => {
                    const stackIndex = visibleStack.findIndex(
                      (p) => p.profileKey === profile.profileKey
                    );
                    const isTop = stackIndex === 0;
                    const compat = scoreMap.get(profile.profileKey) ?? 18;
                    return (
                      <SwipeCard
                        key={profile.profileKey}
                        profile={profile}
                        compatibilityScore={compat}
                        isTop={isTop}
                        stackIndex={stackIndex}
                        flipped={isTop && flippedKey === profile.profileKey}
                        onFlip={handleToggleFlipTop}
                        onSwipe={(dir) => handleSwipe(dir, profile)}
                        onOpenDetails={() => setSelectedProfile(profile)}
                      />
                    );
                  })}
              </AnimatePresence>
            </div>

            {/* Tactile Circular Action Buttons */}
            <div className="mt-5 flex items-center justify-center gap-3 sm:gap-5">
              {/* Undo */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                disabled={history.length === 0}
                onClick={handleUndo}
                aria-label="Undo last swipe"
                title="Undo last swipe (U / Z)"
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-cream border-2 border-gold-rich text-maroon shadow-lg flex items-center justify-center hover:bg-gold-pale disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
              </motion.button>

              {/* Reject */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  sfx.playSwipeLeft();
                  handleSwipe('left');
                }}
                aria-label="Reject rishta"
                title="Nahi Chalega (Left Arrow)"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border-[3px] border-sindoor text-sindoor shadow-xl flex items-center justify-center hover:bg-rose-50 transition-colors"
              >
                <X className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3]" />
              </motion.button>

              {/* Flip Info */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleToggleFlipTop}
                aria-label="Flip card info"
                title="Flip Specs (Space)"
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gold border-2 border-maroon text-maroon-deep shadow-lg flex items-center justify-center hover:brightness-105 transition"
              >
                <RotateCw className="w-5 h-5" />
              </motion.button>

              {/* Super Shagun */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  sfx.playSwipeRight();
                  handleSwipe('super');
                }}
                aria-label="Send Super Shagun"
                title="Super Shagun (Up Arrow)"
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-gold-pale via-gold to-marigold border-[2.5px] border-cream text-maroon-deep shadow-xl flex items-center justify-center"
              >
                <Star className="w-6 h-6 fill-rani text-maroon-deep" />
              </motion.button>

              {/* Rishta Bhejo (Like) */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  sfx.playSwipeRight();
                  handleSwipe('right');
                }}
                aria-label="Rishta Bhejo (Shortlist)"
                title="Rishta Bhejo (Right Arrow)"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-rani-soft via-rani to-rani-deep border-[3px] border-gold text-white shadow-rani-glow flex items-center justify-center"
              >
                <Heart className="w-7 h-7 sm:w-8 sm:h-8 fill-white" />
              </motion.button>
            </div>

            {/* Action captions on mobile + keyboard shortcuts on desktop */}
            <div className="mt-2.5 flex items-center justify-center gap-4 text-[11px] font-exe text-gold-pale/90">
              <span className="sm:hidden">Swipe left/right or tap buttons • Tap card to flip</span>
              <div className="hidden sm:flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-maroon-deep border border-gold/40 rounded text-gold">←</kbd>
                  Reject
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-maroon-deep border border-gold/40 rounded text-gold">Space</kbd>
                  Flip Info
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-maroon-deep border border-gold/40 rounded text-gold">↑</kbd>
                  Super Shagun
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-maroon-deep border border-gold/40 rounded text-gold">→</kbd>
                  Rishta Bhejo
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-maroon-deep border border-gold/40 rounded text-gold">U</kbd>
                  Undo
                </span>
              </div>
            </div>
          </>
        ) : (
          /* Graceful empty state */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="patrika-card patrika-grain rounded-xl p-6 sm:p-10 text-center max-w-lg w-full my-6 relative overflow-hidden"
          >
            <PaisleyCorner flip="tl" className="pointer-events-none absolute top-1 left-1 w-10 h-10 opacity-40" />
            <PaisleyCorner flip="tr" className="pointer-events-none absolute top-1 right-1 w-10 h-10 opacity-40" />
            <span className="text-5xl block mb-3" aria-hidden="true">
              🎊
            </span>
            <h2 className="font-display text-3xl text-maroon">
              Sab rishte dekh liye!
            </h2>
            <p className="font-aunty text-base text-maroon/80 mt-2">
              {filter !== 'all' || searchQuery.trim()
                ? 'Is filter mein aur koi laptop nahi bacha — try clearing filters or resetting the deck!'
                : 'Poora mohalla swipe kar diya beta! Now check your shortlist or invite a Judge’s Laptop to the mandap.'}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sfx.playWin98Ding();
                  setFilter('all');
                  setSearchQuery('');
                  setHistory([]);
                  setFlippedKey(null);
                  onResetDeck();
                }}
                className="btn-shaadi rounded-md px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reset Deck
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onMatchKundli(JUDGE_LAPTOP_PROFILE);
                }}
                className="btn-gold rounded-md px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Match a Judge’s Laptop
              </button>
            </div>

            {shortlistedKeys.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setDrawerOpen(true);
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-winteal-dark hover:text-rani underline underline-offset-4"
              >
                <Bookmark className="w-4 h-4" />
                Review {shortlistedKeys.length} Shortlisted Rishta{shortlistedKeys.length === 1 ? '' : 's'}
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* Full profile detail modal */}
      <MatchDetailModal
        profile={selectedProfile}
        userBiodata={userBiodata}
        compatibilityScore={
          selectedProfile ? (scoreMap.get(selectedProfile.profileKey) ?? 18) : 0
        }
        isShortlisted={selectedIsShortlisted}
        onClose={() => setSelectedProfile(null)}
        onMatchKundli={(profile) => {
          setSelectedProfile(null);
          onMatchKundli(profile);
        }}
        onNegotiate={(profile) => {
          setSelectedProfile(null);
          onNegotiate(profile);
        }}
        onToggleShortlist={(profile) => {
          if (shortlistedKeys.includes(profile.profileKey)) {
            onRemoveShortlist(profile.profileKey);
          } else {
            onShortlist(profile.profileKey);
          }
        }}
      />

      {/* Slide-over shortlist / rejected drawer */}
      <ShortlistDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        shortlistedKeys={shortlistedKeys}
        rejectedKeys={rejectedKeys}
        userBiodata={userBiodata}
        onUndoReject={onUndoReject}
        onRemoveShortlist={onRemoveShortlist}
        onMatchKundli={onMatchKundli}
        onNegotiate={onNegotiate}
      />
    </section>
  );
};

export default MatchFeedScreen;
