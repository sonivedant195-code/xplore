import React, { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { MAX_GUNAS } from '@/lib/constants';
import { sfx } from '@/lib/audio';
import type { KundliResult } from '@/types/rishta';

export interface VerdictOverlayProps {
  open: boolean;
  result: KundliResult | null;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onContinue: () => void;
  onTryAgain: () => void;
  bribeBar?: ReactNode;
}

export const VerdictOverlay: React.FC<VerdictOverlayProps> = ({
  open,
  result,
  sfxEnabled,
  onToggleSfx,
  onContinue,
  onTryAgain,
  bribeBar,
}) => {
  const playedKeyRef = useRef<string | null>(null);

  // Trigger verdict SFX once per open+result pair (only when sfxEnabled is true)
  useEffect(() => {
    if (!open || !result) {
      playedKeyRef.current = null;
      return;
    }

    const key = `${result.id}-${result.matched ? 'pass' : 'fail'}`;
    if (playedKeyRef.current === key) return;
    playedKeyRef.current = key;

    if (!sfxEnabled) return;
    if (result.matched) {
      sfx.playVerdictPass();
    } else {
      sfx.playVerdictFail();
    }
  }, [open, result, sfxEnabled]);

  // Keyboard support: Enter and Escape trigger onContinue when overlay is open
  useEffect(() => {
    if (!open || !result) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') {
        event.preventDefault();
        onContinue();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, result, onContinue]);

  const isPass = Boolean(result?.matched);

  return (
    <AnimatePresence>
      {open && result && (
        <motion.div
          key={`verdict-${result.id}`}
          role="dialog"
          aria-modal="true"
          aria-label={isPass ? 'Rishta Passed Verdict' : 'Rishta Rejected Verdict'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className={`fixed inset-0 z-[70] flex items-center justify-center p-4 overflow-hidden select-none ${
            isPass ? 'bg-[#041a0d]/88 backdrop-blur-sm' : 'backdrop-grayscale bg-black/75'
          }`}
        >
          {/* Background atmospheric layers */}
          {isPass ? (
            <>
              {/* Crisp emerald & white vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(74, 222, 128, 0.24) 0%, rgba(6, 78, 59, 0.65) 45%, rgba(2, 20, 12, 0.96) 100%)',
                }}
              />
              {/* Subtle rotating emerald-white radial sunburst behind center */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, rotate: -18, scale: 0.85 }}
                animate={{ opacity: 0.3, rotate: 18, scale: 1.05 }}
                transition={{ duration: 14, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  className="h-[150vmax] w-[150vmax] rounded-full"
                  style={{
                    background:
                      'repeating-conic-gradient(from 0deg, rgba(255, 255, 255, 0.22) 0deg 10deg, transparent 10deg 24deg)',
                    maskImage: 'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 38%, transparent 70%)',
                    WebkitMaskImage:
                      'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 38%, transparent 70%)',
                  }}
                />
              </motion.div>
            </>
          ) : (
            /* Dramatic desaturated vignette for fail state */
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(24, 24, 24, 0.15) 0%, rgba(0, 0, 0, 0.72) 65%, rgba(0, 0, 0, 0.95) 100%)',
              }}
            />
          )}

          {/* Compact top-right Mute / Unmute SFX button */}
          <button
            type="button"
            onClick={() => {
              onToggleSfx();
            }}
            aria-label={sfxEnabled ? 'Mute verdict sound effects' : 'Unmute verdict sound effects'}
            title={sfxEnabled ? 'Mute SFX' : 'Unmute SFX'}
            className={`absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 transition active:scale-95 ${
              isPass
                ? 'border-emerald-300/80 bg-emerald-950/85 text-white hover:bg-emerald-900 shadow-[0_0_20px_rgba(74,222,128,0.35)]'
                : 'border-white/30 bg-black/70 text-white/85 hover:bg-neutral-800'
            }`}
          >
            {sfxEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          {/* Centerpiece Verdict Card/Banner */}
          <motion.div
            initial={isPass ? { opacity: 0, scale: 0.72, y: 12 } : { opacity: 0, scale: 1.12 }}
            animate={isPass ? { opacity: 1, scale: 1, y: 0 } : { opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={
              isPass
                ? { type: 'spring', stiffness: 210, damping: 18, mass: 0.9 }
                : { duration: 1.2, ease: [0.16, 1, 0.3, 1] }
            }
            className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center px-3 sm:px-6"
          >
            {/* Score Pill */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: isPass ? 0.14 : 0.28, duration: 0.4 }}
              className={`mb-4 inline-flex items-center gap-2 rounded-full border-2 px-4 py-1.5 font-exe text-xl sm:text-2xl tracking-[0.14em] uppercase ${
                isPass
                  ? 'border-emerald-300 bg-emerald-950/90 text-white shadow-[0_0_24px_rgba(74,222,128,0.4)]'
                  : 'border-red-500/60 bg-black/80 text-red-200 shadow-[0_0_24px_rgba(198,40,40,0.28)]'
              }`}
            >
              <span>
                {result.totalScore} / {MAX_GUNAS} GUNAS
              </span>
            </motion.div>

            {/* Primary Verdict Title */}
            {isPass ? (
              <>
                <div className="relative">
                  <h2
                    className="font-display text-white text-[clamp(3rem,12vw,5.75rem)] leading-[0.95] tracking-wide"
                    style={{
                      textShadow:
                        '0 4px 0 #064e3b, 0 0 28px rgba(74, 222, 128, 0.72), 0 10px 30px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    RISHTA PASSED
                  </h2>
                </div>

                {/* Arcade Sub-banner: RESPECT + */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.24, type: 'spring', stiffness: 260, damping: 16 }}
                  className="mt-3 sm:mt-4 inline-flex items-center justify-center rounded-sm border-2 border-white bg-gradient-to-r from-emerald-700 via-emerald-500 to-emerald-700 px-6 py-1.5 shadow-[0_4px_0_#064e3b,0_0_28px_rgba(74,222,128,0.5)]"
                >
                  <span className="font-exe text-2xl sm:text-3xl tracking-[0.22em] text-white font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                    RESPECT +
                  </span>
                </motion.div>
              </>
            ) : (
              <>
                {/* Dark horizontal arcade band behind Rejected */}
                <div className="w-full py-3 sm:py-4 border-y-2 border-red-600/50 bg-black/55 backdrop-blur-[2px]">
                  <h2
                    className="font-display text-[clamp(3.25rem,14vw,6.25rem)] leading-[0.92] tracking-[0.06em] text-red-500"
                    style={{
                      textShadow:
                        '0 4px 0 #3f0808, 0 0 28px rgba(239, 68, 68, 0.55), 0 12px 32px rgba(0,0,0,0.9)',
                    }}
                  >
                    REJECTED
                  </h2>
                </div>

                {/* Hinglish Subtitle */}
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                  className="mt-4 font-aunty text-2xl sm:text-3xl text-neutral-200 tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
                >
                  Humari taraf se na hai
                </motion.p>
              </>
            )}

            {/* Couple Names */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: isPass ? 0.32 : 0.45, duration: 0.45 }}
              className={`mt-5 sm:mt-6 w-full max-w-lg rounded-lg border px-4 py-3 font-body text-base sm:text-xl font-semibold break-words ${
                isPass
                  ? 'border-emerald-300/60 bg-emerald-950/75 text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
                  : 'border-white/15 bg-neutral-950/75 text-neutral-300'
              }`}
            >
              <span>{result.partnerA.name}</span>
              <span
                aria-hidden="true"
                className={`mx-2.5 inline-block ${isPass ? 'text-rani' : 'text-red-500 font-bold'}`}
              >
                {isPass ? '❤️' : '✕'}
              </span>
              <span>{result.partnerB.name}</span>
            </motion.div>

            {/* Bottom Action Row (touch-friendly min-h-[46px]) */}
            {!isPass && bribeBar && (
              <div className="mt-5 w-full max-w-md text-left">{bribeBar}</div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: isPass ? 0.42 : 0.55, duration: 0.4 }}
              className="mt-7 sm:mt-8 flex w-full max-w-md flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3"
            >
              {isPass ? (
                <>
                  <button
                    type="button"
                    onClick={onContinue}
                    className="btn-gold min-h-[46px] flex-1 rounded-md px-6 py-2.5 font-body text-base font-bold tracking-wide"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={onTryAgain}
                    className="btn-shaadi min-h-[46px] flex-1 rounded-md px-6 py-2.5 font-body text-base font-bold tracking-wide"
                  >
                    Try Again
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onContinue}
                    className="win98-button min-h-[46px] flex-1 px-6 py-2.5 text-2xl font-bold"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={onTryAgain}
                    className="min-h-[46px] flex-1 rounded-sm border-2 border-white/35 bg-neutral-900/90 px-6 py-2.5 font-body text-base font-semibold text-neutral-100 transition hover:bg-neutral-800 active:translate-y-0.5 cursor-pointer"
                  >
                    Try Again
                  </button>
                </>
              )}
            </motion.div>

            {/* Subtle keyboard hint */}
            <p className="mt-4 font-exe text-sm sm:text-base tracking-wider text-white/50">
              Press ENTER or ESC to continue
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VerdictOverlay;
