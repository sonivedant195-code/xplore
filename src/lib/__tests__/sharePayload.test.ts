import { describe, expect, it } from 'vitest';
import { getMatchProfileByKey } from '@/data/matchProfiles';
import { computeKundli } from '@/lib/kundli';
import {
  buildWeddingShareUrl,
  decodePartnerQuickPayload,
  decodeWeddingPayload,
  encodePartnerQuickPayload,
  encodeWeddingPayload,
  stripUnconsentedPhotos,
} from '@/lib/sharePayload';
import type { LaptopBiodata, WeddingRecord } from '@/types/rishta';

function makeSampleBiodata(overrides: Partial<LaptopBiodata> = {}): LaptopBiodata {
  return {
    id: 'bio-sharma-1',
    name: 'Sharma Ji Ka Dell 🔥',
    gotra: 'Windows',
    formFactor: 'Laptop',
    ageYears: 4,
    hobbies: ['Hoarding 64 Chrome tabs'],
    biggestFlaw: 'Hinge uses cello tape',
    expectation: 'Long charger cable',
    tagline: 'Bhopal se baraat ₹101 shagun',
    cpuCores: 8,
    ramGb: 16,
    storageGb: 512,
    screenSize: '1536 × 864 (1.25x DPR)',
    batteryLevel: 54,
    batteryCharging: false,
    batterySupported: true,
    photoDataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    photoPreset: 'thinkpad-uncle',
    photoIsLiveCapture: true,
    photoConsentPublic: false,
    frameSticker: 'sehra',
    createdAt: '2026-02-01T12:00:00.000Z',
    source: 'user',
    ...overrides,
  };
}

describe('sharePayload', () => {
  it('strips unconsented live webcam photoDataUrl', () => {
    const privatePhoto = makeSampleBiodata({ photoConsentPublic: false, photoIsLiveCapture: true });
    const stripped = stripUnconsentedPhotos(privatePhoto);
    expect(stripped.photoDataUrl).toBeNull();
    expect(stripped.photoPreset).toBe('thinkpad-uncle');

    const consented = makeSampleBiodata({ photoConsentPublic: true, photoIsLiveCapture: true });
    expect(stripUnconsentedPhotos(consented).photoDataUrl).toBe(consented.photoDataUrl);
  });

  it('round-trips wedding payload with Unicode/emoji safely and omits raw photoDataUrl', () => {
    const partnerA = makeSampleBiodata({ photoConsentPublic: true });
    const partnerB = getMatchProfileByKey('router-devi')!;
    const kundli = computeKundli(partnerA, partnerB);
    const record: WeddingRecord = {
      id: 'wed-bhopal-99',
      kundli,
      agreedDowry: ['64GB DDR5 RAM', '140W GaN Fast Charger (Original Box)'],
      auntyRoast: 'Chai thandi ho gayi! ₹101 shagun lao.',
      padosiRumour: 'Maine suna hai 64 tabs khule hain!',
      createdAt: '2026-02-14T18:00:00.000Z',
    };

    const encoded = encodeWeddingPayload(record);
    expect(encoded).not.toContain('+');
    expect(encoded).not.toContain('/');
    expect(encoded).not.toContain('=');

    const decoded = decodeWeddingPayload(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.id).toBe(record.id);
    expect(decoded?.kundli.totalScore).toBe(record.kundli.totalScore);
    expect(decoded?.kundli.partnerA.name).toBe('Sharma Ji Ka Dell 🔥');
    expect(decoded?.kundli.partnerA.photoDataUrl).toBeNull();
    expect(decoded?.agreedDowry).toEqual(record.agreedDowry);

    const shareUrl = buildWeddingShareUrl(record, 'https://rishta.example');
    expect(shareUrl.startsWith('https://rishta.example/wedding/wed-bhopal-99?d=')).toBe(true);
  });

  it('returns null for invalid or corrupted payloads', () => {
    expect(decodeWeddingPayload('')).toBeNull();
    expect(decodeWeddingPayload('not-valid-base64!!!')).toBeNull();
    expect(decodeWeddingPayload(btoa('{"hello":"world"}'))).toBeNull();
    expect(decodePartnerQuickPayload('broken')).toBeNull();
  });

  it('round-trips compact partner quick payload without photoDataUrl', () => {
    const laptop = makeSampleBiodata({ photoConsentPublic: false });
    const encoded = encodePartnerQuickPayload(laptop);
    const decoded = decodePartnerQuickPayload(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.name).toBe(laptop.name);
    expect(decoded?.gotra).toBe('Windows');
    expect(decoded?.photoDataUrl).toBeNull();
  });
});
