import { describe, expect, it } from 'vitest';
import { getMatchProfileByKey } from '@/data/matchProfiles';
import { computeKundli, computeQuickCompatibility, generateMuhuratDate } from '@/lib/kundli';
import type { LaptopBiodata } from '@/types/rishta';

function makeLaptop(overrides: Partial<LaptopBiodata> = {}): LaptopBiodata {
  return {
    id: 'test-laptop-1',
    name: 'Raja Babu ThinkPad',
    gotra: 'Linux',
    formFactor: 'Laptop',
    ageYears: 3,
    hobbies: ['Hoarding 64 Chrome tabs', 'Compiling custom kernels'],
    biggestFlaw: 'Fan sounds like a plane',
    expectation: 'Charger-sharing soulmate',
    tagline: 'Ubuntu dil se',
    cpuCores: 8,
    ramGb: 16,
    storageGb: 512,
    screenSize: '1920 × 1080 (1x DPR)',
    batteryLevel: 82,
    batteryCharging: false,
    batterySupported: true,
    photoDataUrl: null,
    photoPreset: 'thinkpad-uncle',
    photoIsLiveCapture: false,
    photoConsentPublic: false,
    frameSticker: 'none',
    createdAt: '2026-01-01T00:00:00.000Z',
    source: 'user',
    ...overrides,
  };
}

describe('computeKundli', () => {
  it('returns 8 gunas whose scores sum exactly to totalScore within 0..36', () => {
    const a = makeLaptop();
    const b = getMatchProfileByKey('thinkpad-uncle')!;
    const result = computeKundli(a, b);

    expect(result.gunas).toHaveLength(8);
    expect(result.maxScore).toBe(36);

    const sumMax = result.gunas.reduce((acc, item) => acc + item.maxScore, 0);
    expect(sumMax).toBe(36);

    const sumScores = result.gunas.reduce((acc, item) => acc + item.score, 0);
    expect(result.totalScore).toBe(sumScores);
    expect(result.totalScore).toBeGreaterThanOrEqual(0);
    expect(result.totalScore).toBeLessThanOrEqual(36);
    expect(result.matched).toBe(result.totalScore >= 18);

    for (const guna of result.gunas) {
      expect(guna.score).toBeGreaterThanOrEqual(0);
      expect(guna.score).toBeLessThanOrEqual(guna.maxScore);
      expect(guna.reason.trim().length).toBeGreaterThan(10);
    }
  });

  it('is deterministic for the same pair and symmetric across argument order', () => {
    const a = makeLaptop({ name: 'Bhopal Beast', gotra: 'Windows', batteryLevel: 64 });
    const b = getMatchProfileByKey('powerbank-sharma')!;

    const first = computeKundli(a, b);
    const second = computeKundli(a, b);
    const reversed = computeKundli(b, a);

    expect(first.totalScore).toBe(second.totalScore);
    expect(first.muhuratDate).toBe(second.muhuratDate);
    expect(first.gunas.map((g) => g.score)).toEqual(second.gunas.map((g) => g.score));
    expect(first.totalScore).toBe(reversed.totalScore);
    expect(computeQuickCompatibility(a, b)).toBe(first.totalScore);
  });

  it('produces both high matched scores (>= 18) and dramatic low scores (< 18)', () => {
    const macUser = makeLaptop({
      id: 'mac-user',
      name: 'Arera MacBook Pro',
      gotra: 'macOS',
      formFactor: 'Ultrabook',
      ageYears: 2,
      cpuCores: 10,
      ramGb: 16,
      batteryLevel: 90,
      hobbies: ['Forgetting dongles', 'Charging phones at angles'],
    });
    const usbcTiwari = getMatchProfileByKey('usbc-tiwari')!;
    const printerKumar = getMatchProfileByKey('printer-kumar')!;

    const high = computeKundli(macUser, usbcTiwari);
    const low = computeKundli(macUser, printerKumar);

    expect(high.totalScore).toBeGreaterThanOrEqual(18);
    expect(high.matched).toBe(true);

    expect(low.totalScore).toBeLessThan(18);
    expect(low.matched).toBe(false);
    expect(low.doshaAlert).toBeTruthy();
  });

  it('generates deterministic Muhurat dates from seed', () => {
    expect(generateMuhuratDate('pair-123')).toBe(generateMuhuratDate('pair-123'));
    expect(generateMuhuratDate('pair-123').length).toBeGreaterThan(5);
  });
});
