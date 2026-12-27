import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Trophy, X } from 'lucide-react';
import { sfx } from '@/lib/audio';
import { getMissionProgress, MISSIONS, type MissionState } from '@/lib/missions';

interface MissionHudBadgeProps {
  state: MissionState;
  onResetMissions: () => void;
}

export function MissionHudBadge({ state, onResetMissions }: MissionHudBadgeProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progress = getMissionProgress(state);
  const allDone = progress.done === progress.total;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleToggle = () => {
    sfx.playClick();
    setOpen((prev) => !prev);
  };

  const handleReset = () => {
    sfx.playClick();
    onResetMissions();
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Missions completed: ${progress.label}`}
        title={`Missions: ${progress.label} • Respect: ${state.respect}`}
        className={`h-9 px-2 sm:px-2.5 rounded-sm border border-gold/80 flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer active:translate-y-[1px] whitespace-nowrap ${
          allDone
            ? 'bg-gradient-to-b from-gold-pale to-gold text-maroon-deep shadow-[0_0_12px_rgba(255,200,61,0.45)]'
            : 'bg-maroon-deep/80 hover:bg-maroon-soft text-gold-pale'
        }`}
      >
        <Trophy className="w-3.5 h-3.5 shrink-0" />
        <span className="font-exe text-sm leading-none tracking-wider">{progress.label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Mission checklist"
          className="win98-surface absolute right-0 top-[calc(100%+8px)] w-[290px] sm:w-[320px] z-50 text-left overflow-hidden"
        >
          {/* Win98-meets-Shadi title bar */}
          <div className="win98-titlebar-maroon px-2.5 py-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Trophy className="w-3.5 h-3.5 text-gold-pale shrink-0" />
              <span className="text-[15px] leading-none tracking-wide truncate">
                Rishta Missions ({progress.label})
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setOpen(false);
              }}
              aria-label="Close mission checklist"
              className="w-5 h-5 win98-button !p-0 flex items-center justify-center shrink-0"
            >
              <X className="w-3 h-3 text-[#111111]" />
            </button>
          </div>

          {/* Body */}
          <div className="p-2.5 bg-cream text-maroon-deep space-y-2.5">
            {/* Respect strip */}
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-sm bg-maroon-deep text-cream border border-gold/80">
              <span className="font-exe text-sm tracking-wider uppercase text-gold-pale">
                Respect Earned
              </span>
              <span className="font-exe text-base leading-none text-gold">
                +{state.respect}
              </span>
            </div>

            {/* Mission checklist */}
            <ul className="space-y-1.5">
              {MISSIONS.map((mission) => {
                const done = state.completed.includes(mission.id);
                return (
                  <li
                    key={mission.id}
                    className={`flex items-start gap-2 px-2 py-1.5 rounded-sm border text-xs transition-colors ${
                      done
                        ? 'bg-gold-pale/45 border-gold-rich/60 text-maroon-deep'
                        : 'bg-white/80 border-maroon/20 text-maroon-deep/90'
                    }`}
                  >
                    <span
                      className={`mt-0.5 shrink-0 w-4 h-4 rounded-[2px] border flex items-center justify-center ${
                        done
                          ? 'bg-maroon border-gold text-gold-pale'
                          : 'bg-white border-maroon/40 text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`font-semibold leading-tight ${
                            done ? 'line-through decoration-maroon/50' : ''
                          }`}
                        >
                          {mission.order}. {mission.title}
                        </span>
                        {done && (
                          <span className="font-exe text-[11px] text-maroon uppercase tracking-wide shrink-0">
                            Done
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-snug text-maroon/75 mt-0.5">
                        {mission.objective}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Reset button */}
            <div className="pt-1 border-t border-gold-rich/40 flex items-center justify-between gap-2">
              <span className="text-[10px] text-maroon/70 font-exe tracking-wide uppercase">
                {allDone ? 'All missions passed!' : 'Complete all 5 for +100 Respect'}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="win98-button !text-sm !px-2 !py-1 flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>New Rishta (Reset)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
