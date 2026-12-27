import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AiAuntyPanel } from '@/components/aunty/AiAuntyPanel';
import { PadosiGossipModal } from '@/components/aunty/PadosiGossipModal';
import { VerdictOverlay } from '@/components/kundli/VerdictOverlay';
import { MandapChaosOverlay } from '@/components/chaos/MandapChaosOverlay';
import { BribeBar } from '@/components/ui/BribeBar';
import {
  applyGunaBribe,
  BRIBE_ITEMS,
  loadBribeWallet,
  refillCanteen,
  spendBribe,
  type BribeKind,
  type BribeWallet,
} from '@/lib/bribes';
import { MissionBanner, type MissionBannerEvent } from '@/components/missions/MissionBanner';
import { MissionHudBadge } from '@/components/missions/MissionHudBadge';
import {
  completeMission,
  hasCompletedBiodataWithPhoto,
  loadMissionState,
  MISSIONS,
  resetMissions,
  type MissionId,
  type MissionState,
} from '@/lib/missions';
import { HomeScreen } from '@/screens/HomeScreen';
import { BiodataScreen } from '@/screens/BiodataScreen';
import { MatchFeedScreen } from '@/screens/MatchFeedScreen';
import { KundliScreen } from '@/screens/KundliScreen';
import { NegotiationScreen } from '@/screens/NegotiationScreen';
import { ResultScreen } from '@/screens/ResultScreen';
import { ElopeEscapeScreen } from '@/screens/ElopeEscapeScreen';
import { WeddingPublicScreen } from '@/screens/WeddingPublicScreen';
import { GalleryScreen } from '@/screens/GalleryScreen';
import { AboutScreen } from '@/screens/AboutScreen';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { fetchAuntyRoast, fetchPadosiGossip } from '@/lib/aiClient';
import { sfx } from '@/lib/audio';
import { computeKundli } from '@/lib/kundli';
import { decodePartnerQuickPayload } from '@/lib/sharePayload';
import {
  createId,
  loadBiodata,
  loadLastRoast,
  loadRejectedKeys,
  loadSettings,
  loadShortlist,
  loadWeddings,
  saveBiodata,
  saveLastRoast,
  saveRejectedKeys,
  saveSettings,
  saveShortlist,
  saveWeddingLocally,
} from '@/lib/storage';
import type {
  AppSettings,
  GossipResponse,
  GossipTriggerMoment,
  KundliResult,
  LaptopBiodata,
  MatchProfile,
  RoastResponse,
  WeddingRecord,
} from '@/types/rishta';

function createDemoLaptop(): LaptopBiodata {
  return {
    id: createId('lap'),
    name: 'Chintu Dell Inspiron',
    gotra: 'Windows',
    formFactor: 'Laptop',
    ageYears: 4,
    hobbies: ['Hoarding 64 Chrome tabs', 'Sounding like a jet engine'],
    biggestFlaw: 'Dies in 18 minutes without charger support',
    expectation: 'Charger-sharing soulmate with long cable',
    dowryNote: 'Ek extra 140W GaN charger aur dua',
    tagline: '4 years old, still avoiding Windows Update like a pro.',
    cpuCores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8,
    ramGb: 16,
    storageGb: 512,
    screenSize:
      typeof window !== 'undefined'
        ? `${window.screen.width} × ${window.screen.height}`
        : '1536 × 864',
    batteryLevel: 37,
    batteryCharging: true,
    batterySupported: true,
    photoDataUrl: null,
    photoPreset: 'classic-laptop',
    photoIsLiveCapture: false,
    photoConsentPublic: false,
    frameSticker: 'sehra',
    createdAt: new Date().toISOString(),
    source: 'user',
  };
}

interface KundliRouteWrapperProps {
  userBiodata: LaptopBiodata | null;
  selectedPartner: MatchProfile | null;
  lastResult: KundliResult | null;
  onKundliRevealed: (result: KundliResult) => void;
  onEnsureDemoBiodata: () => LaptopBiodata;
  onProceedNegotiation: (result: KundliResult) => void;
  onProceedResult: (result: KundliResult, override?: boolean) => void;
  onGoBiodata: () => void;
  bribeBar?: React.ReactNode;
  onOpenChaos?: () => void;
}

function KundliRouteWrapper({
  userBiodata,
  selectedPartner,
  lastResult,
  onKundliRevealed,
  onEnsureDemoBiodata,
  onProceedNegotiation,
  onProceedResult,
  onGoBiodata,
  bribeBar,
  onOpenChaos,
}: KundliRouteWrapperProps) {
  const [searchParams] = useSearchParams();
  const roomCode = searchParams.get('room') ?? undefined;
  const hostEncoded = searchParams.get('p');
  const modeParam = searchParams.get('mode');
  const initialMode =
    modeParam === 'judge' || modeParam === 'room' || modeParam === 'quick'
      ? modeParam
      : undefined;

  const initialHostPayload = useMemo(() => {
    if (!hostEncoded) return null;
    return decodePartnerQuickPayload(hostEncoded);
  }, [hostEncoded]);

  return (
    <KundliScreen
      userBiodata={userBiodata}
      initialPartner={selectedPartner}
      lastResult={lastResult}
      initialMode={initialMode}
      initialRoomCode={roomCode}
      initialHostPayload={initialHostPayload}
      onKundliRevealed={onKundliRevealed}
      onEnsureDemoBiodata={onEnsureDemoBiodata}
      onProceedNegotiation={onProceedNegotiation}
      onProceedResult={onProceedResult}
      onGoBiodata={onGoBiodata}
      bribeBar={bribeBar}
      onOpenChaos={onOpenChaos}
    />
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  // Persistent state
  const [biodata, setBiodata] = useState<LaptopBiodata | null>(() => loadBiodata());
  const [shortlistKeys, setShortlistKeys] = useState<string[]>(() => loadShortlist());
  const [rejectedKeys, setRejectedKeys] = useState<string[]>(() => loadRejectedKeys());
  const [weddings, setWeddings] = useState<WeddingRecord[]>(() => loadWeddings());
  const [settings, setSettings] = useState<AppSettings>(() => {
    const loaded = loadSettings();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return prefersReduced ? { ...loaded, reducedMotion: true } : loaded;
  });
  const [roast, setRoast] = useState<RoastResponse | null>(() => loadLastRoast());

  // Flow & transient state
  const [roastLoading, setRoastLoading] = useState(false);
  const [roastAttempt, setRoastAttempt] = useState(0);
  const [selectedPartner, setSelectedPartner] = useState<MatchProfile | null>(null);
  const [kundliResult, setKundliResult] = useState<KundliResult | null>(null);
  const [agreedDowry, setAgreedDowry] = useState<string[]>([]);
  const [isOverrideElopement, setIsOverrideElopement] = useState(false);

  // Padosi Aunty Gossip state
  const [gossipOpen, setGossipOpen] = useState(false);
  const [gossip, setGossip] = useState<GossipResponse | null>(null);
  const [gossipLoading, setGossipLoading] = useState(false);
  const [gossipMoment, setGossipMoment] = useState<GossipTriggerMoment>('manual');
  const [gossipUnread, setGossipUnread] = useState(1);

  // Mission & Verdict Overlay state
  const [missionState, setMissionState] = useState<MissionState>(() => loadMissionState());
  const [missionBannerEvent, setMissionBannerEvent] = useState<MissionBannerEvent | null>(null);
  const [verdictOpen, setVerdictOpen] = useState(false);
  const [verdictResult, setVerdictResult] = useState<KundliResult | null>(null);
  const [chaosOpen, setChaosOpen] = useState(false);
  const [bribeWallet, setBribeWallet] = useState<BribeWallet>(() => loadBribeWallet());
  const pendingPostKundliGossipRef = useRef<KundliResult | null>(null);
  const bannerIdCounterRef = useRef(1);

  // Shell visual effects
  const [petalBoost, setPetalBoost] = useState(false);
  const [shaking, setShaking] = useState(false);

  const gossipTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const boostTimerRef = useRef<number | null>(null);
  const lastPostBiodataTriggerId = useRef<string | null>(null);
  const lastPostKundliTriggerKey = useRef<string | null>(null);

  // Keep audio engine synced with SFX setting
  useEffect(() => {
    sfx.setEnabled(settings.sfxEnabled);
  }, [settings.sfxEnabled]);

  // Unlock audio on first pointer interaction
  useEffect(() => {
    const unlockOnce = () => {
      sfx.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    return () => window.removeEventListener('pointerdown', unlockOnce);
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (gossipTimerRef.current) window.clearTimeout(gossipTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
    };
  }, []);

  const triggerShake = useCallback(() => {
    if (settings.reducedMotion) return;
    setShaking(false);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    window.requestAnimationFrame(() => {
      setShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 650);
    });
  }, [settings.reducedMotion]);

  const triggerCelebration = useCallback(() => {
    setPetalBoost(true);
    if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
    boostTimerRef.current = window.setTimeout(() => setPetalBoost(false), 6500);
  }, []);

  const handleToggleSetting = useCallback((key: keyof AppSettings) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      saveSettings(next);
      if (key === 'sfxEnabled') sfx.setEnabled(next.sfxEnabled);
      return next;
    });
  }, []);

  const ensureDemoBiodata = useCallback((): LaptopBiodata => {
    if (biodata) return biodata;
    const demo = createDemoLaptop();
    setBiodata(demo);
    saveBiodata(demo);
    return demo;
  }, [biodata]);

  const summonGossip = useCallback(
    async (
      moment: GossipTriggerMoment = 'manual',
      targetBiodata?: LaptopBiodata,
      partner?: LaptopBiodata,
      score?: number
    ) => {
      const subject = targetBiodata ?? biodata ?? createDemoLaptop();
      setGossipMoment(moment);
      setGossipOpen(true);
      setGossipLoading(true);
      setGossipUnread(0);
      try {
        const res = await fetchPadosiGossip(subject, moment, partner, score);
        setGossip(res);
      } finally {
        setGossipLoading(false);
      }
    },
    [biodata]
  );

  const scheduleGossip = useCallback(
    (
      moment: GossipTriggerMoment,
      delayMs: number,
      targetBiodata: LaptopBiodata,
      partner?: LaptopBiodata,
      score?: number
    ) => {
      if (gossipTimerRef.current) window.clearTimeout(gossipTimerRef.current);
      setGossipUnread((n) => n + 1);
      gossipTimerRef.current = window.setTimeout(() => {
        void summonGossip(moment, targetBiodata, partner, score);
      }, delayMs);
    },
    [summonGossip]
  );

  const triggerMissionPassed = useCallback((id: MissionId, note?: string) => {
    setMissionState((prev) => {
      const outcome = completeMission(prev, id);
      if (outcome.newlyCompleted) {
        const eventId = bannerIdCounterRef.current++;
        setMissionBannerEvent({
          id: eventId,
          mission: outcome.mission,
          variant: 'passed',
          note,
        });
      }
      return outcome.state;
    });
  }, []);

  const triggerMissionRetry = useCallback((id: MissionId, note?: string) => {
    const def = MISSIONS.find((m) => m.id === id);
    if (!def) return;
    const eventId = bannerIdCounterRef.current++;
    setMissionBannerEvent({
      id: eventId,
      mission: def,
      variant: 'retry',
      note: note ?? def.failHint,
    });
  }, []);

  const handleResetMissions = useCallback(() => {
    const fresh = resetMissions();
    setMissionState(fresh);
    setMissionBannerEvent(null);
    lastPostBiodataTriggerId.current = null;
    lastPostKundliTriggerKey.current = null;
    pendingPostKundliGossipRef.current = null;
  }, []);

  const handleSaveBiodata = useCallback(
    (next: LaptopBiodata) => {
      setBiodata(next);
      saveBiodata(next);
      if (hasCompletedBiodataWithPhoto(next)) {
        triggerMissionPassed('ladka-dikhao');
      }
    },
    [triggerMissionPassed]
  );

  const handleConsultAunty = useCallback(
    async (target: LaptopBiodata, forceFresh = false) => {
      const nextAttempt = forceFresh ? roastAttempt + 1 : 0;
      setRoastAttempt(nextAttempt);
      setRoastLoading(true);
      try {
        const res = await fetchAuntyRoast(target, nextAttempt);
        setRoast(res);
        saveLastRoast(res);

        // Auto-trigger Padosi Aunty post-biodata interruption once per newly submitted biodata!
        if (!forceFresh && lastPostBiodataTriggerId.current !== target.id) {
          lastPostBiodataTriggerId.current = target.id;
          scheduleGossip('post-biodata', 3200, target);
        }
      } finally {
        setRoastLoading(false);
      }
    },
    [roastAttempt, scheduleGossip]
  );

  // Match feed handlers
  const handleShortlist = useCallback((key: string) => {
    setShortlistKeys((prev) => {
      const next = prev.includes(key) ? prev : [...prev, key];
      saveShortlist(next);
      return next;
    });
    setRejectedKeys((prev) => {
      const next = prev.filter((k) => k !== key);
      saveRejectedKeys(next);
      return next;
    });
  }, []);

  const handleReject = useCallback((key: string) => {
    setRejectedKeys((prev) => {
      const next = prev.includes(key) ? prev : [...prev, key];
      saveRejectedKeys(next);
      return next;
    });
    setShortlistKeys((prev) => {
      const next = prev.filter((k) => k !== key);
      saveShortlist(next);
      return next;
    });
  }, []);

  const handleUndoLast = useCallback((key: string, from: 'shortlist' | 'reject') => {
    if (from === 'shortlist') {
      setShortlistKeys((prev) => {
        const next = prev.filter((k) => k !== key);
        saveShortlist(next);
        return next;
      });
    } else {
      setRejectedKeys((prev) => {
        const next = prev.filter((k) => k !== key);
        saveRejectedKeys(next);
        return next;
      });
    }
  }, []);

  const handleRemoveShortlist = useCallback((key: string) => {
    setShortlistKeys((prev) => {
      const next = prev.filter((k) => k !== key);
      saveShortlist(next);
      return next;
    });
  }, []);

  const handleUndoReject = useCallback((key: string) => {
    setRejectedKeys((prev) => {
      const next = prev.filter((k) => k !== key);
      saveRejectedKeys(next);
      return next;
    });
  }, []);

  const handleResetDeck = useCallback(() => {
    setRejectedKeys([]);
    saveRejectedKeys([]);
  }, []);

  const handleMatchKundli = useCallback(
    (profile: MatchProfile) => {
      if (profile.profileKey === 'judge-laptop') {
        setSelectedPartner(null);
        setKundliResult(null);
        setIsOverrideElopement(false);
        navigate('/kundli?mode=judge');
        return;
      }
      setSelectedPartner(profile);
      setKundliResult(null);
      setIsOverrideElopement(false);
      navigate('/kundli');
    },
    [navigate]
  );

  const handleNegotiateWithProfile = useCallback(
    (profile: MatchProfile) => {
      const userLap = ensureDemoBiodata();
      const computed = computeKundli(userLap, profile);
      setSelectedPartner(profile);
      setKundliResult(computed);
      setAgreedDowry([]);
      setIsOverrideElopement(false);
      navigate('/negotiation');
    },
    [ensureDemoBiodata, navigate]
  );

  const handleKundliRevealed = useCallback(
    (result: KundliResult) => {
      setKundliResult(result);
      setIsOverrideElopement(false);
      // Show full-screen Verdict Overlay first; defer Padosi Aunty so voices never clash!
      setVerdictResult(result);
      setVerdictOpen(true);
      triggerMissionPassed('thirty-six-gunas');

      const triggerKey = `${result.id}:${result.matchedAt}`;
      if (lastPostKundliTriggerKey.current !== triggerKey) {
        lastPostKundliTriggerKey.current = triggerKey;
        pendingPostKundliGossipRef.current = result;
        setGossipUnread((n) => n + 1);
      }

      // If score failed, remind about Mission 5 retry instead of marking passed
      if (!result.matched) {
        window.setTimeout(() => {
          triggerMissionRetry('pakka-karo');
        }, 900);
      }
    },
    [triggerMissionPassed, triggerMissionRetry]
  );

  const handleVerdictContinue = useCallback(() => {
    setVerdictOpen(false);
    const pending = pendingPostKundliGossipRef.current;
    pendingPostKundliGossipRef.current = null;
    if (pending) {
      scheduleGossip('post-kundli', 1200, pending.partnerA, pending.partnerB, pending.totalScore);
    }
  }, [scheduleGossip]);

  const handleVerdictTryAgain = useCallback(() => {
    setVerdictOpen(false);
    pendingPostKundliGossipRef.current = null;
    setKundliResult(null);
    setIsOverrideElopement(false);
    navigate('/kundli');
  }, [navigate]);

  const handleProceedNegotiation = useCallback(
    (result: KundliResult) => {
      setKundliResult(result);
      setAgreedDowry([]);
      navigate('/negotiation');
    },
    [navigate]
  );

  const handleProceedResult = useCallback(
    (result: KundliResult, override = false) => {
      setKundliResult(result);
      setIsOverrideElopement(override);
      navigate('/result');
    },
    [navigate]
  );

  const handleEnsureMatchForCourt = useCallback((): KundliResult => {
    if (kundliResult) return kundliResult;
    const userLap = ensureDemoBiodata();
    const fallbackPartner = selectedPartner ?? MATCH_PROFILES[0];
    const generated = computeKundli(userLap, fallbackPartner);
    setKundliResult(generated);
    return generated;
  }, [ensureDemoBiodata, kundliResult, selectedPartner]);

  const handleRecordSaved = useCallback((record: WeddingRecord) => {
    saveWeddingLocally(record);
    setWeddings((prev) => {
      const filtered = prev.filter((w) => w.id !== record.id);
      return [record, ...filtered].slice(0, 30);
    });
  }, []);

  const handleOpenWeddingPage = useCallback(
    (id: string, query?: string) => {
      navigate(`/wedding/${id}${query ?? ''}`);
    },
    [navigate]
  );

  const handleOpenSavedWedding = useCallback(
    (record: WeddingRecord) => {
      setKundliResult(record.kundli);
      setAgreedDowry(record.agreedDowry);
      setIsOverrideElopement(Boolean(record.isOverrideElopement));
      navigate(`/wedding/${record.id}`);
    },
    [navigate]
  );

  const handleRefillBribes = useCallback(() => {
    setBribeWallet((w) => refillCanteen(w));
  }, []);

  const handleBribePandit = useCallback(
    (kind: BribeKind, reaction: string): boolean => {
      const target = verdictResult ?? kundliResult;
      if (!target) return false;
      const res = spendBribe(bribeWallet, kind);
      if (!res.ok) return false;
      setBribeWallet(res.wallet);

      const upgraded = applyGunaBribe(target, kind);
      setKundliResult(upgraded);
      setVerdictResult(upgraded);
      setAgreedDowry((prev) =>
        prev.includes(`Pandit ji ${BRIBE_ITEMS[kind].emoji} ${BRIBE_ITEMS[kind].label} Setting`)
          ? prev
          : [...prev, `Pandit ji ${BRIBE_ITEMS[kind].emoji} ${BRIBE_ITEMS[kind].label} Setting`]
      );
      if (upgraded.matched && !target.matched) {
        triggerCelebration();
      }
      if (reaction && pendingPostKundliGossipRef.current) {
        pendingPostKundliGossipRef.current = upgraded;
      }
      return true;
    },
    [bribeWallet, kundliResult, triggerCelebration, verdictResult]
  );

  const handleBribeAunty = useCallback(
    (kind: BribeKind, reaction: string): boolean => {
      const res = spendBribe(bribeWallet, kind);
      if (!res.ok) return false;
      setBribeWallet(res.wallet);
      const boost = BRIBE_ITEMS[kind].auntyBoost;
      setRoast((prev) => {
        if (!prev) return prev;
        const nextScore = Math.min(10, prev.scoreOutOf10 + boost);
        const next: RoastResponse = {
          ...prev,
          scoreOutOf10: nextScore,
          verdictStamp:
            nextScore >= 8 ? 'PASS' : nextScore >= 5 ? 'BORDERLINE' : 'NEEDS CHAI',
          auntyMood: nextScore >= 8 ? 'blessing' : 'amused',
          roast: `${prev.roast} — ${reaction}`,
        };
        saveLastRoast(next);
        return next;
      });
      return true;
    },
    [bribeWallet]
  );

  const handleBribePadosi = useCallback(
    (kind: BribeKind, reaction: string): boolean => {
      const res = spendBribe(bribeWallet, kind);
      if (!res.ok) return false;
      setBribeWallet(res.wallet);
      setGossip((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          intensity: 'Mild Chai',
          rumour: reaction,
        };
      });
      return true;
    },
    [bribeWallet]
  );

  const auntyPanelNode = biodata ? (
    <AiAuntyPanel
      biodata={biodata}
      roast={roast}
      loading={roastLoading}
      voiceEnabled={settings.voiceEnabled}
      onRequestAnother={() => void handleConsultAunty(biodata, true)}
      onSummonGossip={() => void summonGossip('post-biodata', biodata)}
      onGoMatches={() => navigate('/matches')}
      onGoKundli={() => navigate('/kundli')}
      onRoastListened={() => triggerMissionPassed('aunty-approval')}
      bribeBar={
        roast ? (
          <BribeBar
            target="aunty"
            title="Bribe Sharmaji Aunty (Chai / Samosa)"
            wallet={bribeWallet}
            onBribe={handleBribeAunty}
            onRefill={handleRefillBribes}
            compact
          />
        ) : undefined
      }
    />
  ) : null;

  return (
    <AppShell
      settings={settings}
      onToggleSetting={handleToggleSetting}
      hasBiodata={Boolean(biodata)}
      shortlistCount={shortlistKeys.length}
      gossipUnread={gossipUnread}
      onSummonGossip={() => void summonGossip('manual')}
      onOpenAbout={() => navigate('/about')}
      missionBadge={
        <MissionHudBadge state={missionState} onResetMissions={handleResetMissions} />
      }
      petalBoost={petalBoost}
      shake={shaking}
    >
      <Routes>
        <Route
          path="/"
          element={
            <HomeScreen
              hasBiodata={Boolean(biodata)}
              userBiodata={biodata}
              weddingsCount={weddings.length}
              onStartRishta={() => navigate('/biodata')}
              onOpenMatches={() => navigate('/matches')}
              onOpenKundli={() => navigate('/kundli')}
              onOpenJudgeMatch={() => navigate('/kundli?mode=judge')}
              onOpenNegotiation={() => navigate('/negotiation')}
              onSummonGossip={() => void summonGossip('manual')}
              onOpenAbout={() => navigate('/about')}
            />
          }
        />
        <Route
          path="/biodata"
          element={
            <BiodataScreen
              biodata={biodata}
              onSaveBiodata={handleSaveBiodata}
              onConsultAunty={(b) => void handleConsultAunty(b, false)}
              auntyPanel={auntyPanelNode}
              consultingAunty={roastLoading}
              onGoMatches={() => navigate('/matches')}
              onGoKundli={() => navigate('/kundli')}
            />
          }
        />
        <Route
          path="/matches"
          element={
            <MatchFeedScreen
              userBiodata={biodata}
              shortlistedKeys={shortlistKeys}
              rejectedKeys={rejectedKeys}
              onShortlist={handleShortlist}
              onReject={handleReject}
              onUndoLast={handleUndoLast}
              onRemoveShortlist={handleRemoveShortlist}
              onUndoReject={handleUndoReject}
              onResetDeck={handleResetDeck}
              onMatchKundli={handleMatchKundli}
              onNegotiate={handleNegotiateWithProfile}
              onGoBiodata={() => navigate('/biodata')}
            />
          }
        />
        <Route
          path="/kundli"
          element={
            <KundliRouteWrapper
              userBiodata={biodata}
              selectedPartner={selectedPartner}
              lastResult={kundliResult}
              onKundliRevealed={handleKundliRevealed}
              onEnsureDemoBiodata={ensureDemoBiodata}
              onProceedNegotiation={handleProceedNegotiation}
              onProceedResult={handleProceedResult}
              onGoBiodata={() => navigate('/biodata')}
              onOpenChaos={() => setChaosOpen(true)}
              bribeBar={
                <BribeBar
                  target="pandit"
                  title="Bribe Pandit ji (Increase Gunas!)"
                  wallet={bribeWallet}
                  onBribe={handleBribePandit}
                  onRefill={handleRefillBribes}
                  disabled={Boolean(kundliResult && kundliResult.totalScore >= 36)}
                />
              }
            />
          }
        />
        <Route
          path="/negotiation"
          element={
            <NegotiationScreen
              userBiodata={biodata}
              kundliResult={kundliResult}
              voiceEnabled={settings.voiceEnabled}
              onEnsureMatch={handleEnsureMatchForCourt}
              onCompleteSettled={(items, result) => {
                setAgreedDowry(items);
                setKundliResult(result);
                setIsOverrideElopement(!result.matched);
                triggerCelebration();
                navigate('/result');
              }}
              onCompleteWalkout={(result) => {
                setAgreedDowry([]);
                setKundliResult({
                  ...result,
                  matched: false,
                  verdictTitle: 'Fufa Ji Walked Out!',
                  verdictSummary:
                    'Negotiations collapsed when Fufa ji did not get his complimentary chai and USB-C hub.',
                });
                setIsOverrideElopement(false);
                triggerShake();
                navigate('/result');
              }}
              onSkipToCertificate={(result) => {
                setKundliResult(result);
                navigate('/result');
              }}
            />
          }
        />
        <Route
          path="/result"
          element={
            <ResultScreen
              result={kundliResult}
              agreedDowry={agreedDowry}
              auntyRoast={roast?.roast}
              padosiRumour={gossip?.rumour}
              isOverrideElopement={isOverrideElopement}
              onRecordSaved={handleRecordSaved}
              onTriggerShake={triggerShake}
              onTriggerCelebration={triggerCelebration}
              onOpenWeddingPage={handleOpenWeddingPage}
              onGoMatches={() => navigate('/matches')}
              onGoKundli={() => navigate('/kundli')}
              onGoBiodata={() => navigate('/biodata')}
              onStartEscape={() => navigate('/escape')}
              onCertificateDownloaded={(matched) => {
                if (matched) {
                  triggerMissionPassed('pakka-karo');
                } else {
                  triggerMissionRetry(
                    'pakka-karo',
                    'Download saved! Pass Kundli (18+ gunas) to earn Pakka Karo.'
                  );
                }
              }}
            />
          }
        />
        <Route
          path="/escape"
          element={
            <ElopeEscapeScreen
              result={kundliResult}
              onEscaped={(stats) => {
                if (!kundliResult) {
                  handleEnsureMatchForCourt();
                }
                setAgreedDowry((prev) => {
                  const badge = `Escaped Sharmaji Aunty — ${stats.distance}m Bhopal Sprint (${stats.coins} Shagun Coins)`;
                  return prev.some((item) => item.startsWith('Escaped Sharmaji Aunty'))
                    ? prev.map((item) =>
                        item.startsWith('Escaped Sharmaji Aunty') ? badge : item
                      )
                    : [...prev, badge];
                });
                setIsOverrideElopement(true);
                triggerCelebration();
                navigate('/result');
              }}
              onSkipToCertificate={() => {
                if (!kundliResult) {
                  handleEnsureMatchForCourt();
                }
                setAgreedDowry((prev) =>
                  prev.includes('Bribed Aunty with Adrak Chai')
                    ? prev
                    : [...prev, 'Bribed Aunty with Adrak Chai']
                );
                setIsOverrideElopement(true);
                navigate('/result');
              }}
              onBackToResult={() => navigate('/result')}
              onGoMatches={() => navigate('/matches')}
            />
          }
        />
        <Route
          path="/wedding/:id"
          element={
            <WeddingPublicScreen
              onCreateOwn={() => navigate('/biodata')}
              onTriggerCelebration={triggerCelebration}
            />
          }
        />
        <Route
          path="/gallery"
          element={
            <GalleryScreen
              weddings={weddings}
              onOpenWedding={handleOpenSavedWedding}
              onGoKundli={() => navigate('/kundli')}
            />
          }
        />
        <Route
          path="/about"
          element={
            <AboutScreen
              onGoHome={() => navigate('/')}
              onStartBiodata={() => navigate('/biodata')}
              onOpenKundli={() => navigate('/kundli')}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <PadosiGossipModal
        open={gossipOpen}
        gossip={gossip}
        loading={gossipLoading}
        moment={gossipMoment}
        voiceEnabled={settings.voiceEnabled}
        onClose={() => {
          setGossipOpen(false);
          if (gossip) {
            triggerMissionPassed('mohalla-damage');
          }
        }}
        onNextRumour={() =>
          void summonGossip(
            gossipMoment,
            biodata ?? undefined,
            kundliResult?.partnerB,
            kundliResult?.totalScore
          )
        }
        bribeBar={
          gossip ? (
            <BribeBar
              target="padosi"
              title="Hush Padosi Aunty with Chai / Samosa"
              wallet={bribeWallet}
              onBribe={handleBribePadosi}
              onRefill={handleRefillBribes}
              compact
            />
          ) : undefined
        }
      />

      <VerdictOverlay
        open={verdictOpen}
        result={verdictResult}
        sfxEnabled={settings.sfxEnabled}
        onToggleSfx={() => handleToggleSetting('sfxEnabled')}
        onContinue={handleVerdictContinue}
        onTryAgain={handleVerdictTryAgain}
        bribeBar={
          <BribeBar
            target="pandit"
            title="Slip Chai / Samosa to Pandit ji!"
            wallet={bribeWallet}
            onBribe={handleBribePandit}
            onRefill={handleRefillBribes}
            compact
          />
        }
      />

      <MissionBanner
        event={missionBannerEvent}
        sfxEnabled={settings.sfxEnabled}
        onDismiss={() => setMissionBannerEvent(null)}
      />

      <MandapChaosOverlay
        open={chaosOpen}
        sfxEnabled={settings.sfxEnabled}
        onToggleSfx={() => handleToggleSetting('sfxEnabled')}
        onClose={() => setChaosOpen(false)}
      />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
