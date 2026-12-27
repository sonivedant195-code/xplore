import { beforeEach, describe, expect, it } from 'vitest';
import {
  completeMission,
  getMissionProgress,
  loadMissionState,
  MISSION_STORAGE_KEY,
  MISSIONS,
  resetMissions,
  saveMissionState,
  type MissionState,
} from '../missions';

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };

  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage },
    configurable: true,
    writable: true,
  });

  return mockStorage;
}

describe('missions', () => {
  beforeEach(() => {
    installMemoryLocalStorage();
  });

  it('defines all 5 missions in exact order with exact titles', () => {
    expect(MISSIONS).toHaveLength(5);
    expect(MISSIONS.map((m) => ({ id: m.id, order: m.order, title: m.title }))).toEqual([
      { id: 'ladka-dikhao', order: 1, title: 'Ladka Dikhao' },
      { id: 'aunty-approval', order: 2, title: 'Aunty Approval' },
      { id: 'mohalla-damage', order: 3, title: 'Mohalla Damage Control' },
      { id: 'thirty-six-gunas', order: 4, title: '36 Gunas' },
      { id: 'pakka-karo', order: 5, title: 'Pakka Karo' },
    ]);
  });

  it('increments respect and done count when completing a new mission', () => {
    const initial: MissionState = { completed: [], respect: 0 };
    const result = completeMission(initial, 'ladka-dikhao');

    expect(result.newlyCompleted).toBe(true);
    expect(result.state.completed).toEqual(['ladka-dikhao']);
    expect(result.state.respect).toBe(20);
    expect(result.mission.id).toBe('ladka-dikhao');
    expect(getMissionProgress(result.state)).toEqual({
      done: 1,
      total: 5,
      label: '1/5',
    });
  });

  it('never repeats an already-completed mission or adds extra respect', () => {
    const first = completeMission({ completed: [], respect: 0 }, 'aunty-approval');
    const second = completeMission(first.state, 'aunty-approval');

    expect(second.newlyCompleted).toBe(false);
    expect(second.state.completed).toEqual(['aunty-approval']);
    expect(second.state.respect).toBe(first.state.respect);
    expect(getMissionProgress(second.state).done).toBe(1);
  });

  it('resets progress back to 0/5 and 0 respect and persists empty state', () => {
    const filled: MissionState = {
      completed: ['ladka-dikhao', 'thirty-six-gunas'],
      respect: 40,
    };
    saveMissionState(filled);
    expect(window.localStorage.getItem(MISSION_STORAGE_KEY)).toBeTruthy();

    const reset = resetMissions();
    expect(reset).toEqual({ completed: [], respect: 0 });
    expect(getMissionProgress(reset)).toEqual({ done: 0, total: 5, label: '0/5' });
    expect(loadMissionState()).toEqual({ completed: [], respect: 0 });
  });

  it('formats mission progress label as "2/5" properly', () => {
    const s1 = completeMission({ completed: [], respect: 0 }, 'ladka-dikhao').state;
    const s2 = completeMission(s1, 'mohalla-damage').state;

    expect(getMissionProgress(s2)).toEqual({
      done: 2,
      total: 5,
      label: '2/5',
    });
  });
});
