export type Lane = -1 | 0 | 1;

export type GamePhase = 'ready' | 'playing' | 'paused' | 'caught' | 'escaped';

export type ObstacleKind =
  | 'low_barrier'
  | 'overhead_arch'
  | 'full_rickshaw'
  | 'full_speaker'
  | 'scooty_aunty';

export type CollectibleKind =
  | 'shagun_coin'
  | 'gan_charger'
  | 'incognito_shield'
  | 'ram_magnet';

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  lane: Lane;
  /** World depth: 1.0 at horizon, 0.0 at player line, negative behind player. */
  z: number;
  /** Additional speed multiplier offset (e.g. oncoming scooty aunty moves faster). */
  speedOffset: number;
  passed: boolean;
  hit: boolean;
}

export interface Collectible {
  id: number;
  kind: CollectibleKind;
  lane: Lane;
  z: number;
  collected: boolean;
  /** Phase offset for bobbing/arcing animation or height above ground (0..1). */
  phase: number;
}

export type ParticleKind = 'dust' | 'sparkle' | 'petal' | 'ring' | 'confetti';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: ParticleKind;
}

export interface FloatingText {
  id: number;
  text: string;
  color: string;
  lane: number;
  yOffset: number;
  life: number;
  maxLife: number;
  scale: number;
}

export interface PlayerState {
  targetLane: Lane;
  lanePos: number;
  jumpY: number;
  jumpVel: number;
  isSliding: boolean;
  slideTimer: number;
  leanAngle: number;
  stumbleTimer: number;
  invulnTimer: number;
  shieldActive: boolean;
  boostTimer: number;
  magnetTimer: number;
  runCycle: number;
}

export type AuntyMood =
  | 'chasing'
  | 'close'
  | 'angry'
  | 'stunned'
  | 'celebrating_catch'
  | 'defeated';

export interface AuntyState {
  /** 0 = far back safe, 0.55..0.85 = dangerously close, >= 1.0 = CAUGHT. */
  proximity: number;
  lanePos: number;
  runCycle: number;
  taunt: string;
  tauntTimer: number;
  mood: AuntyMood;
}

export type RunnerEvent =
  | 'coin'
  | 'jump'
  | 'slide'
  | 'lane'
  | 'stumble'
  | 'caught'
  | 'powerup_boost'
  | 'powerup_shield'
  | 'powerup_magnet'
  | 'shield_break'
  | 'aunty_taunt'
  | 'escaped';

export interface RunnerSnapshot {
  phase: GamePhase;
  distance: number;
  targetDistance: number;
  endlessMode: boolean;
  score: number;
  coins: number;
  combo: number;
  bestDistance: number;
  bestScore: number;
  speed: number;
  auntyProximity: number;
  shieldActive: boolean;
  boostTimer: number;
  magnetTimer: number;
  auntyTaunt: string;
}

export interface GameState {
  phase: GamePhase;
  player: PlayerState;
  aunty: AuntyState;
  obstacles: Obstacle[];
  collectibles: Collectible[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  distance: number;
  targetDistance: number;
  endlessMode: boolean;
  score: number;
  coins: number;
  combo: number;
  comboTimer: number;
  /** Current running speed in meters per second. */
  speed: number;
  spawnTimer: number;
  coinSpawnTimer: number;
  archScroll: number;
  roadScroll: number;
  shakeTimer: number;
  shakeIntensity: number;
  hitStopTimer: number;
  nextId: number;
  bestDistance: number;
  bestScore: number;
  elapsed: number;
  lastHitReason: string;
  partnerAName: string;
  partnerBName: string;
}
