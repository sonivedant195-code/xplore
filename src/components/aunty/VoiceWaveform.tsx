import React from 'react';
import { motion } from 'framer-motion';

export interface VoiceWaveformProps {
  active: boolean;
  color?: 'rani' | 'teal' | 'gold';
  bars?: number;
  className?: string;
}

const COLOR_STYLES: Record<NonNullable<VoiceWaveformProps['color']>, { bar: string; glow: string }> = {
  rani: {
    bar: 'bg-gradient-to-t from-rani-deep via-rani to-gold-pale',
    glow: 'shadow-[0_0_8px_rgba(255,46,136,0.55)]',
  },
  teal: {
    bar: 'bg-gradient-to-t from-winteal-dark via-winteal-light to-white',
    glow: 'shadow-[0_0_8px_rgba(0,163,163,0.55)]',
  },
  gold: {
    bar: 'bg-gradient-to-t from-gold-rich via-gold to-cream',
    glow: 'shadow-[0_0_8px_rgba(255,200,61,0.55)]',
  },
};

const BAR_PATTERNS = [
  [0.25, 0.95, 0.4, 0.8, 0.3],
  [0.45, 0.65, 1.0, 0.35, 0.7],
  [0.3, 1.0, 0.55, 0.9, 0.25],
  [0.6, 0.35, 0.85, 0.5, 0.95],
  [0.35, 0.8, 0.3, 1.0, 0.45],
];

export const VoiceWaveform: React.FC<VoiceWaveformProps> = ({
  active,
  color = 'rani',
  bars = 7,
  className = '',
}) => {
  const palette = COLOR_STYLES[color];
  const count = Math.max(3, Math.min(bars, 16));

  return (
    <div
      className={`inline-flex items-center justify-center gap-[3px] h-5 px-1.5 select-none ${className}`}
      role="status"
      aria-live="polite"
      aria-label={active ? 'Voice playing' : 'Voice idle'}
    >
      {Array.from({ length: count }).map((_, index) => {
        const pattern = BAR_PATTERNS[index % BAR_PATTERNS.length];
        const idleScale = 0.22 + ((index * 17) % 10) * 0.03;

        return (
          <motion.span
            key={index}
            className={`w-[3px] h-full rounded-full origin-center ${palette.bar} ${active ? palette.glow : 'opacity-45'}`}
            initial={false}
            animate={
              active
                ? {
                    scaleY: pattern,
                    opacity: [0.75, 1, 0.8, 1, 0.75],
                  }
                : {
                    scaleY: idleScale,
                    opacity: 0.45,
                  }
            }
            transition={
              active
                ? {
                    duration: 0.85 + (index % 3) * 0.18,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                    delay: (index % 5) * 0.07,
                  }
                : {
                    duration: 0.28,
                    ease: 'easeOut',
                  }
            }
          />
        );
      })}
    </div>
  );
};

export default VoiceWaveform;
