import { MATCH_THRESHOLD, MAX_GUNAS } from '@/lib/constants';
import type { KundliResult } from '@/types/rishta';

export type BribeKind = 'chai' | 'samosa' | 'combo';
export type BribeTarget = 'pandit' | 'aunty' | 'padosi' | 'fufaji';

export interface BribeWallet {
  chai: number;
  samosa: number;
  totalSpentChai: number;
  totalSpentSamosa: number;
  totalBribes: number;
}

export interface BribeMeta {
  kind: BribeKind;
  label: string;
  emoji: string;
  chaiCost: number;
  samosaCost: number;
  gunaBoost: number;
  auntyBoost: number;
  moodBoost: number;
  dealBoost: number;
}

export const BRIBE_STORAGE_KEY = 'rishta_exe_bribe_wallet_v1';

export const DEFAULT_BRIBE_WALLET: BribeWallet = {
  chai: 5,
  samosa: 3,
  totalSpentChai: 0,
  totalSpentSamosa: 0,
  totalBribes: 0,
};

export const BRIBE_ITEMS: Record<BribeKind, BribeMeta> = {
  chai: {
    kind: 'chai',
    label: 'Adrak Chai',
    emoji: '☕',
    chaiCost: 1,
    samosaCost: 0,
    gunaBoost: 2,
    auntyBoost: 2,
    moodBoost: 18,
    dealBoost: 10,
  },
  samosa: {
    kind: 'samosa',
    label: 'Hot Samosa',
    emoji: '🥟',
    chaiCost: 0,
    samosaCost: 1,
    gunaBoost: 4,
    auntyBoost: 3,
    moodBoost: 28,
    dealBoost: 16,
  },
  combo: {
    kind: 'combo',
    label: 'Chai + Samosa VIP',
    emoji: '☕🥟',
    chaiCost: 1,
    samosaCost: 1,
    gunaBoost: 6,
    auntyBoost: 5,
    moodBoost: 42,
    dealBoost: 24,
  },
};

export const BRIBE_REACTIONS: Record<BribeTarget, Record<BribeKind, string[]>> = {
  pandit: {
    chai: [
      'Arey beta, adrak wali chai! Lagta hai Mangal thoda shaant ho raha hai (+2 Gunas).',
      'Shubh chai! Grahon ki alignment achanak 2 guna sudhar gayi.',
    ],
    samosa: [
      'Garama-garam aloo samosa?! Nadi Dosha ko chhutti de di (+4 Gunas)!',
      'Hari chutney ke saath samosa? Kundli ka PDF ab golden edition ho gaya (+4 Gunas).',
    ],
    combo: [
      'VIP Chai-Samosa Plate! Pandit ji ne bola "Ab yeh shaadi devta bhi nahi rok sakte" (+6 Gunas)!',
      'Kya sanskaar hain! Pura Ashtakoota chart khush ho gaya (+6 Gunas).',
    ],
  },
  aunty: {
    chai: [
      'Hmph, chai acchi banayi hai... chalo 2 number badha deti hoon.',
      'Chalo beta, adrak sahi dala hai. Rishta borderline se thoda upar aa gaya!',
    ],
    samosa: [
      'Oho, chutney wali samosa! Beta tera laptop thoda heating karta hai par dil saaf hai (+3 Rating).',
      'Sharma ji ko mat batana, samosa khaake maine 3 extra marks de diye!',
    ],
    combo: [
      'Arre waah! Chai aur samosa dono! Mere taraf se AB RISHTA PAKKA hai (+5 Rating)!',
      'Itna pyaar? Chalo mohalle mein keh dungi laptop MacBook-level sanskari hai!',
    ],
  },
  padosi: {
    chai: [
      'Accha laao chai... waise rumour abhi ke liye sirf Balcony tak hi rakhungi.',
      'Hmph, adrak sahi hai. Chalo bol dungi sirf 12 Chrome tabs hi khule hain!',
    ],
    samosa: [
      'Samosa?! Arey beta maine toh bas suna tha battery AC jaisi hai, jhooth hoga!',
      'Chutney mast hai! Ab terrace group pe positive review daalti hoon.',
    ],
    combo: [
      'VIP nashta! Aaj se main tumhari official PR aunty hoon. Zero fake rumours!',
      'Chai-samosa mil gaya, ab main dusron ke laptop ki burai karungi!',
    ],
  },
  fufaji: {
    chai: [
      'Chai thodi der se aayi, par theek hai... Fufa ji ka gussa thanda hua (+18% Mood).',
      'Adrak strong hai, Fufa ji ab sofa pe seedhe baith gaye!',
    ],
    samosa: [
      'Samosa khilaya? Fufa ji ne kaha "Chalo ek extra dongle hi sahi" (+28% Mood)!',
      'Meethi chutney dekh ke Fufa ji muskura diye — historic moment!',
    ],
    combo: [
      'VIP Plate dekh ke Fufa ji baraat mein Naagin dance karne ko ready hain (+42% Mood)!',
      'Fufa ji ne officially "Shaadi fix karo" declare kar diya!',
    ],
  },
};

function hasStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function loadBribeWallet(): BribeWallet {
  if (!hasStorage()) return { ...DEFAULT_BRIBE_WALLET };
  try {
    const raw = window.localStorage.getItem(BRIBE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BRIBE_WALLET };
    const parsed = JSON.parse(raw) as Partial<BribeWallet>;
    return {
      chai:
        typeof parsed.chai === 'number' && Number.isFinite(parsed.chai)
          ? Math.max(0, Math.floor(parsed.chai))
          : DEFAULT_BRIBE_WALLET.chai,
      samosa:
        typeof parsed.samosa === 'number' && Number.isFinite(parsed.samosa)
          ? Math.max(0, Math.floor(parsed.samosa))
          : DEFAULT_BRIBE_WALLET.samosa,
      totalSpentChai:
        typeof parsed.totalSpentChai === 'number' && Number.isFinite(parsed.totalSpentChai)
          ? Math.max(0, Math.floor(parsed.totalSpentChai))
          : 0,
      totalSpentSamosa:
        typeof parsed.totalSpentSamosa === 'number' && Number.isFinite(parsed.totalSpentSamosa)
          ? Math.max(0, Math.floor(parsed.totalSpentSamosa))
          : 0,
      totalBribes:
        typeof parsed.totalBribes === 'number' && Number.isFinite(parsed.totalBribes)
          ? Math.max(0, Math.floor(parsed.totalBribes))
          : 0,
    };
  } catch {
    return { ...DEFAULT_BRIBE_WALLET };
  }
}

export function saveBribeWallet(wallet: BribeWallet): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(BRIBE_STORAGE_KEY, JSON.stringify(wallet));
  } catch {
    // Ignore quota errors
  }
}

export function canAffordBribe(wallet: BribeWallet, kind: BribeKind): boolean {
  const item = BRIBE_ITEMS[kind];
  return wallet.chai >= item.chaiCost && wallet.samosa >= item.samosaCost;
}

export function spendBribe(
  wallet: BribeWallet,
  kind: BribeKind
): { wallet: BribeWallet; ok: boolean; item: BribeMeta } {
  const item = BRIBE_ITEMS[kind];
  if (!canAffordBribe(wallet, kind)) {
    return { wallet, ok: false, item };
  }
  const next: BribeWallet = {
    chai: wallet.chai - item.chaiCost,
    samosa: wallet.samosa - item.samosaCost,
    totalSpentChai: wallet.totalSpentChai + item.chaiCost,
    totalSpentSamosa: wallet.totalSpentSamosa + item.samosaCost,
    totalBribes: wallet.totalBribes + 1,
  };
  saveBribeWallet(next);
  return { wallet: next, ok: true, item };
}

export function refillCanteen(wallet: BribeWallet): BribeWallet {
  const next: BribeWallet = {
    ...wallet,
    chai: Math.min(9, wallet.chai + 3),
    samosa: Math.min(6, wallet.samosa + 2),
  };
  saveBribeWallet(next);
  return next;
}

export function pickBribeReaction(target: BribeTarget, kind: BribeKind, seed = 0): string {
  const lines = BRIBE_REACTIONS[target][kind];
  return lines[Math.abs(Math.floor(seed)) % lines.length] ?? lines[0];
}

/**
 * Applies a chai/samosa bribe to a KundliResult, keeping the sum of all 8 gunas
 * EXACTLY equal to totalScore (capped at 36) and flipping `matched` when >= 18!
 */
export function applyGunaBribe(result: KundliResult, kind: BribeKind): KundliResult {
  const item = BRIBE_ITEMS[kind];
  let remaining = Math.min(item.gunaBoost, MAX_GUNAS - result.totalScore);
  if (remaining <= 0) {
    return result;
  }

  const nextGunas = result.gunas.map((g) => ({ ...g }));
  // Fill lowest-ratio gunas first so the Patrika stays believable & balanced
  const order = nextGunas
    .map((g, idx) => ({ idx, gap: g.maxScore - g.score, ratio: g.score / Math.max(1, g.maxScore) }))
    .sort((a, b) => a.ratio - b.ratio || b.gap - a.gap);

  for (const entry of order) {
    if (remaining <= 0) break;
    const g = nextGunas[entry.idx];
    const add = Math.min(remaining, g.maxScore - g.score);
    if (add > 0) {
      g.score += add;
      remaining -= add;
      g.verdict =
        g.score >= Math.ceil(g.maxScore * 0.7)
          ? 'Shubh'
          : g.score >= Math.ceil(g.maxScore * 0.4)
            ? 'Theek-Thaak'
            : 'Dosha';
      g.reason = `${g.reason} (${item.emoji} +${add} ${item.label} Blessing!)`;
    }
  }

  const totalScore = nextGunas.reduce((sum, g) => sum + g.score, 0);
  const matched = totalScore >= MATCH_THRESHOLD;
  const crossedThreshold = !result.matched && matched;

  return {
    ...result,
    gunas: nextGunas,
    totalScore,
    matched,
    doshaAlert: matched
      ? crossedThreshold
        ? `Dosha peacefully resolved via ${item.emoji} ${item.label} with Pandit ji!`
        : result.doshaAlert
      : result.doshaAlert,
    verdictTitle: matched
      ? crossedThreshold
        ? 'Setting Fixed! Rishta Passed!'
        : result.verdictTitle
      : result.verdictTitle,
    verdictSummary: crossedThreshold
      ? `Pandit ji accepted ${item.label} under the mandap table and re-checked the stars. Now ${totalScore}/36 Gunas — shaadi pakka!`
      : `${result.verdictSummary} (Boosted via ${item.emoji} ${item.label}!)`,
  };
}
