import { describe, expect, it } from 'vitest';
import {
  applyGunaBribe,
  DEFAULT_BRIBE_WALLET,
  refillCanteen,
  spendBribe,
} from '@/lib/bribes';
import { computeKundli } from '@/lib/kundli';
import type { LaptopBiodata } from '@/types/rishta';

function makeLaptop(name: string, gotra: LaptopBiodata['gotra']): LaptopBiodata {
  return {
    id: name,
    name,
    gotra,
    formFactor: 'Laptop',
    ageYears: 4,
    hobbies: ['Hoarding 64 Chrome tabs'],
    biggestFlaw: 'Dies in 18 minutes',
    expectation: 'Charger soulmate',
    tagline: 'Test laptop',
    cpuCores: 4,
    ramGb: 8,
    storageGb: 256,
    screenSize: '1280 x 720',
    batteryLevel: 15,
    batteryCharging: false,
    batterySupported: true,
    photoDataUrl: null,
    photoPreset: 'classic-laptop',
    photoIsLiveCapture: false,
    photoConsentPublic: false,
    frameSticker: 'none',
    createdAt: new Date().toISOString(),
  };
}

describe('bribes system', () => {
  it('spends chai, samosa, and combo cleanly without going negative', () => {
    const start = { ...DEFAULT_BRIBE_WALLET, chai: 1, samosa: 1 };
    const afterCombo = spendBribe(start, 'combo');
    expect(afterCombo.ok).toBe(true);
    expect(afterCombo.wallet.chai).toBe(0);
    expect(afterCombo.wallet.samosa).toBe(0);

    const denied = spendBribe(afterCombo.wallet, 'chai');
    expect(denied.ok).toBe(false);
    expect(denied.wallet.chai).toBe(0);
  });

  it('refills canteen supplies within safe caps', () => {
    const refilled = refillCanteen({ ...DEFAULT_BRIBE_WALLET, chai: 0, samosa: 0 });
    expect(refilled.chai).toBe(3);
    expect(refilled.samosa).toBe(2);
  });

  it('applyGunaBribe keeps exact 8-koota sum and flips rejected matches when >= 18', () => {
    const base = computeKundli(makeLaptop('A', 'macOS'), makeLaptop('B', 'Linux'));
    const low = {
      ...base,
      totalScore: 14,
      matched: false,
      gunas: base.gunas.map((g, i) => ({
        ...g,
        score: i === 7 ? 0 : Math.min(g.maxScore, 2),
      })),
    };
    low.totalScore = low.gunas.reduce((s, g) => s + g.score, 0);
    low.matched = low.totalScore >= 18;

    const bribed = applyGunaBribe(low, 'combo');
    const sum = bribed.gunas.reduce((s, g) => s + g.score, 0);
    expect(sum).toBe(bribed.totalScore);
    expect(bribed.totalScore).toBeLessThanOrEqual(36);
    expect(bribed.totalScore).toBeGreaterThanOrEqual(Math.min(36, low.totalScore + 6));
    if (bribed.totalScore >= 18) {
      expect(bribed.matched).toBe(true);
    }
  });
});
