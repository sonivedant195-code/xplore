import type { LaptopBiodata } from '../types/rishta';

export type MissionId =
  | 'ladka-dikhao'
  | 'aunty-approval'
  | 'mohalla-damage'
  | 'thirty-six-gunas'
  | 'pakka-karo';

export interface MissionDefinition {
  id: MissionId;
  order: number;
  title: string;
  objective: string;
  passedText: string;
  failHint?: string;
}

export const MISSIONS: readonly MissionDefinition[] = [
  {
    id: 'ladka-dikhao',
    order: 1,
    title: 'Ladka Dikhao',
    objective: 'Complete the biodata and photo',
    passedText: 'MISSION PASSED • +Respect',
  },
  {
    id: 'aunty-approval',
    order: 2,
    title: 'Aunty Approval',
    objective: 'Listen to the AI Aunty roast',
    passedText: 'MISSION PASSED • +Respect',
  },
  {
    id: 'mohalla-damage',
    order: 3,
    title: 'Mohalla Damage Control',
    objective: "Read Padosi Aunty's gossip",
    passedText: 'MISSION PASSED • +Respect',
  },
  {
    id: 'thirty-six-gunas',
    order: 4,
    title: '36 Gunas',
    objective: 'Run kundli matching',
    passedText: 'MISSION PASSED • +Respect',
  },
  {
    id: 'pakka-karo',
    order: 5,
    title: 'Pakka Karo',
    objective: 'Download the certificate after a pass',
    passedText: 'MISSION PASSED • +Respect',
    failHint: 'Score below 18/36 — retry Kundli matching to pass!',
  },
] as const;

export interface MissionState {
  completed: MissionId[];
  respect: number;
}

export const MISSION_STORAGE_KEY = 'rishta_exe_missions_v1';

const RESPECT_PER_MISSION = 20;

const VALID_MISSION_IDS = new Set<MissionId>(MISSIONS.map((m) => m.id));

function createEmptyState(): MissionState {
  return { completed: [], respect: 0 };
}

function getMissionById(id: MissionId): MissionDefinition {
  const mission = MISSIONS.find((m) => m.id === id);
  if (!mission) {
    return MISSIONS[0];
  }
  return mission;
}

function getLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadMissionState(): MissionState {
  const storage = getLocalStorage();
  if (!storage) return createEmptyState();

  try {
    const raw = storage.getItem(MISSION_STORAGE_KEY);
    if (!raw) return createEmptyState();

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyState();
    }

    const record = parsed as { completed?: unknown; respect?: unknown };
    const completedSet = new Set<MissionId>();
    if (Array.isArray(record.completed)) {
      for (const item of record.completed) {
        if (typeof item === 'string' && VALID_MISSION_IDS.has(item as MissionId)) {
          completedSet.add(item as MissionId);
        }
      }
    }

    const completed = Array.from(completedSet);
    const respect =
      typeof record.respect === 'number' && Number.isFinite(record.respect) && record.respect >= 0
        ? Math.floor(record.respect)
        : completed.length * RESPECT_PER_MISSION;

    return { completed, respect };
  } catch {
    return createEmptyState();
  }
}

export function saveMissionState(state: MissionState): void {
  const storage = getLocalStorage();
  if (!storage) return;

  try {
    storage.setItem(MISSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or privacy-mode storage errors silently.
  }
}

export function completeMission(
  state: MissionState,
  id: MissionId,
): { state: MissionState; newlyCompleted: boolean; mission: MissionDefinition } {
  const mission = getMissionById(id);

  if (state.completed.includes(id)) {
    return { state, newlyCompleted: false, mission };
  }

  const nextState: MissionState = {
    completed: [...state.completed, id],
    respect: state.respect + RESPECT_PER_MISSION,
  };

  return { state: nextState, newlyCompleted: true, mission };
}

export function resetMissions(): MissionState {
  const empty = createEmptyState();
  saveMissionState(empty);
  return empty;
}

export function getMissionProgress(state: MissionState): {
  done: number;
  total: number;
  label: string;
} {
  const total = MISSIONS.length;
  const done = MISSIONS.filter((m) => state.completed.includes(m.id)).length;
  return {
    done,
    total,
    label: `${done}/${total}`,
  };
}

export function hasCompletedBiodataWithPhoto(biodata: LaptopBiodata | null): boolean {
  if (!biodata) return false;
  const hasUploadedOrCapturedPhoto =
    typeof biodata.photoDataUrl === 'string' && biodata.photoDataUrl.trim().length > 0;
  const hasPresetPhoto =
    typeof biodata.photoPreset === 'string' && biodata.photoPreset.trim().length > 0;
  return hasUploadedOrCapturedPhoto || hasPresetPhoto;
}
