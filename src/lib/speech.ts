/**
 * Web Speech API wrapper tuned for Rishta.exe's three iconic gossiping personas.
 * Prioritizes Neural/Natural/Online human-sounding voices over legacy desktop TTS,
 * keeps pitch/rate near natural conversational baselines, assigns distinct voices per
 * persona when available, and speaks sentence-by-sentence with natural pauses.
 */

export type SpeechPersona = 'sharmaji' | 'padosi' | 'relative';

export type AuntyVoiceStyle =
  | 'realistic'
  | 'dholakpur'
  | 'cartoon-dadi'
  | 'anime-didi'
  | 'filmy';

export interface AuntyVoicePreset {
  id: AuntyVoiceStyle;
  label: string;
  shortLabel: string;
  badge: string;
  subtitle: string;
  intro: string;
  pitch: number;
  rate: number;
  pauseMs: number;
  /** Keep neural pitch shift lighter for realistic, fuller for cartoon characters. */
  neuralPitchScale: number;
  preferFemale: boolean;
  preferredTokens: string[];
}

export const AUNTY_VOICE_STYLES: AuntyVoicePreset[] = [
  {
    id: 'realistic',
    label: 'Real Aunty',
    shortLabel: 'Real',
    badge: 'Natural',
    subtitle: 'Binoculars charged. Warm, realistic mohalla voice.',
    intro: '',
    pitch: 1.0,
    rate: 0.97,
    pauseMs: 220,
    neuralPitchScale: 0.25,
    preferFemale: true,
    preferredTokens: ['neerja', 'swara', 'veena', 'aditi', 'priya', 'samantha', 'aria', 'sonia'],
  },
  {
    id: 'dholakpur',
    label: 'Dholakpur Mausi',
    shortLabel: 'Dholakpur',
    badge: 'Cartoon',
    subtitle: 'Chhota Bheem-style bubbly laddoo-loving auntie!',
    intro: 'Arre laddoo khao aur suno!',
    pitch: 1.24,
    rate: 1.08,
    pauseMs: 170,
    neuralPitchScale: 0.85,
    preferFemale: true,
    preferredTokens: ['swara', 'kavya', 'lekha', 'heera', 'jenny', 'libby', 'tessa'],
  },
  {
    id: 'cartoon-dadi',
    label: 'Cartoon Dadi',
    shortLabel: 'Dadi',
    badge: 'Cartoon',
    subtitle: 'Dramatic grumpy-cute old-school cartoon dadi.',
    intro: 'Humph! Zara idhar aao aur suno!',
    pitch: 0.88,
    rate: 0.84,
    pauseMs: 280,
    neuralPitchScale: 0.85,
    preferFemale: true,
    preferredTokens: ['heera', 'sangeeta', 'lekha', 'neerja', 'hazel', 'moira', 'susan'],
  },
  {
    id: 'anime-didi',
    label: 'Anime Didi',
    shortLabel: 'Anime',
    badge: 'Cartoon',
    subtitle: 'High-energy squeaky cartoon gossip sister!',
    intro: 'Oye! Breaking news suno!',
    pitch: 1.32,
    rate: 1.13,
    pauseMs: 145,
    neuralPitchScale: 0.9,
    preferFemale: true,
    preferredTokens: ['kavya', 'ananya', 'swara', 'aria', 'jenny', 'tessa', 'zira'],
  },
  {
    id: 'filmy',
    label: 'Filmy Aunty',
    shortLabel: 'Filmy',
    badge: 'Drama',
    subtitle: 'Slow-mo Bollywood serial narrator voice.',
    intro: 'Suniye, ek bahut bada raaz!',
    pitch: 0.97,
    rate: 0.87,
    pauseMs: 320,
    neuralPitchScale: 0.5,
    preferFemale: true,
    preferredTokens: ['neerja', 'veena', 'aditi', 'victoria', 'sonia', 'samantha'],
  },
];

export function getAuntyVoicePreset(style?: AuntyVoiceStyle): AuntyVoicePreset {
  return AUNTY_VOICE_STYLES.find((item) => item.id === style) ?? AUNTY_VOICE_STYLES[0];
}

interface SpeakOptions {
  enabled?: boolean;
  voiceStyle?: AuntyVoiceStyle;
  includeIntro?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: (charIndex: number) => void;
}

interface PersonaTuning {
  /** Keep pitch very close to 1.0 so neural/natural voices never sound cartoonish or metallic. */
  pitch: number;
  /** Natural conversational pace. */
  rate: number;
  volume: number;
  preferFemale: boolean;
  /** Slight inter-sentence breathing pause (ms). */
  pauseMs: number;
  /** Preferred voice name tokens (checked in order) so each persona gets a distinct human voice. */
  preferredTokens: string[];
}

const PERSONA_TUNING: Record<SpeechPersona, PersonaTuning> = {
  // Warm, composed, natural Indian aunty
  sharmaji: {
    pitch: 1.0,
    rate: 0.96,
    volume: 1.0,
    preferFemale: true,
    pauseMs: 240,
    preferredTokens: ['neerja', 'veena', 'ananya', 'aditi', 'priya', 'samantha', 'aria', 'sonia'],
  },
  // Lively, slightly brisk neighborhood aunty (still natural, never chipmunk!)
  padosi: {
    pitch: 1.04,
    rate: 1.03,
    volume: 0.98,
    preferFemale: true,
    pauseMs: 180,
    preferredTokens: ['swara', 'kavya', 'lekha', 'heera', 'jenny', 'libby', 'sangeeta', 'tessa'],
  },
  // Calm, grounded uncle courtroom voice
  relative: {
    pitch: 0.96,
    rate: 0.97,
    volume: 1.0,
    preferFemale: false,
    pauseMs: 260,
    preferredTokens: ['prabhat', 'rishi', 'madhur', 'arjun', 'daniel', 'george', 'ryan', 'guy'],
  },
};

const NATURAL_QUALITY_HINTS = [
  'natural',
  'neural',
  'online',
  'enhanced',
  'premium',
  'wavenet',
  'studio',
  'google',
];

const ROBOTIC_LEGACY_HINTS = ['espeak', 'festival', 'flite', 'desktop', 'sapi', 'compact'];

const FEMALE_NAME_HINTS = [
  'neerja',
  'swara',
  'veena',
  'lekha',
  'heera',
  'priya',
  'aditi',
  'kavya',
  'ananya',
  'sangeeta',
  'female',
  'woman',
  'samantha',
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
  'zira',
];

const MALE_NAME_HINTS = [
  'prabhat',
  'rishi',
  'madhur',
  'arjun',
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
let activePlaybackToken = 0;
let pendingPauseTimer: number | null = null;
let speechActive = false;

export function isSpeechActive(): boolean {
  if (speechActive || pendingPauseTimer !== null) return true;
  if (!isSpeechSupported()) return false;
  try {
    return window.speechSynthesis?.speaking === true;
  } catch {
    return false;
  }
}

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

function matchesAny(text: string, hints: string[]): boolean {
  return hints.some((hint) => text.includes(hint));
}

function isNaturalVoice(voice: SpeechSynthesisVoice): boolean {
  const hay = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  return matchesAny(hay, NATURAL_QUALITY_HINTS) && !matchesAny(hay, ROBOTIC_LEGACY_HINTS);
}

function scoreVoice(
  voice: SpeechSynthesisVoice,
  persona: SpeechPersona,
  voicePreset?: AuntyVoicePreset,
): number {
  const lang = (voice.lang || '').toLowerCase();
  const hay = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  const tuning = PERSONA_TUNING[persona];
  const preferredTokens = voicePreset?.preferredTokens ?? tuning.preferredTokens;
  const preferFemale = voicePreset?.preferFemale ?? tuning.preferFemale;
  let score = 0;

  // Strongly prioritize Indian English & Hindi voices
  if (lang.startsWith('en-in')) score += 120;
  else if (lang.startsWith('hi-in') || lang === 'hi') score += 92;
  else if (lang.startsWith('en-gb')) score += 52;
  else if (lang.startsWith('en-us')) score += 42;
  else if (lang.startsWith('en-')) score += 36;
  else if (lang.includes('in')) score += 28;

  // Strongly prefer realistic Neural/Natural/Online voices over legacy robotic desktop voices
  if (matchesAny(hay, NATURAL_QUALITY_HINTS)) score += 65;
  if (matchesAny(hay, ROBOTIC_LEGACY_HINTS)) score -= 35;

  // Prefer distinct human voice token per persona/style
  const tokenIdx = preferredTokens.findIndex((tok) => hay.includes(tok));
  if (tokenIdx >= 0) {
    score += 40 - tokenIdx * 2;
  }

  // Gender matching
  if (preferFemale) {
    if (matchesAny(hay, FEMALE_NAME_HINTS)) score += 28;
    if (matchesAny(hay, MALE_NAME_HINTS)) score -= 24;
  } else {
    if (matchesAny(hay, MALE_NAME_HINTS)) score += 28;
    if (matchesAny(hay, FEMALE_NAME_HINTS)) score -= 18;
  }

  // Slightly nudge online/cloud voices ahead of older local SAPI voices
  if (!voice.localService) score += 8;

  return score;
}

function pickVoiceForPersona(
  persona: SpeechPersona,
  voicePreset?: AuntyVoicePreset,
): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const voice of voices) {
    const s = scoreVoice(voice, persona, voicePreset);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }
  return best ?? voices[0] ?? null;
}

/**
 * Cleans text for natural human-like reading: strips emojis/markdown, softens
 * harsh dashes/ellipses into conversational pauses, and fixes common acronyms.
 */
function normalizeForSpeech(text: string): string {
  return text
    // Strip emojis & pictographs so TTS never reads "sparkling heart" or "smiling face"
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    // Replace markdown-like wrappers
    .replace(/[*_`~]/g, '')
    // Convert em/en dashes and ellipses to gentle pause commas
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\.{2,}/g, ', ')
    // Friendly Hinglish / tech pronunciations
    .replace(/\bGB\b/g, 'G B')
    .replace(/\bTB\b/g, 'T B')
    .replace(/\bOS\b/g, 'O S')
    .replace(/\bSSD\b/g, 'S S D')
    .replace(/\bCPU\b/g, 'C P U')
    .replace(/\bBSOD\b/g, 'blue screen')
    .replace(/\bQR\b/g, 'Q R')
    .replace(/\bWi-Fi\b/gi, 'wifi')
    .replace(/(\d+)%/g, '$1 percent')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits long monologues into natural spoken clauses/sentences so Web Speech API
 * keeps natural intonation and avoids Chrome's long-utterance cutoff bug.
 */
function splitIntoSentences(text: string): string[] {
  const raw = text
    .split(/(?<=[.!?।])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return raw.length > 0 ? raw : [text];
}

export function stopSpeech(): void {
  activePlaybackToken += 1;
  speechActive = false;
  if (pendingPauseTimer !== null) {
    window.clearTimeout(pendingPauseTimer);
    pendingPauseTimer = null;
  }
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
  opts?: SpeakOptions,
): boolean {
  if (opts?.enabled === false) return false;
  if (!isSpeechSupported()) return false;

  const preset = opts?.voiceStyle ? getAuntyVoicePreset(opts.voiceStyle) : undefined;
  const textWithIntro =
    opts?.includeIntro && preset?.intro ? `${preset.intro} ${text}` : text;
  const cleaned = normalizeForSpeech(textWithIntro);
  if (!cleaned) return false;

  try {
    stopSpeech();
    const myToken = activePlaybackToken;
    speechActive = true;

    const tuning = PERSONA_TUNING[persona];
    const voice = pickVoiceForPersona(persona, preset);
    const natural = voice ? isNaturalVoice(voice) : false;
    const chunks = splitIntoSentences(cleaned);

    const targetPitch = preset?.pitch ?? tuning.pitch;
    const targetRate = preset?.rate ?? tuning.rate;
    const pauseMs = preset?.pauseMs ?? tuning.pauseMs;
    const neuralScale = preset?.neuralPitchScale ?? 0.4;

    // Neural/Natural voices sound best near pitch 1.0; cartoon presets keep more pitch character
    const pitch = natural ? 1.0 + (targetPitch - 1.0) * neuralScale : targetPitch;
    const rate = targetRate;

    let started = false;
    let charOffset = 0;

    const speakChunk = (index: number) => {
      if (myToken !== activePlaybackToken) return;
      if (index >= chunks.length) {
        speechActive = false;
        opts?.onEnd?.();
        return;
      }

      const chunkText = chunks[index];
      const baseOffset = charOffset;
      charOffset += chunkText.length + 1;

      const utterance = new window.SpeechSynthesisUtterance(chunkText);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'en-IN';
      } else {
        utterance.lang = 'en-IN';
      }

      utterance.pitch = pitch;
      utterance.rate = rate;
      utterance.volume = tuning.volume;

      utterance.onstart = () => {
        if (myToken !== activePlaybackToken) return;
        if (!started) {
          started = true;
          opts?.onStart?.();
        }
      };

      if (opts?.onBoundary) {
        utterance.onboundary = (event) => {
          if (myToken !== activePlaybackToken) return;
          if (typeof event.charIndex === 'number') {
            opts.onBoundary?.(baseOffset + event.charIndex);
          }
        };
      }

      utterance.onend = () => {
        if (myToken !== activePlaybackToken) return;
        if (index + 1 >= chunks.length) {
          speechActive = false;
          opts?.onEnd?.();
          return;
        }
        pendingPauseTimer = window.setTimeout(() => {
          pendingPauseTimer = null;
          speakChunk(index + 1);
        }, pauseMs);
      };

      utterance.onerror = () => {
        if (myToken !== activePlaybackToken) return;
        speechActive = false;
        opts?.onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    };

    speakChunk(0);
    return true;
  } catch {
    speechActive = false;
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
  const sharmaji = pickVoiceForPersona('sharmaji');
  const padosi = pickVoiceForPersona('padosi');
  const indianCount = voices.filter((v) => /en-in|hi-in|^hi/i.test(v.lang)).length;
  const naturalCount = voices.filter((v) => isNaturalVoice(v)).length;
  return `${voices.length} voices (${indianCount} Indian, ${naturalCount} natural) • Sharmaji: ${sharmaji?.name ?? 'Default'} • Padosi: ${padosi?.name ?? 'Default'}`;
}
