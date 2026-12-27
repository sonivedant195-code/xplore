/**
 * Web Speech API wrapper tuned for Rishta.exe's three iconic gossiping personas.
 * Gracefully degrades when speechSynthesis is unavailable, muted, or blocked.
 */

export type SpeechPersona = 'sharmaji' | 'padosi' | 'relative';

interface SpeakOptions {
  enabled?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: (charIndex: number) => void;
}

interface PersonaTuning {
  pitch: number;
  rate: number;
  volume: number;
  preferFemale: boolean;
}

const PERSONA_TUNING: Record<SpeechPersona, PersonaTuning> = {
  // Dramatic, warm matchmaker aunty
  sharmaji: { pitch: 1.06, rate: 0.94, volume: 1.0, preferFemale: true },
  // Higher, faster conspiratorial gossip neighbor
  padosi: { pitch: 1.42, rate: 1.15, volume: 0.95, preferFemale: true },
  // Stern uncle courtroom voice
  relative: { pitch: 0.84, rate: 1.02, volume: 1.0, preferFemale: false },
};

const FEMALE_NAME_HINTS = [
  'veena',
  'lekha',
  'heera',
  'priya',
  'aditi',
  'kavya',
  'sangeeta',
  'neerja',
  'female',
  'woman',
  'samantha',
  'zira',
  'aria',
  'jenny',
  'libby',
  'sonia',
  'victoria',
  'hazel',
  'susan',
  'kate',
  'moira',
  'tessa',
];

const MALE_NAME_HINTS = [
  'rishi',
  'prabhat',
  'ravi',
  'male',
  'david',
  'mark',
  'george',
  'daniel',
  'thomas',
  'james',
  'guy',
  'ryan',
];

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

function loadVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  try {
    if (!voicesListenerAttached) {
      voicesListenerAttached = true;
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        cachedVoices = window.speechSynthesis.getVoices();
      });
    }
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      cachedVoices = list;
    }
    return cachedVoices;
  } catch {
    return [];
  }
}

function matchesHints(voice: SpeechSynthesisVoice, hints: string[]): boolean {
  const hay = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  return hints.some((hint) => hay.includes(hint));
}

function scoreVoice(voice: SpeechSynthesisVoice, preferFemale: boolean): number {
  const lang = (voice.lang || '').toLowerCase();
  let score = 0;

  // Strongly prioritize Indian English & Hindi voices
  if (lang.startsWith('en-in')) score += 100;
  else if (lang.startsWith('hi-in') || lang === 'hi') score += 82;
  else if (lang.startsWith('en-gb')) score += 45;
  else if (lang.startsWith('en-')) score += 36;
  else if (lang.includes('in')) score += 28;

  if (preferFemale) {
    if (matchesHints(voice, FEMALE_NAME_HINTS)) score += 30;
    if (matchesHints(voice, MALE_NAME_HINTS)) score -= 18;
  } else {
    if (matchesHints(voice, MALE_NAME_HINTS)) score += 26;
    if (matchesHints(voice, FEMALE_NAME_HINTS)) score -= 8;
  }

  if (voice.localService) score += 4;
  return score;
}

function pickVoiceForPersona(persona: SpeechPersona): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;
  const preferFemale = PERSONA_TUNING[persona].preferFemale;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const voice of voices) {
    const s = scoreVoice(voice, preferFemale);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }
  return best ?? voices[0] ?? null;
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors when stopping speech.
  }
}

export function speakAsPersona(
  text: string,
  persona: SpeechPersona,
  opts?: SpeakOptions
): boolean {
  if (opts?.enabled === false) return false;
  if (!isSpeechSupported()) return false;

  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return false;

  try {
    stopSpeech();

    const utterance = new window.SpeechSynthesisUtterance(cleaned);
    const tuning = PERSONA_TUNING[persona];
    const voice = pickVoiceForPersona(persona);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'en-IN';
    } else {
      utterance.lang = 'en-IN';
    }

    utterance.pitch = tuning.pitch;
    utterance.rate = tuning.rate;
    utterance.volume = tuning.volume;

    if (opts?.onStart) {
      utterance.onstart = () => opts.onStart?.();
    }
    if (opts?.onEnd) {
      utterance.onend = () => opts.onEnd?.();
      utterance.onerror = () => opts.onEnd?.();
    }
    if (opts?.onBoundary) {
      utterance.onboundary = (event) => {
        if (typeof event.charIndex === 'number') {
          opts.onBoundary?.(event.charIndex);
        }
      };
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    opts?.onEnd?.();
    return false;
  }
}

export function getAvailableVoicesInfo(): string {
  if (!isSpeechSupported()) {
    return 'Web Speech API unavailable in this browser';
  }
  const voices = loadVoices();
  if (voices.length === 0) {
    return 'Voices loading (system default active)';
  }
  const best = pickVoiceForPersona('sharmaji');
  const indianCount = voices.filter((v) => /en-in|hi-in|^hi/i.test(v.lang)).length;
  return `${voices.length} voices (${indianCount} Indian) • Sharmaji: ${best?.name ?? 'Default'} [${best?.lang ?? 'auto'}]`;
}
