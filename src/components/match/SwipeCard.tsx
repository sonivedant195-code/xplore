import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import {
  BatteryCharging,
  Cpu,
  HardDrive,
  Info,
  MapPin,
  MemoryStick,
  Monitor,
  RotateCw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { MatchProfile } from '@/types/rishta';
import { sfx } from '@/lib/audio';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import { PaisleyCorner } from '@/components/ui/SvgMotifs';
import { ProfileArt } from '@/components/ui/ProfileArt';

export interface SwipeCardProps {
  profile: MatchProfile;
  compatibilityScore: number;
  isTop: boolean;
  stackIndex: number;
  flipped: boolean;
  onFlip: () => void;
  onSwipe: (direction: 'left' | 'right' | 'super') => void;
  onOpenDetails: () => void;
  exitDirection?: 'left' | 'right' | 'super';
  shakeKey?: number;
}

function normalizeCompatibility(score: number): { percent: number; gunas: number } {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  // computeQuickCompatibility returns 0-36 gunas; if a caller passes 0-100%, handle gracefully.
  if (safe <= 36) {
    return {
      gunas: Math.round(safe),
      percent: Math.min(100, Math.round((safe / 36) * 100)),
    };
  }
  const pct = Math.min(100, Math.round(safe));
  return {
    percent: pct,
    gunas: Math.round((pct / 100) * 36),
  };
}

function CompatRing({ percent, gunas }: { percent: number; gunas: number }) {
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, percent)) / 100);
  const strokeColor =
    percent >= 70 ? '#16A34A' : percent >= 50 ? '#D99B16' : '#C62828';

  return (
    <div
      className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-cream shadow-md border-2 border-gold shrink-0"
      title={`${gunas}/36 Gunas (${percent}% compatibility)`}
      aria-label={`Compatibility ${percent} percent, ${gunas} out of 36 gunas`}
    >
      <svg className="w-full h-full -rotate-90 p-0.5" viewBox="0 0 56 56" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="rgba(91,10,30,0.14)"
          strokeWidth="4.5"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display text-sm sm:text-base text-maroon-deep">{percent}%</span>
        <span className="font-exe text-[10px] text-maroon/75">{gunas}/36</span>
      </div>
    </div>
  );
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  profile,
  compatibilityScore,
  isTop,
  stackIndex,
  flipped,
  onFlip,
  onSwipe,
  onOpenDetails,
  exitDirection = 'right',
  shakeKey = 0,
}) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 0, 240], [-14, 0, 14]);
  const rightStampOpacity = useTransform(x, [25, 115], [0, 1]);
  const leftStampOpacity = useTransform(x, [-115, -25], [1, 0]);
  const rightStampScale = useTransform(x, [25, 120], [0.7, 1.06]);
  const leftStampScale = useTransform(x, [-120, -25], [1.06, 0.7]);

  const draggedRef = useRef(false);
  const { percent, gunas } = normalizeCompatibility(compatibilityScore);

  const stackScale = Math.max(0.88, 1 - stackIndex * 0.045);
  const stackY = stackIndex * 12;
  const stackRotate = stackIndex === 0 ? 0 : stackIndex === 1 ? -1.8 : 2.1;

  const handleDragStart = () => {
    draggedRef.current = false;
  };

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 8) {
      draggedRef.current = true;
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isTop) return;
    if (info.offset.x > 105 || info.velocity.x > 480) {
      onSwipe('right');
    } else if (info.offset.x < -105 || info.velocity.x < -480) {
      onSwipe('left');
    }
    window.setTimeout(() => {
      draggedRef.current = false;
    }, 60);
  };

  const handleFlipClick = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (draggedRef.current) return;
    sfx.playCardFlip();
    onFlip();
  };

  const handleDetailsClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sfx.playClick();
    onOpenDetails();
  };

  return (
    <motion.div
      style={
        isTop
          ? { x, rotate, touchAction: 'pan-y', zIndex: 30 - stackIndex }
          : { zIndex: 30 - stackIndex }
      }
      initial={{
        scale: stackScale * 0.94,
        y: stackY + 18,
        opacity: 0,
        rotate: stackRotate,
      }}
      animate={
        isTop && shakeKey > 0
          ? {
              scale: stackScale,
              y: stackY,
              opacity: 1,
              x: [0, -14, 14, -10, 10, -5, 5, 0],
              rotate: [0, -3, 3, -2, 2, 0],
            }
          : {
              scale: stackScale,
              y: stackY,
              opacity: stackIndex <= 2 ? 1 - stackIndex * 0.08 : 0,
              rotate: isTop ? 0 : stackRotate,
            }
      }
      exit={{
        x: exitDirection === 'left' ? -360 : exitDirection === 'super' ? 0 : 340,
        y: exitDirection === 'super' ? -280 : 0,
        opacity: 0,
        rotate: exitDirection === 'left' ? -18 : exitDirection === 'super' ? -4 : 16,
        scale: 0.92,
        transition: { duration: 0.24, ease: 'easeIn' },
      }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      dragDirectionLock
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      className={`absolute inset-0 w-full h-full select-none ${
        isTop ? 'cursor-grab active:cursor-grabbing touch-pan-y' : 'pointer-events-none'
      }`}
    >
      {/* Live drag-right inked stamp */}
      {isTop && (
        <motion.div
          style={{ opacity: rightStampOpacity, scale: rightStampScale }}
          className="pointer-events-none absolute top-14 left-4 z-50 border-[4px] border-emerald-700 bg-[#F2FFF4]/92 px-3 py-1.5 rounded-sm -rotate-12 shadow-lg"
          aria-hidden="true"
        >
          <span className="font-display text-xl sm:text-2xl tracking-wider text-emerald-800 uppercase whitespace-nowrap">
            RISHTA PAKKA?
          </span>
        </motion.div>
      )}

      {/* Live drag-left inked stamp */}
      {isTop && (
        <motion.div
          style={{ opacity: leftStampOpacity, scale: leftStampScale }}
          className="pointer-events-none absolute top-14 right-4 z-50 border-[4px] border-sindoor bg-[#FFF4E0]/92 px-3 py-1.5 rounded-sm rotate-12 shadow-lg"
          aria-hidden="true"
        >
          <span className="font-display text-xl sm:text-2xl tracking-wider text-sindoor uppercase whitespace-nowrap">
            NAHI CHALEGA
          </span>
        </motion.div>
      )}

      {/* 3D Flip Container */}
      <div className="perspective-1200 w-full h-full">
        <motion.div
          className="preserve-3d relative w-full h-full"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        >
          {/* ================= FRONT FACE ================= */}
          <article
            onClick={() => isTop && handleFlipClick()}
            className="backface-hidden absolute inset-0 w-full h-full rounded-xl overflow-hidden patrika-card patrika-grain flex flex-col"
            aria-label={`${profile.name}, ${profile.gotra}, ${profile.city}`}
          >
            {/* Top Win98/Shadi micro title bar */}
            <div
              className="flex items-center justify-between gap-2 px-3 py-1.5 text-cream font-exe text-sm tracking-wider border-b-2 border-gold"
              style={{
                background: `linear-gradient(90deg, #5B0A1E 0%, ${profile.accentColor} 100%)`,
              }}
            >
              <span className="truncate">BIODATA • {profile.profileKey.toUpperCase()}.EXE</span>
              <span className="shrink-0 bg-gold text-maroon-deep px-1.5 py-[1px] text-[11px] font-body font-bold rounded-sm">
                {profile.gotra}
              </span>
            </div>

            {/* Decorative paisleys */}
            <PaisleyCorner flip="tl" className="pointer-events-none absolute top-9 left-1 w-9 h-9 opacity-45" />
            <PaisleyCorner flip="tr" className="pointer-events-none absolute top-9 right-1 w-9 h-9 opacity-45" />

            {/* Card front body */}
            <div className="relative z-10 flex-1 flex flex-col items-center px-3.5 sm:px-5 pt-3.5 pb-3 overflow-hidden">
              {/* Portrait + floating compatibility ring */}
              <div className="relative flex items-center justify-center mb-2.5">
                <OrnateFrame
                  size="md"
                  sticker={profile.frameSticker}
                  label={`${profile.ageYears} Yrs • ${profile.formFactor}`}
                >
                  <ProfileArt
                    profileKey={profile.profileKey}
                    imageUrl={profile.imageUrl}
                    photoDataUrl={profile.photoDataUrl}
                    name={profile.name}
                    gotra={profile.gotra}
                    className="w-full h-full"
                  />
                </OrnateFrame>

                <div className="absolute -right-7 sm:-right-9 top-2 z-30">
                  <CompatRing percent={percent} gunas={gunas} />
                </div>
              </div>

              {/* Name & Location */}
              <div className="w-full text-center mt-1">
                <h3 className="font-display text-2xl sm:text-[28px] leading-tight text-maroon truncate">
                  {profile.name}
                </h3>
                <p className="inline-flex items-center justify-center gap-1 text-xs sm:text-sm font-medium text-maroon/80 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-rani shrink-0" />
                  <span className="truncate">{profile.city}</span>
                </p>
                <p className="text-xs text-maroon/75 line-clamp-1 mt-0.5 font-medium">
                  {profile.occupation}
                </p>
              </div>

              {/* Tagline pill */}
              <div className="mt-2 px-3 py-1 rounded-full bg-gold/25 border border-gold-rich/45 text-[11px] sm:text-xs font-semibold text-maroon-deep text-center line-clamp-1">
                “{profile.tagline}”
              </div>

              {/* Aunty one-liner strip */}
              <div className="mt-auto w-full rounded-md bg-white/80 border border-dashed border-maroon/30 px-3 py-2 text-left">
                <p className="text-[10px] font-exe uppercase tracking-wider text-rani-deep flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Sharmaji Aunty Says:
                </p>
                <p className="font-aunty text-xs sm:text-[13.5px] leading-snug text-maroon-deep line-clamp-2 mt-0.5">
                  “{profile.auntyOneLiner}”
                </p>
              </div>
            </div>

            {/* Bottom action strip */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-cream-warm/90 border-t border-gold-antique/35">
              <button
                type="button"
                onClick={handleFlipClick}
                className="win98-button inline-flex items-center gap-1 text-xs py-1 px-2.5"
                aria-label="Flip card to view full specs"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Tap to Flip Specs
              </button>
              <button
                type="button"
                onClick={handleDetailsClick}
                className="inline-flex items-center gap-1 text-xs font-semibold text-winteal-dark hover:text-rani transition-colors px-2 py-1"
                aria-label={`Inspect full biodata of ${profile.name}`}
              >
                <Info className="w-3.5 h-3.5" />
                Full Patrika
              </button>
            </div>
          </article>

          {/* ================= BACK FACE ================= */}
          <article
            onClick={() => isTop && handleFlipClick()}
            className="backface-hidden rotate-y-180 absolute inset-0 w-full h-full rounded-xl overflow-hidden patrika-card patrika-grain flex flex-col"
            aria-label={`${profile.name} detailed hardware biodata`}
          >
            {/* Back title bar */}
            <div
              className="flex items-center justify-between gap-2 px-3 py-1.5 text-cream font-exe text-sm tracking-wider border-b-2 border-gold"
              style={{
                background: `linear-gradient(90deg, ${profile.accentColor} 0%, #5B0A1E 100%)`,
              }}
            >
              <span className="truncate">SPECS_SHEET • {profile.name.toUpperCase()}</span>
              <span className="shrink-0 text-gold-pale">{percent}% MATCH</span>
            </div>

            {/* Scrollable details body */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 text-maroon-deep">
              {/* Hardware spec grid */}
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <div className="rounded bg-white/85 border border-gold-antique/30 px-2 py-1.5 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-rani shrink-0" />
                  <span className="truncate">
                    <strong>{profile.cpuCores} Cores</strong> CPU
                  </span>
                </div>
                <div className="rounded bg-white/85 border border-gold-antique/30 px-2 py-1.5 flex items-center gap-1.5">
                  <MemoryStick className="w-3.5 h-3.5 text-winteal shrink-0" />
                  <span className="truncate">
                    <strong>{profile.ramGb} GB</strong> RAM
                  </span>
                </div>
                <div className="rounded bg-white/85 border border-gold-antique/30 px-2 py-1.5 flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-maroon shrink-0" />
                  <span className="truncate">
                    <strong>{profile.storageGb} GB</strong> Disk
                  </span>
                </div>
                <div className="rounded bg-white/85 border border-gold-antique/30 px-2 py-1.5 flex items-center gap-1.5">
                  <BatteryCharging className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="truncate">
                    <strong>{profile.batteryLevel}%</strong> {profile.batteryCharging ? 'Plugged' : 'Solo'}
                  </span>
                </div>
                <div className="col-span-2 rounded bg-white/85 border border-gold-antique/30 px-2 py-1.5 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-gold-antique shrink-0" />
                  <span className="truncate">{profile.screenSize}</span>
                </div>
              </div>

              {/* Salary & Family */}
              <div className="rounded-md bg-maroon/5 border border-maroon/15 p-2.5 space-y-1.5 text-xs">
                <p>
                  <span className="font-bold text-maroon uppercase text-[10px] tracking-wide block">
                    Salary (In Cycles)
                  </span>
                  {profile.salaryInCycles}
                </p>
                <p>
                  <span className="font-bold text-maroon uppercase text-[10px] tracking-wide block">
                    Family Background
                  </span>
                  <span className="text-maroon/85 leading-snug">{profile.familyBackground}</span>
                </p>
              </div>

              {/* Green & Red flags */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Green Flags
                </p>
                <div className="flex flex-wrap gap-1">
                  {profile.greenFlags.map((flag) => (
                    <span
                      key={flag}
                      className="text-[10.5px] leading-tight px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-400/50"
                    >
                      {flag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-sindoor flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Red Flags
                </p>
                <div className="flex flex-wrap gap-1">
                  {profile.redFlags.map((flag) => (
                    <span
                      key={flag}
                      className="text-[10.5px] leading-tight px-2 py-0.5 rounded bg-rose-100 text-sindoor border border-rose-400/50"
                    >
                      {flag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Hobbies & Biggest Flaw */}
              <div className="text-xs space-y-1">
                <p className="font-bold text-maroon text-[10px] uppercase tracking-wide">Hobbies</p>
                <p className="text-maroon/85 leading-snug">{profile.hobbies.join(' • ')}</p>
              </div>

              <div className="text-xs rounded bg-rose-50/90 border border-sindoor/30 p-2">
                <span className="font-bold text-sindoor text-[10px] uppercase block">Biggest Flaw</span>
                <p className="text-maroon-deep leading-snug">{profile.biggestFlaw}</p>
              </div>

              {/* Dowry ask ribbon */}
              <div className="rounded-md bg-gradient-to-r from-gold/35 via-gold-pale/70 to-gold/35 border-2 border-gold-rich/70 p-2.5">
                <span className="font-exe text-xs uppercase tracking-wider text-maroon block">
                  Official Dowry Ask (Satirical Shagun)
                </span>
                <p className="font-semibold text-xs text-maroon-deep mt-0.5 leading-snug">
                  {profile.dowryAsk}
                </p>
              </div>
            </div>

            {/* Back footer strip */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-cream-warm/90 border-t border-gold-antique/35">
              <button
                type="button"
                onClick={handleFlipClick}
                className="win98-button inline-flex items-center gap-1 text-xs py-1 px-2.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Flip to Portrait
              </button>
              <button
                type="button"
                onClick={handleDetailsClick}
                className="btn-teal rounded-sm text-xs px-2.5 py-1 inline-flex items-center gap-1"
              >
                <Info className="w-3 h-3" />
                Open Full Patrika
              </button>
            </div>
          </article>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default SwipeCard;
