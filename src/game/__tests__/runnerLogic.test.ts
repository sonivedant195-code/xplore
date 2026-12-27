import { describe, expect, it } from 'vitest';
import { RUNNER_CONFIG } from '../constants';
import {
  continueEndless,
  createInitialState,
  getSnapshot,
  queueLaneChange,
  spawnWave,
  startGame,
  stepGame,
  togglePause,
  triggerJump,
  triggerSlide,
} from '../runnerLogic';
import type { ObstacleKind, RunnerEvent } from '../types';

const FULL_BLOCKERS = new Set<ObstacleKind>(['full_rickshaw', 'full_speaker', 'scooty_aunty']);

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('runnerLogic', () => {
  it('clamps lane changes strictly within [-1, 0, 1]', () => {
    const state = createInitialState();
    startGame(state);

    expect(state.player.targetLane).toBe(0);
    expect(queueLaneChange(state, -1)).toBe(true);
    expect(state.player.targetLane).toBe(-1);
    expect(queueLaneChange(state, -1)).toBe(false);
    expect(state.player.targetLane).toBe(-1);

    expect(queueLaneChange(state, 1)).toBe(true);
    expect(state.player.targetLane).toBe(0);
    expect(queueLaneChange(state, 1)).toBe(true);
    expect(state.player.targetLane).toBe(1);
    expect(queueLaneChange(state, 1)).toBe(false);
    expect(state.player.targetLane).toBe(1);
  });

  it('updates jump and slide physics cleanly, including airborne fast-drop cancel', () => {
    const state = createInitialState();
    startGame(state);

    expect(triggerJump(state)).toBe(true);
    expect(state.player.jumpY).toBeGreaterThan(0);

    stepGame(state, 0.05);
    const airborneY = state.player.jumpY;
    expect(airborneY).toBeGreaterThan(0.05);

    // Slide while airborne triggers fast-drop cancel!
    expect(triggerSlide(state)).toBe(true);
    expect(state.player.isSliding).toBe(true);
    expect(state.player.jumpVel).toBeLessThanOrEqual(RUNNER_CONFIG.FAST_DROP_VELOCITY);

    // Step until player lands on ground
    for (let i = 0; i < 20; i++) {
      stepGame(state, 0.04);
    }
    expect(state.player.jumpY).toBe(0);
    expect(state.player.jumpVel).toBe(0);
  });

  it('never blocks all 3 lanes with unpassable full blockers across 100 waves', () => {
    const rng = makeRng(42);
    for (let i = 0; i < 100; i++) {
      const state = createInitialState();
      startGame(state);
      state.distance = (i / 100) * 600;
      spawnWave(state, rng);

      const fullBlockedLanes = new Set(
        state.obstacles.filter((o) => FULL_BLOCKERS.has(o.kind)).map((o) => o.lane),
      );
      expect(fullBlockedLanes.size).toBeLessThan(3);
    }
  });

  it('absorbs a collision with Incognito Shield without catching the player', () => {
    const state = createInitialState();
    startGame(state);
    state.player.shieldActive = true;
    state.aunty.proximity = 0.8;

    state.obstacles.push({
      id: 999,
      kind: 'full_rickshaw',
      lane: 0,
      z: 0.03,
      speedOffset: 0,
      passed: false,
      hit: false,
    });

    const events: RunnerEvent[] = [];
    stepGame(state, 0.02, (evt) => events.push(evt));

    expect(events).toContain('shield_break');
    expect(events).not.toContain('caught');
    expect(state.phase).toBe('playing');
    expect(state.player.shieldActive).toBe(false);
    expect(state.player.invulnTimer).toBeGreaterThan(0);
  });

  it('triggers escaped at targetDistance and supports continueEndless past 500m', () => {
    const state = createInitialState();
    startGame(state);
    state.spawnTimer = 999; // keep clear for distance test
    state.distance = RUNNER_CONFIG.TARGET_DISTANCE - 0.5;

    const events: RunnerEvent[] = [];
    stepGame(state, 0.05, (evt) => events.push(evt));

    expect(state.phase).toBe('escaped');
    expect(events).toContain('escaped');
    expect(getSnapshot(state).distance).toBe(RUNNER_CONFIG.TARGET_DISTANCE);

    continueEndless(state);
    expect(state.phase).toBe('playing');
    expect(state.endlessMode).toBe(true);

    stepGame(state, 0.05);
    expect(state.distance).toBeGreaterThan(RUNNER_CONFIG.TARGET_DISTANCE);
    expect(state.phase).toBe('playing');
  });

  it('triggers caught on double stumble when Aunty is close', () => {
    const state = createInitialState();
    startGame(state);
    state.spawnTimer = 999;

    const events: RunnerEvent[] = [];
    // First hit
    state.obstacles.push({
      id: 1,
      kind: 'full_speaker',
      lane: 0,
      z: 0.03,
      speedOffset: 0,
      passed: false,
      hit: false,
    });
    stepGame(state, 0.02, (evt) => events.push(evt));
    expect(events).toContain('stumble');
    expect(state.phase).toBe('playing');
    expect(state.aunty.proximity).toBeGreaterThan(0.5);

    // Expire hit-stop & invulnerability
    state.hitStopTimer = 0;
    state.player.invulnTimer = 0;

    // Second hit -> CAUGHT!
    state.obstacles.push({
      id: 2,
      kind: 'full_rickshaw',
      lane: 0,
      z: 0.03,
      speedOffset: 0,
      passed: false,
      hit: false,
    });
    stepGame(state, 0.02, (evt) => events.push(evt));
    expect(events).toContain('caught');
    expect(state.phase).toBe('caught');
    expect(state.aunty.proximity).toBe(1.0);
  });

  it('toggles pause cleanly without advancing distance while paused', () => {
    const state = createInitialState();
    startGame(state);
    const before = state.distance;

    togglePause(state);
    expect(state.phase).toBe('paused');
    stepGame(state, 0.05);
    expect(state.distance).toBe(before);

    togglePause(state);
    expect(state.phase).toBe('playing');
    stepGame(state, 0.05);
    expect(state.distance).toBeGreaterThan(before);
  });
});
