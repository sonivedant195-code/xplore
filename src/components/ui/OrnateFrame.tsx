import type { ReactNode } from 'react';
import type { FrameSticker } from '@/types/rishta';

interface OrnateFrameProps {
  children: ReactNode;
  sticker?: FrameSticker;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-28 h-32 sm:w-32 sm:h-36',
  md: 'w-44 h-52 sm:w-48 sm:h-56',
  lg: 'w-56 h-64 sm:w-64 sm:h-72',
};

function CornerRosette({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-5 h-5 pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" fill="#5B0A1E" stroke="#FFC83D" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="5" fill="#FFC83D" />
      <circle cx="12" cy="12" r="2.2" fill="#FF2E88" />
    </svg>
  );
}

function StickerOverlay({ sticker }: { sticker: FrameSticker }) {
  if (sticker === 'none') return null;

  if (sticker === 'garland') {
    return (
      <svg
        viewBox="0 0 200 220"
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="haarOrange" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="60%" stopColor="#FF9800" />
            <stop offset="100%" stopColor="#D84315" />
          </radialGradient>
        </defs>
        {/* Festive draped marigold haar */}
        <path
          d="M22 44 C18 148, 52 204, 100 206 C148 204, 182 148, 178 44"
          fill="none"
          stroke="#FFE499"
          strokeWidth="2.5"
        />
        {[
          [23, 62],
          [24, 86],
          [28, 112],
          [36, 138],
          [49, 162],
          [66, 182],
          [83, 195],
          [100, 200],
          [117, 195],
          [134, 182],
          [151, 162],
          [164, 138],
          [172, 112],
          [176, 86],
          [177, 62],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx === 7 ? 11.5 : 8.5}
            fill={idx % 3 === 0 ? '#FF2E88' : idx % 2 === 0 ? 'url(#haarOrange)' : '#FFF4E0'}
            stroke="#D99B16"
            strokeWidth="1.2"
          />
        ))}
        {/* Rose pendant */}
        <circle cx="100" cy="204" r="6" fill="#FF2E88" stroke="#FFE499" strokeWidth="1.4" />
      </svg>
    );
  }

  if (sticker === 'sehra') {
    return (
      <svg
        viewBox="0 0 200 220"
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sehraGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE499" />
            <stop offset="50%" stopColor="#FFC83D" />
            <stop offset="100%" stopColor="#9E6E0B" />
          </linearGradient>
        </defs>
        {/* Groom pagdi / crown band */}
        <path
          d="M28 52 C40 16, 160 16, 172 52 L166 64 C132 54, 68 54, 34 64 Z"
          fill="#8E1032"
          stroke="url(#sehraGold)"
          strokeWidth="3"
        />
        {/* Kalgi plume */}
        <path
          d="M100 12 C90 22, 92 34, 100 40 C108 34, 110 22, 100 12 Z"
          fill="url(#sehraGold)"
          stroke="#FFF4E0"
          strokeWidth="1"
        />
        <circle cx="100" cy="40" r="8" fill="#FF2E88" stroke="#FFE499" strokeWidth="2.4" />
        {/* Shimmering pearl ladi strands */}
        {[46, 62, 78, 94, 106, 122, 138, 154].map((x, idx) => (
          <g key={x}>
            <line
              x1={x}
              y1="57"
              x2={x}
              y2={94 + (idx % 2 === 0 ? 18 : 8)}
              stroke="#FFE499"
              strokeWidth="1.5"
              strokeDasharray="2 3"
              opacity="0.92"
            />
            <circle
              cx={x}
              cy={97 + (idx % 2 === 0 ? 18 : 8)}
              r="3"
              fill={idx % 2 === 0 ? '#FF2E88' : '#FFF4E0'}
              stroke="#D99B16"
              strokeWidth="0.9"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (sticker === 'dupatta') {
    return (
      <svg
        viewBox="0 0 200 220"
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dupattaPink" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF2E88" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#C2185B" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        {/* Translucent left & right draped chunari */}
        <path d="M0 0 H116 C64 26, 46 86, 22 188 H0 Z" fill="url(#dupattaPink)" />
        <path d="M200 0 H84 C136 26, 154 86, 178 188 H200 Z" fill="url(#dupattaPink)" />
        {/* Gota-patti gold scalloped borders */}
        <path
          d="M116 0 C64 26, 46 86, 22 188"
          fill="none"
          stroke="#FFC83D"
          strokeWidth="3.5"
          strokeDasharray="6 3"
        />
        <path
          d="M84 0 C136 26, 154 86, 178 188"
          fill="none"
          stroke="#FFC83D"
          strokeWidth="3.5"
          strokeDasharray="6 3"
        />
        {/* Golden maang tikka centerpiece */}
        <line x1="100" y1="0" x2="100" y2="30" stroke="#FFE499" strokeWidth="2.2" />
        <circle cx="100" cy="34" r="6.5" fill="#FFC83D" stroke="#5B0A1E" strokeWidth="1.2" />
        <circle cx="100" cy="34" r="2.8" fill="#FF2E88" />
        {/* Tiny gold sequin dots */}
        <circle cx="24" cy="40" r="2" fill="#FFE499" />
        <circle cx="42" cy="24" r="1.8" fill="#FFE499" />
        <circle cx="176" cy="40" r="2" fill="#FFE499" />
        <circle cx="158" cy="24" r="1.8" fill="#FFE499" />
      </svg>
    );
  }

  // 'shades' — iconic playful retro sunglasses across portrait
  return (
    <svg
      viewBox="0 0 200 220"
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
      aria-hidden="true"
    >
      <g transform="rotate(-4 100 94)">
        <rect x="34" y="76" width="56" height="28" rx="6" fill="#0F0F14" stroke="#FFC83D" strokeWidth="2.5" />
        <rect x="110" y="76" width="56" height="28" rx="6" fill="#0F0F14" stroke="#FFC83D" strokeWidth="2.5" />
        {/* Bridge */}
        <path d="M90 86 H110" stroke="#FFC83D" strokeWidth="4" />
        {/* Temples */}
        <line x1="18" y1="84" x2="34" y2="86" stroke="#FFC83D" strokeWidth="3" />
        <line x1="166" y1="86" x2="182" y2="84" stroke="#FFC83D" strokeWidth="3" />
        {/* Pixel glint reflections */}
        <rect x="44" y="83" width="8" height="4" fill="#FFFFFF" opacity="0.85" />
        <rect x="52" y="87" width="8" height="4" fill="#FFFFFF" opacity="0.5" />
        <rect x="120" y="83" width="8" height="4" fill="#FFFFFF" opacity="0.85" />
        <rect x="128" y="87" width="8" height="4" fill="#FFFFFF" opacity="0.5" />
      </g>
    </svg>
  );
}

export function OrnateFrame({
  children,
  sticker = 'none',
  label,
  size = 'md',
  className = '',
}: OrnateFrameProps) {
  return (
    <div className={`relative inline-flex flex-col items-center shrink-0 ${className}`}>
      {/* Double gilded outer frame */}
      <div
        className={`relative ${SIZE_CLASSES[size]} p-2 bg-gradient-to-br from-gold-pale via-gold to-gold-antique shadow-patrika rounded-sm`}
      >
        {/* Maroon velvet mat */}
        <div className="relative w-full h-full bg-maroon-deep p-1.5 border border-gold-pale/70 overflow-hidden">
          <div className="relative w-full h-full overflow-hidden bg-cream-warm">
            {children}
          </div>
          <StickerOverlay sticker={sticker} />
        </div>

        {/* Corner rosettes */}
        <CornerRosette className="absolute -top-2 -left-2 z-30" />
        <CornerRosette className="absolute -top-2 -right-2 z-30" />
        <CornerRosette className="absolute -bottom-2 -left-2 z-30" />
        <CornerRosette className="absolute -bottom-2 -right-2 z-30" />
      </div>

      {/* Optional brass caption ribbon */}
      {label && (
        <div className="relative z-30 -mt-3 max-w-[96%] px-3 py-0.5 bg-gradient-to-r from-maroon-deep via-maroon to-maroon-deep border border-gold text-gold-pale font-exe text-sm tracking-wider uppercase shadow-md truncate">
          {label}
        </div>
      )}
    </div>
  );
}
