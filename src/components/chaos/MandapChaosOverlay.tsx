import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Volume2, VolumeX, FastForward, HeartHandshake } from 'lucide-react';
import { sfx } from '@/lib/audio';

type ScenePhase = 'mandap' | 'trigger' | 'fight' | 'end';

export interface MandapChaosOverlayProps {
  open: boolean;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onClose: () => void;
}

const FLYING_PROPS = [
  { emoji: '🩴', xStart: -160, xEnd: 170, yStart: -40, yEnd: 60, delay: 0.0, rot: 540 },
  { emoji: '🪑', xStart: 180, xEnd: -160, yStart: -60, yEnd: 50, delay: 0.35, rot: -420 },
  { emoji: '🥟', xStart: -140, xEnd: 120, yStart: 80, yEnd: -90, delay: 0.65, rot: 720 },
  { emoji: '🔌', xStart: 150, xEnd: -140, yStart: 90, yEnd: -80, delay: 0.9, rot: -640 },
  { emoji: '🩴', xStart: 160, xEnd: -175, yStart: -20, yEnd: 70, delay: 1.35, rot: 600 },
  { emoji: '🥟', xStart: -180, xEnd: 150, yStart: -50, yEnd: 85, delay: 1.75, rot: -520 },
  { emoji: '🔌', xStart: -130, xEnd: 160, yStart: 70, yEnd: -70, delay: 2.15, rot: 480 },
  { emoji: '🪑', xStart: -170, xEnd: 170, yStart: -70, yEnd: 40, delay: 2.55, rot: 360 },
];

const FIGHT_CHARACTERS = [
  {
    id: 'bua',
    name: 'Bua ji',
    emoji: '😤',
    quote: 'Dahej mein charger kahan hai?!',
    posClass: 'top-3 left-2 sm:left-4',
    accent: 'border-rose-400 bg-rose-950/90',
    showAt: 'trigger' as const,
  },
  {
    id: 'fufaji',
    name: 'Fufaji',
    emoji: '😠',
    quote: 'Mujhe kisi ne chai nahi poochi!',
    posClass: 'top-3 right-2 sm:right-4',
    accent: 'border-amber-400 bg-amber-950/90',
    showAt: 'fight' as const,
  },
  {
    id: 'aunty',
    name: 'Aunty',
    emoji: '😱',
    quote: '8 GB RAM? Humein dhokha diya!',
    posClass: 'bottom-20 sm:bottom-24 left-2 sm:left-4',
    accent: 'border-fuchsia-400 bg-fuchsia-950/90',
    showAt: 'fight' as const,
  },
  {
    id: 'mama',
    name: 'Mama ji',
    emoji: '😡',
    quote: 'Baraat wapas le chalo!',
    posClass: 'bottom-20 sm:bottom-24 right-2 sm:right-4',
    accent: 'border-orange-400 bg-orange-950/90',
    showAt: 'fight' as const,
  },
];

function MandapSvg({ collapsed, zoomIn }: { collapsed: boolean; zoomIn: boolean }) {
  return (
    <motion.div
      animate={
        collapsed
          ? { rotate: -14, y: 82, scale: 0.96, scaleY: 0.7, opacity: 0.72 }
          : zoomIn
            ? { rotate: 0, y: -4, scale: 1.16, scaleY: 1, opacity: 1 }
            : { rotate: 0, y: 0, scale: 1, scaleY: 1, opacity: 1 }
      }
      transition={
        collapsed
          ? { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
          : { duration: 2.2, ease: [0.25, 0.1, 0.25, 1] }
      }
      className="relative mx-auto w-full max-w-[380px] sm:max-w-[490px]"
    >
      <svg
        viewBox="0 0 460 310"
        className="w-full h-auto drop-shadow-[0_18px_36px_rgba(0,0,0,0.75)]"
        aria-label="Wedding mandap with laptop bride and groom"
      >
        <defs>
          <radialGradient id="mandapGlow" cx="50%" cy="62%" r="58%">
            <stop offset="0%" stopColor="rgba(255, 214, 102, 0.65)" />
            <stop offset="50%" stopColor="rgba(255, 120, 40, 0.24)" />
            <stop offset="100%" stopColor="rgba(255, 120, 40, 0)" />
          </radialGradient>
          <radialGradient id="fireHalo" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="rgba(255, 238, 128, 0.9)" />
            <stop offset="55%" stopColor="rgba(255, 140, 20, 0.38)" />
            <stop offset="100%" stopColor="rgba(255, 80, 0, 0)" />
          </radialGradient>
          <linearGradient id="pillarShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5C091E" />
            <stop offset="30%" stopColor="#B81D3D" />
            <stop offset="55%" stopColor="#FFD262" />
            <stop offset="78%" stopColor="#9E1432" />
            <stop offset="100%" stopColor="#420514" />
          </linearGradient>
          <linearGradient id="canopyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#61081F" />
            <stop offset="55%" stopColor="#9C1434" />
            <stop offset="100%" stopColor="#C62828" />
          </linearGradient>
          <linearGradient id="platformGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8A1A36" />
            <stop offset="100%" stopColor="#400615" />
          </linearGradient>
          <linearGradient id="goldBar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#A66B07" />
            <stop offset="48%" stopColor="#FFE58F" />
            <stop offset="100%" stopColor="#9A6005" />
          </linearGradient>
        </defs>

        {/* Warm courtyard twilight glow */}
        <ellipse cx="230" cy="182" rx="215" ry="125" fill="url(#mandapGlow)" />

        {/* Hanging background fairy lights */}
        {[64, 112, 160, 230, 300, 348, 396].map((lx, i) => (
          <g key={lx}>
            <line x1={lx} y1="18" x2={lx} y2={58 + (i % 2) * 18} stroke="rgba(255,214,102,0.45)" strokeWidth="1" />
            <circle cx={lx} cy={60 + (i % 2) * 18} r="4" fill="#FFF3B0" opacity="0.85" />
            <circle cx={lx} cy={60 + (i % 2) * 18} r="9" fill="rgba(255,204,77,0.22)" />
          </g>
        ))}

        {/* Ground shadow under platform */}
        <ellipse cx="230" cy="292" rx="210" ry="12" fill="rgba(0,0,0,0.48)" />

        {/* Stepped velvet platform */}
        <rect x="34" y="254" width="392" height="24" rx="5" fill="url(#platformGrad)" stroke="url(#goldBar)" strokeWidth="3" />
        <rect x="20" y="274" width="420" height="16" rx="4" fill="#320410" stroke="#B7790A" strokeWidth="2" />
        {/* Red carpet runner */}
        <rect x="140" y="254" width="180" height="22" fill="rgba(220, 38, 38, 0.45)" />

        {/* Back shaded pillars */}
        <rect x="106" y="92" width="16" height="162" rx="3" fill="#5A0B1F" stroke="#B7790A" strokeWidth="1.8" />
        <rect x="338" y="92" width="16" height="162" rx="3" fill="#5A0B1F" stroke="#B7790A" strokeWidth="1.8" />

        {/* Front 3D-shaded ornate pillars */}
        <rect x="54" y="80" width="26" height="174" rx="4" fill="url(#pillarShade)" stroke="#FFD54F" strokeWidth="2" />
        <rect x="380" y="80" width="26" height="174" rx="4" fill="url(#pillarShade)" stroke="#FFD54F" strokeWidth="2" />
        {/* Pillar brass bases & capitals */}
        <rect x="48" y="242" width="38" height="12" rx="3" fill="url(#goldBar)" />
        <rect x="374" y="242" width="38" height="12" rx="3" fill="url(#goldBar)" />
        <rect x="48" y="78" width="38" height="10" rx="2" fill="url(#goldBar)" />
        <rect x="374" y="78" width="38" height="10" rx="2" fill="url(#goldBar)" />

        {/* Pleated royal canopy roof */}
        <polygon points="24,80 230,12 436,80" fill="url(#canopyGrad)" stroke="url(#goldBar)" strokeWidth="3.5" />
        {[90, 145, 200, 260, 315, 370].map((px) => (
          <line key={px} x1="230" y1="16" x2={px} y2="78" stroke="rgba(255,200,61,0.22)" strokeWidth="1.5" />
        ))}
        {/* Ornate kalash finial on canopy peak */}
        <circle cx="230" cy="12" r="7" fill="url(#goldBar)" />
        <rect x="34" y="72" width="392" height="16" rx="4" fill="#9E1432" stroke="url(#goldBar)" strokeWidth="2.5" />

        {/* Hanging golden tassels along valance */}
        {Array.from({ length: 13 }).map((_, idx) => {
          const tx = 54 + idx * 29;
          return (
            <g key={tx}>
              <line x1={tx} y1="88" x2={tx} y2="100" stroke="#FFD54F" strokeWidth="1.8" />
              <circle cx={tx} cy="102" r="2.8" fill="#FFC83D" />
            </g>
          );
        })}

        {/* Layered Marigold & Jasmine Garlands */}
        <path d="M54 90 Q142 132 230 90 Q318 132 406 90" fill="none" stroke="#EA580C" strokeWidth="10" strokeLinecap="round" />
        <path d="M54 90 Q142 132 230 90 Q318 132 406 90" fill="none" stroke="#FACC15" strokeWidth="5" strokeDasharray="5 10" strokeLinecap="round" />
        <path d="M80 90 Q230 120 380 90" fill="none" stroke="#FFFBEB" strokeWidth="3.5" strokeDasharray="3 11" strokeLinecap="round" />
        <path d="M80 96 Q230 126 380 96" fill="none" stroke="#FF2E88" strokeWidth="3" strokeDasharray="3 14" strokeLinecap="round" />

        {/* Flanking glowing brass diyas */}
        {[98, 362].map((dx) => (
          <g key={dx} transform={`translate(${dx}, 244)`}>
            <ellipse cx="0" cy="4" rx="11" ry="4" fill="url(#goldBar)" />
            <motion.path
              d="M0 1 C-4 -6, -2 -12, 0 -16 C2 -12, 4 -6, 0 1 Z"
              fill="#FFAB00"
              animate={collapsed ? { opacity: 0 } : { scaleY: [1, 1.2, 0.9, 1] }}
              transition={{ duration: 0.55, repeat: Infinity }}
              style={{ originX: '0px', originY: '1px' }}
            />
          </g>
        ))}

        {/* Grounded havan kund + realistic flickering fire & rising smoke */}
        <ellipse cx="230" cy="254" rx="38" ry="6" fill="rgba(0,0,0,0.42)" />
        {!collapsed && (
          <circle cx="230" cy="212" r="56" fill="url(#fireHalo)" />
        )}
        <polygon points="200,254 260,254 272,226 188,226" fill="#6D3313" stroke="url(#goldBar)" strokeWidth="2.2" />
        <polygon points="196,226 264,226 256,218 204,218" fill="#4A210B" />
        {/* Wood logs */}
        <line x1="208" y1="224" x2="252" y2="218" stroke="#3E1D0C" strokeWidth="4" strokeLinecap="round" />
        <line x1="252" y1="224" x2="208" y2="218" stroke="#4D2612" strokeWidth="4" strokeLinecap="round" />

        {/* Subtle rising smoke wisps */}
        {!collapsed && (
          <motion.path
            d="M230 176 Q220 156 234 136 Q244 118 228 100"
            fill="none"
            stroke="rgba(255,248,225,0.22)"
            strokeWidth="6"
            strokeLinecap="round"
            animate={{ y: [0, -14, -26], opacity: [0.28, 0.14, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          />
        )}

        {/* Multi-layered fire */}
        <motion.path
          d="M230 222 C210 202, 214 180, 230 162 C246 180, 250 202, 230 222 Z"
          fill="#F97316"
          animate={collapsed ? { scale: 0.2, opacity: 0 } : { scaleY: [1, 1.16, 0.94, 1.08, 1], scaleX: [1, 0.95, 1.04, 1] }}
          transition={collapsed ? { duration: 0.4 } : { duration: 0.55, repeat: Infinity }}
          style={{ originX: '230px', originY: '222px' }}
        />
        <motion.path
          d="M230 222 C218 206, 220 188, 230 174 C240 188, 242 206, 230 222 Z"
          fill="#FACC15"
          animate={collapsed ? { scale: 0.1, opacity: 0 } : { scaleY: [1, 1.2, 0.9, 1] }}
          transition={collapsed ? { duration: 0.3 } : { duration: 0.42, repeat: Infinity }}
          style={{ originX: '230px', originY: '222px' }}
        />
        <motion.path
          d="M230 222 C224 212, 225 200, 230 192 C235 200, 236 212, 230 222 Z"
          fill="#FFFDE7"
          animate={collapsed ? { scale: 0, opacity: 0 } : { scaleY: [1, 1.15, 0.88, 1] }}
          transition={collapsed ? { duration: 0.25 } : { duration: 0.35, repeat: Infinity }}
          style={{ originX: '230px', originY: '222px' }}
        />

        {/* Groom Laptop (left) with ground shadow */}
        <ellipse cx="152" cy="252" rx="34" ry="5" fill="rgba(0,0,0,0.38)" />
        <g transform="translate(126, 178)">
          <rect x="0" y="18" width="52" height="36" rx="5" fill="#E5E7EB" stroke="#334155" strokeWidth="2.5" />
          <rect x="5" y="23" width="42" height="26" rx="3" fill="#0F172A" />
          <circle cx="19" cy="34" r="2.8" fill="#99F6E4" />
          <circle cx="33" cy="34" r="2.8" fill="#99F6E4" />
          <path d="M19 42 Q26 47 33 42" fill="none" stroke="#FFC83D" strokeWidth="2" strokeLinecap="round" />
          <rect x="-4" y="54" width="60" height="10" rx="3" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
          {/* Golden Pagri */}
          <rect x="10" y="8" width="32" height="12" rx="5" fill="url(#goldBar)" stroke="#9E1B32" strokeWidth="2" />
          <circle cx="32" cy="8" r="4.2" fill="#FF2E88" />
        </g>

        {/* Bride Laptop (right) with ground shadow */}
        <ellipse cx="308" cy="252" rx="34" ry="5" fill="rgba(0,0,0,0.38)" />
        <g transform="translate(282, 178)">
          <rect x="0" y="18" width="52" height="36" rx="5" fill="#FCE7F3" stroke="#9D174D" strokeWidth="2.5" />
          <rect x="5" y="23" width="42" height="26" rx="3" fill="#3B0722" />
          <circle cx="19" cy="34" r="2.8" fill="#FFD1DC" />
          <circle cx="33" cy="34" r="2.8" fill="#FFD1DC" />
          <path d="M19 42 Q26 47 33 42" fill="none" stroke="#FFC83D" strokeWidth="2" strokeLinecap="round" />
          <circle cx="26" cy="29" r="2" fill="#FF2E88" />
          <rect x="-4" y="54" width="60" height="10" rx="3" fill="#F472B6" stroke="#9D174D" strokeWidth="2" />
          {/* Rani-pink Bridal Dupatta */}
          <path d="M-2 20 Q26 4 54 20 L58 38 L48 32 L26 16 L4 32 L-6 38 Z" fill="#FF2E88" opacity="0.92" />
        </g>

        {/* Connecting Gathbandhan */}
        {!collapsed && (
          <path d="M178 214 Q230 232 282 214" fill="none" stroke="url(#goldBar)" strokeWidth="3.5" />
        )}
      </svg>
    </motion.div>
  );
}

export function MandapChaosOverlay({
  open,
  sfxEnabled,
  onToggleSfx,
  onClose,
}: MandapChaosOverlayProps) {
  const [phase, setPhase] = useState<ScenePhase>('mandap');
  const [runId, setRunId] = useState(0);

  const timersRef = useRef<number[]>([]);
  const stopShehnaiRef = useRef<(() => void) | null>(null);
  const sadAudioRef = useRef<HTMLAudioElement | null>(null);
  const sfxEnabledRef = useRef(sfxEnabled);

  useEffect(() => {
    sfxEnabledRef.current = sfxEnabled;
  }, [sfxEnabled]);

  const stopAllAudio = useCallback(() => {
    if (stopShehnaiRef.current) {
      stopShehnaiRef.current();
      stopShehnaiRef.current = null;
    }
    if (sadAudioRef.current) {
      try {
        sadAudioRef.current.pause();
        sadAudioRef.current.currentTime = 0;
      } catch {
        // Ignore media stop issues
      }
      sadAudioRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const playEndingSad = useCallback(() => {
    if (!sfxEnabledRef.current) return;
    sfx.playStampSlam();

    // Try /audio/sad.mp3 first; gracefully fall back to synthesized trombone
    try {
      const audio = new Audio('/audio/sad.mp3');
      audio.volume = 0.7;
      sadAudioRef.current = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          sadAudioRef.current = null;
          if (sfxEnabledRef.current) {
            sfx.playSadTrombone();
          }
        });
      }
    } catch {
      sfx.playSadTrombone();
    }
  }, []);

  const handleClose = useCallback(() => {
    clearAllTimers();
    stopAllAudio();
    onClose();
  }, [clearAllTimers, stopAllAudio, onClose]);

  const handleSkip = useCallback(() => {
    clearAllTimers();
    stopAllAudio();
    setPhase('end');
    playEndingSad();
  }, [clearAllTimers, stopAllAudio, playEndingSad]);

  const handleReplay = useCallback(() => {
    clearAllTimers();
    stopAllAudio();
    setRunId((n) => n + 1);
  }, [clearAllTimers, stopAllAudio]);

  // Run 0-2s Mandap -> 2-3s Trigger -> 3-7s Fight -> 7s+ End
  useEffect(() => {
    if (!open) {
      clearAllTimers();
      stopAllAudio();
      return;
    }

    clearAllTimers();
    stopAllAudio();
    setPhase('mandap');
    sfx.unlock();

    if (sfxEnabledRef.current) {
      stopShehnaiRef.current = sfx.playCalmShehnai();
    }

    const tTrigger = window.setTimeout(() => {
      if (stopShehnaiRef.current) {
        stopShehnaiRef.current();
        stopShehnaiRef.current = null;
      }
      setPhase('trigger');
      if (sfxEnabledRef.current) {
        sfx.playRecordScratch();
      }
    }, 2000);

    const tFight = window.setTimeout(() => {
      setPhase('fight');
      if (sfxEnabledRef.current) {
        sfx.playFightImpact();
      }
      [450, 950, 1500, 2100, 2750].forEach((offset) => {
        const fid = window.setTimeout(() => {
          if (sfxEnabledRef.current) {
            sfx.playFightImpact();
          }
        }, offset);
        timersRef.current.push(fid);
      });
    }, 3000);

    const tEnd = window.setTimeout(() => {
      setPhase('end');
      playEndingSad();
    }, 7000);

    timersRef.current.push(tTrigger, tFight, tEnd);

    return () => {
      clearAllTimers();
      stopAllAudio();
    };
  }, [open, runId, clearAllTimers, stopAllAudio, playEndingSad]);

  // Stop sounds immediately if user clicks Mute mid-scene
  useEffect(() => {
    if (!sfxEnabled) {
      stopAllAudio();
    }
  }, [sfxEnabled, stopAllAudio]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mandap chaos drama overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-[80] overflow-hidden select-none flex flex-col items-center justify-center p-3 sm:p-6 transition-all duration-700 ${
            phase === 'end'
              ? 'bg-neutral-900/95 backdrop-grayscale'
              : 'bg-gradient-to-b from-[#2A030E] via-[#4D0819] to-[#1A0208]'
          }`}
        >
          {/* Top-right Controls: Mute + Skip */}
          <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-[90] flex items-center gap-2">
            {phase !== 'end' && (
              <button
                type="button"
                onClick={handleSkip}
                className="min-h-[40px] px-3 py-1.5 rounded-full border-2 border-gold/80 bg-black/65 hover:bg-black/85 text-gold-pale font-exe text-base tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FastForward className="w-4 h-4" />
                <span>Skip</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
              className="w-10 h-10 rounded-full border-2 border-gold/70 bg-black/65 hover:bg-black/85 text-gold-pale flex items-center justify-center cursor-pointer"
            >
              {sfxEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>

          {/* Stage area */}
          <motion.div
            animate={
              phase === 'fight'
                ? { x: [0, -10, 10, -8, 8, -5, 5, 0], y: [0, 4, -5, 6, -4, 3, -3, 0] }
                : { x: 0, y: 0 }
            }
            transition={phase === 'fight' ? { duration: 0.45, repeat: Infinity } : { duration: 0.2 }}
            className="relative w-full max-w-4xl min-h-[420px] sm:min-h-[500px] flex flex-col items-center justify-center"
          >
            {/* Phase label badge */}
            <div className="mb-3 px-3 py-1 rounded-full border border-gold/50 bg-black/45 font-exe text-sm sm:text-base tracking-widest text-gold-pale uppercase">
              {phase === 'mandap' && 'Shubh Muhurat • Calm Shehnai...'}
              {phase === 'trigger' && 'RECORD SCRATCH • BUA ALERT!'}
              {phase === 'fight' && 'FULL BARAAT CHAOS • DUCK & COVER!'}
              {phase === 'end' && 'MISSION FAILED • SHAADI CANCEL'}
            </div>

            {/* Central Mandap SVG */}
            <div className={phase === 'end' ? 'grayscale' : ''}>
              <MandapSvg
                collapsed={phase === 'end'}
                zoomIn={phase === 'mandap' || phase === 'trigger'}
              />
            </div>

            {/* Dust Cloud during Fight */}
            <AnimatePresence>
              {phase === 'fight' && (
                <motion.div
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [0.95, 1.15, 0.98], opacity: 0.85 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-amber-100/25 blur-2xl" />
                  <span className="absolute text-5xl sm:text-7xl opacity-75">💨💥💨</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Flying Chappals, Chairs, Samosas, Chargers */}
            {phase === 'fight' && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center">
                {FLYING_PROPS.map((item, idx) => (
                  <motion.span
                    key={`${runId}-${idx}`}
                    initial={{ x: item.xStart, y: item.yStart, rotate: 0, opacity: 0, scale: 0.6 }}
                    animate={{
                      x: item.xEnd,
                      y: item.yEnd,
                      rotate: item.rot,
                      opacity: [0, 1, 1, 0],
                      scale: [0.8, 1.25, 1.1, 0.7],
                    }}
                    transition={{
                      duration: 1.35,
                      delay: item.delay,
                      repeat: Infinity,
                      repeatDelay: 0.5,
                      ease: 'easeInOut',
                    }}
                    className="absolute text-3xl sm:text-5xl drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                  >
                    {item.emoji}
                  </motion.span>
                ))}
              </div>
            )}

            {/* Characters + Speech Bubbles */}
            {FIGHT_CHARACTERS.map((char) => {
              const visible =
                (char.showAt === 'trigger' && (phase === 'trigger' || phase === 'fight')) ||
                (char.showAt === 'fight' && phase === 'fight');
              return (
                <AnimatePresence key={char.id}>
                  {visible && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.65, y: 16 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      className={`absolute ${char.posClass} z-20 max-w-[165px] sm:max-w-[230px]`}
                    >
                      <div
                        className={`rounded-xl border-2 px-2.5 py-2 shadow-xl ${char.accent} text-cream`}
                      >
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-xl sm:text-2xl leading-none">{char.emoji}</span>
                          <span className="font-exe text-xs sm:text-sm uppercase tracking-wider text-gold">
                            {char.name}
                          </span>
                        </div>
                        <p className="font-aunty text-xs sm:text-sm font-bold leading-snug">
                          “{char.quote}”
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              );
            })}

            {/* End Stamp: SHADI CANCEL */}
            <AnimatePresence>
              {phase === 'end' && (
                <motion.div
                  initial={{ opacity: 0, scale: 2.2, rotate: -14 }}
                  animate={{ opacity: 1, scale: 1, rotate: -7 }}
                  transition={{ type: 'spring', stiffness: 230, damping: 16 }}
                  className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-30"
                >
                  <div className="border-[6px] sm:border-[8px] border-red-500 bg-black/75 px-5 sm:px-9 py-3 sm:py-4 rounded-sm shadow-[0_12px_40px_rgba(0,0,0,0.85)] text-center">
                    <h2 className="font-display text-red-500 text-[clamp(2.4rem,10vw,5.2rem)] leading-none tracking-wide drop-shadow-[0_4px_0_#3f0808]">
                      SHADI CANCEL 💔
                    </h2>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Ending Actions */}
          <AnimatePresence>
            {phase === 'end' && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="relative z-[90] mt-4 flex w-full max-w-md flex-col sm:flex-row gap-3"
              >
                <button
                  type="button"
                  onClick={handleReplay}
                  className="btn-gold min-h-[48px] flex-1 rounded-md px-5 py-2.5 text-sm sm:text-base inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-shaadi min-h-[48px] flex-1 rounded-md px-5 py-2.5 text-sm sm:text-base inline-flex items-center justify-center gap-2"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Manao Fufaji ko</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
