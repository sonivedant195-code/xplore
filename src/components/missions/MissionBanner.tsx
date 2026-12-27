import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Trophy, X } from 'lucide-react';
import { sfx } from '@/lib/audio';
import { isSpeechActive } from '@/lib/speech';
import type { MissionDefinition } from '@/lib/missions';

export interface MissionBannerEvent {
  id: number;
  mission: MissionDefinition;
  variant: 'passed' | 'retry';
  note?: string;
}

interface MissionBannerProps {
  event: MissionBannerEvent | null;
  sfxEnabled: boolean;
  onDismiss: () => void;
}

export function MissionBanner({ event, sfxEnabled, onDismiss }: MissionBannerProps) {
  const lastPlayedIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!event) return;

    if (
      event.variant === 'passed' &&
      sfxEnabled &&
      lastPlayedIdRef.current !== event.id &&
      !isSpeechActive()
    ) {
      lastPlayedIdRef.current = event.id;
      sfx.playMissionPassed();
    }

    const timer = window.setTimeout(() => {
      onDismiss();
    }, 3600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [event, sfxEnabled, onDismiss]);

  return (
    <div
      className="fixed top-[68px] right-3 sm:right-4 z-[45] max-w-[320px] w-[calc(100vw-24px)] pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {event && (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: 90, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 90, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.9 }}
            role="status"
            className={`relative rounded-sm border-2 shadow-[0_12px_28px_rgba(12,0,5,0.55)] overflow-hidden ${
              event.variant === 'passed'
                ? 'border-gold bg-gradient-to-br from-maroon-deep via-maroon to-maroon-deep text-cream'
                : 'border-marigold-bright bg-gradient-to-br from-[#3d1706] via-[#5c2008] to-[#3d0513] text-cream'
            }`}
          >
            {/* Top accent strip */}
            <div
              className={`h-1 w-full ${
                event.variant === 'passed'
                  ? 'bg-gradient-to-r from-gold-rich via-gold-pale to-gold'
                  : 'bg-gradient-to-r from-marigold-deep via-marigold-bright to-sindoor'
              }`}
            />

            <div className="p-3 pr-8 flex items-start gap-2.5">
              <span
                className={`shrink-0 mt-0.5 w-8 h-8 rounded-sm border flex items-center justify-center shadow-inner ${
                  event.variant === 'passed'
                    ? 'bg-gold/20 border-gold text-gold-pale'
                    : 'bg-marigold/20 border-marigold-bright text-marigold-bright'
                }`}
                aria-hidden="true"
              >
                {event.variant === 'passed' ? (
                  <Trophy className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`font-exe text-[13px] tracking-[0.14em] uppercase leading-none ${
                      event.variant === 'passed' ? 'text-gold-pale' : 'text-marigold-bright'
                    }`}
                  >
                    {event.variant === 'passed' ? 'MISSION PASSED' : 'MISSION PAUSED'}
                  </span>
                  {event.variant === 'passed' && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm bg-gold text-maroon-deep font-exe text-[11px] font-bold leading-none tracking-wide">
                      +Respect
                    </span>
                  )}
                </div>

                <p className="mt-1 font-display text-base leading-tight text-cream tracking-wide truncate">
                  {event.mission.title}
                </p>

                <p className="mt-0.5 text-[11px] leading-snug text-cream/85">
                  {event.variant === 'passed'
                    ? event.mission.objective
                    : (event.note ??
                      event.mission.failHint ??
                      'Retry to pass this mission!')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss mission notification"
              className="pointer-events-auto absolute top-2 right-2 w-6 h-6 rounded-sm flex items-center justify-center text-cream/70 hover:text-gold-pale hover:bg-cream/10 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
