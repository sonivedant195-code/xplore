import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gavel,
  Heart,
  RotateCcw,
  Trash2,
  X,
  Bookmark,
  Ban,
} from 'lucide-react';
import type { LaptopBiodata, MatchProfile } from '@/types/rishta';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { computeQuickCompatibility } from '@/lib/kundli';
import { sfx } from '@/lib/audio';
import { ProfileArt } from '@/components/ui/ProfileArt';

export interface ShortlistDrawerProps {
  open: boolean;
  onClose: () => void;
  shortlistedKeys: string[];
  rejectedKeys: string[];
  userBiodata: LaptopBiodata | null;
  onUndoReject: (key: string) => void;
  onRemoveShortlist: (key: string) => void;
  onMatchKundli: (profile: MatchProfile) => void;
  onNegotiate: (profile: MatchProfile) => void;
}

const FALLBACK_REF_LAPTOP: LaptopBiodata = {
  id: 'ref-default',
  name: 'Your Laptop',
  gotra: 'Windows',
  formFactor: 'Laptop',
  ageYears: 3,
  hobbies: ['Opening too many tabs'],
  biggestFlaw: 'Refuses to restart',
  expectation: 'Stable Wi-Fi',
  tagline: 'Ready for shaadi',
  cpuCores: 8,
  ramGb: 16,
  storageGb: 512,
  screenSize: '1920 × 1080',
  batteryLevel: 65,
  batteryCharging: false,
  batterySupported: true,
  photoDataUrl: null,
  photoPreset: 'default',
  photoIsLiveCapture: false,
  photoConsentPublic: false,
  frameSticker: 'none',
  createdAt: '2026-01-01T00:00:00.000Z',
};

function formatScore(score: number): string {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  if (safe <= 36) return `${Math.round(safe)}/36`;
  return `${Math.min(100, Math.round(safe))}%`;
}

export const ShortlistDrawer: React.FC<ShortlistDrawerProps> = ({
  open,
  onClose,
  shortlistedKeys,
  rejectedKeys,
  userBiodata,
  onUndoReject,
  onRemoveShortlist,
  onMatchKundli,
  onNegotiate,
}) => {
  const [activeTab, setActiveTab] = useState<'shortlisted' | 'rejected'>('shortlisted');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setConfirmClear(false);
  }, [activeTab, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sfx.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const refLaptop = userBiodata ?? FALLBACK_REF_LAPTOP;

  const shortlistedProfiles = useMemo(
    () =>
      shortlistedKeys
        .map((key) => MATCH_PROFILES.find((p) => p.profileKey === key || p.id === key))
        .filter((p): p is MatchProfile => Boolean(p)),
    [shortlistedKeys]
  );

  const rejectedProfiles = useMemo(
    () =>
      rejectedKeys
        .map((key) => MATCH_PROFILES.find((p) => p.profileKey === key || p.id === key))
        .filter((p): p is MatchProfile => Boolean(p)),
    [rejectedKeys]
  );

  const handleClearAll = () => {
    if (!confirmClear) {
      sfx.playClick();
      setConfirmClear(true);
      return;
    }
    sfx.playSwipeLeft();
    if (activeTab === 'shortlisted') {
      shortlistedKeys.forEach((k) => onRemoveShortlist(k));
    } else {
      rejectedKeys.forEach((k) => onUndoReject(k));
    }
    setConfirmClear(false);
  };

  const activeList = activeTab === 'shortlisted' ? shortlistedProfiles : rejectedProfiles;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shortlisted and Rejected Rishtas Drawer"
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
            className="fixed inset-0 bg-black/55 backdrop-blur-[1.5px]"
            aria-hidden="true"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="relative z-10 w-full max-w-md h-full flex flex-col bg-cream border-l-4 border-gold shadow-2xl text-maroon-deep"
          >
            {/* Header */}
            <div className="win98-titlebar-maroon px-4 py-3 flex items-center justify-between gap-2 border-b-2 border-gold">
              <div>
                <h2 className="font-exe text-xl leading-none tracking-wide text-cream">
                  RISHTA_DIARY.EXE
                </h2>
                <p className="text-[11px] font-body text-gold-pale/90 mt-0.5">
                  Manage your mummy-approved shortlist &amp; passes
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onClose();
                }}
                className="win98-button !p-1"
                aria-label="Close shortlist drawer"
              >
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            </div>

            {/* Tab toggle */}
            <div className="grid grid-cols-2 gap-1.5 p-3 bg-maroon/5 border-b border-gold-antique/30">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setActiveTab('shortlisted');
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 px-2 text-xs sm:text-sm font-bold transition-all ${
                  activeTab === 'shortlisted'
                    ? 'bg-rani text-white border-2 border-gold shadow'
                    : 'bg-white/80 text-maroon border border-maroon/20 hover:bg-white'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Shortlisted ({shortlistedProfiles.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setActiveTab('rejected');
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 px-2 text-xs sm:text-sm font-bold transition-all ${
                  activeTab === 'rejected'
                    ? 'bg-maroon text-cream border-2 border-gold shadow'
                    : 'bg-white/80 text-maroon border border-maroon/20 hover:bg-white'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                Rejected ({rejectedProfiles.length})
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 patrika-grain">
              {activeList.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-12 px-4 rounded-lg border-2 border-dashed border-gold-antique/35 bg-white/60">
                  <span className="text-3xl mb-2" aria-hidden="true">
                    {activeTab === 'shortlisted' ? '💌' : '🧹'}
                  </span>
                  <p className="font-display text-xl text-maroon">
                    {activeTab === 'shortlisted'
                      ? 'Abhi koi shortlist nahi hai!'
                      : 'Rejected list bilkul saaf hai!'}
                  </p>
                  <p className="font-aunty text-sm text-maroon/75 mt-1">
                    {activeTab === 'shortlisted'
                      ? 'Swipe right on a laptop or peripheral to add them to Mummy’s binder.'
                      : 'You haven’t turned down any innocent gadgets yet.'}
                  </p>
                </div>
              ) : (
                activeList.map((profile) => {
                  const score = computeQuickCompatibility(refLaptop, profile);
                  return (
                    <div
                      key={profile.profileKey}
                      className="rounded-lg bg-white/90 border-2 border-gold/60 shadow-sm p-2.5 flex items-start gap-3"
                    >
                      <div className="w-16 h-20 rounded overflow-hidden border border-maroon/25 shrink-0 bg-maroon-deep">
                        <ProfileArt
                          profileKey={profile.profileKey}
                          imageUrl={profile.imageUrl}
                          photoDataUrl={profile.photoDataUrl}
                          name={profile.name}
                          gotra={profile.gotra}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-display text-lg text-maroon leading-tight truncate">
                              {profile.name}
                            </h3>
                            <p className="text-[11px] text-maroon/75 truncate">
                              {profile.gotra} • {profile.city} • {profile.ageYears} yrs
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] font-exe px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-500/40">
                            {formatScore(score)}
                          </span>
                        </div>

                        <p className="font-aunty text-xs text-maroon/80 line-clamp-1 mt-0.5">
                          “{profile.tagline}”
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {activeTab === 'shortlisted' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  sfx.playClick();
                                  onClose();
                                  onMatchKundli(profile);
                                }}
                                className="btn-shaadi rounded px-2.5 py-1 text-[11px] inline-flex items-center gap-1"
                              >
                                <Heart className="w-3 h-3 fill-current" />
                                Match Kundli
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sfx.playClick();
                                  onClose();
                                  onNegotiate(profile);
                                }}
                                className="btn-gold rounded px-2 py-1 text-[11px] inline-flex items-center gap-1"
                              >
                                <Gavel className="w-3 h-3" />
                                Dowry
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sfx.playClick();
                                  onRemoveShortlist(profile.profileKey);
                                }}
                                className="win98-button text-[11px] !py-0.5 !px-2 ml-auto"
                                aria-label={`Remove ${profile.name} from shortlist`}
                              >
                                Remove
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  sfx.playSwipeRight();
                                  onUndoReject(profile.profileKey);
                                }}
                                className="btn-teal rounded px-2.5 py-1 text-[11px] inline-flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Undo Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sfx.playClick();
                                  onClose();
                                  onMatchKundli(profile);
                                }}
                                className="win98-button text-[11px] !py-0.5 !px-2"
                              >
                                Match Kundli
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-cream-warm border-t-2 border-gold flex items-center justify-between gap-2 pb-safe">
              <button
                type="button"
                disabled={activeList.length === 0}
                onClick={handleClearAll}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold border transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                  confirmClear
                    ? 'bg-sindoor text-white border-gold'
                    : 'bg-white text-sindoor border-sindoor/40 hover:bg-rose-50'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {confirmClear ? 'Confirm Clear All?' : 'Clear All'}
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onClose();
                }}
                className="win98-button px-4 py-1.5 text-sm font-bold"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ShortlistDrawer;
