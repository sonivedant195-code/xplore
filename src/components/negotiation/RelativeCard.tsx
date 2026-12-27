import React from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import type { RelativeInfo } from '@/types/rishta';

interface RelativeCardProps {
  relative: RelativeInfo;
  active: boolean;
  latestLine?: string;
}

export const RelativeCard: React.FC<RelativeCardProps> = ({ relative, active, latestLine }) => {
  return (
    <motion.div
      animate={
        active
          ? { y: -3, scale: 1.02 }
          : { y: 0, scale: 1 }
      }
      transition={{ duration: 0.2 }}
      className={`relative rounded-sm p-2.5 sm:p-3 border-2 transition-all h-full flex flex-col ${
        active
          ? 'bg-cream border-gold shadow-gold-glow ring-2 ring-rani'
          : 'bg-cream-warm/90 border-gold-antique/40 opacity-90 hover:opacity-100'
      }`}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1.5"
        style={{ backgroundColor: relative.accent || '#FF2E88' }}
      />

      {/* Active Speaking Pill */}
      {active && (
        <div className="absolute -top-2.5 right-2 bg-rani text-cream border border-gold px-2 py-0.5 font-exe text-[11px] flex items-center gap-1 shadow-sm">
          <Volume2 className="h-3 w-3 animate-pulse" />
          <span>SPEAKING</span>
          <span className="inline-flex items-end gap-0.5 h-2.5 ml-0.5">
            <span className="w-0.5 bg-gold h-1.5 animate-pulse" />
            <span className="w-0.5 bg-gold h-2.5 animate-pulse" />
            <span className="w-0.5 bg-gold h-1 animate-pulse" />
          </span>
        </div>
      )}

      {/* Portrait & Info */}
      <div className="flex items-center gap-2.5 pt-1">
        <div
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-xl sm:text-2xl border-2 shrink-0 ${
            active ? 'border-rani bg-gold-pale/60' : 'border-gold-antique/40 bg-cream'
          }`}
        >
          <span role="img" aria-label={relative.name}>
            {relative.emoji}
          </span>
        </div>
        <div className="min-w-0">
          <h4 className="font-display text-base sm:text-lg text-maroon leading-tight truncate">
            {relative.name}
          </h4>
          <p
            className="font-exe text-[11px] sm:text-xs uppercase tracking-wide truncate"
            style={{ color: relative.accent || '#7A142D' }}
          >
            {relative.role}
          </p>
        </div>
      </div>

      {/* Quote Snippet */}
      <div className="mt-2 pt-2 border-t border-dashed border-gold-antique/35 flex-1">
        <p className="font-aunty text-[11px] sm:text-xs text-maroon-soft line-clamp-2 leading-snug">
          &ldquo;{latestLine || relative.signatureLine}&rdquo;
        </p>
      </div>
    </motion.div>
  );
};
