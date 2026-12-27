import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Coins,
  Magnet,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  createInitialState,
  getSnapshot,
  queueLaneChange,
  startGame,
  stepGame,
  togglePause,
  triggerJump,
  triggerSlide,
} from '@/game/runnerLogic';
import { runnerSfx } from '@/game/runnerAudio';
import {
  createRendererAssets,
  renderGame,
  type RendererAssets,
} from '@/game/renderer';
import type { GameState, RunnerEvent, RunnerSnapshot } from '@/game/types';

export interface ElopeGameModalProps {
  partnerAName: string;
  partnerBName: string;
  onEscaped: (stats: {
    distance: number;
    score: number;
    coins: number;
    endless: boolean;
  }) => void;
  onSkipToCertificate: () => void;
  onBackToRejection: () => void;
}

const SWIPE_THRESHOLD_PX = 24;
const HUD_THROTTLE_MS = 75;

function fireEscapeConfetti(): void {
  const colors = ['#FFC83D', '#FF2E88', '#FFF4E0', '#FF8A00', '#5B0A1E'];
  try {
    confetti({
      particleCount: 95,
      spread: 80,
      startVelocity: 45,
      origin: { x: 0.5, y: 0.45 },
      colors,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0.08, y: 0.6 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 0.92, y: 0.6 },
        colors,
      });
    }, 260);
  } catch {
    // Ignore confetti failures in headless or restricted environments
  }
}

export function ElopeGameModal({
  partnerAName,
  partnerBName,
  onEscaped,
  onSkipToCertificate,
  onBackToRejection,
}: ElopeGameModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const assetsRef = useRef<RendererAssets | null>(null);
  const stateRef = useRef<GameState>(
    createInitialState({ partnerAName, partnerBName }),
  );
  const canvasSizeRef = useRef<{ width: number; height: number }>({
    width: 800,
    height: 500,
  });
  const lastHudSyncRef = useRef<number>(0);
  const lastPhaseRef = useRef<GameState['phase']>('ready');
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [snapshot, setSnapshot] = useState<RunnerSnapshot>(() =>
    getSnapshot(stateRef.current),
  );
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => !runnerSfx.isEnabled());

  // Sync couple names if props change while not playing
  useEffect(() => {
    stateRef.current.partnerAName = partnerAName;
    stateRef.current.partnerBName = partnerBName;
  }, [partnerAName, partnerBName]);

  const syncHud = useCallback((force = false) => {
    const now = performance.now();
    const state = stateRef.current;
    const phaseChanged = state.phase !== lastPhaseRef.current;
    if (force || phaseChanged || now - lastHudSyncRef.current >= HUD_THROTTLE_MS) {
      lastHudSyncRef.current = now;
      lastPhaseRef.current = state.phase;
      setSnapshot(getSnapshot(state));
    }
  }, []);

  const handleRunnerEvent = useCallback(
    (evt: RunnerEvent) => {
      switch (evt) {
        case 'coin':
          runnerSfx.playCoin(stateRef.current.combo);
          break;
        case 'jump':
          runnerSfx.playJump();
          break;
        case 'slide':
          runnerSfx.playSlide();
          break;
        case 'lane':
          runnerSfx.playLaneSwitch();
          break;
        case 'stumble':
          runnerSfx.playStumble();
          break;
        case 'caught':
          runnerSfx.playCaught();
          syncHud(true);
          break;
        case 'powerup_boost':
          runnerSfx.playPowerUp('boost');
          break;
        case 'powerup_shield':
          runnerSfx.playPowerUp('shield');
          break;
        case 'powerup_magnet':
          runnerSfx.playPowerUp('magnet');
          break;
        case 'shield_break':
          runnerSfx.playShieldBreak();
          break;
        case 'aunty_taunt':
          runnerSfx.playAuntyAlert();
          break;
        case 'escaped':
          runnerSfx.playEscapeFanfare();
          fireEscapeConfetti();
          syncHud(true);
          break;
      }
    },
    [syncHud],
  );

  // Player actions
  const doStartOrRestart = useCallback(() => {
    runnerSfx.unlock();
    startGame(stateRef.current, { endlessMode: false });
    runnerSfx.playJump();
    syncHud(true);
  }, [syncHud]);

  const doTogglePause = useCallback(() => {
    const phase = stateRef.current.phase;
    if (phase === 'playing' || phase === 'paused') {
      togglePause(stateRef.current);
      syncHud(true);
    }
  }, [syncHud]);

  const doLane = useCallback(
    (delta: -1 | 1) => {
      runnerSfx.unlock();
      if (queueLaneChange(stateRef.current, delta)) {
        runnerSfx.playLaneSwitch();
      }
    },
    [],
  );

  const doJump = useCallback(() => {
    runnerSfx.unlock();
    if (triggerJump(stateRef.current)) {
      runnerSfx.playJump();
    }
  }, []);

  const doSlide = useCallback(() => {
    runnerSfx.unlock();
    if (triggerSlide(stateRef.current)) {
      runnerSfx.playSlide();
    }
  }, []);

  const doToggleMute = useCallback(() => {
    const nextMuted = !sfxMuted;
    setSfxMuted(nextMuted);
    runnerSfx.setEnabled(!nextMuted);
  }, [sfxMuted]);

  const doClaimCertificate = useCallback(() => {
    const s = stateRef.current;
    onEscaped({
      distance: Math.floor(s.distance),
      score: Math.floor(s.score),
      coins: s.coins,
      endless: s.endlessMode,
    });
  }, [onEscaped]);

  // ResizeObserver for crisp DPR canvas sizing
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvasSizeRef.current = { width, height };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Main 60 FPS requestAnimationFrame loop
  useEffect(() => {
    if (!assetsRef.current) {
      assetsRef.current = createRendererAssets();
    }

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const state = stateRef.current;
      stepGame(state, dt, handleRunnerEvent);

      const canvas = canvasRef.current;
      const assets = assetsRef.current;
      if (canvas && assets) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const { width, height } = canvasSizeRef.current;
          renderGame(ctx, width, height, state, assets);
        }
      }

      syncHud(false);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [handleRunnerEvent, syncHud]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const lower = key.toLowerCase();
      const phase = stateRef.current.phase;

      if (
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(key) &&
        phase === 'playing'
      ) {
        e.preventDefault();
      }

      if (lower === 'p' || key === 'Escape') {
        if (phase === 'playing' || phase === 'paused') {
          e.preventDefault();
          doTogglePause();
        }
        return;
      }

      if (phase === 'caught' && lower === 'r') {
        e.preventDefault();
        doStartOrRestart();
        return;
      }

      if (phase !== 'playing') return;

      if (key === 'ArrowLeft' || lower === 'a') {
        doLane(-1);
      } else if (key === 'ArrowRight' || lower === 'd') {
        doLane(1);
      } else if (key === 'ArrowUp' || lower === 'w' || key === ' ') {
        doJump();
      } else if (key === 'ArrowDown' || lower === 's') {
        doSlide();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [doJump, doLane, doSlide, doStartOrRestart, doTogglePause]);

  // Touch swipe handlers directly on canvas
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 0) return;
    runnerSfx.unlock();
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length === 0) return;
    if (stateRef.current.phase !== 'playing') return;

    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < SWIPE_THRESHOLD_PX) return;

    if (absX > absY) {
      doLane(dx < 0 ? -1 : 1);
    } else if (dy < 0) {
      doJump();
    } else {
      doSlide();
    }
  };

  // Derived HUD metrics
  const progressPct = Math.min(
    100,
    Math.round((snapshot.distance / Math.max(1, snapshot.targetDistance)) * 100)
  );

  const dangerPct = Math.min(100, Math.round(snapshot.auntyProximity * 100));
  const dangerLabel =
    snapshot.auntyProximity >= 0.65
      ? 'BELAN RANGE!'
      : snapshot.auntyProximity >= 0.4
        ? 'Close!'
        : 'Safe';
  const dangerColorClass =
    snapshot.auntyProximity >= 0.65
      ? 'bg-red-500 animate-pulse'
      : snapshot.auntyProximity >= 0.4
        ? 'bg-amber-400'
        : 'bg-emerald-400';

  const hasActivePowerUp =
    snapshot.boostTimer > 0 || snapshot.shieldActive || snapshot.magnetTimer > 0;

  return (
    <div className="win98-surface p-[3px] w-full flex flex-col overflow-hidden shadow-2xl">
      {/* Classic Win98-meets-Shadi title bar */}
      <div className="win98-titlebar-maroon flex items-center justify-between gap-2 px-2 py-1 select-none min-h-[30px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm leading-none" aria-hidden="true">
            🏃‍♀️
          </span>
          <span className="font-exe text-base sm:text-lg tracking-wide truncate text-cream">
            BHAAG_AUNTY_BHAAG.EXE
          </span>
          <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] leading-none font-bold uppercase tracking-wider bg-gold text-maroon-deep border border-maroon-deep/60 shrink-0">
            500M COURT RUN
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={doToggleMute}
            aria-label={sfxMuted ? 'Unmute game SFX' : 'Mute game SFX'}
            title={sfxMuted ? 'Unmute SFX' : 'Mute SFX'}
            className="win98-button !p-0 w-6 h-5 flex items-center justify-center !text-xs"
          >
            {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          {(snapshot.phase === 'playing' || snapshot.phase === 'paused') && (
            <button
              type="button"
              onClick={doTogglePause}
              aria-label={snapshot.phase === 'paused' ? 'Resume game' : 'Pause game'}
              title="Pause (P / Esc)"
              className="win98-button !p-0 w-6 h-5 flex items-center justify-center !text-xs"
            >
              {snapshot.phase === 'paused' ? (
                <Play className="w-3.5 h-3.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onBackToRejection}
            aria-label="Exit escape game"
            title="Exit"
            className="win98-button !p-0 w-6 h-5 flex items-center justify-center !text-xs"
          >
            <X className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Interactive full-bleed canvas stage */}
      <div
        ref={stageRef}
        className="relative w-full h-[clamp(440px,68dvh,680px)] bg-[#1A040B] overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="block w-full h-full touch-none select-none"
          aria-label="Bhaag Aunty Bhaag elopement escape game canvas"
        />

        {/* Compact Top HUD Overlay */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 z-20 p-2 sm:p-3 flex flex-col gap-1.5">
          {/* Row 1: Mandap progress + Stats */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {/* Mandap progress pill */}
            <div className="flex-1 min-w-[165px] max-w-xs bg-[#2A030E]/82 backdrop-blur-sm border border-[#FFC83D]/70 rounded-sm px-2.5 py-1 shadow-md">
              <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-[#FFF4E0] leading-none mb-1">
                <span className="text-[#FFE082] uppercase tracking-wider">Court Mandap</span>
                <span className="font-exe text-sm sm:text-base text-[#FFC83D] leading-none">
                  {snapshot.distance}m / {snapshot.targetDistance}m
                </span>
              </div>
              <div className="relative h-2 w-full bg-[#1A040B] rounded-full overflow-hidden border border-[#FFC83D]/40">
                <div
                  className="h-full bg-gradient-to-r from-[#FF2E88] via-[#FF8A00] to-[#FFC83D] transition-all duration-100"
                  style={{ width: `${progressPct}%` }}
                />
                <span
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-[10px] leading-none drop-shadow"
                  style={{ left: `${Math.max(4, Math.min(96, progressPct))}%` }}
                  aria-hidden="true"
                >
                  💑
                </span>
              </div>
            </div>

            {/* Coins, Score, Best */}
            <div className="flex items-center gap-1.5">
              <div className="bg-[#2A030E]/82 backdrop-blur-sm border border-[#FFC83D]/60 rounded-sm px-2 py-1 text-center shadow-md">
                <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#FFE082] leading-none">
                  <Coins className="w-3 h-3 text-[#FFC83D]" aria-hidden="true" />
                  <span className="hidden sm:inline">Shagun</span>
                </div>
                <div className="font-exe text-base sm:text-lg text-[#FFC83D] leading-tight">
                  {snapshot.coins}
                </div>
              </div>

              <div className="bg-[#2A030E]/82 backdrop-blur-sm border border-[#FFC83D]/60 rounded-sm px-2 py-1 text-center shadow-md">
                <div className="text-[10px] uppercase tracking-wider text-[#FFF4E0]/80 leading-none">
                  Score
                </div>
                <div className="font-exe text-base sm:text-lg text-white leading-tight">
                  {snapshot.score}
                </div>
              </div>

              <div className="hidden sm:block bg-[#2A030E]/82 backdrop-blur-sm border border-[#FFC83D]/40 rounded-sm px-2 py-1 text-center shadow-md">
                <div className="flex items-center justify-center gap-0.5 text-[10px] uppercase tracking-wider text-[#FFE082]/80 leading-none">
                  <Trophy className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>Best</span>
                </div>
                <div className="font-exe text-base sm:text-lg text-[#FFE082] leading-tight">
                  {snapshot.bestScore}
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Aunty Danger Meter + Active Power-Up Pills */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="bg-[#2A030E]/82 backdrop-blur-sm border border-[#FF2E88]/60 rounded-sm px-2 py-1 flex items-center gap-2 shadow-md">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFF4E0]/90 shrink-0">
                Aunty:
              </span>
              <div className="w-16 sm:w-24 h-2 bg-[#1A040B] rounded-full overflow-hidden border border-white/20">
                <div
                  className={`h-full transition-all duration-150 ${dangerColorClass}`}
                  style={{ width: `${dangerPct}%` }}
                />
              </div>
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
                  snapshot.auntyProximity >= 0.65
                    ? 'text-red-300'
                    : snapshot.auntyProximity >= 0.4
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              >
                {dangerLabel}
              </span>
            </div>

            {hasActivePowerUp && (
              <div className="flex flex-wrap items-center gap-1">
                {snapshot.boostTimer > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/90 text-white text-[10px] font-bold border border-[#FFE082] shadow">
                    <Zap className="w-3 h-3" aria-hidden="true" />
                    140W {snapshot.boostTimer.toFixed(1)}s
                  </span>
                )}
                {snapshot.shieldActive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/90 text-white text-[10px] font-bold border border-sky-200 shadow">
                    <Shield className="w-3 h-3" aria-hidden="true" />
                    SHIELD
                  </span>
                )}
                {snapshot.magnetTimer > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-600/90 text-white text-[10px] font-bold border border-purple-200 shadow">
                    <Magnet className="w-3 h-3" aria-hidden="true" />
                    RAM {snapshot.magnetTimer.toFixed(1)}s
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Translucent On-Screen Control Pad (< md) */}
        {snapshot.phase === 'playing' && (
          <div className="md:hidden absolute bottom-2.5 left-2 right-2 z-20 flex items-end justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                aria-label="Move Left"
                onPointerDown={(e) => {
                  e.preventDefault();
                  doLane(-1);
                }}
                className="w-12 h-12 rounded-lg bg-[#2A030E]/70 active:bg-[#FF2E88]/80 border-2 border-[#FFC83D]/70 text-[#FFF4E0] flex items-center justify-center shadow-lg backdrop-blur-sm touch-manipulation"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                aria-label="Move Right"
                onPointerDown={(e) => {
                  e.preventDefault();
                  doLane(1);
                }}
                className="w-12 h-12 rounded-lg bg-[#2A030E]/70 active:bg-[#FF2E88]/80 border-2 border-[#FFC83D]/70 text-[#FFF4E0] flex items-center justify-center shadow-lg backdrop-blur-sm touch-manipulation"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5 pointer-events-auto">
              <button
                type="button"
                aria-label="Jump"
                onPointerDown={(e) => {
                  e.preventDefault();
                  doJump();
                }}
                className="min-w-[82px] h-12 px-3 rounded-lg bg-[#2A030E]/75 active:bg-[#FFC83D] active:text-[#3D0513] border-2 border-[#FFC83D]/80 text-[#FFE082] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-lg backdrop-blur-sm touch-manipulation"
              >
                <ArrowUp className="w-4 h-4" />
                <span>Jump</span>
              </button>
              <button
                type="button"
                aria-label="Slide"
                onPointerDown={(e) => {
                  e.preventDefault();
                  doSlide();
                }}
                className="min-w-[82px] h-12 px-3 rounded-lg bg-[#2A030E]/75 active:bg-[#00A3A3] border-2 border-[#4DD0E1]/80 text-[#E0F7FA] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-lg backdrop-blur-sm touch-manipulation"
              >
                <ArrowDown className="w-4 h-4" />
                <span>Slide</span>
              </button>
            </div>
          </div>
        )}

        {/* READY (Start Overlay) */}
        {snapshot.phase === 'ready' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-[#1A040B]/55 backdrop-blur-[2px]">
            <div className="patrika-card w-full max-w-md rounded-sm p-4 sm:p-6 text-center space-y-3.5">
              <div className="patrika-inner-border p-3 sm:p-4 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#5B0A1E] text-[#FFC83D] font-exe text-base sm:text-lg tracking-wider border border-[#FFC83D]">
                  <span>BHAAG_AUNTY_BHAAG.EXE</span>
                </div>

                <div className="space-y-1">
                  <p className="font-display text-xl sm:text-2xl text-[#5B0A1E] leading-tight">
                    {partnerAName} <span className="text-[#FF2E88]">❤️</span> {partnerBName}
                  </p>
                  <p className="font-aunty text-xs sm:text-sm text-[#6E1228] leading-snug">
                    Sprint <strong>500m</strong> to Court Mandap before Sharmaji Aunty catches
                    you with her belan!
                  </p>
                </div>

                {/* Compact visual control chips */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold text-[#3D0513]">
                  <span className="win98-inset px-2 py-0.5 font-exe text-sm">
                    ← → / A D : Lane
                  </span>
                  <span className="win98-inset px-2 py-0.5 font-exe text-sm">
                    ↑ / Space : Jump
                  </span>
                  <span className="win98-inset px-2 py-0.5 font-exe text-sm">
                    ↓ / S : Slide
                  </span>
                  <span className="win98-inset px-2 py-0.5 font-exe text-sm">
                    Swipe on Mobile
                  </span>
                </div>

                <div className="pt-1 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={doStartOrRestart}
                    className="btn-shaadi rounded-sm w-full py-2.5 px-4 text-sm sm:text-base inline-flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                    <span>BHAAG! (Start Escape) →</span>
                  </button>
                  <button
                    type="button"
                    onClick={onBackToRejection}
                    className="win98-button w-full py-1.5 text-sm text-[#3D0513]"
                  >
                    Back
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PAUSED Overlay */}
        {snapshot.phase === 'paused' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#1A040B]/65 backdrop-blur-sm">
            <div className="win98-surface p-[3px] w-full max-w-xs">
              <div className="win98-titlebar-teal px-2.5 py-1 font-exe text-lg flex items-center justify-between">
                <span>PAUSED.EXE</span>
                <Pause className="w-4 h-4" />
              </div>
              <div className="p-4 flex flex-col gap-2.5 text-center">
                <p className="font-aunty text-sm text-[#3D0513]">
                  Aunty is catching her breath at {snapshot.distance}m...
                </p>
                <button
                  type="button"
                  onClick={doTogglePause}
                  className="btn-shaadi rounded-sm py-2 px-4 text-sm inline-flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume Escape</span>
                </button>
                <button
                  type="button"
                  onClick={doStartOrRestart}
                  className="btn-gold rounded-sm py-2 px-4 text-sm inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restart Run</span>
                </button>
                <button
                  type="button"
                  onClick={doToggleMute}
                  className="win98-button py-1.5 inline-flex items-center justify-center gap-2"
                >
                  {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{sfxMuted ? 'Unmute SFX' : 'Mute SFX'}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToRejection}
                  className="win98-button py-1.5 text-sm"
                >
                  Exit to Rejection
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CAUGHT Overlay */}
        {snapshot.phase === 'caught' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-[#2A030E]/75 backdrop-blur-sm">
            <div className="patrika-card w-full max-w-md rounded-sm p-4 sm:p-5 text-center space-y-3">
              <div className="flex justify-center">
                <span className="inline-block -rotate-6 border-4 border-[#C62828] text-[#C62828] bg-[#FFF4E0] px-4 py-1 font-display text-3xl sm:text-4xl font-black tracking-widest uppercase shadow-md">
                  CAUGHT!
                </span>
              </div>

              <p className="font-aunty text-sm sm:text-base text-[#5B0A1E] font-medium leading-snug">
                “{snapshot.auntyTaunt || 'Pakad liya! Ab seedha ghar chalo, Sharma ji chai par wait kar rahe hain!'}”
              </p>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="win98-inset p-2">
                  <div className="text-[10px] uppercase font-bold text-[#6E1228]">Distance</div>
                  <div className="font-exe text-xl text-[#3D0513] leading-tight">
                    {snapshot.distance}m
                  </div>
                </div>
                <div className="win98-inset p-2">
                  <div className="text-[10px] uppercase font-bold text-[#6E1228]">Shagun</div>
                  <div className="font-exe text-xl text-[#B86E00] leading-tight">
                    {snapshot.coins}
                  </div>
                </div>
                <div className="win98-inset p-2">
                  <div className="text-[10px] uppercase font-bold text-[#6E1228]">Score</div>
                  <div className="font-exe text-xl text-[#3D0513] leading-tight">
                    {snapshot.score}
                  </div>
                </div>
                <div className="win98-inset p-2">
                  <div className="text-[10px] uppercase font-bold text-[#6E1228]">Best</div>
                  <div className="font-exe text-xl text-[#008080] leading-tight">
                    {snapshot.bestScore}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={doStartOrRestart}
                  className="btn-shaadi rounded-sm w-full py-2.5 px-4 text-sm sm:text-base inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Try Again (Retry)</span>
                </button>
                <button
                  type="button"
                  onClick={onSkipToCertificate}
                  className="btn-gold rounded-sm w-full py-2 px-4 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Bribe Aunty with Chai (Skip to Certificate)</span>
                </button>
              </div>
              <p className="text-[10px] text-[#7A142D]/80 font-exe">
                Tip: Press [R] to quick retry
              </p>
            </div>
          </div>
        )}

        {/* ESCAPED (500m Mandap Victory Overlay) */}
        {snapshot.phase === 'escaped' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-[#2A030E]/68 backdrop-blur-sm">
            <div className="patrika-card w-full max-w-md rounded-sm p-4 sm:p-6 text-center space-y-3.5">
              <div className="bg-gradient-to-r from-[#5B0A1E] via-[#8F1D3A] to-[#5B0A1E] border-2 border-[#FFC83D] px-3 py-2 shadow-md">
                <p className="font-exe text-xs sm:text-sm text-[#FFE082] tracking-widest uppercase">
                  500m Victory!
                </p>
                <h2 className="font-display text-xl sm:text-2xl text-[#FFC83D] leading-tight mt-0.5">
                  AUNTY OUTRUN! COURT MANDAP REACHED!
                </h2>
              </div>

              <p className="font-aunty text-sm text-[#5B0A1E]">
                <strong>{partnerAName}</strong> ❤️ <strong>{partnerBName}</strong> ne
                Sharmaji Aunty ko chakma de diya!
              </p>

              {/* Stats Summary */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="win98-inset p-2">
                  <div className="text-[10px] uppercase font-bold text-[#6E1228]">Distance</div>
                  <div className="font-exe text-xl text-[#3D0513] leading-tight">
                    {snapshot.distance}m
                  </div>
                </div>
                <div className="win98-inset p-2">
                  <div className="text-[10px] uppercase font-bold text-[#6E1228]">Shagun</div>
                  <div className="font-exe text-xl text-[#B86E00] leading-tight">
                    {snapshot.coins}
                  </div>
                </div>
                <div className="win98-inset p-2">
                  <div className="text-[10px] uppercase font-bold text-[#6E1228]">Score</div>
                  <div className="font-exe text-xl text-[#008080] leading-tight">
                    {snapshot.score}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={doClaimCertificate}
                  className="btn-shaadi rounded-sm w-full py-2.5 px-4 text-sm sm:text-base inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Claim Court Marriage Certificate + QR →</span>
                </button>
                <button
                  type="button"
                  onClick={doStartOrRestart}
                  className="btn-gold rounded-sm w-full py-2 px-4 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Replay 500m Escape</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Retro sunken status footer */}
      <div className="mt-0.5 px-1 pb-1">
        <div className="win98-inset !bg-[#C0C0C0] px-2 py-1 text-[11px] font-exe tracking-wide text-[#222222] flex flex-wrap items-center justify-between gap-2">
          <span className="truncate">
            Couple: {partnerAName} ❤️ {partnerBName}
          </span>
          <span className="hidden sm:inline text-[#444]">
            Controls: ←→/AD Lane · ↑/Space Jump · ↓/S Slide · P Pause
          </span>
          <span className="font-bold text-[#5B0A1E]">
            Speed: {snapshot.speed} m/s
          </span>
        </div>
      </div>
    </div>
  );
}

export default ElopeGameModal;
