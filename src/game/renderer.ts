import type { GameState } from './types';

type Obstacle = GameState['obstacles'][number];
type Collectible = GameState['collectibles'][number];
type Particle = GameState['particles'][number];
type FloatingText = GameState['floatingTexts'][number];

export interface RendererAssets {
  auntyImg: HTMLImageElement | null;
  auntyLoaded: boolean;
  loadStarted: boolean;
}

export function createRendererAssets(): RendererAssets {
  const assets: RendererAssets = {
    auntyImg: null,
    auntyLoaded: false,
    loadStarted: false,
  };

  if (typeof Image !== 'undefined') {
    assets.loadStarted = true;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      assets.auntyLoaded = img.naturalWidth > 0;
    };
    img.onerror = () => {
      assets.auntyLoaded = false;
    };
    img.src = '/images/sharmaji-aunty.jpg';
    assets.auntyImg = img;
  }

  return assets;
}

interface Projector {
  horizonY: number;
  playerY: number;
  centerX: number;
  roadTopHalf: number;
  roadBottomHalf: number;
  project: (laneX: number, z: number) => {
    x: number;
    y: number;
    scale: number;
    roadHalf: number;
    laneWidth: number;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function createProjector(width: number, height: number): Projector {
  const horizonY = height * 0.295;
  const playerY = height * 0.77;
  const centerX = width * 0.5;
  const roadBottomHalf = Math.min(width * 0.46, Math.max(165, Math.min(width * 0.45, 520)));
  const roadTopHalf = Math.max(34, roadBottomHalf * 0.115);

  const P_MIN = 1 / (1 + 1.0 * 3.15);

  const project = (laneX: number, z: number) => {
    const safeZ = Math.max(-0.24, Math.min(1.15, z));
    const p = 1 / (1 + safeZ * 3.15);
    const depth = (p - P_MIN) / (1 - P_MIN);
    const y = horizonY + depth * (playerY - horizonY);
    const roadHalf = roadTopHalf + (roadBottomHalf - roadTopHalf) * depth;
    const laneWidth = (roadHalf * 2) / 3;
    const x = centerX + laneX * laneWidth;
    const scale = Math.max(0.08, p);
    return { x, y, scale, roadHalf, laneWidth };
  };

  return { horizonY, playerY, centerX, roadTopHalf, roadBottomHalf, project };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// Deterministic pseudo-random for zero-allocation stars & bokeh
function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawSkyAndHorizon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  proj: Projector,
  elapsed: number
): void {
  const horizonY = proj.horizonY;

  // Dramatic Bhopal twilight wedding sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
  skyGrad.addColorStop(0, '#2A030E');
  skyGrad.addColorStop(0.32, '#530920');
  skyGrad.addColorStop(0.62, '#841335');
  skyGrad.addColorStop(0.84, '#CC4A2E');
  skyGrad.addColorStop(1, '#FFB72B');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonY + 14);

  // Golden sun / mandap horizon glow behind vanishing point
  const glowR = Math.max(width, height) * 0.34;
  const sunGrad = ctx.createRadialGradient(
    proj.centerX,
    horizonY + 2,
    6,
    proj.centerX,
    horizonY + 2,
    glowR
  );
  sunGrad.addColorStop(0, 'rgba(255, 244, 196, 0.85)');
  sunGrad.addColorStop(0.2, 'rgba(255, 196, 61, 0.45)');
  sunGrad.addColorStop(0.55, 'rgba(232, 69, 90, 0.14)');
  sunGrad.addColorStop(1, 'rgba(232, 69, 90, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, horizonY + 14);

  // Twinkling stars
  const starCount = Math.min(34, Math.floor(width / 22));
  for (let i = 0; i < starCount; i++) {
    const sx = hash01(i * 3.1 + 1.3) * width;
    const sy = hash01(i * 5.7 + 2.9) * horizonY * 0.62;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * (1.2 + hash01(i) * 2.2) + i * 2.1));
    const sr = 0.8 + hash01(i * 9.3) * 1.4;
    ctx.fillStyle = `rgba(255, 242, 200, ${twinkle.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft drifting festive bokeh orbs
  const bokehColors = [
    'rgba(255, 199, 64, 0.14)',
    'rgba(255, 105, 150, 0.12)',
    'rgba(255, 232, 160, 0.13)',
  ];
  for (let i = 0; i < 10; i++) {
    const baseX = hash01(i * 11.1 + 7) * width;
    const bx = (baseX + elapsed * (8 + (i % 3) * 5)) % (width + 60) - 30;
    const by = horizonY * (0.28 + hash01(i * 13.7) * 0.62) + Math.sin(elapsed * 0.9 + i) * 6;
    const br = 8 + hash01(i * 17.3) * 18;
    ctx.fillStyle = bokehColors[i % bokehColors.length];
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant Bhopal twilight skyline: hills, masjid domes, minarets, shamiana tents
  ctx.fillStyle = '#2B0714';
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 8);
  ctx.lineTo(0, horizonY - 26);

  const segs = 16;
  const segW = width / segs;
  for (let i = 0; i <= segs; i++) {
    const x = i * segW;
    const ridge = Math.sin(i * 0.7) * 12 + hash01(i * 4.3) * 18 + 14;
    ctx.lineTo(x, horizonY - ridge);
  }
  ctx.lineTo(width, horizonY + 8);
  ctx.closePath();
  ctx.fill();

  // Iconic masjid dome + twin minarets on left-of-center horizon
  const mosqueX = proj.centerX - proj.roadTopHalf * 3.1;
  const domeR = Math.max(14, Math.min(28, width * 0.025));
  ctx.fillStyle = '#230510';
  // Main base
  ctx.fillRect(mosqueX - domeR * 1.4, horizonY - domeR * 0.9, domeR * 2.8, domeR + 4);
  // Central onion dome
  ctx.beginPath();
  ctx.arc(mosqueX, horizonY - domeR * 0.95, domeR * 0.9, Math.PI, 0);
  ctx.fill();
  // Dome spire
  ctx.fillRect(mosqueX - 1.2, horizonY - domeR * 2.2, 2.4, domeR * 0.45);
  // Minarets
  for (const dir of [-1, 1]) {
    const mx = mosqueX + dir * domeR * 1.55;
    ctx.fillRect(mx - 3, horizonY - domeR * 2.1, 6, domeR * 2.2);
    ctx.beginPath();
    ctx.arc(mx, horizonY - domeR * 2.1, 4.5, Math.PI, 0);
    ctx.fill();
  }

  // Wedding shamiana tent silhouette on right horizon
  const tentX = proj.centerX + proj.roadTopHalf * 2.9;
  const tentW = domeR * 2.6;
  ctx.beginPath();
  ctx.moveTo(tentX - tentW, horizonY + 4);
  ctx.lineTo(tentX - tentW * 0.65, horizonY - domeR * 0.95);
  ctx.lineTo(tentX, horizonY - domeR * 1.75);
  ctx.lineTo(tentX + tentW * 0.65, horizonY - domeR * 0.95);
  ctx.lineTo(tentX + tentW, horizonY + 4);
  ctx.closePath();
  ctx.fill();

  // Warm lit twilight windows & fairy dots along skyline
  for (let i = 0; i < 18; i++) {
    const wx = hash01(i * 19.3 + 5) * width;
    if (Math.abs(wx - proj.centerX) < proj.roadTopHalf * 1.2) continue;
    const wy = horizonY - 4 - hash01(i * 23.1) * 14;
    const alpha = 0.45 + 0.35 * Math.sin(elapsed * 2.5 + i * 1.7);
    ctx.fillStyle = `rgba(255, 210, 96, ${alpha.toFixed(3)})`;
    ctx.fillRect(wx, wy, 2.5, 3);
  }
}

function drawGroundAndRoad(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  proj: Projector,
  state: GameState
): void {
  const { horizonY, centerX } = proj;

  // Side festive grounds (plum-burgundy twilight lawns/market edges)
  const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
  groundGrad.addColorStop(0, '#3C0818');
  groundGrad.addColorStop(0.35, '#2A0712');
  groundGrad.addColorStop(1, '#1A040B');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Subtle scrolling side shamiana stalls/glow panels for speed sensation
  const stripCount = 12;
  // Invert scroll phase so road strips rush FROM horizon (z=1) TOWARD player (z=0)
  const scrollMod = 1 - (((state.roadScroll % 1) + 1) % 1);
  for (let i = 0; i < stripCount; i++) {
    const zNear = (i + scrollMod) / stripCount;
    const zFar = Math.min(1.02, zNear + 0.045);
    if (zNear <= 0.01) continue;
    const pNear = proj.project(0, zNear);
    const pFar = proj.project(0, zFar);
    const isAlt = i % 2 === 0;
    if (isAlt) {
      ctx.fillStyle = 'rgba(130, 20, 50, 0.24)';
      // Left bank
      ctx.beginPath();
      ctx.moveTo(0, pFar.y);
      ctx.lineTo(centerX - pFar.roadHalf, pFar.y);
      ctx.lineTo(centerX - pNear.roadHalf, pNear.y);
      ctx.lineTo(0, pNear.y);
      ctx.closePath();
      ctx.fill();
      // Right bank
      ctx.beginPath();
      ctx.moveTo(width, pFar.y);
      ctx.lineTo(centerX + pFar.roadHalf, pFar.y);
      ctx.lineTo(centerX + pNear.roadHalf, pNear.y);
      ctx.lineTo(width, pNear.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Main road trapezoid
  const pTop = proj.project(0, 1.0);
  const pBot = proj.project(0, -0.22);

  const roadGrad = ctx.createLinearGradient(0, pTop.y, 0, height);
  roadGrad.addColorStop(0, '#5A1B32');
  roadGrad.addColorStop(0.28, '#3B182B');
  roadGrad.addColorStop(1, '#22101C');

  ctx.fillStyle = roadGrad;
  ctx.beginPath();
  ctx.moveTo(centerX - pTop.roadHalf, pTop.y);
  ctx.lineTo(centerX + pTop.roadHalf, pTop.y);
  ctx.lineTo(centerX + pBot.roadHalf, pBot.y);
  ctx.lineTo(centerX - pBot.roadHalf, pBot.y);
  ctx.closePath();
  ctx.fill();

  // Alternating rushing road surface bands
  const bands = 14;
  for (let i = 0; i < bands; i++) {
    const z1 = Math.max(-0.22, ((i + scrollMod) / bands) * 1.2 - 0.2);
    const z2 = Math.min(1.0, z1 + 0.042);
    if (z2 <= z1 || z1 >= 1) continue;
    const b1 = proj.project(0, z1);
    const b2 = proj.project(0, z2);
    if (i % 2 === 0) {
      ctx.fillStyle =
        state.player.boostTimer > 0
          ? 'rgba(255, 196, 61, 0.14)'
          : 'rgba(135, 34, 72, 0.20)';
      ctx.beginPath();
      ctx.moveTo(centerX - b2.roadHalf, b2.y);
      ctx.lineTo(centerX + b2.roadHalf, b2.y);
      ctx.lineTo(centerX + b1.roadHalf, b1.y);
      ctx.lineTo(centerX - b1.roadHalf, b1.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Golden painted dashed lane dividers (separating -1 | 0 | 1)
  ctx.lineCap = 'round';
  for (const divider of [-0.5, 0.5]) {
    const dashes = 14;
    for (let i = 0; i < dashes; i++) {
      const zA = ((i + scrollMod) / dashes) * 1.18 - 0.18;
      const zB = zA + 0.044;
      if (zB < -0.2 || zA > 1.0) continue;
      const pA = proj.project(0, Math.max(-0.2, zA));
      const pB = proj.project(0, Math.min(1.0, zB));
      // divider (-0.5 or +0.5) sits right on the boundary between lanes -1|0|1
      const xA = centerX + divider * pA.laneWidth;
      const xB = centerX + divider * pB.laneWidth;
      ctx.strokeStyle =
        state.player.boostTimer > 0
          ? `rgba(255, 224, 102, ${0.55 + pA.scale * 0.4})`
          : `rgba(255, 195, 72, ${0.35 + pA.scale * 0.45})`;
      ctx.lineWidth = Math.max(1.2, 4.5 * pA.scale);
      ctx.beginPath();
      ctx.moveTo(xB, pB.y);
      ctx.lineTo(xA, pA.y);
      ctx.stroke();
    }
  }

  // Solid outer golden-maroon curb rails
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#D98A1A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX + side * pTop.roadHalf, pTop.y);
    ctx.lineTo(centerX + side * pBot.roadHalf, pBot.y);
    ctx.stroke();

    ctx.strokeStyle = '#FFE08A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(centerX + side * (pTop.roadHalf - 2), pTop.y);
    ctx.lineTo(centerX + side * (pBot.roadHalf - 4), pBot.y);
    ctx.stroke();
  }

  // Marigold flower puffs lining BOTH curbs
  const flowerCount = 22;
  for (let i = 0; i < flowerCount; i++) {
    const z = ((i + scrollMod) / flowerCount) * 1.2 - 0.2;
    if (z < -0.18 || z > 1.0) continue;
    const p = proj.project(0, z);
    const r = Math.max(1.8, 9.5 * p.scale);
    const color = i % 2 === 0 ? '#FF8A00' : '#FFD21F';
    for (const side of [-1, 1]) {
      const fx = centerX + side * (p.roadHalf + r * 0.55);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(fx, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#FFC266' : '#FFF4A3';
      ctx.beginPath();
      ctx.arc(fx - r * 0.2, p.y - r * 0.2, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawToranArchesAndLamps(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  state: GameState
): void {
  const { centerX } = proj;
  const spacing = 0.25;
  // Invert arch scroll phase so arches & lamps rush FROM horizon (z=1) TOWARD player (z=0)
  const mod = 1 - (((state.archScroll % 1) + 1) % 1);

  // Draw far to near
  const zList: number[] = [];
  for (let i = 0; i < 5; i++) {
    const z = i * spacing + mod * spacing - 0.04;
    if (z >= -0.02 && z <= 1.02) {
      zList.push(z);
    }
  }
  zList.sort((a, b) => b - a);

  for (const z of zList) {
    const p = proj.project(0, z);
    const poleH = Math.max(22, 235 * p.scale);
    const poleW = Math.max(1.6, 7 * p.scale);
    const lx = centerX - p.roadHalf - 6 * p.scale;
    const rx = centerX + p.roadHalf + 6 * p.scale;
    const topY = p.y - poleH;
    const alpha = clamp(1.15 - z * 0.72, 0.25, 1);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Ornate brass poles
    for (const px of [lx, rx]) {
      ctx.fillStyle = '#5E2C0B';
      ctx.fillRect(px - poleW * 0.5, topY, poleW, poleH);
      ctx.fillStyle = '#E8B84D';
      ctx.fillRect(px - poleW * 0.28, topY, poleW * 0.56, poleH);

      // Warm wedding lamp lantern halo
      const lampR = Math.max(3, 15 * p.scale);
      const halo = ctx.createRadialGradient(px, topY + lampR * 0.2, 0, px, topY + lampR * 0.2, lampR * 2.2);
      halo.addColorStop(0, 'rgba(255, 240, 175, 0.9)');
      halo.addColorStop(0.4, 'rgba(255, 174, 43, 0.4)');
      halo.addColorStop(1, 'rgba(255, 140, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px, topY + lampR * 0.2, lampR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(px, topY + lampR * 0.2, Math.max(1.8, 5.5 * p.scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // Drooping fairy-light wire across the road
    const sag = 34 * p.scale;
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.7)';
    ctx.lineWidth = Math.max(0.8, 2 * p.scale);
    ctx.beginPath();
    ctx.moveTo(lx, topY + 2);
    ctx.quadraticCurveTo(centerX, topY + sag, rx, topY + 2);
    ctx.stroke();

    // Twinkling bulbs & marigold toran tassels along curve
    const bulbs = 11;
    const colors = ['#FFD54F', '#FF5C8D', '#FFF3B0', '#4DD0E1'];
    for (let b = 1; b < bulbs; b++) {
      const t = b / bulbs;
      const bx = (1 - t) * (1 - t) * lx + 2 * (1 - t) * t * centerX + t * t * rx;
      const by = (1 - t) * (1 - t) * (topY + 2) + 2 * (1 - t) * t * (topY + sag) + t * t * (topY + 2);
      const pulse = 0.7 + 0.3 * Math.sin(state.elapsed * 5 + b * 1.3 + z * 8);
      ctx.fillStyle = colors[b % colors.length];
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(1.5, 4.2 * p.scale * pulse), 0, Math.PI * 2);
      ctx.fill();

      // Tiny marigold drop
      if (b % 2 === 0 && p.scale > 0.25) {
        ctx.fillStyle = '#FF9100';
        ctx.beginPath();
        ctx.arc(bx, by + 5 * p.scale, Math.max(1.2, 2.8 * p.scale), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

function drawMandapFinishGate(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  state: GameState
): void {
  if (state.endlessMode) return;
  const remaining = state.targetDistance - state.distance;
  if (remaining > 90 || remaining < -12) return;

  const gateZ = clamp(remaining / 90, -0.04, 1.0);
  const p = proj.project(0, gateZ);
  const { centerX } = proj;
  const pillarXOffset = p.roadHalf * 1.02;
  const gateH = 260 * p.scale;
  const pillarW = Math.max(4, 24 * p.scale);
  const topY = p.y - gateH;

  ctx.save();

  // Golden triumph glow behind gate
  const glowR = p.roadHalf * 1.4;
  const glow = ctx.createRadialGradient(centerX, p.y - gateH * 0.45, 8, centerX, p.y - gateH * 0.45, glowR);
  glow.addColorStop(0, 'rgba(255, 224, 102, 0.55)');
  glow.addColorStop(0.55, 'rgba(255, 118, 60, 0.22)');
  glow.addColorStop(1, 'rgba(255, 118, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(centerX, p.y - gateH * 0.45, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Pillars
  for (const side of [-1, 1]) {
    const px = centerX + side * pillarXOffset - pillarW * 0.5;
    const pGrad = ctx.createLinearGradient(px, 0, px + pillarW, 0);
    pGrad.addColorStop(0, '#9E1B32');
    pGrad.addColorStop(0.5, '#FFD54F');
    pGrad.addColorStop(1, '#9E1B32');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, topY, pillarW, gateH);

    // Capital crown
    ctx.fillStyle = '#FFE082';
    ctx.fillRect(px - pillarW * 0.25, topY - 4 * p.scale, pillarW * 1.5, 12 * p.scale);
  }

  // Ornate royal canopy roof
  ctx.fillStyle = '#B81D3D';
  ctx.beginPath();
  ctx.moveTo(centerX - pillarXOffset - pillarW * 0.9, topY + 6 * p.scale);
  ctx.lineTo(centerX, topY - 46 * p.scale);
  ctx.lineTo(centerX + pillarXOffset + pillarW * 0.9, topY + 6 * p.scale);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FFD54F';
  ctx.lineWidth = Math.max(1.5, 4 * p.scale);
  ctx.stroke();

  // Banner plaque
  const bw = pillarXOffset * 1.68;
  const bh = Math.max(12, 46 * p.scale);
  roundRectPath(ctx, centerX - bw * 0.5, topY + 4 * p.scale, bw, bh, 8 * p.scale);
  ctx.fillStyle = '#FFF5D6';
  ctx.fill();
  ctx.strokeStyle = '#B81D3D';
  ctx.lineWidth = Math.max(1.2, 3.5 * p.scale);
  ctx.stroke();

  ctx.fillStyle = '#7A0E24';
  ctx.font = `900 ${Math.max(8, Math.round(24 * p.scale))}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('COURT MANDAP', centerX, topY + 4 * p.scale + bh * 0.52);

  // Checkered golden finish ribbon line on road
  ctx.fillStyle = 'rgba(255, 224, 102, 0.85)';
  ctx.fillRect(centerX - p.roadHalf, p.y - 4 * p.scale, p.roadHalf * 2, Math.max(2, 8 * p.scale));

  ctx.restore();
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  alpha = 0.42
): void {
  ctx.fillStyle = `rgba(10, 2, 8, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(4, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawObstacle(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  obs: Obstacle,
  elapsed: number
): void {
  const p = proj.project(obs.lane, obs.z);
  const s = p.scale;
  const w = p.laneWidth * 0.86;
  const x = p.x;
  const y = p.y;

  ctx.save();
  if (obs.hit) {
    ctx.globalAlpha = 0.45;
  }

  switch (obs.kind) {
    case 'low_barrier': {
      const h = Math.max(10, 56 * s);
      drawGroundShadow(ctx, x, y + 3 * s, w * 0.48, 9 * s, 0.48);

      // Sturdy wooden legs
      ctx.fillStyle = '#4A2511';
      ctx.fillRect(x - w * 0.4, y - h * 0.9, Math.max(2, 9 * s), h * 0.95);
      ctx.fillRect(x + w * 0.4 - Math.max(2, 9 * s), y - h * 0.9, Math.max(2, 9 * s), h * 0.95);

      // Main striped barricade board
      const bx = x - w * 0.46;
      const by = y - h;
      const bw = w * 0.92;
      const bh = h * 0.62;
      roundRectPath(ctx, bx, by, bw, bh, 6 * s);
      ctx.fillStyle = '#B8142C';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#FFD23F';
      const stripeW = Math.max(4, 16 * s);
      for (let sx = bx - bh; sx < bx + bw + bh; sx += stripeW * 2) {
        ctx.beginPath();
        ctx.moveTo(sx, by + bh);
        ctx.lineTo(sx + stripeW, by + bh);
        ctx.lineTo(sx + stripeW + bh * 0.6, by);
        ctx.lineTo(sx + bh * 0.6, by);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      roundRectPath(ctx, bx, by, bw, bh, 6 * s);
      ctx.strokeStyle = '#FFF0B8';
      ctx.lineWidth = Math.max(1, 2.5 * s);
      ctx.stroke();

      // Clear JUMP sign badge
      if (s > 0.22) {
        const badgeW = bw * 0.68;
        const badgeH = Math.max(9, 20 * s);
        roundRectPath(ctx, x - badgeW * 0.5, by - badgeH * 0.85, badgeW, badgeH, 5 * s);
        ctx.fillStyle = '#1E0810';
        ctx.fill();
        ctx.strokeStyle = '#FFD23F';
        ctx.lineWidth = Math.max(1, 1.8 * s);
        ctx.stroke();
        ctx.fillStyle = '#FFD23F';
        ctx.font = `900 ${Math.max(7, Math.round(12 * s))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('JUMP ▲', x, by - badgeH * 0.85 + badgeH * 0.53);
      }
      break;
    }

    case 'overhead_arch': {
      // Clear daylight gap underneath so players instantly read SLIDE!
      const totalH = Math.max(24, 152 * s);
      const beamH = Math.max(12, 56 * s);
      const gapBottomY = y - 62 * s; // Generous bright open space underneath
      const beamTopY = y - totalH;
      const postW = Math.max(2.5, 9 * s);

      // Subtle side post shadows
      drawGroundShadow(ctx, x - w * 0.44, y + 2 * s, 9 * s, 5 * s, 0.35);
      drawGroundShadow(ctx, x + w * 0.44, y + 2 * s, 9 * s, 5 * s, 0.35);

      // Tall red-and-gold tent poles
      ctx.fillStyle = '#A61731';
      ctx.fillRect(x - w * 0.46, beamTopY, postW, totalH);
      ctx.fillRect(x + w * 0.46 - postW, beamTopY, postW, totalH);

      // Windows-Update blue hanging beam high overhead
      const bx = x - w * 0.5;
      const bw = w;
      const bh = Math.max(beamH, gapBottomY - beamTopY);
      const beamGrad = ctx.createLinearGradient(bx, beamTopY, bx, beamTopY + bh);
      beamGrad.addColorStop(0, '#0078D7');
      beamGrad.addColorStop(1, '#004E9A');
      roundRectPath(ctx, bx, beamTopY, bw, bh, 7 * s);
      ctx.fillStyle = beamGrad;
      ctx.fill();
      ctx.strokeStyle = '#90E0FF';
      ctx.lineWidth = Math.max(1, 2.8 * s);
      ctx.stroke();

      // Tiny marigold fringe along bottom of overhead beam
      const dots = 7;
      for (let i = 0; i < dots; i++) {
        const dx = bx + (i + 0.5) * (bw / dots);
        ctx.fillStyle = i % 2 === 0 ? '#FFB703' : '#FF7B00';
        ctx.beginPath();
        ctx.arc(dx, beamTopY + bh + 3 * s, Math.max(1.5, 4 * s), 0, Math.PI * 2);
        ctx.fill();
      }

      if (s > 0.2) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.max(8, Math.round(14 * s))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SLIDE ▼', x, beamTopY + bh * 0.54);
        if (s > 0.42) {
          ctx.fillStyle = 'rgba(224, 244, 255, 0.85)';
          ctx.font = `700 ${Math.max(6, Math.round(9 * s))}px system-ui, sans-serif`;
          ctx.fillText('UPDATE 99%', x, beamTopY + bh * 0.26);
        }
      }
      break;
    }

    case 'full_rickshaw': {
      const h = Math.max(20, 128 * s);
      const rw = w * 0.92;
      drawGroundShadow(ctx, x, y + 4 * s, rw * 0.52, 12 * s, 0.52);

      // Wheels
      const wheelR = Math.max(3, 14 * s);
      ctx.fillStyle = '#181818';
      ctx.beginPath();
      ctx.arc(x - rw * 0.34, y - wheelR * 0.6, wheelR, 0, Math.PI * 2);
      ctx.arc(x + rw * 0.34, y - wheelR * 0.6, wheelR, 0, Math.PI * 2);
      ctx.arc(x, y - wheelR * 0.35, wheelR * 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Lower green body
      roundRectPath(ctx, x - rw * 0.48, y - h * 0.52, rw * 0.96, h * 0.42, 10 * s);
      ctx.fillStyle = '#0F7A4D';
      ctx.fill();
      ctx.strokeStyle = '#FFD23F';
      ctx.lineWidth = Math.max(1, 2.2 * s);
      ctx.stroke();

      // Bright yellow upper cowl & canopy
      roundRectPath(ctx, x - rw * 0.44, y - h * 0.95, rw * 0.88, h * 0.48, 12 * s);
      ctx.fillStyle = '#FFCA28';
      ctx.fill();
      ctx.fillStyle = '#1F2421';
      roundRectPath(ctx, x - rw * 0.46, y - h, rw * 0.92, h * 0.16, 10 * s);
      ctx.fill();

      // Windshield
      roundRectPath(ctx, x - rw * 0.36, y - h * 0.82, rw * 0.72, h * 0.28, 6 * s);
      ctx.fillStyle = '#BCE8FF';
      ctx.fill();
      // Windshield glare
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(x - rw * 0.25, y - h * 0.82);
      ctx.lineTo(x - rw * 0.08, y - h * 0.82);
      ctx.lineTo(x - rw * 0.2, y - h * 0.54);
      ctx.lineTo(x - rw * 0.32, y - h * 0.54);
      ctx.closePath();
      ctx.fill();

      // Headlights glowing
      const blink = 0.8 + 0.2 * Math.sin(elapsed * 9);
      for (const side of [-1, 1]) {
        const hx = x + side * rw * 0.3;
        const hy = y - h * 0.36;
        ctx.fillStyle = `rgba(255, 245, 160, ${blink.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(2, 7.5 * s), 0, Math.PI * 2);
        ctx.fill();
      }

      // Wedding marigold garland on front bumper
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#FF7B00' : '#FFD60A';
        ctx.beginPath();
        ctx.arc(x + i * (rw * 0.14), y - h * 0.48 + Math.abs(i) * 2.2 * s, Math.max(1.5, 4.2 * s), 0, Math.PI * 2);
        ctx.fill();
      }

      if (s > 0.38) {
        ctx.fillStyle = '#FFF5D6';
        ctx.font = `900 ${Math.max(7, Math.round(10 * s))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('OK TATA', x, y - h * 0.2);
      }
      break;
    }

    case 'full_speaker': {
      const h = Math.max(22, 146 * s);
      const sw = w * 0.82;
      const pulse = 1 + Math.sin(elapsed * 14 + obs.id) * 0.055;
      drawGroundShadow(ctx, x, y + 4 * s, sw * 0.56, 11 * s, 0.5);

      // Tower cabinet
      roundRectPath(ctx, x - sw * 0.5, y - h, sw, h, 8 * s);
      ctx.fillStyle = '#18141E';
      ctx.fill();
      ctx.strokeStyle = '#FF3E8D';
      ctx.lineWidth = Math.max(1, 3 * s);
      ctx.stroke();

      // Twin booming subwoofer cones
      for (const fy of [0.3, 0.72]) {
        const cy = y - h * fy;
        const r = sw * 0.34 * pulse;
        // Glowing LED outer ring
        ctx.strokeStyle = fy < 0.5 ? '#FF4D94' : '#3DE8FF';
        ctx.lineWidth = Math.max(1.5, 4.5 * s);
        ctx.beginPath();
        ctx.arc(x, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        // Dark cone
        ctx.fillStyle = '#2A2336';
        ctx.beginPath();
        ctx.arc(x, cy, r * 0.84, 0, Math.PI * 2);
        ctx.fill();

        // Center dust cap
        ctx.fillStyle = '#FFD23F';
        ctx.beginPath();
        ctx.arc(x, cy, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'scooty_aunty': {
      const h = Math.max(18, 116 * s);
      const scw = w * 0.72;
      const wobble = Math.sin(elapsed * 16 + obs.id) * 3 * s;
      drawGroundShadow(ctx, x, y + 4 * s, scw * 0.5, 10 * s, 0.45);

      // Front wheel
      ctx.fillStyle = '#161616';
      ctx.beginPath();
      ctx.ellipse(x, y - 10 * s, 8 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Teal scooty body
      roundRectPath(ctx, x - scw * 0.38, y - h * 0.52, scw * 0.76, h * 0.42, 12 * s);
      ctx.fillStyle = '#14B8A6';
      ctx.fill();
      ctx.strokeStyle = '#99F6E4';
      ctx.lineWidth = Math.max(1, 2 * s);
      ctx.stroke();

      // Blinking scooty headlight
      const on = Math.sin(elapsed * 18) > 0;
      ctx.fillStyle = on ? '#FFF8B3' : '#FDE047';
      ctx.beginPath();
      ctx.arc(x, y - h * 0.42, Math.max(2.2, 8.5 * s), 0, Math.PI * 2);
      ctx.fill();

      // Handlebars & mirrors
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = Math.max(1.2, 4 * s);
      ctx.beginPath();
      ctx.moveTo(x - scw * 0.5, y - h * 0.62);
      ctx.lineTo(x + scw * 0.5, y - h * 0.62);
      ctx.stroke();

      // Rider silhouette + fluttering rani-pink dupatta
      ctx.fillStyle = '#7E173B';
      ctx.beginPath();
      ctx.arc(x + wobble * 0.3, y - h * 0.78, Math.max(4, 17 * s), 0, Math.PI * 2);
      ctx.fill();
      // Fluttering dupatta tail
      ctx.strokeStyle = '#FF4D94';
      ctx.lineWidth = Math.max(2, 7 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 8 * s, y - h * 0.68);
      ctx.quadraticCurveTo(x + 28 * s + wobble, y - h * 0.58, x + 38 * s - wobble, y - h * 0.46);
      ctx.stroke();

      // Sunglasses visor
      ctx.fillStyle = '#0F172A';
      roundRectPath(ctx, x - 11 * s, y - h * 0.82, 22 * s, 7 * s, 3 * s);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

function drawCollectible(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  item: Collectible,
  elapsed: number
): void {
  const p = proj.project(item.lane, item.z);
  const s = p.scale;
  const bob = Math.sin(elapsed * 5 + item.phase) * 7 * s;
  const cx = p.x;
  const cy = p.y - 42 * s + bob;

  ctx.save();
  drawGroundShadow(ctx, cx, p.y + 2 * s, 14 * s, 5 * s, 0.28);

  switch (item.kind) {
    case 'shagun_coin': {
      const r = Math.max(4, 18 * s);
      const spin = Math.max(0.22, Math.abs(Math.cos(elapsed * 4.5 + item.phase)));
      // Soft golden halo
      const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.6);
      glow.addColorStop(0, 'rgba(255, 226, 102, 0.55)');
      glow.addColorStop(1, 'rgba(255, 183, 43, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFB703';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * spin, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF3B0';
      ctx.lineWidth = Math.max(1, 2.5 * s);
      ctx.stroke();

      if (spin > 0.45 && s > 0.28) {
        ctx.fillStyle = '#7A2E00';
        ctx.font = `900 ${Math.max(7, Math.round(16 * s))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₹', cx, cy + 1 * s);
      }
      break;
    }

    case 'gan_charger': {
      const r = Math.max(6, 22 * s);
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.9);
      glow.addColorStop(0, 'rgba(255, 232, 92, 0.7)');
      glow.addColorStop(1, 'rgba(255, 140, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      roundRectPath(ctx, cx - r * 0.75, cy - r * 0.9, r * 1.5, r * 1.8, 8 * s);
      ctx.fillStyle = '#FFB703';
      ctx.fill();
      ctx.strokeStyle = '#FFF8D6';
      ctx.lineWidth = Math.max(1, 2.5 * s);
      ctx.stroke();

      // Lightning bolt
      ctx.fillStyle = '#2B0714';
      ctx.beginPath();
      ctx.moveTo(cx + 2 * s, cy - r * 0.55);
      ctx.lineTo(cx - r * 0.35, cy + 1 * s);
      ctx.lineTo(cx + 1 * s, cy + 1 * s);
      ctx.lineTo(cx - 2 * s, cy + r * 0.58);
      ctx.lineTo(cx + r * 0.35, cy - 2 * s);
      ctx.lineTo(cx - 1 * s, cy - 2 * s);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'incognito_shield': {
      const r = Math.max(6, 22 * s);
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.9);
      glow.addColorStop(0, 'rgba(45, 212, 191, 0.7)');
      glow.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0D9488';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#99F6E4';
      ctx.lineWidth = Math.max(1.2, 3 * s);
      ctx.stroke();

      // Cool retro incognito shades
      ctx.fillStyle = '#0F172A';
      roundRectPath(ctx, cx - r * 0.62, cy - r * 0.22, r * 0.52, r * 0.38, 4 * s);
      ctx.fill();
      roundRectPath(ctx, cx + r * 0.1, cy - r * 0.22, r * 0.52, r * 0.38, 4 * s);
      ctx.fill();
      ctx.fillRect(cx - r * 0.12, cy - r * 0.1, r * 0.24, Math.max(1, 3 * s));
      break;
    }

    case 'ram_magnet': {
      const r = Math.max(6, 22 * s);
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.9);
      glow.addColorStop(0, 'rgba(255, 77, 148, 0.65)');
      glow.addColorStop(1, 'rgba(255, 77, 148, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Horseshoe magnet
      ctx.strokeStyle = '#FF3E8D';
      ctx.lineWidth = Math.max(3, 9 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 2 * s, r * 0.58, Math.PI, 0, true);
      ctx.stroke();
      ctx.fillStyle = '#FFD23F';
      ctx.fillRect(cx - r * 0.72, cy - r * 0.26, r * 0.32, r * 0.32);
      ctx.fillRect(cx + r * 0.4, cy - r * 0.26, r * 0.32, r * 0.32);
      break;
    }
  }

  ctx.restore();
}

function drawLaptopCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  isBride: boolean,
  runCycle: number,
  isSliding: boolean
): void {
  const bob = isSliding ? 0 : Math.abs(Math.sin(runCycle)) * -8 * scale;
  const legSwing = Math.sin(runCycle) * 11 * scale;

  ctx.save();
  ctx.translate(x, y + bob);
  if (isSliding) {
    ctx.rotate(isBride ? 0.38 : -0.38);
    ctx.scale(1.06, 0.68);
  }

  // Animated bouncy legs
  ctx.strokeStyle = '#1E1118';
  ctx.lineWidth = Math.max(2.5, 5.5 * scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7 * scale, -8 * scale);
  ctx.lineTo(-9 * scale + legSwing * 0.6, 8 * scale);
  ctx.moveTo(7 * scale, -8 * scale);
  ctx.lineTo(9 * scale - legSwing * 0.6, 8 * scale);
  ctx.stroke();

  // Tiny sneakers
  ctx.fillStyle = isBride ? '#FF3E8D' : '#FFB703';
  ctx.beginPath();
  ctx.ellipse(-9 * scale + legSwing * 0.6, 10 * scale, 5.5 * scale, 3 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(9 * scale - legSwing * 0.6, 10 * scale, 5.5 * scale, 3 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bridal fluttering dupatta behind right laptop
  if (isBride) {
    const wave = Math.sin(runCycle * 1.4) * 6 * scale;
    ctx.fillStyle = 'rgba(255, 62, 141, 0.85)';
    ctx.beginPath();
    ctx.moveTo(12 * scale, -44 * scale);
    ctx.quadraticCurveTo(32 * scale, -34 * scale + wave, 40 * scale, -14 * scale + wave * 0.6);
    ctx.lineTo(26 * scale, -12 * scale + wave * 0.3);
    ctx.quadraticCurveTo(18 * scale, -26 * scale, 8 * scale, -32 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Laptop screen lid
  const lw = 34 * scale;
  const lh = 26 * scale;
  roundRectPath(ctx, -lw * 0.5, -42 * scale, lw, lh, 5 * scale);
  ctx.fillStyle = isBride ? '#F9C5D1' : '#E5E7EB';
  ctx.fill();
  ctx.strokeStyle = isBride ? '#BE185D' : '#475569';
  ctx.lineWidth = Math.max(1.2, 2.2 * scale);
  ctx.stroke();

  // Inner glowing LED face screen
  roundRectPath(ctx, -lw * 0.4, -39 * scale, lw * 0.8, lh * 0.76, 3 * scale);
  ctx.fillStyle = isBride ? '#3B0722' : '#0F172A';
  ctx.fill();

  // Joyful smiling eyes
  ctx.fillStyle = isBride ? '#FFD1DC' : '#99F6E4';
  ctx.beginPath();
  ctx.arc(-6 * scale, -31 * scale, 2.2 * scale, 0, Math.PI * 2);
  ctx.arc(6 * scale, -31 * scale, 2.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  // Happy smile curve
  ctx.strokeStyle = '#FFD23F';
  ctx.lineWidth = Math.max(1, 1.8 * scale);
  ctx.beginPath();
  ctx.arc(0, -28 * scale, 4.5 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Bride bindi
  if (isBride) {
    ctx.fillStyle = '#FF2A5F';
    ctx.beginPath();
    ctx.arc(0, -35 * scale, 1.6 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Laptop keyboard base
  roundRectPath(ctx, -lw * 0.56, -16 * scale, lw * 1.12, 9 * scale, 3 * scale);
  ctx.fillStyle = isBride ? '#F472B6' : '#94A3B8';
  ctx.fill();
  ctx.strokeStyle = isBride ? '#9D174D' : '#334155';
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.stroke();

  // Groom golden wedding pagri / sehra!
  if (!isBride) {
    ctx.fillStyle = '#FFB703';
    roundRectPath(ctx, -12 * scale, -50 * scale, 24 * scale, 10 * scale, 4 * scale);
    ctx.fill();
    ctx.strokeStyle = '#9E1B32';
    ctx.lineWidth = Math.max(1, 1.6 * scale);
    ctx.stroke();
    // Tiny kalgi feather gem
    ctx.fillStyle = '#FF3E8D';
    ctx.beginPath();
    ctx.arc(6 * scale, -50 * scale, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  height: number,
  state: GameState
): void {
  const pl = state.player;
  const p = proj.project(pl.lanePos, 0);
  const jumpPx = pl.jumpY * (height * 0.2);
  const baseScale = Math.max(0.75, Math.min(1.22, p.laneWidth / 128));
  const shadowScale = clamp(1 - pl.jumpY * 0.45, 0.35, 1);

  // Ground shadow
  drawGroundShadow(ctx, p.x, p.y + 8 * baseScale, 46 * baseScale * shadowScale, 12 * baseScale * shadowScale, 0.48 * shadowScale);

  // Blink gently during invulnerability
  if (pl.invulnTimer > 0 && Math.floor(pl.invulnTimer * 16) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.55;
  } else {
    ctx.save();
  }

  ctx.translate(p.x, p.y - jumpPx);
  ctx.rotate(clamp(pl.leanAngle, -0.35, 0.35));

  // Turbo boost blazing marigold aura
  if (pl.boostTimer > 0) {
    const flame = ctx.createRadialGradient(0, -18 * baseScale, 6, 0, -18 * baseScale, 64 * baseScale);
    flame.addColorStop(0, 'rgba(255, 232, 102, 0.75)');
    flame.addColorStop(0.55, 'rgba(255, 123, 0, 0.32)');
    flame.addColorStop(1, 'rgba(255, 62, 141, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.arc(0, -18 * baseScale, 64 * baseScale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Magnet pulsing arcs
  if (pl.magnetTimer > 0) {
    const pulse = (state.elapsed * 2.5) % 1;
    ctx.strokeStyle = `rgba(255, 77, 148, ${(1 - pulse) * 0.7})`;
    ctx.lineWidth = 3 * baseScale;
    ctx.beginPath();
    ctx.arc(0, -24 * baseScale, (36 + pulse * 48) * baseScale, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Groom (left) and Bride (right) laptops
  const sep = 21 * baseScale;
  drawLaptopCharacter(ctx, -sep, 0, baseScale, false, pl.runCycle, pl.isSliding);
  drawLaptopCharacter(ctx, sep, 0, baseScale, true, pl.runCycle + 0.6, pl.isSliding);

  // Golden gathbandhan wedding ribbon linking the couple!
  const linkY = pl.isSliding ? -12 * baseScale : -22 * baseScale;
  ctx.strokeStyle = '#FFD23F';
  ctx.lineWidth = Math.max(2, 4 * baseScale);
  ctx.beginPath();
  ctx.moveTo(-sep + 12 * baseScale, linkY);
  ctx.quadraticCurveTo(0, linkY + 12 * baseScale, sep - 12 * baseScale, linkY);
  ctx.stroke();

  // Tiny glowing heart spark above ribbon
  ctx.fillStyle = '#FF4D94';
  ctx.beginPath();
  ctx.arc(0, linkY + 4 * baseScale, 4.2 * baseScale, 0, Math.PI * 2);
  ctx.fill();

  // Shimmering teal shield bubble
  if (pl.shieldActive) {
    const shR = 54 * baseScale;
    const shGrad = ctx.createRadialGradient(-12 * baseScale, -34 * baseScale, 6, 0, -22 * baseScale, shR);
    shGrad.addColorStop(0, 'rgba(153, 246, 228, 0.25)');
    shGrad.addColorStop(0.75, 'rgba(20, 184, 166, 0.14)');
    shGrad.addColorStop(1, 'rgba(45, 212, 191, 0.65)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, -22 * baseScale, shR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#99F6E4';
    ctx.lineWidth = 2.4 * baseScale;
    ctx.stroke();
  }

  ctx.restore();
}

function drawSharmajiAunty(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  proj: Projector,
  state: GameState,
  assets: RendererAssets
): void {
  const aunty = state.aunty;
  const prox = clamp(aunty.proximity, 0, 1.15);
  // Hide slightly in ready/escaped if far away, otherwise always show hero chase!
  if (state.phase === 'escaped') return;

  const p = proj.project(aunty.lanePos, -0.05);
  const scale = (0.58 + prox * 0.56) * Math.max(0.75, Math.min(1.12, width / 580));
  const bounce = Math.abs(Math.sin(aunty.runCycle)) * -10 * scale;
  const ax = clamp(p.x, 56, width - 56);
  const ay = height * (0.975 - prox * 0.085) + bounce;

  ctx.save();
  ctx.translate(ax, ay);

  // Anger aura when close/angry
  if (aunty.mood === 'close' || aunty.mood === 'angry') {
    const pulse = 0.45 + 0.35 * Math.sin(state.elapsed * 12);
    const aura = ctx.createRadialGradient(0, -40 * scale, 8, 0, -40 * scale, 72 * scale);
    aura.addColorStop(0, `rgba(255, 45, 85, ${pulse.toFixed(3)})`);
    aura.addColorStop(1, 'rgba(255, 45, 85, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -40 * scale, 72 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Marigold dust clouds at feet
  const dustAlpha = 0.25 + prox * 0.2;
  ctx.fillStyle = `rgba(255, 200, 100, ${dustAlpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(-28 * scale, 4 * scale, 14 * scale, 0, Math.PI * 2);
  ctx.arc(28 * scale, 4 * scale, 16 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Rushing maroon-and-gold saree torso
  ctx.fillStyle = '#8F102F';
  ctx.beginPath();
  ctx.moveTo(-28 * scale, 12 * scale);
  ctx.lineTo(-18 * scale, -34 * scale);
  ctx.lineTo(18 * scale, -34 * scale);
  ctx.lineTo(28 * scale, 12 * scale);
  ctx.closePath();
  ctx.fill();
  // Golden zari border stripe
  ctx.strokeStyle = '#FFD23F';
  ctx.lineWidth = Math.max(2, 4 * scale);
  ctx.beginPath();
  ctx.moveTo(-18 * scale, -30 * scale);
  ctx.lineTo(22 * scale, 6 * scale);
  ctx.stroke();

  // Swinging right arm waving wooden BELAN (rolling pin)!
  const armWave = Math.sin(aunty.runCycle * 1.3) * 0.55;
  ctx.save();
  ctx.translate(22 * scale, -24 * scale);
  ctx.rotate(-0.6 + armWave);
  ctx.fillStyle = '#C98E6B';
  roundRectPath(ctx, -4 * scale, -26 * scale, 9 * scale, 28 * scale, 4 * scale);
  ctx.fill();
  // Wooden belan
  ctx.fillStyle = '#C48A47';
  roundRectPath(ctx, -3 * scale, -54 * scale, 8 * scale, 32 * scale, 4 * scale);
  ctx.fill();
  ctx.fillStyle = '#6E3F19';
  ctx.fillRect(-5 * scale, -56 * scale, 12 * scale, 5 * scale);
  ctx.fillRect(-5 * scale, -26 * scale, 12 * scale, 5 * scale);
  ctx.restore();

  // Left swinging arm
  ctx.save();
  ctx.translate(-22 * scale, -24 * scale);
  ctx.rotate(0.5 - armWave);
  ctx.fillStyle = '#C98E6B';
  roundRectPath(ctx, -4 * scale, -22 * scale, 9 * scale, 24 * scale, 4 * scale);
  ctx.fill();
  ctx.restore();

  // Golden-rimmed circular portrait head
  const headY = -58 * scale;
  const headR = 30 * scale;

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.clip();

  if (assets.auntyLoaded && assets.auntyImg) {
    // Object-cover crop centered on face
    const img = assets.auntyImg;
    const aspect = img.naturalWidth / img.naturalHeight;
    let dw = headR * 2.15;
    let dh = headR * 2.15;
    if (aspect > 1) dw = dh * aspect;
    else dh = dw / aspect;
    ctx.drawImage(img, -dw * 0.5, headY - dh * 0.45, dw, dh);
  } else {
    // Clean expressive fallback if portrait hasn't finished loading
    ctx.fillStyle = '#F5CBA7';
    ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
    // Hair bun
    ctx.fillStyle = '#1C1414';
    ctx.beginPath();
    ctx.arc(0, headY - headR * 0.72, headR * 0.75, 0, Math.PI * 2);
    ctx.fill();
    // Glasses & stern brows
    ctx.strokeStyle = '#3B0714';
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.arc(-9 * scale, headY - 2 * scale, 7 * scale, 0, Math.PI * 2);
    ctx.arc(9 * scale, headY - 2 * scale, 7 * scale, 0, Math.PI * 2);
    ctx.stroke();
    // Big red bindi
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(0, headY - 12 * scale, 3 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Golden portrait frame ring
  ctx.strokeStyle = aunty.mood === 'angry' || aunty.mood === 'close' ? '#FF3B5C' : '#FFD23F';
  ctx.lineWidth = Math.max(2.5, 4.5 * scale);
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp comic speech bubble with Hinglish taunt
  if (aunty.tauntTimer > 0 && aunty.taunt) {
    ctx.font = `900 ${Math.max(11, Math.round(13.5 * Math.min(1.15, Math.max(0.85, width / 460))))}px system-ui, -apple-system, sans-serif`;
    const text = aunty.taunt;
    const padX = 12;
    const boxW = Math.min(width - 28, ctx.measureText(text).width + padX * 2);
    const boxH = 30;
    const rawBoxX = -boxW * 0.5;
    // Clamp so bubble never clips off viewport edges
    const clampedWorldX = clamp(ax + rawBoxX, 12, width - 12 - boxW);
    const bx = clampedWorldX - ax;
    const by = headY - headR - boxH - 12;

    roundRectPath(ctx, bx, by, boxW, boxH, 10);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
    ctx.strokeStyle = '#7A0E24';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Pointer tail
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.moveTo(-6, by + boxH - 1);
    ctx.lineTo(0, by + boxH + 9);
    ctx.lineTo(7, by + boxH - 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4A0816';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + boxW * 0.5, by + boxH * 0.52, boxW - 14);
  }

  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  height: number,
  particles: Particle[]
): void {
  for (const pt of particles) {
    const t = clamp(pt.life / Math.max(0.01, pt.maxLife), 0, 1);
    const p = proj.project(pt.x, 0);
    const sx = p.x;
    const sy = p.y - pt.y * (height * 0.22);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(1.5, pt.size * t * 1.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  height: number,
  texts: FloatingText[]
): void {
  for (const ft of texts) {
    const t = clamp(ft.life / Math.max(0.01, ft.maxLife), 0, 1);
    const p = proj.project(ft.lane, 0);
    const x = p.x;
    const y = p.y - height * 0.16 - ft.yOffset * (height * 0.16);
    const fontSize = Math.round(22 * ft.scale * (0.9 + (1 - t) * 0.25));

    ctx.save();
    ctx.globalAlpha = t;
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#1E060E';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.strokeText(ft.text, x, y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, x, y);
    ctx.restore();
  }
}

function drawScreenFX(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState
): void {
  // Golden radial anime speed lines when boosting!
  if (state.player.boostTimer > 0) {
    ctx.save();
    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxR = Math.hypot(cx, cy);
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.32)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + state.elapsed * 0.8;
      const r1 = maxR * (0.58 + (Math.sin(state.elapsed * 18 + i * 2) * 0.08));
      const r2 = maxR * 1.05;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Pulsing crimson danger vignette when Aunty gets very close
  if (state.aunty.proximity > 0.6 && state.phase === 'playing') {
    const intensity = clamp((state.aunty.proximity - 0.6) / 0.4, 0, 1);
    const pulse = 0.72 + 0.28 * Math.sin(state.elapsed * 10);
    const vGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.28,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    vGrad.addColorStop(0, 'rgba(220, 38, 38, 0)');
    vGrad.addColorStop(1, `rgba(220, 20, 50, ${(intensity * pulse * 0.46).toFixed(3)})`);
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, width, height);
  }
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  assets: RendererAssets
): void {
  if (width <= 0 || height <= 0) return;

  ctx.save();

  // Camera shake on stumble / hit / smash
  if (state.shakeTimer > 0 && state.shakeIntensity > 0) {
    const decay = clamp(state.shakeTimer / 0.35, 0, 1);
    const mag = state.shakeIntensity * 12 * decay;
    const dx = (Math.random() - 0.5) * 2 * mag;
    const dy = (Math.random() - 0.5) * 2 * mag;
    ctx.translate(dx, dy);
  }

  const proj = createProjector(width, height);

  // 1. Twilight sky & Bhopal skyline
  drawSkyAndHorizon(ctx, width, height, proj, state.elapsed);

  // 2. Perspective road & marigold curbs
  drawGroundAndRoad(ctx, width, height, proj, state);

  // 3. Roadside wedding lamps & fairy-light toran arches
  drawToranArchesAndLamps(ctx, proj, state);

  // 4. Court Mandap finish gate when approaching targetDistance
  drawMandapFinishGate(ctx, proj, state);

  // 5. Depth-sorted world drawables (painter's algorithm: far -> near)
  type DrawItem =
    | { z: number; type: 'obs'; obs: Obstacle }
    | { z: number; type: 'col'; col: Collectible }
    | { z: number; type: 'player' };

  const drawList: DrawItem[] = [{ z: 0, type: 'player' }];

  for (const obs of state.obstacles) {
    if (obs.z >= -0.18 && obs.z <= 1.05) {
      drawList.push({ z: obs.z, type: 'obs', obs });
    }
  }
  for (const col of state.collectibles) {
    if (!col.collected && col.z >= -0.08 && col.z <= 1.05) {
      drawList.push({ z: col.z, type: 'col', col });
    }
  }

  drawList.sort((a, b) => b.z - a.z);

  for (const item of drawList) {
    if (item.type === 'obs') {
      drawObstacle(ctx, proj, item.obs, state.elapsed);
    } else if (item.type === 'col') {
      drawCollectible(ctx, proj, item.col, state.elapsed);
    } else {
      drawPlayer(ctx, proj, height, state);
    }
  }

  // 6. Particles
  drawParticles(ctx, proj, height, state.particles);

  // 7. Hero comedy moment: Sharmaji Aunty chasing right behind!
  drawSharmajiAunty(ctx, width, height, proj, state, assets);

  // 8. Boost speed lines & danger vignette
  drawScreenFX(ctx, width, height, state);

  // 9. Crisp floating score/status texts
  drawFloatingTexts(ctx, proj, height, state.floatingTexts);

  ctx.restore();
}
