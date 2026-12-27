import { AnimatePresence, motion } from 'framer-motion';

interface StampOverlayProps {
  text: string;
  subtext?: string;
  color?: 'red' | 'green' | 'gold';
  visible: boolean;
  rotation?: number;
  className?: string;
}

const STAMP_PALETTES: Record<
  'red' | 'green' | 'gold',
  { border: string; text: string; bg: string; glow: string }
> = {
  red: {
    border: 'border-[#C62828]',
    text: 'text-[#B71C1C]',
    bg: 'bg-[#FFF4E0]/85',
    glow: 'shadow-[0_10px_28px_rgba(198,40,40,0.34)]',
  },
  green: {
    border: 'border-[#1B7A3B]',
    text: 'text-[#145A2B]',
    bg: 'bg-[#F2FFF4]/88',
    glow: 'shadow-[0_10px_28px_rgba(27,122,59,0.3)]',
  },
  gold: {
    border: 'border-[#B87D0B]',
    text: 'text-[#7A4F04]',
    bg: 'bg-[#FFF8DF]/90',
    glow: 'shadow-[0_10px_28px_rgba(217,155,22,0.38)]',
  },
};

export function StampOverlay({
  text,
  subtext,
  color = 'red',
  visible,
  rotation = -11,
  className = '',
}: StampOverlayProps) {
  const palette = STAMP_PALETTES[color];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`${text}-${color}`}
          initial={{ scale: 2.9, opacity: 0, rotate: rotation - 18 }}
          animate={{ scale: 1, opacity: 0.94, rotate: rotation }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 22,
            mass: 0.9,
          }}
          className={`pointer-events-none select-none z-30 inline-block ${className}`}
          role="status"
          aria-live="polite"
        >
          {/* Outer heavy inked stamp ring */}
          <div
            className={`relative border-[4px] sm:border-[5px] ${palette.border} ${palette.bg} ${palette.glow} px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-sm backdrop-blur-[1px]`}
            style={{
              backgroundImage:
                'radial-gradient(rgba(91,10,30,0.08) 0.9px, transparent 0.9px), radial-gradient(rgba(255,255,255,0.45) 0.8px, transparent 0.8px)',
              backgroundSize: '7px 7px, 11px 11px',
              backgroundPosition: '0 0, 3px 4px',
            }}
          >
            {/* Inner distressed double border */}
            <div
              className={`border-[2px] border-dashed ${palette.border} px-3 py-1 sm:px-4 sm:py-1.5 flex flex-col items-center justify-center`}
            >
              <span
                className={`font-display uppercase tracking-[0.14em] leading-none text-2xl sm:text-3xl md:text-4xl ${palette.text} drop-shadow-[0_1px_0_rgba(255,255,255,0.6)] whitespace-nowrap`}
              >
                {text}
              </span>
              {subtext && (
                <span
                  className={`mt-1 font-exe uppercase tracking-[0.18em] text-xs sm:text-sm leading-none ${palette.text} opacity-90 border-t border-current pt-1 px-2 whitespace-nowrap`}
                >
                  {subtext}
                </span>
              )}
            </div>

            {/* Subtle ink speck cutouts for authentic rubber-stamp feel */}
            <span className="absolute top-1 left-2 w-2 h-0.5 bg-[#FFF4E0]/70 rotate-12" />
            <span className="absolute bottom-1.5 right-3 w-3 h-0.5 bg-[#FFF4E0]/65 -rotate-6" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
