import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  BatteryCharging,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Cpu,
  Gavel,
  HardDrive,
  Heart,
  MapPin,
  MemoryStick,
  Monitor,
  Sparkles,
  Users,
} from 'lucide-react';
import type { LaptopBiodata, MatchProfile } from '@/types/rishta';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import { ProfileArt } from '@/components/ui/ProfileArt';

export interface MatchDetailModalProps {
  profile: MatchProfile | null;
  userBiodata: LaptopBiodata | null;
  compatibilityScore: number;
  isShortlisted: boolean;
  onClose: () => void;
  onMatchKundli: (profile: MatchProfile) => void;
  onNegotiate: (profile: MatchProfile) => void;
  onToggleShortlist: (profile: MatchProfile) => void;
}

function normalizeScore(score: number): { percent: number; gunas: number } {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  if (safe <= 36) {
    return {
      gunas: Math.round(safe),
      percent: Math.min(100, Math.round((safe / 36) * 100)),
    };
  }
  const pct = Math.min(100, Math.round(safe));
  return {
    percent: pct,
    gunas: Math.round((pct / 100) * 36),
  };
}

export const MatchDetailModal: React.FC<MatchDetailModalProps> = ({
  profile,
  userBiodata,
  compatibilityScore,
  isShortlisted,
  onClose,
  onMatchKundli,
  onNegotiate,
  onToggleShortlist,
}) => {
  useEffect(() => {
    if (!profile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sfx.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [profile, onClose]);

  const { percent, gunas } = normalizeScore(compatibilityScore);

  return (
    <AnimatePresence>
      {profile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-detail-heading"
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              sfx.playClick();
              onClose();
            }}
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col"
          >
            <Win98Window
              title={`FULL_PATRIKA • ${profile.name.toUpperCase()}.EXE`}
              variant="maroon"
              badge={`${gunas}/36 GUNAS`}
              onClose={onClose}
              className="w-full max-h-[88vh] flex flex-col"
              bodyClassName="p-0 overflow-y-auto flex-1"
              footer={
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-exe text-win98-shadow">
                  <span>Gotra: {profile.gotra} • {profile.formFactor}</span>
                  <span>Compatibility Estimate: {percent}% ({gunas}/36)</span>
                </div>
              }
            >
              <div className="patrika-card patrika-grain p-4 sm:p-6 space-y-4">
                {/* Top profile hero */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-4 border-b-2 border-dashed border-gold-antique/40">
                  <OrnateFrame
                    size="sm"
                    sticker={profile.frameSticker}
                    label={`${profile.ageYears} Yrs Old`}
                  >
                    <ProfileArt
                      profileKey={profile.profileKey}
                      imageUrl={profile.imageUrl}
                      photoDataUrl={profile.photoDataUrl}
                      name={profile.name}
                      gotra={profile.gotra}
                      className="w-full h-full"
                    />
                  </OrnateFrame>

                  <div className="flex-1 text-center sm:text-left min-w-0">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mb-1">
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: profile.accentColor }}
                      >
                        {profile.gotra}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gold/30 text-maroon-deep border border-gold-rich/50">
                        {profile.formFactor}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-exe bg-emerald-100 text-emerald-900 border border-emerald-500/40">
                        {percent}% MATCH ({gunas}/36)
                      </span>
                    </div>

                    <h2
                      id="match-detail-heading"
                      className="font-display text-3xl text-maroon leading-tight"
                    >
                      {profile.name}
                    </h2>
                    <p className="inline-flex items-center gap-1 text-sm text-maroon/80 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-rani" />
                      {profile.city}
                    </p>
                    <p className="text-xs sm:text-sm text-maroon-deep font-medium mt-1">
                      {profile.occupation}
                    </p>
                    <p className="font-aunty text-sm text-sindoor mt-2 bg-white/75 border border-gold-rich/40 rounded px-3 py-1.5">
                      “{profile.auntyOneLiner}”
                    </p>
                  </div>
                </div>

                {/* Quick comparison with user's laptop */}
                {userBiodata && (
                  <div className="rounded-lg bg-winteal/10 border border-winteal/40 p-3">
                    <p className="font-exe text-sm uppercase tracking-wider text-winteal-dark mb-1.5 flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      Jodi Snapshot: {userBiodata.name} × {profile.name}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-maroon-deep">
                      <div className="bg-white/80 rounded px-2 py-1 border border-winteal/20">
                        <span className="text-[10px] uppercase text-maroon/65 block">Gotra Match</span>
                        <strong>
                          {userBiodata.gotra === profile.gotra
                            ? 'Same Gotra!'
                            : 'Inter-Gotra'}
                        </strong>
                      </div>
                      <div className="bg-white/80 rounded px-2 py-1 border border-winteal/20">
                        <span className="text-[10px] uppercase text-maroon/65 block">Combined RAM</span>
                        <strong>{userBiodata.ramGb + profile.ramGb} GB</strong>
                      </div>
                      <div className="bg-white/80 rounded px-2 py-1 border border-winteal/20">
                        <span className="text-[10px] uppercase text-maroon/65 block">Age Gap</span>
                        <strong>{Math.abs(userBiodata.ageYears - profile.ageYears)} Yrs</strong>
                      </div>
                      <div className="bg-white/80 rounded px-2 py-1 border border-winteal/20">
                        <span className="text-[10px] uppercase text-maroon/65 block">Battery Synergy</span>
                        <strong>
                          {userBiodata.batteryLevel + profile.batteryLevel >= 120
                            ? 'Strong'
                            : 'Pack Charger!'}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Hardware specs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div className="bg-white/85 rounded-md border border-gold-antique/30 p-2.5 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-rani shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase text-maroon/65 block">Processor</span>
                      <strong>{profile.cpuCores} Cores</strong>
                    </div>
                  </div>
                  <div className="bg-white/85 rounded-md border border-gold-antique/30 p-2.5 flex items-center gap-2">
                    <MemoryStick className="w-4 h-4 text-winteal shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase text-maroon/65 block">Memory</span>
                      <strong>{profile.ramGb} GB RAM</strong>
                    </div>
                  </div>
                  <div className="bg-white/85 rounded-md border border-gold-antique/30 p-2.5 flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-maroon shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase text-maroon/65 block">Storage</span>
                      <strong>{profile.storageGb} GB</strong>
                    </div>
                  </div>
                  <div className="bg-white/85 rounded-md border border-gold-antique/30 p-2.5 flex items-center gap-2">
                    <BatteryCharging className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase text-maroon/65 block">Battery</span>
                      <strong>
                        {profile.batteryLevel}% {profile.batteryCharging ? '(Charging)' : ''}
                      </strong>
                    </div>
                  </div>
                  <div className="col-span-2 bg-white/85 rounded-md border border-gold-antique/30 p-2.5 flex items-center gap-2">
                    <Monitor className="w-4 h-4 text-gold-antique shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase text-maroon/65 block">Display</span>
                      <strong className="truncate block">{profile.screenSize}</strong>
                    </div>
                  </div>
                </div>

                {/* Salary / Family / Expectations */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-maroon-deep">
                  <div className="rounded-md bg-white/75 border border-maroon/15 p-3 space-y-2">
                    <div>
                      <span className="font-bold uppercase text-[10px] text-maroon tracking-wide block">
                        Salary in Cycles
                      </span>
                      <p>{profile.salaryInCycles}</p>
                    </div>
                    <div>
                      <span className="font-bold uppercase text-[10px] text-maroon tracking-wide block">
                        Family Background
                      </span>
                      <p className="text-maroon/85 leading-relaxed">{profile.familyBackground}</p>
                    </div>
                  </div>

                  <div className="rounded-md bg-white/75 border border-maroon/15 p-3 space-y-2">
                    <div>
                      <span className="font-bold uppercase text-[10px] text-maroon tracking-wide block">
                        Looking For
                      </span>
                      <p className="text-maroon/85 leading-relaxed">{profile.expectation}</p>
                    </div>
                    <div>
                      <span className="font-bold uppercase text-[10px] text-sindoor tracking-wide block">
                        Biggest Flaw
                      </span>
                      <p className="text-maroon-deep leading-relaxed">{profile.biggestFlaw}</p>
                    </div>
                  </div>
                </div>

                {/* Flags */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-md bg-emerald-50 border border-emerald-400/50 p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-900 mb-1.5 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Green Flags
                    </p>
                    <ul className="space-y-1 text-xs text-emerald-950 list-disc pl-4">
                      {profile.greenFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-md bg-rose-50 border border-rose-400/50 p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-sindoor mb-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4" />
                      Red Flags
                    </p>
                    <ul className="space-y-1 text-xs text-maroon-deep list-disc pl-4">
                      {profile.redFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Hobbies & Dowry ask */}
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {profile.hobbies.map((hobby) => (
                      <span
                        key={hobby}
                        className="px-2.5 py-1 rounded-full bg-maroon/10 text-maroon text-[11px] font-medium"
                      >
                        {hobby}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-lg bg-gradient-to-r from-gold/35 via-gold-pale/80 to-gold/35 border-2 border-gold-rich p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-exe text-sm uppercase tracking-wider text-maroon flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Satirical Dowry / Shagun Ask
                      </span>
                      <p className="font-bold text-sm text-maroon-deep mt-0.5">
                        {profile.dowryAsk}
                      </p>
                    </div>
                    {profile.dowryNote && (
                      <span className="text-[11px] italic text-maroon/80 sm:text-right max-w-[200px]">
                        Note: {profile.dowryNote}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="pt-2 border-t-2 border-dashed border-gold-antique/40 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onMatchKundli(profile);
                    }}
                    className="btn-shaadi rounded-md px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                    Match Kundli (36 Gunas)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onNegotiate(profile);
                    }}
                    className="btn-gold rounded-md px-4 py-2.5 text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Gavel className="w-4 h-4" />
                    Start Dowry Negotiation
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isShortlisted) {
                        sfx.playSadReject();
                      } else {
                        sfx.playExcitedAccept();
                      }
                      onToggleShortlist(profile);
                    }}
                    className="btn-teal rounded-md px-4 py-2 text-sm inline-flex items-center justify-center gap-2"
                  >
                    {isShortlisted ? (
                      <>
                        <BookmarkCheck className="w-4 h-4 text-gold" />
                        Shortlisted (Remove)
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" />
                        Add to Shortlist
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onClose();
                    }}
                    className="win98-button py-2 px-4 text-sm font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </Win98Window>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MatchDetailModal;
