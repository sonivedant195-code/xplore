import { useEffect, useRef } from 'react';

interface MarigoldPetalsProps {
  active: boolean;
  density?: 'light' | 'normal' | 'celebration';
  className?: string;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  color: string;
  edgeColor: string;
  alpha: number;
  depth: number;
}

const PETAL_PALETTES: Array<[string, string]> = [
  ['#FF9800', '#E65100'], // Rich marigold orange
  ['#FFB72B', '#F57C00'], // Saffron gold
  ['#FFC83D', '#D99B16'], // Wedding gold
  ['#FF7A1A', '#C8410A'], // Deep genda orange
  ['#FF2E88', '#AD1457'], // Rani rose accent
  ['#FFE082', '#FFB300'], // Soft yellow marigold
];

const DENSITY_COUNT: Record<'light' | 'normal' | 'celebration', number> = {
  light: 18,
  normal: 34,
  celebration: 84,
};

function createPetal(width: number, height: number, spawnAbove: boolean, celebration: boolean): Petal {
  const paletteIndex =
    Math.random() < 0.14 ? 4 : Math.floor(Math.random() * PETAL_PALETTES.length);
  const [color, edgeColor] = PETAL_PALETTES[paletteIndex] ?? PETAL_PALETTES[0];
  const depth = 0.55 + Math.random() * 0.75;
  return {
    x: Math.random() * (width + 80) - 40,
    y: spawnAbove ? -Math.random() * height * 0.85 - 20 : Math.random() * height,
    vx: (Math.random() - 0.5) * (celebration ? 1.15 : 0.45) * depth,
    vy: (celebration ? 1.6 + Math.random() * 2.1 : 0.65 + Math.random() * 0.95) * depth,
    size: (celebration ? 7.5 + Math.random() * 7 : 6 + Math.random() * 6.5) * depth,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.055,
    tilt: Math.random() * Math.PI * 2,
    vTilt: 0.025 + Math.random() * 0.045,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.012 + Math.random() * 0.018,
    swayAmp: (0.45 + Math.random() * 0.95) * depth,
    color,
    edgeColor,
    alpha: Math.min(0.95, 0.52 + depth * 0.32),
    depth,
  };
}

function drawMarigoldPetal(ctx: CanvasRenderingContext2D, p: Petal): void {
  const scaleY = 0.32 + Math.abs(Math.cos(p.tilt)) * 0.68;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(1, scaleY);
  ctx.globalAlpha = p.alpha;

  // Soft warm petal drop shadow
  ctx.fillStyle = 'rgba(40, 4, 12, 0.18)';
  ctx.beginPath();
  ctx.ellipse(1.5, 2.5, p.size * 0.56, p.size * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();

  // Notched scalloped marigold petal silhouette
  const s = p.size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.92);
  ctx.bezierCurveTo(-s * 0.72, s * 0.55, -s * 0.85, -s * 0.45, -s * 0.32, -s * 0.88);
  ctx.quadraticCurveTo(0, -s * 0.62, s * 0.32, -s * 0.88);
  ctx.bezierCurveTo(s * 0.85, -s * 0.45, s * 0.72, s * 0.55, 0, s * 0.92);
  ctx.closePath();

  ctx.fillStyle = p.color;
  ctx.fill();

  // Delicate darker ridge line
  ctx.strokeStyle = p.edgeColor;
  ctx.lineWidth = Math.max(0.7, s * 0.08);
  ctx.globalAlpha = p.alpha * 0.45;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, s * 0.55);
  ctx.lineTo(0, -s * 0.42);
  ctx.strokeStyle = 'rgba(255, 244, 224, 0.55)';
  ctx.lineWidth = Math.max(0.6, s * 0.07);
  ctx.stroke();

  ctx.restore();
}

export function MarigoldPetals({
  active,
  density = 'normal',
  className = '',
}: MarigoldPetalsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!active) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let paused = document.hidden;
    const isCelebration = density === 'celebration';
    const targetCount = DENSITY_COUNT[density];
    let petals: Petal[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (petals.length === 0) {
        petals = Array.from({ length: targetCount }, () =>
          createPetal(width, height, isCelebration ? Math.random() < 0.7 : false, isCelebration)
        );
      } else if (petals.length < targetCount) {
        while (petals.length < targetCount) {
          petals.push(createPetal(width, height, true, isCelebration));
        }
      } else if (petals.length > targetCount) {
        petals = petals.slice(0, targetCount);
      }
    };

    const tick = () => {
      if (paused) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.vy;
        p.rot += p.vRot;
        p.tilt += p.vTilt;

        if (p.y > height + 28 || p.x < -60 || p.x > width + 60) {
          petals[i] = createPetal(width, height, true, isCelebration);
          petals[i].y = -24;
        }

        drawMarigoldPetal(ctx, p);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!paused) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active, density]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-[5] ${className}`}
    />
  );
}
