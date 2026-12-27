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

function compactKundliForQr(kundli: KundliResult, ultraCompact = false): KundliResult {
  return {
    ...kundli,
    partnerA: compactBiodataForQr(kundli.partnerA),
    partnerB: compactBiodataForQr(kundli.partnerB),
    doshaAlert: ultraCompact ? null : kundli.doshaAlert ? kundli.doshaAlert.slice(0, 120) : null,
    verdictSummary: ultraCompact
      ? kundli.verdictTitle
      : kundli.verdictSummary.slice(0, 160),
    gunas: Array.isArray(kundli.gunas)
      ? kundli.gunas.map((g) => ({
          ...g,
          reason: ultraCompact ? g.verdict : g.reason.slice(0, 70),
        }))
      : [],
  };
}

export function encodeWeddingPayload(record: WeddingRecord): string {
  const compact: WeddingRecord = {
    ...record,
    kundli: compactKundliForQr(record.kundli, false),
    agreedDowry: Array.isArray(record.agreedDowry)
      ? record.agreedDowry.slice(0, 6).map((s) => s.slice(0, 60))
      : [],
    auntyRoast: record.auntyRoast ? record.auntyRoast.slice(0, 140) : undefined,
    padosiRumour: record.padosiRumour ? record.padosiRumour.slice(0, 120) : undefined,
  };
  const encoded = toBase64Url(JSON.stringify(compact));
  if (encoded.length <= 1750) {
    return encoded;
  }

  // Fallback ultra-compact payload so QRCodeSVG never throws "Data too long"
  const minimal: WeddingRecord = {
    ...record,
    kundli: compactKundliForQr(record.kundli, true),
    agreedDowry: Array.isArray(record.agreedDowry)
      ? record.agreedDowry.slice(0, 4).map((s) => s.slice(0, 60))
      : [],
    auntyRoast: undefined,
    padosiRumour: undefined,
  };
  return toBase64Url(JSON.stringify(minimal));
}

export function getSafeQrValue(url: string, fallbackId?: string): string {
  if (url && url.length <= 1850) {
    return url;
  }
  const baseOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://rishtaexex.netlify.app';
  const idPart = fallbackId ? encodeURIComponent(fallbackId) : '';
  return idPart ? `${baseOrigin}/wedding/${idPart}` : baseOrigin;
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
