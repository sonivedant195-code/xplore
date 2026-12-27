import { RUNNER_CONFIG } from './constants';
import type {
  CollectibleKind,
  GameState,
  Lane,
  ObstacleKind,
  ParticleKind,
  RunnerEvent,
  RunnerSnapshot,
} from './types';

const ALL_LANES: readonly Lane[] = [-1, 0, 1];
const FULL_BLOCKERS: readonly ObstacleKind[] = ['full_rickshaw', 'full_speaker', 'scooty_aunty'];

const OBSTACLE_LABELS: Record<ObstacleKind, string> = {
  low_barrier: 'Wedding Barricade',
  overhead_arch: 'Marigold Thoran Arch',
  full_rickshaw: 'Baraat Auto-Rickshaw',
  full_speaker: 'DJ Bass Speaker',
  scooty_aunty: 'Scooty Wali Aunty',
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  const idx = Math.floor(rng() * arr.length) % arr.length;
  return arr[idx < 0 ? 0 : idx];
}

function hasLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function loadRunnerBest(): { bestDistance: number; bestScore: number } {
  if (!hasLocalStorage()) return { bestDistance: 0, bestScore: 0 };
  try {
    const raw = window.localStorage.getItem(RUNNER_CONFIG.STORAGE_KEY_HIGHSCORE);
    if (!raw) return { bestDistance: 0, bestScore: 0 };
    const parsed = JSON.parse(raw) as Partial<{ bestDistance: number; bestScore: number }>;
    return {
      bestDistance: typeof parsed.bestDistance === 'number' && Number.isFinite(parsed.bestDistance)
        ? Math.max(0, Math.floor(parsed.bestDistance))
        : 0,
      bestScore: typeof parsed.bestScore === 'number' && Number.isFinite(parsed.bestScore)
        ? Math.max(0, Math.floor(parsed.bestScore))
        : 0,
    };
  } catch {
    return { bestDistance: 0, bestScore: 0 };
  }
}

export function saveRunnerBest(
  distance: number,
  score: number,
): { bestDistance: number; bestScore: number } {
  const current = loadRunnerBest();
  const next = {
    bestDistance: Math.max(current.bestDistance, Math.floor(distance)),
    bestScore: Math.max(current.bestScore, Math.floor(score)),
  };
  if (hasLocalStorage()) {
    try {
      window.localStorage.setItem(RUNNER_CONFIG.STORAGE_KEY_HIGHSCORE, JSON.stringify(next));
    } catch {
      // Storage quota or privacy mode — ignore gracefully.
    }
  }
  return next;
}

export function createInitialState(opts?: {
  partnerAName?: string;
  partnerBName?: string;
  endlessMode?: boolean;
}): GameState {
  const best = loadRunnerBest();
  return {
    phase: 'ready',
    player: {
      targetLane: 0,
      lanePos: 0,
      jumpY: 0,
      jumpVel: 0,
      isSliding: false,
      slideTimer: 0,
      leanAngle: 0,
      stumbleTimer: 0,
      invulnTimer: 0,
      shieldActive: false,
      boostTimer: 0,
      magnetTimer: 0,
      runCycle: 0,
    },
    aunty: {
      proximity: RUNNER_CONFIG.INITIAL_AUNTY_PROXIMITY,
      lanePos: 0,
      runCycle: 0,
      taunt: '',
      tauntTimer: 0,
      mood: 'chasing',
    },
    obstacles: [],
    collectibles: [],
    particles: [],
    floatingTexts: [],
    distance: 0,
    targetDistance: RUNNER_CONFIG.TARGET_DISTANCE,
    endlessMode: Boolean(opts?.endlessMode),
    score: 0,
    coins: 0,
    combo: 0,
    comboTimer: 0,
    speed: RUNNER_CONFIG.BASE_METERS_PER_SEC,
    spawnTimer: 1.05,
    coinSpawnTimer: 0.45,
    archScroll: 0,
    roadScroll: 0,
    shakeTimer: 0,
    shakeIntensity: 0,
    hitStopTimer: 0,
    nextId: 1,
    bestDistance: best.bestDistance,
    bestScore: best.bestScore,
    elapsed: 0,
    lastHitReason: '',
    partnerAName: opts?.partnerAName ?? 'Laptop A',
    partnerBName: opts?.partnerBName ?? 'Laptop B',
  };
}

export function startGame(state: GameState, opts?: { endlessMode?: boolean }): void {
  const fresh = createInitialState({
    partnerAName: state.partnerAName,
    partnerBName: state.partnerBName,
    endlessMode: opts?.endlessMode ?? false,
  });
  Object.assign(state, fresh);
  state.phase = 'playing';
  state.aunty.taunt = RUNNER_CONFIG.AUNTY_TAUNTS[0];
  state.aunty.tauntTimer = 2.6;
}

export function continueEndless(state: GameState): void {
  if (state.phase !== 'escaped') return;
  state.endlessMode = true;
  state.phase = 'playing';
  state.player.invulnTimer = 0.8;
  state.aunty.proximity = Math.min(state.aunty.proximity, 0.25);
  state.aunty.mood = 'angry';
  state.aunty.taunt = 'Mandap nikal gaya? Endless chase shuru!';
  state.aunty.tauntTimer = 2.8;
}

export function togglePause(state: GameState): void {
  if (state.phase === 'playing') {
    state.phase = 'paused';
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
  }
}

export function queueLaneChange(state: GameState, delta: -1 | 1): boolean {
  if (state.phase !== 'playing') return false;
  const next = clamp(state.player.targetLane + delta, -1, 1) as Lane;
  if (next === state.player.targetLane) return false;
  state.player.targetLane = next;
  return true;
}

export function triggerJump(state: GameState): boolean {
  if (state.phase !== 'playing') return false;
  if (state.player.jumpY > 0.04) return false;
  state.player.isSliding = false;
  state.player.slideTimer = 0;
  state.player.jumpVel = RUNNER_CONFIG.JUMP_VELOCITY;
  state.player.jumpY = Math.max(state.player.jumpY, 0.001);
  addBurstParticles(state, state.player.lanePos, 0, '#f5d08a', 'dust', 5);
  return true;
}

export function triggerSlide(state: GameState): boolean {
  if (state.phase !== 'playing') return false;
  if (state.player.jumpY > 0.02) {
    // Fast-drop slam cancel!
    state.player.jumpVel = Math.min(state.player.jumpVel, RUNNER_CONFIG.FAST_DROP_VELOCITY);
  }
  state.player.isSliding = true;
  state.player.slideTimer = RUNNER_CONFIG.SLIDE_DURATION;
  addBurstParticles(state, state.player.lanePos, 0, '#fde68a', 'dust', 4);
  return true;
}

function addFloatingText(
  state: GameState,
  text: string,
  color: string,
  lane: number,
  scale = 1,
  yOffset = 0,
): void {
  state.floatingTexts.push({
    id: state.nextId++,
    text,
    color,
    lane,
    yOffset,
    life: 0.9,
    maxLife: 0.9,
    scale,
  });
  if (state.floatingTexts.length > 16) {
    state.floatingTexts.shift();
  }
}

function addBurstParticles(
  state: GameState,
  x: number,
  y: number,
  color: string,
  kind: ParticleKind,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 0.6 + Math.random() * 1.8;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd + (kind === 'confetti' ? 1.5 : 0.6),
      life: 0.4 + Math.random() * 0.45,
      maxLife: 0.85,
      size: 2.5 + Math.random() * 4.5,
      color,
      kind,
    });
  }
  if (state.particles.length > 90) {
    state.particles.splice(0, state.particles.length - 90);
  }
}

function triggerAuntyTaunt(
  state: GameState,
  onEvent?: (evt: RunnerEvent) => void,
  customText?: string,
): void {
  const pool = RUNNER_CONFIG.AUNTY_TAUNTS;
  state.aunty.taunt =
    customText ?? pool[Math.floor(Math.random() * pool.length) % pool.length];
  state.aunty.tauntTimer = 2.6;
  onEvent?.('aunty_taunt');
}

function spawnCoinLine(
  state: GameState,
  lane: Lane,
  startZ: number,
  count: number,
  spacing: number,
  arcOverLowBarrier = false,
): void {
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const phase = arcOverLowBarrier ? Math.sin(t * Math.PI) * 0.85 : 0.12 + (i % 2) * 0.04;
    state.collectibles.push({
      id: state.nextId++,
      kind: 'shagun_coin',
      lane,
      z: startZ + i * spacing,
      collected: false,
      phase,
    });
  }
}

/**
 * Spawns a fair wave of obstacles at the horizon (z = 1.0).
 * Guarantee: NEVER blocks all 3 lanes with full-height unpassable blockers at once.
 */
export function spawnWave(state: GameState, rng: () => number = Math.random): void {
  const difficulty = clamp(state.distance / state.targetDistance, 0, 1.5);
  const roll = rng();
  const baseZ = 1.0;

  // Choose at least one guaranteed passable lane (either totally clear or jumpable/slidable).
  const safeLane = pickRandom(ALL_LANES, rng);
  const otherLanes = ALL_LANES.filter((l) => l !== safeLane);

  const makeFullBlocker = (): ObstacleKind => {
    const r = rng();
    if (r < 0.42) return 'full_rickshaw';
    if (r < 0.78) return 'full_speaker';
    return 'scooty_aunty';
  };

  if (roll < 0.28) {
    // Pattern A: Single lane obstacle (very readable early on).
    const kind: ObstacleKind =
      rng() < 0.45 ? 'low_barrier' : rng() < 0.75 ? 'overhead_arch' : makeFullBlocker();
    state.obstacles.push({
      id: state.nextId++,
      kind,
      lane: safeLane,
      z: baseZ,
      speedOffset: kind === 'scooty_aunty' ? 0.35 : 0,
      passed: false,
      hit: false,
    });
    if (kind === 'low_barrier') {
      spawnCoinLine(state, safeLane, baseZ - 0.08, 5, 0.04, true);
    } else {
      spawnCoinLine(state, pickRandom(otherLanes, rng), baseZ - 0.04, 4, 0.055, false);
    }
  } else if (roll < 0.62) {
    // Pattern B: Two full/mixed blockers, ONE lane strictly clear with coins.
    for (const lane of otherLanes) {
      const kind: ObstacleKind =
        rng() < 0.62 + difficulty * 0.15 ? makeFullBlocker() : rng() < 0.5 ? 'low_barrier' : 'overhead_arch';
      state.obstacles.push({
        id: state.nextId++,
        kind,
        lane,
        z: baseZ + (kind === 'scooty_aunty' ? 0.03 : 0),
        speedOffset: kind === 'scooty_aunty' ? 0.35 : 0,
        passed: false,
        hit: false,
      });
    }
    spawnCoinLine(state, safeLane, baseZ - 0.06, 5, 0.05, false);
  } else if (roll < 0.85) {
    // Pattern C: Full blockers on 2 lanes, jumpable/slidable on safe lane (fun skill check!).
    const safeKind: ObstacleKind = rng() < 0.55 ? 'low_barrier' : 'overhead_arch';
    state.obstacles.push({
      id: state.nextId++,
      kind: safeKind,
      lane: safeLane,
      z: baseZ,
      speedOffset: 0,
      passed: false,
      hit: false,
    });
    if (safeKind === 'low_barrier') {
      spawnCoinLine(state, safeLane, baseZ - 0.08, 5, 0.04, true);
    }
    const blockerLane = pickRandom(otherLanes, rng);
    state.obstacles.push({
      id: state.nextId++,
      kind: makeFullBlocker(),
      lane: blockerLane,
      z: baseZ,
      speedOffset: 0,
      passed: false,
      hit: false,
    });
  } else {
    // Pattern D: Power-up + guarded flanking lanes (one lane guaranteed clear).
    const powerLane = safeLane;
    const pRoll = rng();
    const powerKind: CollectibleKind =
      pRoll < 0.38 ? 'gan_charger' : pRoll < 0.72 ? 'incognito_shield' : 'ram_magnet';
    state.collectibles.push({
      id: state.nextId++,
      kind: powerKind,
      lane: powerLane,
      z: baseZ,
      collected: false,
      phase: 0.32,
    });
    const blockerLane = pickRandom(otherLanes, rng);
    state.obstacles.push({
      id: state.nextId++,
      kind: pickRandom(FULL_BLOCKERS, rng),
      lane: blockerLane,
      z: baseZ,
      speedOffset: 0,
      passed: false,
      hit: false,
    });
  }
}

function handleObstacleCollision(
  state: GameState,
  obsKind: ObstacleKind,
  obsLane: Lane,
  onEvent?: (evt: RunnerEvent) => void,
): void {
  // Boosting laptop couple smashes right through obstacles!
  if (state.player.boostTimer > 0) {
    state.score += 120;
    state.shakeTimer = 0.14;
    state.shakeIntensity = 0.45;
    addBurstParticles(state, obsLane, 0.25, '#fbbf24', 'sparkle', 10);
    addFloatingText(state, 'SMASH! +120', '#fbbf24', obsLane, 1.25);
    return;
  }

  // Incognito Shield absorbs the hit cleanly!
  if (state.player.shieldActive) {
    state.player.shieldActive = false;
    state.player.invulnTimer = RUNNER_CONFIG.INVULN_DURATION;
    state.hitStopTimer = RUNNER_CONFIG.HIT_STOP_DURATION;
    state.shakeTimer = 0.22;
    state.shakeIntensity = 0.55;
    addBurstParticles(state, state.player.lanePos, 0.3, '#38bdf8', 'ring', 8);
    addFloatingText(state, 'SHIELDED!', '#38bdf8', obsLane, 1.2);
    onEvent?.('shield_break');
    return;
  }

  // Invulnerability grace frames after previous stumble/shield break.
  if (state.player.invulnTimer > 0) return;

  // Genuine hit -> Aunty surges dangerously closer!
  state.lastHitReason = OBSTACLE_LABELS[obsKind];
  state.player.stumbleTimer = RUNNER_CONFIG.STUMBLE_DURATION;
  state.player.invulnTimer = RUNNER_CONFIG.INVULN_DURATION;
  state.combo = 0;
  state.comboTimer = 0;
  state.hitStopTimer = RUNNER_CONFIG.HIT_STOP_DURATION;
  state.shakeTimer = 0.28;
  state.shakeIntensity = 0.85;
  state.aunty.proximity += RUNNER_CONFIG.STUMBLE_PROXIMITY_GAIN;
  state.aunty.mood = 'angry';
  addBurstParticles(state, state.player.lanePos, 0.2, '#ef4444', 'sparkle', 9);

  if (state.aunty.proximity >= 1.0) {
    state.aunty.proximity = 1.0;
    state.phase = 'caught';
    state.aunty.mood = 'celebrating_catch';
    const best = saveRunnerBest(state.distance, state.score);
    state.bestDistance = best.bestDistance;
    state.bestScore = best.bestScore;
    addFloatingText(state, 'CAUGHT!', '#ef4444', state.player.lanePos, 1.5);
    triggerAuntyTaunt(state, onEvent, 'Pakad liya! Ab ghar chalo!');
    onEvent?.('caught');
  } else {
    addFloatingText(state, 'STUMBLE!', '#fb7185', state.player.lanePos, 1.2);
    triggerAuntyTaunt(state, onEvent);
    onEvent?.('stumble');
  }
}

export function stepGame(
  state: GameState,
  rawDt: number,
  onEvent?: (evt: RunnerEvent) => void,
): void {
  const dt = clamp(rawDt, 0, RUNNER_CONFIG.MAX_DT);
  if (dt <= 0) return;

  // Update visual shake & particles even during ready/paused/end overlays softly
  if (state.shakeTimer > 0) {
    state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy -= 3.2 * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.yOffset += 0.9 * dt;
    ft.life -= dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }

  if (state.phase !== 'playing') {
    state.elapsed += dt;
    state.player.runCycle += dt * (state.phase === 'ready' ? 5.5 : 0);
    state.aunty.runCycle += dt * (state.phase === 'ready' ? 6.0 : 0);
    return;
  }

  // Hit-stop freeze frame for juicy impact feel!
  if (state.hitStopTimer > 0) {
    state.hitStopTimer = Math.max(0, state.hitStopTimer - dt);
    return;
  }

  state.elapsed += dt;

  // Timers
  if (state.player.stumbleTimer > 0) {
    state.player.stumbleTimer = Math.max(0, state.player.stumbleTimer - dt);
  }
  if (state.player.invulnTimer > 0) {
    state.player.invulnTimer = Math.max(0, state.player.invulnTimer - dt);
  }
  if (state.player.boostTimer > 0) {
    state.player.boostTimer = Math.max(0, state.player.boostTimer - dt);
  }
  if (state.player.magnetTimer > 0) {
    state.player.magnetTimer = Math.max(0, state.player.magnetTimer - dt);
  }
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) {
      state.combo = 0;
      state.comboTimer = 0;
    }
  }
  if (state.aunty.tauntTimer > 0) {
    state.aunty.tauntTimer = Math.max(0, state.aunty.tauntTimer - dt);
  }

  // Gentle speed ramp with distance
  const progress = clamp(state.distance / state.targetDistance, 0, 1.8);
  const baseSpeed =
    RUNNER_CONFIG.BASE_METERS_PER_SEC +
    (RUNNER_CONFIG.MAX_METERS_PER_SEC - RUNNER_CONFIG.BASE_METERS_PER_SEC) * Math.min(1, progress * 0.85);
  state.speed =
    baseSpeed +
    (state.player.boostTimer > 0 ? RUNNER_CONFIG.BOOST_SPEED_BONUS : 0) -
    (state.player.stumbleTimer > 0 ? 5.5 : 0);

  const dz = (state.speed / RUNNER_CONFIG.Z_TO_METERS) * dt;
  state.distance += state.speed * dt;
  state.score += state.speed * dt * (state.player.boostTimer > 0 ? 1.8 : 1.0);
  state.roadScroll = (state.roadScroll + dz * 4.5) % 1;
  state.archScroll = (state.archScroll + dz * 1.4) % 1;

  // Player lane lerp + lean
  const laneDiff = state.player.targetLane - state.player.lanePos;
  const lerpAlpha = 1 - Math.exp(-RUNNER_CONFIG.LANE_LERP_SPEED * dt);
  state.player.lanePos += laneDiff * lerpAlpha;
  state.player.leanAngle = clamp(laneDiff * 0.42, -0.35, 0.35);

  // Jump physics
  if (state.player.jumpY > 0 || state.player.jumpVel > 0) {
    state.player.jumpVel -= RUNNER_CONFIG.GRAVITY * dt;
    state.player.jumpY += state.player.jumpVel * dt;
    if (state.player.jumpY <= 0) {
      state.player.jumpY = 0;
      state.player.jumpVel = 0;
      addBurstParticles(state, state.player.lanePos, 0, '#f5d08a', 'dust', 3);
    }
  }

  // Slide timer
  if (state.player.isSliding) {
    state.player.slideTimer -= dt;
    if (state.player.slideTimer <= 0) {
      state.player.isSliding = false;
      state.player.slideTimer = 0;
    }
  }

  // Run cycles
  const cycleSpeed = 9 + (state.speed - RUNNER_CONFIG.BASE_METERS_PER_SEC) * 0.25;
  state.player.runCycle += dt * cycleSpeed;
  state.aunty.runCycle += dt * (cycleSpeed * 1.06);
  state.aunty.lanePos += (state.player.lanePos - state.aunty.lanePos) * (1 - Math.exp(-7 * dt));

  // Aunty proximity recovery / boost pushback
  if (state.player.boostTimer > 0) {
    state.aunty.proximity = Math.max(
      0.04,
      state.aunty.proximity - RUNNER_CONFIG.BOOST_PUSHBACK_RATE * dt,
    );
    state.aunty.mood = 'stunned';
  } else if (state.player.stumbleTimer <= 0) {
    state.aunty.proximity = Math.max(
      0.14,
      state.aunty.proximity - RUNNER_CONFIG.AUNTY_RECOVER_RATE * dt,
    );
    if (state.aunty.proximity >= 0.6) {
      state.aunty.mood = 'close';
    } else if (state.aunty.proximity >= 0.4) {
      state.aunty.mood = 'angry';
    } else {
      state.aunty.mood = 'chasing';
    }
  }

  // Spawn waves
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnWave(state);
    const interval = clamp(1.38 - progress * 0.45, 0.72, 1.38);
    state.spawnTimer = state.player.boostTimer > 0 ? interval * 0.78 : interval;
  }

  // Update obstacles & check forgiving collisions
  for (let i = state.obstacles.length - 1; i >= 0; i--) {
    const obs = state.obstacles[i];
    obs.z -= dz * (1 + obs.speedOffset);

    if (!obs.hit && !obs.passed && obs.z <= 0.065 && obs.z >= -0.055) {
      const sameLane = Math.abs(state.player.lanePos - obs.lane) < 0.48;
      if (sameLane) {
        let cleared = false;
        if (obs.kind === 'low_barrier' && state.player.jumpY >= 0.28) {
          cleared = true;
        } else if (obs.kind === 'overhead_arch' && state.player.isSliding) {
          cleared = true;
        }

        if (!cleared) {
          obs.hit = true;
          handleObstacleCollision(state, obs.kind, obs.lane, onEvent);
          if (state.phase !== 'playing') return;
        }
      }
    }

    if (!obs.passed && obs.z < -0.06) {
      obs.passed = true;
      state.score += 10;
    }

    if (obs.z < -0.25) {
      state.obstacles.splice(i, 1);
    }
  }

  // Update collectibles & magnet pull
  for (let i = state.collectibles.length - 1; i >= 0; i--) {
    const col = state.collectibles[i];
    col.z -= dz;

    if (!col.collected) {
      // RAM Magnet smoothly pulls coins across lanes!
      if (col.kind === 'shagun_coin' && state.player.magnetTimer > 0 && col.z < 0.45 && col.z > -0.04) {
        const pull = 1 - Math.exp(-10 * dt);
        const newLane = col.lane + (state.player.lanePos - col.lane) * pull;
        col.lane = (Math.abs(newLane - state.player.lanePos) < 0.2 ? state.player.targetLane : col.lane);
        if (col.z < 0.14) {
          col.collected = true;
        }
      }

      const nearZ = col.z <= 0.095 && col.z >= -0.06;
      const nearLane = Math.abs(state.player.lanePos - col.lane) < 0.54;
      if (col.collected || (nearZ && nearLane)) {
        col.collected = true;
        if (col.kind === 'shagun_coin') {
          state.coins += 1;
          state.combo += 1;
          state.comboTimer = RUNNER_CONFIG.COMBO_WINDOW;
          const bonus = 15 + Math.min(state.combo, 10) * 3;
          state.score += bonus;
          addBurstParticles(state, col.lane, 0.25, '#fbbf24', 'sparkle', 3);
          if (state.combo % 5 === 0) {
            addFloatingText(state, `x${state.combo} SHAGUN!`, '#fde047', col.lane, 1.15);
          }
          onEvent?.('coin');
        } else if (col.kind === 'gan_charger') {
          state.player.boostTimer = RUNNER_CONFIG.BOOST_DURATION;
          state.score += 100;
          addFloatingText(state, '140W BOOST!', '#f97316', col.lane, 1.3);
          addBurstParticles(state, col.lane, 0.3, '#fb923c', 'sparkle', 10);
          onEvent?.('powerup_boost');
        } else if (col.kind === 'incognito_shield') {
          state.player.shieldActive = true;
          state.score += 80;
          addFloatingText(state, 'INCOGNITO SHIELD!', '#38bdf8', col.lane, 1.25);
          addBurstParticles(state, col.lane, 0.3, '#38bdf8', 'ring', 8);
          onEvent?.('powerup_shield');
        } else if (col.kind === 'ram_magnet') {
          state.player.magnetTimer = RUNNER_CONFIG.MAGNET_DURATION;
          state.score += 80;
          addFloatingText(state, 'RAM MAGNET!', '#a855f7', col.lane, 1.25);
          addBurstParticles(state, col.lane, 0.3, '#c084fc', 'sparkle', 10);
          onEvent?.('powerup_magnet');
        }
      }
    }

    if (col.collected || col.z < -0.22) {
      state.collectibles.splice(i, 1);
    }
  }

  // Victory check!
  if (!state.endlessMode && state.distance >= state.targetDistance) {
    state.distance = state.targetDistance;
    state.phase = 'escaped';
    state.aunty.mood = 'defeated';
    state.aunty.taunt = 'Areh! Mandap pahunch gaye?! Shaadi mubarak!';
    state.aunty.tauntTimer = 5;
    state.score += 500;
    const best = saveRunnerBest(state.distance, state.score);
    state.bestDistance = best.bestDistance;
    state.bestScore = best.bestScore;
    addBurstParticles(state, 0, 0.5, '#f59e0b', 'confetti', 24);
    onEvent?.('escaped');
  }
}

export function getSnapshot(state: GameState): RunnerSnapshot {
  return {
    phase: state.phase,
    distance: Math.floor(state.distance),
    targetDistance: state.targetDistance,
    endlessMode: state.endlessMode,
    score: Math.floor(state.score),
    coins: state.coins,
    combo: state.combo,
    bestDistance: Math.max(state.bestDistance, Math.floor(state.distance)),
    bestScore: Math.max(state.bestScore, Math.floor(state.score)),
    speed: Math.round(state.speed),
    auntyProximity: state.aunty.proximity,
    shieldActive: state.player.shieldActive,
    boostTimer: state.player.boostTimer,
    magnetTimer: state.player.magnetTimer,
    auntyTaunt: state.aunty.tauntTimer > 0 ? state.aunty.taunt : '',
  };
}
