import { describe, expect, it } from 'vitest';
import { buildFallbackGossip } from '@/data/gossipFallbacks';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { buildFallbackRoast } from '@/data/roastFallbacks';
import { isSafeLaptopText, sanitizeAuntyText } from '@/lib/safety';

describe('safety guardrails', () => {
  it('allows playful hardware-only laptop roasts', () => {
    expect(isSafeLaptopText('64 Chrome tabs khule hain aur fan Indigo flight jaisa baj raha hai!')).toBe(true);
    expect(isSafeLaptopText('Dark mode aur black screen dekh ke meri chai thandi ho gayi.')).toBe(true);
    expect(isSafeLaptopText('Linux gotra mein bina charger ke shaadi risky hai.')).toBe(true);
  });

  it('flags and sanitizes forbidden sensitive topics', () => {
    const badSamples = [
      'Your skin colour does not match this family',
      'What is the caste of this laptop owner?',
      'Too ugly and fat for a good match',
      'A Hindu and Muslim laptop cannot marry',
    ];
    for (const sample of badSamples) {
      expect(isSafeLaptopText(sample)).toBe(false);
      const cleaned = sanitizeAuntyText(sample);
      expect(isSafeLaptopText(cleaned)).toBe(true);
      expect(cleaned).not.toBe(sample);
    }
  });

  it('ensures all generated roasts, gossip, and match profile lines stay safe', () => {
    expect(MATCH_PROFILES).toHaveLength(13);
    for (const profile of MATCH_PROFILES) {
      expect(isSafeLaptopText(profile.auntyOneLiner), profile.profileKey).toBe(true);
      expect(isSafeLaptopText(profile.tagline), profile.profileKey).toBe(true);
      const roast = buildFallbackRoast(profile, 0);
      expect(isSafeLaptopText(roast.roast), `${profile.profileKey}-roast`).toBe(true);
      const gossip = buildFallbackGossip(profile, 'post-biodata');
      expect(isSafeLaptopText(gossip.rumour), `${profile.profileKey}-gossip`).toBe(true);
    }
    const sample = MATCH_PROFILES[0];
    for (let attempt = 0; attempt < 14; attempt += 1) {
      const roast = buildFallbackRoast(sample, attempt);
      expect(isSafeLaptopText(roast.roast), `attempt-${attempt}`).toBe(true);
    }
  });
});
