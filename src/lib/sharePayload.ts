import type { KundliResult, LaptopBiodata, WeddingRecord } from '@/types/rishta';

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLength);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Privacy gate: strips raw webcam/uploaded photoDataUrl when public consent is not given.
 */
export function stripUnconsentedPhotos(biodata: LaptopBiodata): LaptopBiodata {
  if (!biodata.photoConsentPublic && biodata.photoDataUrl) {
    return {
      ...biodata,
      photoDataUrl: null,
    };
  }
  return { ...biodata };
}

/**
 * Compacts a biodata snapshot for QR/URL sharing:
 * always omits photoDataUrl so QR codes remain small and scannable.
 */
function compactBiodataForQr(biodata: LaptopBiodata): LaptopBiodata {
  const safe = stripUnconsentedPhotos(biodata);
  return {
    ...safe,
    photoDataUrl: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidBiodata(value: unknown): value is LaptopBiodata {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.gotra === 'string' &&
    typeof value.formFactor === 'string' &&
    typeof value.ageYears === 'number' &&
    Array.isArray(value.hobbies) &&
    typeof value.cpuCores === 'number' &&
    typeof value.ramGb === 'number' &&
    typeof value.batteryLevel === 'number'
  );
}

function isValidKundli(value: unknown): value is KundliResult {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    isValidBiodata(value.partnerA) &&
    isValidBiodata(value.partnerB) &&
    typeof value.totalScore === 'number' &&
    value.maxScore === 36 &&
    typeof value.matched === 'boolean' &&
    Array.isArray(value.gunas) &&
    typeof value.verdictTitle === 'string' &&
    typeof value.muhuratDate === 'string' &&
    typeof value.venue === 'string'
  );
}

export function encodeWeddingPayload(record: WeddingRecord): string {
  const compact: WeddingRecord = {
    ...record,
    kundli: {
      ...record.kundli,
      partnerA: compactBiodataForQr(record.kundli.partnerA),
      partnerB: compactBiodataForQr(record.kundli.partnerB),
    },
    agreedDowry: Array.isArray(record.agreedDowry) ? record.agreedDowry.slice(0, 10) : [],
    auntyRoast: record.auntyRoast ? record.auntyRoast.slice(0, 320) : undefined,
    padosiRumour: record.padosiRumour ? record.padosiRumour.slice(0, 260) : undefined,
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeWeddingPayload(encoded: string): WeddingRecord | null {
  if (!encoded || typeof encoded !== 'string') {
    return null;
  }
  try {
    const json = fromBase64Url(encoded.trim());
    const parsed: unknown = JSON.parse(json);
    if (!isRecord(parsed)) return null;
    if (typeof parsed.id !== 'string' || !isValidKundli(parsed.kundli)) return null;
    if (!Array.isArray(parsed.agreedDowry) || typeof parsed.createdAt !== 'string') return null;
    return parsed as unknown as WeddingRecord;
  } catch {
    return null;
  }
}

export function buildWeddingShareUrl(record: WeddingRecord, origin?: string): string {
  const baseOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://rishta-exe.vercel.app');
  const trimmedOrigin = baseOrigin.replace(/\/+$/g, '');
  const payload = encodeWeddingPayload(record);
  return `${trimmedOrigin}/wedding/${encodeURIComponent(record.id)}?d=${payload}`;
}

export function encodePartnerQuickPayload(biodata: LaptopBiodata): string {
  const compact = compactBiodataForQr(biodata);
  return toBase64Url(JSON.stringify(compact));
}

export function decodePartnerQuickPayload(encoded: string): LaptopBiodata | null {
  if (!encoded || typeof encoded !== 'string') {
    return null;
  }
  try {
    const json = fromBase64Url(encoded.trim());
    const parsed: unknown = JSON.parse(json);
    if (!isValidBiodata(parsed)) return null;
    return stripUnconsentedPhotos(parsed);
  } catch {
    return null;
  }
}
