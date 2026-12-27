import { motion } from 'framer-motion';

interface WaxSealProps {
  label?: string;
  sublabel?: string;
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP: Record<'sm' | 'md' | 'lg', { box: string; text: string; sub: string }> = {
  sm: { box: 'w-16 h-16', text: 'text-[10px]', sub: 'text-[7px]' },
  md: { box: 'w-24 h-24', text: 'text-xs', sub: 'text-[8px]' },
  lg: { box: 'w-32 h-32', text: 'text-sm', sub: 'text-[10px]' },
};

function buildScallopPath(cx: number, cy: number, outerR: number, innerR: number, lobes: number): string {
  const parts: string[] = [];
  const steps = lobes * 2;
  for (let i = 0; i <= steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    parts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

const SCALLOP_PATH = buildScallopPath(60, 60, 56, 48, 16);

export function WaxSeal({
  label = 'SEALED',
  sublabel = 'BY AUNTY',
  animated = true,
  size = 'md',
  className = '',
}: WaxSealProps) {
  const s = SIZE_MAP[size];

  const sealContent = (
    <div
      className={`relative ${s.box} inline-flex items-center justify-center select-none shrink-0 ${className}`}
      aria-label={`${label} ${sublabel}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_6px_12px_rgba(25,0,8,0.55)]" aria-hidden="true">
        <defs>
          <radialGradient id="waxCrimsonGold" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="28%" stopColor="#C62828" />
            <stop offset="68%" stopColor="#8E1028" />
            <stop offset="100%" stopColor="#4A0716" />
          </radialGradient>
          <linearGradient id="sealGoldRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0B3" />
            <stop offset="45%" stopColor="#FFC83D" />
            <stop offset="100%" stopColor="#9E6E0B" />
          </linearGradient>
          <linearGradient id="waxSheen" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer scalloped wax melt edge */}
        <path
          d={SCALLOP_PATH}
          fill="url(#waxCrimsonGold)"
          stroke="url(#sealGoldRim)"
          strokeWidth="2.4"
        />

        {/* Embossed inner medallion */}
        <circle cx="60" cy="60" r="41" fill="none" stroke="url(#sealGoldRim)" strokeWidth="2.2" />
        <circle cx="60" cy="60" r="36" fill="none" stroke="#FFE499" strokeWidth="1.2" strokeDasharray="2.5 3" opacity="0.85" />
        <circle cx="60" cy="60" r="32" fill="#6F0C20" fillOpacity="0.65" />

        {/* Decorative diamond dots top & bottom */}
        <path d="M60 32 L63 35 L60 38 L57 35 Z" fill="#FFC83D" />
        <path d="M60 82 L63 85 L60 88 L57 85 Z" fill="#FFC83D" />

        {/* Glossy sheen highlight arc */}
        <path
          d="M28 45 C36 22, 68 18, 86 30 C70 25, 42 30, 32 52 Z"
          fill="url(#waxSheen)"
        />
      </svg>

      {/* Embossed label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2 pointer-events-none">
        <span
          className={`${s.text} font-display tracking-wider uppercase leading-none text-gold-pale drop-shadow-[0_1px_1px_rgba(0,0,0,0.75)]`}
        >
          {label}
        </span>
        {sublabel && (
          <span
            className={`${s.sub} mt-0.5 font-exe tracking-[0.16em] uppercase leading-none text-gold border-t border-gold/60 pt-0.5`}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );

  if (!animated) {
    return sealContent;
  }

  return (
    <motion.div
      initial={{ scale: 2.3, opacity: 0, rotate: -26, y: -18 }}
      animate={{ scale: 1, opacity: 1, rotate: -8, y: 0 }}
      transition={{ type: 'spring', stiffness: 360, damping: 18, mass: 0.9 }}
      className="inline-flex"
    >
      {sealContent}
    </motion.div>
  );
}
