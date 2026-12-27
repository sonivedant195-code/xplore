import { buildFallbackGossip } from '@/data/gossipFallbacks';
import { buildFallbackNegotiationReply } from '@/data/negotiationData';
import { buildFallbackRoast } from '@/data/roastFallbacks';
import { sanitizeAuntyText } from '@/lib/safety';
import type {
  GossipResponse,
  GossipTriggerMoment,
  LaptopBiodata,
  NegotiationChoice,
  RelativeId,
  RoastResponse,
} from '@/types/rishta';

const REQUEST_TIMEOUT_MS = 6000;

async function postJsonWithTimeout<T>(url: string, body: unknown): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      return null;
    }
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return null;
    }
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

const VALID_STAMPS: RoastResponse['verdictStamp'][] = ['PASS', 'BORDERLINE', 'REJECT', 'NEEDS CHAI'];
const VALID_MOODS: RoastResponse['auntyMood'][] = ['shocked', 'disappointed', 'amused', 'dramatic', 'blessing'];
const VALID_INTENSITIES: GossipResponse['intensity'][] = ['Mild Chai', 'Hot Tea', 'Mohalla Breaking News'];
const VALID_TOPICS: GossipResponse['topic'][] = ['battery', 'tabs', 'storage', 'updates', 'thermals', 'charger'];
const VALID_RELATIVES: RelativeId[] = ['mamaji', 'buaji', 'chachaji', 'fufaji'];

export async function fetchAuntyRoast(biodata: LaptopBiodata, attempt = 0): Promise<RoastResponse> {
  const data = await postJsonWithTimeout<Partial<RoastResponse>>('/api/roast', {
    biodata,
    attempt,
  });

  if (data && data.source === 'llm' && typeof data.roast === 'string' && data.roast.trim().length > 10) {
    const score =
      typeof data.scoreOutOf10 === 'number' && Number.isFinite(data.scoreOutOf10)
        ? Math.max(1, Math.min(10, Math.round(data.scoreOutOf10)))
        : 5;
    const verdictStamp =
      data.verdictStamp && VALID_STAMPS.includes(data.verdictStamp) ? data.verdictStamp : 'BORDERLINE';
    const auntyMood = data.auntyMood && VALID_MOODS.includes(data.auntyMood) ? data.auntyMood : 'dramatic';
    return {
      roast: sanitizeAuntyText(data.roast),
      scoreOutOf10: score,
      verdictStamp,
      auntyMood,
      source: 'llm',
      provider: typeof data.provider === 'string' ? data.provider : 'AI Aunty',
    };
  }

  return buildFallbackRoast(biodata, attempt);
}

export async function fetchPadosiGossip(
  biodata: LaptopBiodata,
  moment: GossipTriggerMoment,
  partner?: LaptopBiodata,
  score?: number,
): Promise<GossipResponse> {
  const data = await postJsonWithTimeout<Partial<GossipResponse>>('/api/gossip', {
    biodata,
    moment,
    partner,
    score,
  });

  if (data && data.source === 'llm' && typeof data.rumour === 'string' && data.rumour.trim().length > 10) {
    const intensity =
      data.intensity && VALID_INTENSITIES.includes(data.intensity) ? data.intensity : 'Hot Tea';
    const topic = data.topic && VALID_TOPICS.includes(data.topic) ? data.topic : 'tabs';
    return {
      rumour: sanitizeAuntyText(data.rumour),
      intensity,
      topic,
      source: 'llm',
      provider: typeof data.provider === 'string' ? data.provider : 'Mohalla AI',
    };
  }

  return buildFallbackGossip(biodata, moment, partner, score);
}

export interface NegotiationTurnResult {
  relativeId: RelativeId;
  text: string;
  moodDelta: number;
  dealDelta: number;
  grantedItem?: string;
  source: 'llm' | 'fallback';
  provider?: string;
}

export async function fetchNegotiationTurn(params: {
  round: number;
  choice: NegotiationChoice;
  customText?: string;
  partnerA: LaptopBiodata;
  partnerB: LaptopBiodata;
  fufaMood: number;
  dealScore: number;
}): Promise<NegotiationTurnResult> {
  const data = await postJsonWithTimeout<Partial<NegotiationTurnResult>>('/api/negotiate', params);

  if (data && data.source === 'llm' && typeof data.text === 'string' && data.text.trim().length > 5) {
    const fallback = buildFallbackNegotiationReply(params);
    const relativeId =
      data.relativeId && VALID_RELATIVES.includes(data.relativeId) ? data.relativeId : fallback.relativeId;
    const moodDelta =
      typeof data.moodDelta === 'number' && Number.isFinite(data.moodDelta)
        ? Math.max(-35, Math.min(25, Math.round(data.moodDelta)))
        : fallback.moodDelta;
    const dealDelta =
      typeof data.dealDelta === 'number' && Number.isFinite(data.dealDelta)
        ? Math.max(-20, Math.min(35, Math.round(data.dealDelta)))
        : fallback.dealDelta;

    return {
      relativeId,
      text: sanitizeAuntyText(data.text),
      moodDelta,
      dealDelta,
      grantedItem: typeof data.grantedItem === 'string' && data.grantedItem.trim()
        ? data.grantedItem.trim().slice(0, 80)
        : fallback.grantedItem,
      source: 'llm',
      provider: typeof data.provider === 'string' ? data.provider : 'Family Court AI',
    };
  }

  const local = buildFallbackNegotiationReply(params);
  return {
    ...local,
    source: 'fallback',
    provider: 'FamilyCourt.dll (Local)',
  };
}
