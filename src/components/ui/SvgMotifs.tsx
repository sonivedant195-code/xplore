import type { SVGProps } from 'react';

interface PaisleyCornerProps {
  className?: string;
  flip?: 'tl' | 'tr' | 'bl' | 'br';
  color?: string;
}

const FLIP_TRANSFORM: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
  tl: '',
  tr: 'scale(-1, 1)',
  bl: 'scale(1, -1)',
  br: 'scale(-1, -1)',
};

export function PaisleyCorner({
  className = 'w-14 h-14',
  flip = 'tl',
  color = '#D99B16',
}: PaisleyCornerProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ transform: FLIP_TRANSFORM[flip], transformOrigin: 'center' }}
    >
      {/* Outer gilded frame L-bracket */}
      <path
        d="M4 72V16C4 9.373 9.373 4 16 4H72"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M9 64V18C9 13.029 13.029 9 18 9H64"
        stroke={color}
        strokeWidth="1"
        strokeDasharray="2 3"
        opacity="0.85"
      />
      {/* Corner rosette */}
      <circle cx="14" cy="14" r="4.2" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.4" />
      <circle cx="14" cy="14" r="1.7" fill={color} />
      {/* Intricate ambi/paisley curl */}
      <path
        d="M18 18C26 14 38 14 42 23C45.5 31 37 40 28 38C22 36.7 21 30 25 27C28 24.8 32 26 32.2 29.2C32.4 31.8 29.8 32.6 28.4 31.6"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Mirror kalka tendril along left */}
      <path
        d="M18 18C14 26 14 38 23 42C31 45.5 40 37 38 28"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Leaf drops along axes */}
      <path d="M46 14C52 10 58 10 61 13C58 16 52 16 46 14Z" fill={color} fillOpacity="0.6" />
      <path d="M14 46C10 52 10 58 13 61C16 58 16 52 14 46Z" fill={color} fillOpacity="0.6" />
      {/* Accent dots (bindu filigree) */}
      <circle cx="48" cy="20" r="1.6" fill={color} />
      <circle cx="55" cy="19" r="1.1" fill={color} opacity="0.8" />
      <circle cx="20" cy="48" r="1.6" fill={color} />
      <circle cx="19" cy="55" r="1.1" fill={color} opacity="0.8" />
      <circle cx="33" cy="20" r="1.3" fill={color} />
      <circle cx="20" cy="33" r="1.3" fill={color} />
      <circle cx="43" cy="31" r="1.5" fill="#FF2E88" opacity="0.72" />
      <circle cx="31" cy="43" r="1.5" fill="#FF2E88" opacity="0.72" />
      <path
        d="M27 29.5L29.5 27L31.5 29.5L29.5 32L27 29.5Z"
        fill={color}
        fillOpacity="0.65"
      />
    </svg>
  );
}

interface ToranBannerProps {
  className?: string;
}

export function ToranBanner({ className = 'w-full h-9' }: ToranBannerProps) {
  const scallops = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return (
    <svg
      viewBox="0 0 720 46"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="toranCord" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D99B16" />
          <stop offset="50%" stopColor="#FFE499" />
          <stop offset="100%" stopColor="#D99B16" />
        </linearGradient>
        <linearGradient id="mangoLeaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B8C3B" />
          <stop offset="100%" stopColor="#1B5E20" />
        </linearGradient>
        <radialGradient id="gendaOrange" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFD54F" />
          <stop offset="55%" stopColor="#FF9800" />
          <stop offset="100%" stopColor="#D84315" />
        </radialGradient>
        <radialGradient id="gendaGold" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFF59D" />
          <stop offset="55%" stopColor="#FFC83D" />
          <stop offset="100%" stopColor="#E65100" />
        </radialGradient>
      </defs>

      {/* Top silk scalloped cord */}
      <path
        d="M0 3 H720"
        stroke="url(#toranCord)"
        strokeWidth="3.2"
      />

      {scallops.map((i) => {
        const x = i * 60;
        const cx = x + 30;
        const isOdd = i % 2 === 1;
        return (
          <g key={i}>
            {/* Mango leaf drape */}
            <path
              d={`M${x + 12} 4 C${x + 10} 18, ${x + 18} 30, ${x + 21} 33 C${x + 24} 28, ${x + 28} 16, ${x + 26} 4 Z`}
              fill="url(#mangoLeaf)"
            />
            <path
              d={`M${x + 34} 4 C${x + 32} 16, ${x + 36} 28, ${x + 39} 33 C${x + 42} 30, ${x + 50} 18, ${x + 48} 4 Z`}
              fill="url(#mangoLeaf)"
            />
            <path
              d={`M${x + 19} 6 Q${x + 20} 19 ${x + 21} 30`}
              stroke="#A5D6A7"
              strokeWidth="0.7"
              opacity="0.55"
            />
            <path
              d={`M${x + 41} 6 Q${x + 40} 19 ${x + 39} 30`}
              stroke="#A5D6A7"
              strokeWidth="0.7"
              opacity="0.55"
            />
            {/* Hanging marigold garland bead swag */}
            <path
              d={`M${x} 5 Q${cx} 28 ${x + 60} 5`}
              stroke="#FFE499"
              strokeWidth="1.2"
              fill="none"
            />
            {/* Small gold beads */}
            <circle cx={x + 15} cy="12" r="2.1" fill="#FFC83D" />
            <circle cx={x + 45} cy="12" r="2.1" fill="#FFC83D" />
            {/* Center marigold blossom */}
            <circle cx={cx} cy={isOdd ? 17 : 15} r="8.2" fill={isOdd ? 'url(#gendaGold)' : 'url(#gendaOrange)'} />
            <circle cx={cx} cy={isOdd ? 17 : 15} r="4.6" fill="none" stroke="#FFF4E0" strokeWidth="1" strokeDasharray="1.8 1.8" opacity="0.7" />
            <circle cx={cx} cy={isOdd ? 17 : 15} r="1.8" fill="#8E24AA" opacity="0.4" />
            {/* Hanging rose/rani tassel tip */}
            <line x1={cx} y1="24" x2={cx} y2={isOdd ? 37 : 33} stroke="#FFC83D" strokeWidth="1.2" />
            <circle cx={cx} cy={isOdd ? 38.5 : 34.5} r={isOdd ? 3.2 : 2.6} fill={isOdd ? '#FF2E88' : '#FFC83D'} />
            <circle cx={x} cy="6" r="5" fill={isOdd ? 'url(#gendaOrange)' : 'url(#gendaGold)'} />
          </g>
        );
      })}
      <circle cx="720" cy="6" r="5" fill="url(#gendaGold)" />
    </svg>
  );
}

interface MandalaSpinnerProps {
  className?: string;
  size?: number;
}

export function MandalaSpinner({ className = '', size = 120 }: MandalaSpinnerProps) {
  const petals = Array.from({ length: 12 }, (_, idx) => idx * 30);
  const beads = Array.from({ length: 24 }, (_, idx) => idx * 15);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="mandalaGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE499" />
          <stop offset="50%" stopColor="#FFC83D" />
          <stop offset="100%" stopColor="#D99B16" />
        </linearGradient>
      </defs>

      {/* Outer halo rings */}
      <circle cx="60" cy="60" r="56" stroke="url(#mandalaGold)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.7" />
      <circle cx="60" cy="60" r="51" stroke="url(#mandalaGold)" strokeWidth="1.8" />

      {/* 24 perimeter pearl dots */}
      {beads.map((angle) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <circle
            key={angle}
            cx={60 + Math.cos(rad) * 53.5}
            cy={60 + Math.sin(rad) * 53.5}
            r="1.45"
            fill="#FFE499"
          />
        );
      })}

      {/* 12 outer lotus petals */}
      {petals.map((angle) => (
        <g key={`o-${angle}`} transform={`rotate(${angle} 60 60)`}>
          <path
            d="M60 11 C67 21, 69 30, 60 36 C51 30, 53 21, 60 11 Z"
            fill="#FF2E88"
            fillOpacity="0.24"
            stroke="url(#mandalaGold)"
            strokeWidth="1.45"
          />
          <path
            d="M60 16 C63.5 22, 64 28, 60 32 C56 28, 56.5 22, 60 16 Z"
            fill="url(#mandalaGold)"
            fillOpacity="0.45"
          />
        </g>
      ))}

      {/* Inner scalloped ring */}
      <circle cx="60" cy="60" r="31" stroke="url(#mandalaGold)" strokeWidth="1.5" fill="#5B0A1E" fillOpacity="0.35" />

      {/* 12 offset inner petals */}
      {petals.map((angle) => (
        <g key={`i-${angle}`} transform={`rotate(${angle + 15} 60 60)`}>
          <path
            d="M60 31 C65 38, 65 45, 60 49 C55 45, 55 38, 60 31 Z"
            fill="#FFC83D"
            fillOpacity="0.32"
            stroke="#FFE499"
            strokeWidth="1"
          />
        </g>
      ))}

      {/* Sacred geometric squares */}
      <rect
        x="46"
        y="46"
        width="28"
        height="28"
        stroke="url(#mandalaGold)"
        strokeWidth="1.3"
        fill="none"
        transform="rotate(0 60 60)"
      />
      <rect
        x="46"
        y="46"
        width="28"
        height="28"
        stroke="#FF2E88"
        strokeWidth="1.2"
        fill="none"
        transform="rotate(45 60 60)"
      />

      {/* Core jewel */}
      <circle cx="60" cy="60" r="9" fill="url(#mandalaGold)" />
      <circle cx="60" cy="60" r="5" fill="#5B0A1E" />
      <circle cx="60" cy="60" r="2.2" fill="#FFF4E0" />
    </svg>
  );
}

interface DiyaLampProps {
  className?: string;
  lit?: boolean;
}

export function DiyaLamp({ className = 'w-12 h-12', lit = true }: DiyaLampProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="diyaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE082" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#FF9800" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FF9800" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="brassBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE499" />
          <stop offset="45%" stopColor="#D99B16" />
          <stop offset="100%" stopColor="#8C5808" />
        </linearGradient>
        <linearGradient id="flameOuter" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0%" stopColor="#FF3D00" />
          <stop offset="55%" stopColor="#FF9800" />
          <stop offset="100%" stopColor="#FFEA00" />
        </linearGradient>
      </defs>

      {lit && (
        <>
          <circle cx="32" cy="21" r="19" fill="url(#diyaGlow)">
            <animate attributeName="r" values="17;21;18;20;17" dur="2.1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.85;1;0.8;0.95;0.85" dur="1.7s" repeatCount="indefinite" />
          </circle>
          {/* Animated outer flame */}
          <path d="M32 6 C38 14, 41 21, 32 30 C23 21, 26 14, 32 6 Z" fill="url(#flameOuter)">
            <animate
              attributeName="d"
              values="M32 6 C38 14, 41 21, 32 30 C23 21, 26 14, 32 6 Z;M33 5 C39 14, 40 22, 32 30 C24 22, 26 13, 33 5 Z;M31 7 C37 15, 41 21, 32 30 C23 21, 25 14, 31 7 Z;M32 6 C38 14, 41 21, 32 30 C23 21, 26 14, 32 6 Z"
              dur="1.15s"
              repeatCount="indefinite"
            />
          </path>
          {/* White-hot inner flame core */}
          <path d="M32 14 C35 19, 36 24, 32 28 C28 24, 29 19, 32 14 Z" fill="#FFFDE7">
            <animate attributeName="opacity" values="0.9;1;0.82;1;0.9" dur="0.85s" repeatCount="indefinite" />
          </path>
        </>
      )}

      {/* Wick */}
      <path d="M32 28 L32 34" stroke="#3D0513" strokeWidth="2.4" strokeLinecap="round" />

      {/* Ghee/oil surface */}
      <ellipse cx="32" cy="37" rx="18" ry="5.5" fill="#7A142D" stroke="#FFE499" strokeWidth="1.2" />
      <ellipse cx="32" cy="37.5" rx="14" ry="3.2" fill={lit ? '#FFB72B' : '#A16B1C'} opacity="0.6" />

      {/* Carved brass bowl */}
      <path
        d="M11 36 C12 49, 21 54, 32 54 C43 54, 52 49, 53 36 C47 41, 17 41, 11 36 Z"
        fill="url(#brassBody)"
        stroke="#5B0A1E"
        strokeWidth="1.2"
      />
      {/* Fluted scallop decor on lamp */}
      <path
        d="M17 42 Q24 48 32 48 Q40 48 47 42"
        stroke="#FFF4E0"
        strokeWidth="1"
        strokeDasharray="2 2.5"
        opacity="0.72"
      />
      {/* Pedestal base */}
      <path d="M24 54 L20 59 H44 L40 54 Z" fill="url(#brassBody)" stroke="#5B0A1E" strokeWidth="1" />
      <circle cx="32" cy="44" r="2.2" fill="#FF2E88" stroke="#FFE499" strokeWidth="0.7" />
    </svg>
  );
}

export function KalashIcon({ className = 'w-10 h-10', ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className} {...rest}>
      <defs>
        <linearGradient id="kalashPot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE082" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="cocoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A16207" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>

      {/* Five arching mango leaves */}
      <path d="M32 28 C19 25, 11 19, 10 12 C19 12, 27 17, 32 26 Z" fill="#2E7D32" />
      <path d="M32 28 C45 25, 53 19, 54 12 C45 12, 37 17, 32 26 Z" fill="#2E7D32" />
      <path d="M32 26 C22 18, 17 11, 19 4 C26 7, 30 15, 32 24 Z" fill="#388E3C" />
      <path d="M32 26 C42 18, 47 11, 45 4 C38 7, 34 15, 32 24 Z" fill="#388E3C" />

      {/* Sacred coconut */}
      <ellipse cx="32" cy="18" rx="9" ry="11" fill="url(#cocoGrad)" stroke="#FFE499" strokeWidth="1" />
      {/* Vermilion tilak on coconut */}
      <path d="M32 11 L35 16 L32 20 L29 16 Z" fill="#FF2E88" />

      {/* Red kalava thread collar */}
      <rect x="21" y="25" width="22" height="5.5" rx="2.5" fill="#C62828" stroke="#FFC83D" strokeWidth="1.1" />
      <path d="M23 27.8 H41" stroke="#FFC83D" strokeWidth="1" strokeDasharray="3 2" />

      {/* Golden copper pot */}
      <path
        d="M22 30 C12 36, 11 49, 20 56 H44 C53 49, 52 36, 42 30 Z"
        fill="url(#kalashPot)"
        stroke="#5B0A1E"
        strokeWidth="1.4"
      />
      {/* Auspicious diamond-bindu center emblem */}
      <path d="M32 37 L38 43 L32 49 L26 43 Z" fill="#C62828" stroke="#FFE499" strokeWidth="1.2" />
      <circle cx="32" cy="43" r="1.9" fill="#FFF4E0" />
      {/* Ornamental pearl band */}
      <path d="M16 42 Q22 46 25 43 M39 43 Q42 46 48 42" stroke="#FFF4E0" strokeWidth="1.1" strokeDasharray="1.8 2" opacity="0.8" />
      {/* Base rim */}
      <rect x="20" y="55" width="24" height="4" rx="2" fill="#9E6E0B" stroke="#5B0A1E" strokeWidth="1" />
    </svg>
  );
}

interface ShubhLabhHeaderProps {
  left?: string;
  right?: string;
  invocation?: string;
  className?: string;
}

export function ShubhLabhHeader({
  left = 'शुभ',
  right = 'लाभ',
  invocation = '|| श्री सीपीयू देवाय नमः ||',
  className = '',
}: ShubhLabhHeaderProps) {
  return (
    <div
      className={`flex items-center justify-between gap-2 sm:gap-4 px-2 py-1 select-none ${className}`}
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="inline-block w-1.5 h-1.5 rotate-45 bg-gold-rich" />
        <span className="font-display text-sm sm:text-base tracking-wide text-sindoor">
          {left}
        </span>
      </div>

      <div className="flex items-center gap-2 min-w-0 flex-1 justify-center">
        <span className="hidden sm:block h-[1px] flex-1 max-w-[48px] bg-gradient-to-r from-transparent to-gold-rich" />
        <p className="font-display text-xs sm:text-sm md:text-base text-maroon text-center tracking-wide truncate">
          {invocation}
        </p>
        <span className="hidden sm:block h-[1px] flex-1 max-w-[48px] bg-gradient-to-l from-transparent to-gold-rich" />
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="font-display text-sm sm:text-base tracking-wide text-sindoor">
          {right}
        </span>
        <span className="inline-block w-1.5 h-1.5 rotate-45 bg-gold-rich" />
      </div>
    </div>
  );
}

export function SparkleCluster({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" fill="none" aria-hidden="true" className={className}>
      <path
        d="M28 6 Q29 22 44 23 Q29 24 28 40 Q27 24 12 23 Q27 22 28 6 Z"
        fill="#FFC83D"
      >
        <animate attributeName="opacity" values="0.75;1;0.6;1;0.75" dur="2.2s" repeatCount="indefinite" />
      </path>
      <path
        d="M46 34 Q47 41 54 42 Q47 43 46 50 Q45 43 38 42 Q45 41 46 34 Z"
        fill="#FFF4E0"
      >
        <animate attributeName="opacity" values="1;0.45;1" dur="1.8s" repeatCount="indefinite" />
      </path>
      <path
        d="M12 38 Q12.8 43 18 43.8 Q12.8 44.5 12 49.5 Q11.2 44.5 6 43.8 Q11.2 43 12 38 Z"
        fill="#FF2E88"
      >
        <animate attributeName="opacity" values="0.5;1;0.5" dur="2.5s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}
