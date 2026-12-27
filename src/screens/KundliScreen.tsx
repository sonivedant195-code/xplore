import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  Award,
  Crown,
  Flame,
  Gavel,
  HeartHandshake,
  Laptop,
  QrCode,
  RefreshCw,
  ScrollText,
  Sparkles,
  UserPlus,
  Zap,
} from 'lucide-react';
import type { KundliResult, LaptopBiodata, MatchProfile } from '@/types/rishta';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { computeKundli } from '@/lib/kundli';
import { sfx } from '@/lib/audio';
import { ProfileArt } from '@/components/ui/ProfileArt';
import { Win98Window } from '@/components/ui/Win98Window';
import { ShubhLabhHeader } from '@/components/ui/SvgMotifs';
import { RoomLobby } from '@/components/kundli/RoomLobby';
import { JudgeLaptopForm } from '@/components/kundli/JudgeLaptopForm';
import { ChakraReveal } from '@/components/kundli/ChakraReveal';
import { GunaBreakdown } from '@/components/kundli/GunaBreakdown';
import { OwnerIcebreaker } from '@/components/kundli/OwnerIcebreaker';
import { DoNotPressButton } from '@/components/chaos/DoNotPressButton';

type KundliMode = 'quick' | 'room' | 'judge';

interface KundliScreenProps {
  userBiodata: LaptopBiodata | null;
  initialPartner: MatchProfile | null;
  lastResult: KundliResult | null;
  initialMode?: KundliMode;
  initialRoomCode?: string;
  initialHostPayload?: LaptopBiodata | null;
  onKundliRevealed: (result: KundliResult) => void;
  onEnsureDemoBiodata: () => LaptopBiodata;
  onProceedNegotiation: (result: KundliResult) => void;
  onProceedResult: (result: KundliResult, override?: boolean) => void;
  onGoBiodata: () => void;
  bribeBar?: React.ReactNode;
  onOpenChaos?: () => void;
}

export const KundliScreen: React.FC<KundliScreenProps> = ({
  userBiodata,
  initialPartner,
  lastResult,
  initialMode,
  initialRoomCode,
  initialHostPayload,
  onKundliRevealed,
  onEnsureDemoBiodata,
  onProceedNegotiation,
  onProceedResult,
  onGoBiodata,
  bribeBar,
  onOpenChaos,
}) => {
  const [mode, setMode] = useState<KundliMode>(
    initialRoomCode ? 'room' : initialMode ?? 'quick'
  );
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    initialPartner?.id ?? MATCH_PROFILES[0]?.id ?? ''
  );
  const [activeResult, setActiveResult] = useState<KundliResult | null>(
    initialRoomCode ? null : lastResult
  );
  const [isRevealing, setIsRevealing] = useState<boolean>(false);
  const [showBreakdown, setShowBreakdown] = useState<boolean>(Boolean(lastResult && !initialRoomCode));

  const revealAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialRoomCode) {
      setMode('room');
    } else if (initialMode) {
      setMode(initialMode);
    }
  }, [initialRoomCode, initialMode]);

  useEffect(() => {
    if (initialPartner?.id) {
      setSelectedProfileId(initialPartner.id);
    }
  }, [initialPartner?.id]);

  // Keep activeResult synced when a Pandit ji chai/samosa bribe updates the score externally
  useEffect(() => {
    if (lastResult && activeResult && lastResult.id === activeResult.id) {
      setActiveResult(lastResult);
    }
  }, [lastResult, activeResult]);

  const scrollToStage = () => {
    window.setTimeout(() => {
      revealAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const getUsableBiodata = (): LaptopBiodata => {
    if (userBiodata) return userBiodata;
    return onEnsureDemoBiodata();
  };

  const launchReveal = (result: KundliResult) => {
    setActiveResult(result);
    setShowBreakdown(false);
    setIsRevealing(true);
    scrollToStage();
  };

  const handleQuickMatch = (partner?: MatchProfile) => {
    const target = partner ?? MATCH_PROFILES.find((p) => p.id === selectedProfileId) ?? MATCH_PROFILES[0];
    if (!target) return;
    sfx.unlock();
    sfx.playClick();
    const myLaptop = getUsableBiodata();
    const result = computeKundli(myLaptop, target);
    launchReveal(result);
  };

  const handleJudgeSubmit = (judgePartner: LaptopBiodata) => {
    const myLaptop = getUsableBiodata();
    const result = computeKundli(myLaptop, judgePartner);
    launchReveal(result);
  };

  const handleRoomReady = (roomResult: KundliResult) => {
    launchReveal(roomResult);
  };

  const handleRevealComplete = () => {
    setIsRevealing(false);
    setShowBreakdown(true);
    if (activeResult) {
      onKundliRevealed(activeResult);
    }
  };

  const handlePickAnother = () => {
    sfx.playClick();
    setShowBreakdown(false);
    setIsRevealing(false);
    setActiveResult(null);
  };

  const selectedProfile =
    MATCH_PROFILES.find((p) => p.id === selectedProfileId) ?? MATCH_PROFILES[0];

  const effectiveRoomBiodata: LaptopBiodata =
    userBiodata ??
    ({
      id: 'demo-chintu-dell-temp',
      name: 'Chintu Dell Inspiron',
      gotra: 'Windows',
      formFactor: 'Laptop',
      ageYears: 4,
      hobbies: ['Hoarding 64 Chrome tabs', 'Refusing software updates'],
      biggestFlaw: 'Screams like an Indigo flight when Chrome opens',
      expectation: 'Charger-sharing soulmate with long cable',
      tagline: '4 years old, still praying before reboot.',
      cpuCores: 8,
      ramGb: 8,
      storageGb: 512,
      screenSize: '15.6-inch HD',
      batteryLevel: 41,
      batteryCharging: false,
      batterySupported: true,
      photoDataUrl: null,
      photoPreset: 'chintu-dell',
      photoIsLiveCapture: false,
      photoConsentPublic: false,
      frameSticker: 'sehra',
      createdAt: new Date().toISOString(),
      source: 'user',
    } satisfies LaptopBiodata);

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-5 pt-4 sm:pt-6 pb-8 space-y-6">
      {/* Page Hero Banner */}
      <div className="patrika-card patrika-grain p-4 sm:p-6 text-center space-y-2">
        <ShubhLabhHeader />
        <div className="inline-flex items-center gap-2 bg-maroon text-gold border border-gold px-3 py-0.5 font-exe text-sm tracking-widest uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          <span>KUNDLI_MILAN.EXE • 36-GUNA MATCHING</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl text-maroon leading-tight">
          Ashtakoota Milan Engine
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-maroon-soft max-w-2xl mx-auto">
          Match your laptop against 12 dramatic rishtas, sync live with a friend&apos;s laptop via QR, or put a Hackathon Judge&apos;s MacBook on the mandap!
        </p>
      </div>

      {/* Missing Biodata Friendly Helper */}
      {!userBiodata && (
        <Win98Window
          title="BIODATA_MISSING.EXE — Friendly Warning"
          variant="maroon"
          icon={<UserPlus className="h-4 w-4 text-gold" />}
          className="w-full"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-cream p-3 sm:p-4 border border-gold-antique/40">
            <div className="space-y-0.5">
              <p className="font-bold text-sm sm:text-base text-maroon">
                Abhi tak apni laptop ki kundli nahi bani? No tension!
              </p>
              <p className="text-xs sm:text-sm text-maroon-soft">
                Create your custom biodata in 30 seconds or instantly load our stage-ready default laptop.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onGoBiodata();
                }}
                className="win98-button px-3 py-2 text-sm sm:text-base min-h-[42px]"
              >
                Create My Biodata
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.unlock();
                  sfx.playWin98Ding();
                  onEnsureDemoBiodata();
                }}
                className="btn-gold px-4 py-2 text-xs sm:text-sm min-h-[42px] inline-flex items-center gap-1.5"
              >
                <Laptop className="h-4 w-4" />
                <span>Use Default Laptop (Chintu Dell)</span>
              </button>
            </div>
          </div>
        </Win98Window>
      )}

      {/* Anchor for reveal stage */}
      <div ref={revealAnchorRef} className="scroll-mt-4" />

      {/* Active Reveal Animation */}
      {isRevealing && activeResult && (
        <ChakraReveal
          key={`${activeResult.id}-${activeResult.matchedAt}`}
          result={activeResult}
          onComplete={handleRevealComplete}
        />
      )}

      {/* Full Revealed Guna Breakdown + Prominent CTAs */}
      {!isRevealing && showBreakdown && activeResult && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Action Strip Above Breakdown */}
          <div className="win98-surface p-3 sm:p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-win98-dark pb-2">
              <span className="font-exe text-base sm:text-lg text-maroon flex items-center gap-2">
                {activeResult.matched ? (
                  <HeartHandshake className="h-5 w-5 text-emerald-700" />
                ) : (
                  <AlertOctagon className="h-5 w-5 text-red-700" />
                )}
                <span>
                  {activeResult.matched
                    ? `SHUBH VIVAH! ${activeResult.totalScore}/36 Gunas — Next Steps`
                    : `DOSHA DETECTED! ${activeResult.totalScore}/36 Gunas — Damage Control`}
                </span>
              </span>
              <button
                type="button"
                onClick={handlePickAnother}
                className="win98-button px-3 py-1 text-sm flex items-center gap-1"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Pick Another Laptop</span>
              </button>
            </div>

            {activeResult.matched ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onProceedNegotiation(activeResult);
                  }}
                  className="btn-shaadi px-4 py-3 text-sm sm:text-base min-h-[48px] flex items-center justify-center gap-2"
                >
                  <Gavel className="h-4 w-4 text-gold shrink-0" />
                  <span>Proceed to Family Negotiation (Dowry Talks)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onProceedResult(activeResult);
                  }}
                  className="btn-gold px-4 py-3 text-sm sm:text-base min-h-[48px] flex items-center justify-center gap-2"
                >
                  <ScrollText className="h-4 w-4 shrink-0" />
                  <span>Generate Rishta Certificate + QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onProceedResult(activeResult);
                  }}
                  className="btn-teal px-4 py-3 text-sm sm:text-base min-h-[48px] flex items-center justify-center gap-2"
                >
                  <Award className="h-4 w-4 text-gold shrink-0" />
                  <span>View Wedding Result</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playWin98Error();
                    onProceedResult(activeResult, false);
                  }}
                  className="bg-win98-bsod hover:bg-blue-800 text-white border-2 border-gold px-4 py-3 font-exe text-base sm:text-lg min-h-[48px] flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <AlertOctagon className="h-5 w-5 text-gold shrink-0" />
                  <span>Open Dramatic Rejection Screen (BSOD)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onProceedNegotiation(activeResult);
                  }}
                  className="btn-gold px-4 py-3 text-sm sm:text-base min-h-[48px] flex items-center justify-center gap-2"
                >
                  <Flame className="h-4 w-4 text-sindoor shrink-0" />
                  <span>Try Negotiating Anyway (Risky!)</span>
                </button>
                <button
                  type="button"
                  onClick={handlePickAnother}
                  className="win98-button px-4 py-3 text-base min-h-[48px] flex items-center justify-center gap-2"
                >
                  <RefreshCw className="h-4 w-4 shrink-0" />
                  <span>Pick Another Laptop</span>
                </button>
              </div>
            )}
          </div>

          {/* Chai & Samosa Pandit ji Bribe Strip */}
          {bribeBar}

          {/* 8-Row Ashtakoota Patrika Ledger */}
          <GunaBreakdown result={activeResult} />

          {/* Optional Owner-to-Owner Chai-Date Icebreaker */}
          <OwnerIcebreaker
            key={`${activeResult.id}-${activeResult.matchedAt}-icebreaker`}
            result={activeResult}
            onProceedNegotiation={() => onProceedNegotiation(activeResult)}
          />

          {/* Dramatic Post-Kundli Chaos Button */}
          {onOpenChaos && (
            <div className="pt-4 pb-2 flex flex-col items-center gap-2 text-center">
              <p className="font-exe text-sm tracking-widest uppercase text-gold-pale/80">
                Everything going too smoothly?
              </p>
              <DoNotPressButton onTrigger={onOpenChaos} />
            </div>
          )}
        </motion.div>
      )}

      {/* Mode Switcher Tabs (Always reachable when not animating) */}
      {!isRevealing && (
        <div className="space-y-4">
          {showBreakdown && activeResult && (
            <div className="flex items-center gap-3 pt-2">
              <div className="h-px flex-1 bg-gold/40" />
              <span className="font-exe text-sm sm:text-base tracking-widest text-gold uppercase">
                Or Run Another Kundli Match
              </span>
              <div className="h-px flex-1 bg-gold/40" />
            </div>
          )}

          {/* 3 Crisp Mode Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'quick',
                  label: 'Quick Match (12 Rishtas)',
                  short: 'Quick Match',
                  icon: <Zap className="h-4 w-4 shrink-0" />,
                },
                {
                  id: 'room',
                  label: 'Two-Laptop Room (QR / Code)',
                  short: 'Two-Laptop Room',
                  icon: <QrCode className="h-4 w-4 shrink-0" />,
                },
                {
                  id: 'judge',
                  label: "Judge's Laptop (20s Demo)",
                  short: "Judge's Laptop",
                  icon: <Crown className="h-4 w-4 shrink-0" />,
                },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setMode(t.id);
                }}
                className={`min-h-[48px] px-4 py-2.5 font-exe text-base sm:text-lg border-2 flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  mode === t.id
                    ? 'bg-gradient-to-r from-rani to-rani-deep text-cream border-gold shadow-rani-glow'
                    : 'win98-button border-win98-shadow text-maroon hover:bg-gold-pale/60'
                }`}
              >
                {t.icon}
                <span className="hidden md:inline">{t.label}</span>
                <span className="md:hidden">{t.short}</span>
              </button>
            ))}
          </div>

          {/* MODE 1: QUICK MATCH */}
          {mode === 'quick' && (
            <div className="space-y-4">
              {/* Selected Match Action Bar */}
              {selectedProfile && (
                <div className="patrika-card p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-14 border-2 border-gold overflow-hidden shrink-0 bg-cream-warm">
                      <ProfileArt
                        profileKey={selectedProfile.profileKey}
                        imageUrl={selectedProfile.imageUrl}
                        photoDataUrl={selectedProfile.photoDataUrl}
                        name={selectedProfile.name}
                        gotra={selectedProfile.gotra}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-exe text-xs uppercase text-rani-deep tracking-wider">
                        Selected Rishta Partner
                      </p>
                      <p className="font-display text-lg sm:text-2xl text-maroon leading-tight truncate">
                        {selectedProfile.name}
                      </p>
                      <p className="text-xs text-maroon-soft truncate">
                        {selectedProfile.gotra} • {selectedProfile.ramGb}GB RAM • {selectedProfile.city}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickMatch(selectedProfile)}
                    className="btn-shaadi px-5 py-3 text-base sm:text-lg min-h-[48px] flex items-center justify-center gap-2 shrink-0"
                  >
                    <Sparkles className="h-5 w-5 text-gold" />
                    <span>Match Kundli Now!</span>
                  </button>
                </div>
              )}

              {/* 12 Match Profile Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {MATCH_PROFILES.map((profile) => {
                  const isSelected = profile.id === selectedProfile?.id;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setSelectedProfileId(profile.id);
                      }}
                      className={`text-left group patrika-card p-3 flex flex-col gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'ring-4 ring-gold border-rani -translate-y-0.5'
                          : 'hover:-translate-y-0.5 hover:border-rani'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-16 h-20 border-2 border-gold bg-cream-warm overflow-hidden shrink-0">
                          <ProfileArt
                            profileKey={profile.profileKey}
                            imageUrl={profile.imageUrl}
                            photoDataUrl={profile.photoDataUrl}
                            name={profile.name}
                            gotra={profile.gotra}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-1">
                            <h3 className="font-display text-lg text-maroon leading-tight line-clamp-1">
                              {profile.name}
                            </h3>
                            {isSelected && (
                              <span className="bg-rani text-cream font-exe text-[10px] px-1.5 py-0.5 border border-gold shrink-0">
                                PICKED
                              </span>
                            )}
                          </div>
                          <p className="font-exe text-xs text-winteal-dark uppercase">
                            {profile.gotra} • {profile.city}
                          </p>
                          <div className="flex flex-wrap gap-1 text-[10px] font-semibold">
                            <span className="bg-cream-warm border border-gold-antique/30 px-1.5 py-0.5 text-maroon">
                              {profile.ramGb}GB RAM
                            </span>
                            <span className="bg-cream-warm border border-gold-antique/30 px-1.5 py-0.5 text-maroon">
                              {profile.batteryLevel}% Bat
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="font-aunty text-xs text-maroon-soft line-clamp-2 flex-1">
                        &ldquo;{profile.tagline}&rdquo;
                      </p>
                      <div className="flex items-center justify-between pt-1 border-t border-dashed border-gold-antique/35 text-[11px] font-exe text-maroon">
                        <span className="truncate">{profile.dowryAsk.split('+')[0].trim()}</span>
                        <span className="text-rani-deep font-bold shrink-0">SELECT →</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MODE 2: TWO-LAPTOP ROOM SYNC */}
          {mode === 'room' && (
            <RoomLobby
              userBiodata={effectiveRoomBiodata}
              initialRoomCode={initialRoomCode}
              initialHostPayload={initialHostPayload}
              onRoomReady={handleRoomReady}
            />
          )}

          {/* MODE 3: JUDGE'S LAPTOP */}
          {mode === 'judge' && <JudgeLaptopForm onSubmitPartner={handleJudgeSubmit} />}
        </div>
      )}
    </div>
  );
};
