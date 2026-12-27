import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getDatabase, ref, set, get, update, onValue, type Database } from 'firebase/database';
import { stripUnconsentedPhotos } from '@/lib/sharePayload';
import { createId, loadBlessingsLocal, loadWeddings, saveBlessingLocal, saveWeddingLocally } from '@/lib/storage';
import type { BlessingEntry, KundliResult, LaptopBiodata, RoomData, WeddingRecord } from '@/types/rishta';

const SYNC_CHANNEL_NAME = 'rishta-exe-sync';
const ROOM_LOCAL_PREFIX = 'rishta_exe_room_v1_';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

type SyncMessage =
  | { type: 'room:update'; code: string; room: RoomData }
  | { type: 'wedding:save'; wedding: WeddingRecord }
  | { type: 'blessing:add'; weddingId: string; entry: BlessingEntry };

let cachedApp: FirebaseApp | null = null;
let cachedDb: Database | null = null;
let sharedChannel: BroadcastChannel | null = null;

function getFirebaseEnv() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '';
  const databaseURL = import.meta.env.VITE_FIREBASE_DATABASE_URL?.trim() ?? '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || undefined;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || undefined;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || undefined;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() || undefined;
  return { apiKey, databaseURL, projectId, authDomain, storageBucket, messagingSenderId, appId };
}

export function isFirebaseConfigured(): boolean {
  const env = getFirebaseEnv();
  return Boolean(env.apiKey && env.databaseURL && env.projectId);
}

export function getSyncModeLabel(): string {
  return isFirebaseConfigured() ? 'Live Firebase Sync' : 'Local Live Sync (BroadcastChannel)';
}

function getDbSafe(): Database | null {
  if (!isFirebaseConfigured()) {
    return null;
  }
  try {
    if (!cachedApp) {
      const env = getFirebaseEnv();
      const existing = getApps();
      cachedApp = existing.length > 0 ? existing[0] : initializeApp(env);
    }
    if (!cachedDb) {
      cachedDb = getDatabase(cachedApp);
    }
    return cachedDb;
  } catch {
    return null;
  }
}

function getBroadcastChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  try {
    if (!sharedChannel) {
      sharedChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    }
    return sharedChannel;
  } catch {
    return null;
  }
}

function postLocalSync(message: SyncMessage): void {
  const channel = getBroadcastChannel();
  if (!channel) return;
  try {
    channel.postMessage(message);
  } catch {
    // ignore channel errors
  }
}

function saveRoomLocal(room: RoomData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(`${ROOM_LOCAL_PREFIX}${room.code}`, JSON.stringify(room));
  } catch {
    // ignore
  }
}

function loadRoomLocal(code: string): RoomData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(`${ROOM_LOCAL_PREFIX}${code}`);
    return raw ? (JSON.parse(raw) as RoomData) : null;
  } catch {
    return null;
  }
}

function sanitizeWeddingForPublic(record: WeddingRecord): WeddingRecord {
  return {
    ...record,
    kundli: {
      ...record.kundli,
      partnerA: stripUnconsentedPhotos(record.kundli.partnerA),
      partnerB: stripUnconsentedPhotos(record.kundli.partnerB),
    },
  };
}

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    code += CODE_ALPHABET[idx];
  }
  return code;
}

export async function createSyncRoom(host: LaptopBiodata, customCode?: string): Promise<RoomData> {
  const code = (customCode?.trim().toUpperCase() || generateRoomCode()).slice(0, 6);
  const now = new Date().toISOString();
  const room: RoomData = {
    code,
    host: stripUnconsentedPhotos(host),
    status: 'waiting',
    createdAt: now,
    updatedAt: now,
  };

  saveRoomLocal(room);
  postLocalSync({ type: 'room:update', code, room });

  const db = getDbSafe();
  if (db) {
    try {
      await set(ref(db, `rooms/${code}`), room);
    } catch {
      // Fallback already persisted locally.
    }
  }
  return room;
}

export async function joinSyncRoom(codeInput: string, guest: LaptopBiodata): Promise<RoomData | null> {
  const code = codeInput.trim().toUpperCase();
  if (!code) return null;

  const safeGuest = stripUnconsentedPhotos(guest);
  const now = new Date().toISOString();
  const db = getDbSafe();

  if (db) {
    try {
      const roomRef = ref(db, `rooms/${code}`);
      const snapshot = await get(roomRef);
      if (snapshot.exists()) {
        const current = snapshot.val() as RoomData;
        const updated: RoomData = {
          ...current,
          guest: safeGuest,
          status: current.result ? 'matched' : 'ready',
          updatedAt: now,
        };
        await update(roomRef, {
          guest: safeGuest,
          status: updated.status,
          updatedAt: now,
        });
        saveRoomLocal(updated);
        postLocalSync({ type: 'room:update', code, room: updated });
        return updated;
      }
    } catch {
      // Fall through to local room check.
    }
  }

  const localRoom = loadRoomLocal(code);
  if (!localRoom) {
    return null;
  }
  const updated: RoomData = {
    ...localRoom,
    guest: safeGuest,
    status: localRoom.result ? 'matched' : 'ready',
    updatedAt: now,
  };
  saveRoomLocal(updated);
  postLocalSync({ type: 'room:update', code, room: updated });
  return updated;
}

export async function saveRoomResult(codeInput: string, result: KundliResult): Promise<void> {
  const code = codeInput.trim().toUpperCase();
  const now = new Date().toISOString();
  const safeResult: KundliResult = {
    ...result,
    partnerA: stripUnconsentedPhotos(result.partnerA),
    partnerB: stripUnconsentedPhotos(result.partnerB),
    roomCode: code,
  };

  const localRoom = loadRoomLocal(code);
  if (localRoom) {
    const updated: RoomData = {
      ...localRoom,
      result: safeResult,
      status: 'matched',
      updatedAt: now,
    };
    saveRoomLocal(updated);
    postLocalSync({ type: 'room:update', code, room: updated });
  }

  const db = getDbSafe();
  if (db) {
    try {
      await update(ref(db, `rooms/${code}`), {
        result: safeResult,
        status: 'matched',
        updatedAt: now,
      });
    } catch {
      // Local fallback already handled.
    }
  }
}

export function subscribeToRoom(codeInput: string, callback: (room: RoomData | null) => void): () => void {
  const code = codeInput.trim().toUpperCase();
  const initialLocal = loadRoomLocal(code);
  if (initialLocal) {
    callback(initialLocal);
  }

  const cleanups: Array<() => void> = [];
  const channel = getBroadcastChannel();

  if (channel) {
    const onMessage = (event: MessageEvent<SyncMessage>) => {
      const msg = event.data;
      if (msg && msg.type === 'room:update' && msg.code === code) {
        saveRoomLocal(msg.room);
        callback(msg.room);
      }
    };
    channel.addEventListener('message', onMessage);
    cleanups.push(() => channel.removeEventListener('message', onMessage));
  }

  if (typeof window !== 'undefined') {
    const onStorage = (event: StorageEvent) => {
      if (event.key === `${ROOM_LOCAL_PREFIX}${code}` && event.newValue) {
        try {
          callback(JSON.parse(event.newValue) as RoomData);
        } catch {
          // ignore malformed storage entry
        }
      }
    };
    window.addEventListener('storage', onStorage);
    cleanups.push(() => window.removeEventListener('storage', onStorage));
  }

  const db = getDbSafe();
  if (db) {
    try {
      const unsub = onValue(ref(db, `rooms/${code}`), (snapshot) => {
        if (snapshot.exists()) {
          const room = snapshot.val() as RoomData;
          saveRoomLocal(room);
          callback(room);
        }
      });
      cleanups.push(unsub);
    } catch {
      // ignore firebase subscription failure
    }
  }

  return () => {
    for (const cleanup of cleanups) {
      cleanup();
    }
  };
}

export async function saveWeddingRecord(record: WeddingRecord): Promise<WeddingRecord> {
  const publicRecord = sanitizeWeddingForPublic(record);
  saveWeddingLocally(publicRecord);
  postLocalSync({ type: 'wedding:save', wedding: publicRecord });

  const db = getDbSafe();
  if (db) {
    try {
      await set(ref(db, `weddings/${publicRecord.id}`), publicRecord);
    } catch {
      // Local fallback already saved.
    }
  }
  return publicRecord;
}

export async function loadWeddingRecord(weddingId: string): Promise<WeddingRecord | null> {
  const localMatch = loadWeddings().find((w) => w.id === weddingId);

  const db = getDbSafe();
  if (db) {
    try {
      const snapshot = await get(ref(db, `weddings/${weddingId}`));
      if (snapshot.exists()) {
        const record = snapshot.val() as WeddingRecord;
        saveWeddingLocally(record);
        return record;
      }
    } catch {
      // fall through to local
    }
  }

  return localMatch ?? null;
}

export async function addBlessing(
  weddingId: string,
  input: Omit<BlessingEntry, 'id' | 'createdAt'>,
): Promise<BlessingEntry> {
  const entry: BlessingEntry = {
    id: createId('bless'),
    author: input.author.trim().slice(0, 60) || 'Anonymous Relative',
    message: input.message.trim().slice(0, 240) || 'Sada suhagan raho — zero blue screens!',
    shagunGift: input.shagunGift || '₹101 Shagun Envelope',
    createdAt: new Date().toISOString(),
  };

  saveBlessingLocal(weddingId, entry);
  postLocalSync({ type: 'blessing:add', weddingId, entry });

  const db = getDbSafe();
  if (db) {
    try {
      await set(ref(db, `blessings/${weddingId}/${entry.id}`), entry);
    } catch {
      // Local fallback already saved.
    }
  }
  return entry;
}

export function subscribeToBlessings(
  weddingId: string,
  callback: (blessings: BlessingEntry[]) => void,
): () => void {
  const emitLocal = () => {
    const items = loadBlessingsLocal(weddingId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    callback(items);
  };
  emitLocal();

  const cleanups: Array<() => void> = [];
  const channel = getBroadcastChannel();
  if (channel) {
    const onMessage = (event: MessageEvent<SyncMessage>) => {
      const msg = event.data;
      if (msg && msg.type === 'blessing:add' && msg.weddingId === weddingId) {
        saveBlessingLocal(weddingId, msg.entry);
        emitLocal();
      }
    };
    channel.addEventListener('message', onMessage);
    cleanups.push(() => channel.removeEventListener('message', onMessage));
  }

  const db = getDbSafe();
  if (db) {
    try {
      const unsub = onValue(ref(db, `blessings/${weddingId}`), (snapshot) => {
        if (!snapshot.exists()) return;
        const val = snapshot.val() as Record<string, BlessingEntry>;
        const list = Object.values(val)
          .filter((item) => item && typeof item.message === 'string')
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        for (const item of list) {
          saveBlessingLocal(weddingId, item);
        }
        callback(list);
      });
      cleanups.push(unsub);
    } catch {
      // ignore firebase subscription failure
    }
  }

  return () => {
    for (const cleanup of cleanups) {
      cleanup();
    }
  };
}
