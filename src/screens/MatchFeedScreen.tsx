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
  ShieldAlert,
  Sparkles,
  Star,
  UserPlus,
  Volume2,
  X,
} from 'lucide-react';
import type { LaptopBiodata, MatchProfile } from '@/types/rishta';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { computeQuickCompatibility } from '@/lib/kundli';
import { sfx } from '@/lib/audio';
import { ToranBanner, PaisleyCorner } from '@/components/ui/SvgMotifs';
import { Win98Window } from '@/components/ui/Win98Window';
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

type StubbornMode = 'dodge' | 'bounce' | 'dialog';

interface StubbornPlan {
  mode: StubbornMode;
  remainingBlocks: number;
  maxBlocks: number;
  line: string;
}

const STUBBORN_LINES = [
  (p: MatchProfile) =>
    `Bad life decision detected! ${p.name} jaisa ${p.gotra} rishta reject karna matlab 2% pe charger todna!`,
  (p: MatchProfile) =>
    `WARNING: Bad Life Decision! Aapke future self ne message bheja hai: "${p.name} ko mat chhodo, regret hoga!"`,
  (p: MatchProfile) =>
    `Error 404: Good judgment not found! ${p.name} ki battery sirf ${p.batteryLevel}% hai aur aap itna bada jhatka de rahe ho?!`,
  (p: MatchProfile) =>
    `Top 10 Bad Life Decisions: #1 Rejecting ${p.name}. #2 Updating Windows during a live demo!`,
  (p: MatchProfile) =>
    `Sharmaji Aunty Alert: "Beta, aise bad decisions log 3 baje raat ko lete hain! ${p.name} ko ek chance aur do!"`,
  (p: MatchProfile) =>
    `System refused! Rejecting ${p.name} violates Common Sense Policy v2.0. Please reconsider this bad life decision!`,
];

const STUBBORN_CHANCE = 1.0;

const KAMLESH_CAPTIONS: Array<{ atMs: number; speaker: string; text: string }> = [
  { atMs: 0, speaker: 'Judge', text: 'Naam kya hai tera?' },
  { atMs: 1200, speaker: 'Kamlesh', text: 'KAMLESH!!' },
  { atMs: 2600, speaker: 'Judge', text: 'Kaha ka rehne wala hai?' },
  { atMs: 3900, speaker: 'Kamlesh', text: 'BHOPAL!!' },
  { atMs: 5000, speaker: 'Judge', text: 'Yaha pe kaise aaya?' },
  { atMs: 6300, speaker: 'Kamlesh', text: 'Bhaag ke!' },
  { atMs: 7400, speaker: 'BGM', text: 'DUN DUN DU-DU DUN DUN DUN!!' },
];

function rollStubbornPlan(profile: MatchProfile): StubbornPlan {
  const modes: StubbornMode[] = ['dodge', 'bounce', 'dialog'];
  const mode = modes[Math.floor(Math.random() * modes.length)];
  const maxBlocks = mode === 'dialog' ? 1 : 2;
  const line = STUBBORN_LINES[Math.floor(Math.random() * STUBBORN_LINES.length)](profile);
  return { mode, remainingBlocks: maxBlocks, maxBlocks, line };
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
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | 'super'>('right');
  const [cardShakeKey, setCardShakeKey] = useState(0);
  const [rejectBtnOffset, setRejectBtnOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stubbornToast, setStubbornToast] = useState<{
    profile: MatchProfile;
    text: string;
    triesLeft: number;
  } | null>(null);
  const [rejectDialog, setRejectDialog] = useState<{
    profile: MatchProfile;
    line: string;
    confirmChecked: boolean;
  } | null>(null);
  const [kamleshBanner, setKamleshBanner] = useState(false);
  const [kamleshModeOpen, setKamleshModeOpen] = useState(false);
  const [kamleshCaptionIdx, setKamleshCaptionIdx] = useState(0);
  const [kamleshPlaying, setKamleshPlaying] = useState(false);

  const lastKamleshSeenRef = useRef<string | null>(null);
  const kamleshTimersRef = useRef<number[]>([]);
  const stubbornMapRef = useRef<Map<string, StubbornPlan>>(new Map());
  const stubbornToastTimerRef = useRef<number | null>(null);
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

  const clearKamleshTimers = useCallback(() => {
    for (const id of kamleshTimersRef.current) {
      window.clearTimeout(id);
    }
    kamleshTimersRef.current = [];
  }, []);

  const playKamleshShow = useCallback(() => {
    clearKamleshTimers();
    setKamleshCaptionIdx(0);
    setKamleshPlaying(true);
    KAMLESH_CAPTIONS.forEach((cap, idx) => {
      if (idx === 0) return;
      const timerId = window.setTimeout(() => {
        setKamleshCaptionIdx(idx);
      }, cap.atMs);
      kamleshTimersRef.current.push(timerId);
    });
    const played = sfx.playKamleshClip(() => {
      setKamleshPlaying(false);
    });
    if (!played) {
      sfx.playKamleshDunDunDun();
      const endTimer = window.setTimeout(() => setKamleshPlaying(false), 2000);
      kamleshTimersRef.current.push(endTimer);
    }
  }, [clearKamleshTimers]);

  const openKamleshMode = useCallback(() => {
    setKamleshModeOpen(true);
    setCardShakeKey((k) => k + 1);
    playKamleshShow();
  }, [playKamleshShow]);

  const closeKamleshMode = useCallback(() => {
    clearKamleshTimers();
    sfx.stopKamleshClip();
    setKamleshPlaying(false);
    setKamleshModeOpen(false);
  }, [clearKamleshTimers]);

  const kamleshProfile = useMemo(
    () => MATCH_PROFILES.find((p) => p.profileKey === 'kamlesh') ?? MATCH_PROFILES[0],
    []
  );

  // Trigger dramatic Kamlesh entrance effect whenever his card appears on top
  useEffect(() => {
    if (topProfile?.profileKey === 'kamlesh') {
      if (lastKamleshSeenRef.current !== topProfile.id) {
        lastKamleshSeenRef.current = topProfile.id;
        setKamleshBanner(true);
        setCardShakeKey((k) => k + 1);
        sfx.playKamleshClip();
      }
    } else {
      lastKamleshSeenRef.current = null;
      setKamleshBanner(false);
    }
  }, [topProfile]);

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

  const showStubbornToast = useCallback((profile: MatchProfile, text: string, triesLeft: number) => {
    setStubbornToast({ profile, text, triesLeft });
    if (stubbornToastTimerRef.current !== null) {
      window.clearTimeout(stubbornToastTimerRef.current);
    }
    stubbornToastTimerRef.current = window.setTimeout(() => {
      setStubbornToast(null);
    }, 4500);
  }, []);

  const commitReject = useCallback(
    (target: MatchProfile) => {
      setFlippedKey(null);
      setExitDirection('left');
      setRejectBtnOffset({ x: 0, y: 0 });
      setStubbornToast(null);
      setRejectDialog(null);
      stubbornMapRef.current.delete(target.profileKey);
      sfx.playSadReject();
      onReject(target.profileKey);
      setHistory((prev) => [...prev, { key: target.profileKey, from: 'reject' }]);
      setCelebration(null);
    },
    [onReject]
  );

  const handleSwipe = useCallback(
    (direction: 'left' | 'right' | 'super', profile?: MatchProfile, forceReject = false) => {
      const target = profile ?? topProfile;
      if (!target) return;

      if (direction === 'left') {
        if (!forceReject) {
          let plan = stubbornMapRef.current.get(target.profileKey);
          if (!plan) {
            if (Math.random() < STUBBORN_CHANCE) {
              plan = rollStubbornPlan(target);
            } else {
              plan = { mode: 'bounce', remainingBlocks: 0, maxBlocks: 0, line: '' };
            }
            stubbornMapRef.current.set(target.profileKey, plan);
          }

          if (plan.remainingBlocks > 0) {
            plan.remainingBlocks -= 1;
            sfx.playRunawayBoing();
            setCardShakeKey((k) => k + 1);
            setCelebration(null);

            if (plan.mode === 'dialog') {
              setRejectDialog({
                profile: target,
                line: plan.line,
                confirmChecked: false,
              });
              return;
            }

            if (plan.mode === 'dodge') {
              const hops = [
                { x: -34, y: -12 },
                { x: 30, y: -10 },
                { x: -26, y: 10 },
                { x: 28, y: 8 },
              ];
              setRejectBtnOffset(hops[Math.floor(Math.random() * hops.length)]);
            } else {
              setRejectBtnOffset({ x: 0, y: 0 });
            }

            showStubbornToast(target, plan.line, plan.remainingBlocks + 1);
            return;
          }
        }

        commitReject(target);
      } else {
        setFlippedKey(null);
        setExitDirection(direction);
        setRejectBtnOffset({ x: 0, y: 0 });
        setStubbornToast(null);
        setRejectDialog(null);
        stubbornMapRef.current.delete(target.profileKey);
        sfx.playExcitedAccept();
        onShortlist(target.profileKey);
        setHistory((prev) => [...prev, { key: target.profileKey, from: 'shortlist' }]);
        triggerCelebration(target, direction === 'super');
        if (direction === 'super') {
          fireSuperConfetti();
        }
      }
    },
    [topProfile, commitReject, onShortlist, showStubbornToast]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFlippedKey(null);
    setRejectBtnOffset({ x: 0, y: 0 });
    setStubbornToast(null);
    setRejectDialog(null);
    stubbornMapRef.current.delete(last.key);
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
      if (kamleshModeOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeKamleshMode();
        }
        return;
      }
      if (rejectDialog) {
        if (e.key === 'Escape') {
          e.preventDefault();
          sfx.playClick();
          setRejectDialog(null);
        }
        return;
      }

      if (e.key === 'ArrowLeft' && topProfile) {
        e.preventDefault();
        handleSwipe('left', topProfile);
      } else if (e.key === 'ArrowRight' && topProfile) {
        e.preventDefault();
        handleSwipe('right', topProfile);
      } else if (e.key === 'ArrowUp' && topProfile) {
        e.preventDefault();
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
  }, [drawerOpen, selectedProfile, kamleshModeOpen, closeKamleshMode, rejectDialog, topProfile, history.length, handleSwipe, handleToggleFlipTop, handleUndo]);

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      if (stubbornToastTimerRef.current !== null) {
        window.clearTimeout(stubbornToastTimerRef.current);
      }
      clearKamleshTimers();
      sfx.stopKamleshClip();
    };
  }, [clearKamleshTimers]);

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

        {/* Header actions: Kamlesh Mode + Shortlist */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={openKamleshMode}
            className="btn-shaadi rounded-lg px-3.5 py-2.5 text-sm inline-flex items-center justify-center gap-1.5 border-2 border-gold shadow-lg"
            aria-label="Launch Kamlesh Mode for judges"
          >
            <Volume2 className="w-4 h-4 text-gold" />
            <span>Kamlesh Mode</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setDrawerOpen(true);
            }}
            className="btn-gold rounded-lg px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
            aria-label={`Open shortlist drawer with ${shortlistedKeys.length} shortlisted rishtas`}
          >
            <Bookmark className="w-4 h-4 fill-maroon/20" />
            <span>Shortlist</span>
            <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-rani text-white text-xs font-bold inline-flex items-center justify-center border border-cream">
              {shortlistedKeys.length}
            </span>
          </button>
        </div>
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

      {/* Stubborn Reject Warning Banner (Random Anti-Reject Feature) */}
      <AnimatePresence>
        {stubbornToast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="mb-3 rounded-lg border-2 border-sindoor bg-[#FFF4E0] p-3 text-maroon-deep shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            role="alert"
            aria-live="assertive"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <ShieldAlert className="w-5 h-5 text-sindoor shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-exe text-xs uppercase tracking-wider text-sindoor font-bold">
                  Bad Life Decision Alert! • {stubbornToast.triesLeft} more tap{stubbornToast.triesLeft === 1 ? '' : 's'} to force reject
                </p>
                <p className="font-aunty text-sm leading-snug text-maroon">
                  “{stubbornToast.text}”
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleSwipe('right', stubbornToast.profile)}
              className="btn-shaadi rounded-md px-3 py-1.5 text-xs shrink-0 inline-flex items-center justify-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              Theek Hai, Accept!
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dramatic Kamlesh Entrance Banner */}
      <AnimatePresence>
        {kamleshBanner && topProfile?.profileKey === 'kamlesh' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: -14 }}
            animate={{
              opacity: 1,
              scale: [1, 1.04, 1],
              y: 0,
            }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            className="mb-3 rounded-lg border-[3px] border-gold bg-gradient-to-r from-[#5B0A1E] via-[#C62828] to-[#5B0A1E] p-3 text-cream shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            role="status"
            aria-live="polite"
          >
            <div className="min-w-0">
              <p className="font-exe text-xs uppercase tracking-[0.2em] text-gold font-bold">
                🚨 DUN! DUN! DUNNN! • BOSS ENTRY
              </p>
              <p className="font-display text-lg sm:text-xl leading-tight text-white">
                Kamlesh has entered the rishta bazaar!
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openKamleshMode}
                className="btn-gold rounded-md px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Kamlesh Mode
              </button>
              <a
                href="https://youtube.com/shorts/xfDM-50IKpk?si=o9ehD8RJuNqk-kCg"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-md text-xs font-exe bg-white/15 hover:bg-white/25 border border-cream/40 text-cream transition-colors"
              >
                Ref Clip ↗
              </a>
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
                        exitDirection={exitDirection}
                        shakeKey={isTop ? cardShakeKey : 0}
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

              {/* Reject (randomly dodges when stubborn!) */}
              <motion.button
                type="button"
                animate={{ x: rejectBtnOffset.x, y: rejectBtnOffset.y }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSwipe('left')}
                aria-label="Reject rishta"
                title="Nahi Chalega (Left Arrow)"
                className="relative z-20 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border-[3px] border-sindoor text-sindoor shadow-xl flex items-center justify-center hover:bg-rose-50 transition-colors"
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
                onClick={() => handleSwipe('super')}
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
                onClick={() => handleSwipe('right')}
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
                  setRejectBtnOffset({ x: 0, y: 0 });
                  setStubbornToast(null);
                  setRejectDialog(null);
                  stubbornMapRef.current.clear();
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

      {/* Random Stubborn-Reject Emotional Win98 Confirmation Dialog */}
      <AnimatePresence>
        {rejectDialog && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stubborn-reject-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRejectDialog(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-[1.5px]"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.88, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="relative z-10 w-full max-w-md"
            >
              <Win98Window
                title="BAD_LIFE_DECISION.EXE — Reject Blocked"
                variant="teal"
                badge="DON'T DO IT!"
                onClose={() => setRejectDialog(null)}
                bodyClassName="bg-[#fffdf7] p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-9 h-9 text-sindoor shrink-0" />
                  <div className="space-y-1">
                    <h3
                      id="stubborn-reject-title"
                      className="font-display text-xl text-maroon leading-tight"
                    >
                      Sach mein reject karoge {rejectDialog.profile.name} ko?
                    </h3>
                    <p className="font-aunty text-sm text-maroon/85 leading-snug">
                      “{rejectDialog.line}”
                    </p>
                  </div>
                </div>

                <label className="flex items-center gap-2 bg-gold-pale/60 border border-gold-antique/50 px-2.5 py-2 text-xs text-maroon cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rejectDialog.confirmChecked}
                    onChange={(e) =>
                      setRejectDialog((prev) =>
                        prev ? { ...prev, confirmChecked: e.target.checked } : null
                      )
                    }
                    className="accent-sindoor w-4 h-4"
                  />
                  <span className="font-semibold">
                    Haan, main jaan-bujh kar bad life decision le raha hoon
                  </span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSwipe('right', rejectDialog.profile)}
                    className="btn-shaadi rounded-sm px-3 py-2 text-sm inline-flex items-center justify-center gap-1.5"
                  >
                    <Heart className="w-4 h-4 fill-white" />
                    Rakh Lo! (Accept)
                  </button>
                  <button
                    type="button"
                    disabled={!rejectDialog.confirmChecked}
                    onClick={() => handleSwipe('left', rejectDialog.profile, true)}
                    className="win98-button px-3 py-2 text-xs sm:text-sm font-bold text-sindoor disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    Phir Bhi Reject Karo
                  </button>
                </div>
              </Win98Window>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Judge Demo: Dedicated Kamlesh Mode Spotlight Modal */}
      <AnimatePresence>
        {kamleshModeOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="kamlesh-mode-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeKamleshMode}
              className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 24, rotate: -2 }}
              animate={{
                opacity: 1,
                scale: [1, 1.03, 1],
                y: 0,
                rotate: 0,
              }}
              exit={{ opacity: 0, scale: 0.9, y: 18 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative z-10 w-full max-w-lg"
            >
              <Win98Window
                title="KAMLESH_MODE.EXE — Judge Special Demo"
                variant="maroon"
                badge="BHOPAL LEGEND"
                onClose={closeKamleshMode}
                bodyClassName="bg-gradient-to-b from-[#3A0512] via-[#5B0A1E] to-[#26030C] p-4 sm:p-5 text-cream space-y-4"
              >
                <div className="text-center space-y-1">
                  <p className="font-exe text-xs uppercase tracking-[0.25em] text-gold">
                    🔥 Rishta.exe × Bhopal Iconic Entry 🔥
                  </p>
                  <h3
                    id="kamlesh-mode-title"
                    className="font-display text-3xl sm:text-4xl text-gold-foil leading-tight"
                  >
                    Kamlesh Mode
                  </h3>
                  <p className="text-xs text-cream/85">
                    {kamleshProfile.tagline}
                  </p>
                </div>

                {/* Live synced meme dialogue captions */}
                <div className="border-2 border-gold bg-black/55 rounded-md p-4 min-h-[116px] flex flex-col items-center justify-center text-center shadow-inner">
                  <span className="font-exe text-[11px] uppercase tracking-widest text-gold/90 mb-1">
                    {KAMLESH_CAPTIONS[kamleshCaptionIdx]?.speaker ?? 'Kamlesh'}
                  </span>
                  <motion.p
                    key={kamleshCaptionIdx}
                    initial={{ opacity: 0, scale: 0.9, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                    className={`font-display leading-tight ${
                      kamleshCaptionIdx === KAMLESH_CAPTIONS.length - 1
                        ? 'text-2xl sm:text-3xl text-gold'
                        : 'text-2xl sm:text-3xl text-white'
                    }`}
                  >
                    “{KAMLESH_CAPTIONS[kamleshCaptionIdx]?.text ?? 'KAMLESH!!'}”
                  </motion.p>
                  <div className="mt-3 flex items-center gap-1.5">
                    {KAMLESH_CAPTIONS.map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === kamleshCaptionIdx
                            ? 'w-6 bg-gold'
                            : idx < kamleshCaptionIdx
                              ? 'w-2 bg-rani'
                              : 'w-2 bg-white/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Quick profile specs */}
                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-exe">
                  <div className="bg-white/10 border border-gold/40 px-2 py-1.5 rounded-sm">
                    <span className="block text-gold">CITY</span>
                    <span className="text-white">{kamleshProfile.city}</span>
                  </div>
                  <div className="bg-white/10 border border-gold/40 px-2 py-1.5 rounded-sm">
                    <span className="block text-gold">OS GOTRA</span>
                    <span className="text-white">{kamleshProfile.gotra}</span>
                  </div>
                  <div className="bg-white/10 border border-gold/40 px-2 py-1.5 rounded-sm">
                    <span className="block text-gold">BATTERY</span>
                    <span className="text-white">{kamleshProfile.batteryLevel}%</span>
                  </div>
                </div>

                {/* Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={playKamleshShow}
                    className="btn-gold rounded-sm px-3 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4" />
                    {kamleshPlaying ? 'Replay Clip' : 'Play Clip'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeKamleshMode();
                      onMatchKundli(kamleshProfile);
                    }}
                    className="btn-shaadi rounded-sm px-3 py-2 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-gold" />
                    Match Kundli
                  </button>
                  <button
                    type="button"
                    onClick={closeKamleshMode}
                    className="win98-button px-3 py-2 text-xs sm:text-sm font-bold text-maroon"
                  >
                    Close
                  </button>
                </div>
              </Win98Window>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
