import type { AppSettings, BlessingEntry, LaptopBiodata, RoastResponse, WeddingRecord } from '@/types/rishta';

const KEYS = {
  biodata: 'rishta_exe_biodata_v1',
  shortlist: 'rishta_exe_shortlist_v1',
  rejected: 'rishta_exe_rejected_v1',
  weddings: 'rishta_exe_weddings_v1',
  settings: 'rishta_exe_settings_v1',
  lastRoast: 'rishta_exe_last_roast_v1',
  blessingsPrefix: 'rishta_exe_blessings_v1_',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  sfxEnabled: true,
  voiceEnabled: false,
  petalsEnabled: true,
  reducedMotion: false,
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy mode errors gracefully.
  }
}

export function createId(prefix = 'id'): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

export function loadBiodata(): LaptopBiodata | null {
  return readJson<LaptopBiodata | null>(KEYS.biodata, null);
}

export function saveBiodata(biodata: LaptopBiodata | null): void {
  if (biodata === null) {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(KEYS.biodata);
      } catch {
        // ignore
      }
    }
    return;
  }
  writeJson(KEYS.biodata, biodata);
}

export function loadShortlist(): string[] {
  const data = readJson<unknown>(KEYS.shortlist, []);
  return Array.isArray(data) ? data.filter((v): v is string => typeof v === 'string') : [];
}

export function saveShortlist(keys: string[]): void {
  writeJson(KEYS.shortlist, Array.from(new Set(keys)));
}

export function loadRejectedKeys(): string[] {
  const data = readJson<unknown>(KEYS.rejected, []);
  return Array.isArray(data) ? data.filter((v): v is string => typeof v === 'string') : [];
}

export function saveRejectedKeys(keys: string[]): void {
  writeJson(KEYS.rejected, Array.from(new Set(keys)));
}

export function loadWeddings(): WeddingRecord[] {
  const data = readJson<unknown>(KEYS.weddings, []);
  return Array.isArray(data) ? (data as WeddingRecord[]) : [];
}

export function saveWeddingLocally(record: WeddingRecord): void {
  const existing = loadWeddings().filter((w) => w.id !== record.id);
  writeJson(KEYS.weddings, [record, ...existing].slice(0, 50));
}

export function loadSettings(): AppSettings {
  const raw = readJson<Partial<AppSettings>>(KEYS.settings, {});
  return {
    sfxEnabled: typeof raw.sfxEnabled === 'boolean' ? raw.sfxEnabled : DEFAULT_SETTINGS.sfxEnabled,
    voiceEnabled: typeof raw.voiceEnabled === 'boolean' ? raw.voiceEnabled : DEFAULT_SETTINGS.voiceEnabled,
    petalsEnabled: typeof raw.petalsEnabled === 'boolean' ? raw.petalsEnabled : DEFAULT_SETTINGS.petalsEnabled,
    reducedMotion: typeof raw.reducedMotion === 'boolean' ? raw.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
  };
}

export function saveSettings(settings: AppSettings): void {
  writeJson(KEYS.settings, settings);
}

export function loadLastRoast(): RoastResponse | null {
  return readJson<RoastResponse | null>(KEYS.lastRoast, null);
}

export function saveLastRoast(roast: RoastResponse | null): void {
  writeJson(KEYS.lastRoast, roast);
}

export function loadBlessingsLocal(weddingId: string): BlessingEntry[] {
  const data = readJson<unknown>(`${KEYS.blessingsPrefix}${weddingId}`, []);
  return Array.isArray(data) ? (data as BlessingEntry[]) : [];
}

export function saveBlessingLocal(weddingId: string, entry: BlessingEntry): void {
  const existing = loadBlessingsLocal(weddingId).filter((b) => b.id !== entry.id);
  const updated = [entry, ...existing].slice(0, 100);
  writeJson(`${KEYS.blessingsPrefix}${weddingId}`, updated);
}
