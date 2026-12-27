export type GotraOS =
  | 'Windows'
  | 'macOS'
  | 'Linux'
  | 'ChromeOS'
  | 'Android'
  | 'iOS'
  | 'Dual-Boot'
  | 'PrinterOS'
  | 'Firmware';

export type DeviceFormFactor =
  | 'Laptop'
  | 'Ultrabook'
  | 'Gaming Rig'
  | 'Desktop'
  | 'Tablet'
  | 'Phone'
  | 'Peripheral';

export type FrameSticker = 'none' | 'garland' | 'sehra' | 'dupatta' | 'shades';

export interface LaptopBiodata {
  id: string;
  name: string;
  gotra: GotraOS;
  formFactor: DeviceFormFactor;
  ageYears: number;
  hobbies: string[];
  biggestFlaw: string;
  expectation: string;
  dowryNote?: string;
  tagline: string;
  // Hardware specs (auto-detected with manual fallbacks)
  cpuCores: number;
  ramGb: number;
  storageGb: number;
  screenSize: string; // e.g. "1536 × 864 (1.25x DPR)"
  batteryLevel: number; // 0-100
  batteryCharging: boolean;
  batterySupported: boolean;
  // Visual identity
  photoDataUrl: string | null; // webcam capture or uploaded photo (compressed)
  photoPreset: string; // fallback preset artwork ID or '/images/...' path
  photoIsLiveCapture: boolean; // true if webcam/upload
  photoConsentPublic: boolean; // strictly unchecked by default!
  frameSticker: FrameSticker;
  createdAt: string;
  source?: 'user' | 'judge' | 'preset' | 'partner';
}

export interface MatchProfile extends LaptopBiodata {
  profileKey: string;
  city: string;
  occupation: string;
  salaryInCycles: string;
  familyBackground: string;
  greenFlags: string[];
  redFlags: string[];
  auntyOneLiner: string;
  dowryAsk: string;
  imageUrl?: string; // bespoke generated illustration path if available
  accentColor: string;
}

export type GunaName =
  | 'Varna'
  | 'Vashya'
  | 'Tara'
  | 'Yoni'
  | 'Graha Maitri'
  | 'Gana'
  | 'Bhakoot'
  | 'Nadi';

export interface GunaItem {
  name: GunaName;
  sanskritLabel: string;
  laptopDimension: string;
  score: number;
  maxScore: number;
  verdict: 'Shubh' | 'Theek-Thaak' | 'Dosha';
  reason: string;
}

export interface KundliResult {
  id: string;
  partnerA: LaptopBiodata;
  partnerB: LaptopBiodata;
  totalScore: number;
  maxScore: 36;
  matched: boolean; // >= 18 gunas
  gunas: GunaItem[];
  doshaAlert: string | null;
  verdictTitle: string;
  verdictSummary: string;
  muhuratDate: string;
  venue: string;
  matchedAt: string;
  roomCode?: string;
}

export interface RoastResponse {
  roast: string;
  scoreOutOf10: number;
  verdictStamp: 'PASS' | 'BORDERLINE' | 'REJECT' | 'NEEDS CHAI';
  auntyMood: 'shocked' | 'disappointed' | 'amused' | 'dramatic' | 'blessing';
  source: 'llm' | 'fallback';
  provider?: string;
}

export interface GossipResponse {
  rumour: string;
  intensity: 'Mild Chai' | 'Hot Tea' | 'Mohalla Breaking News';
  topic: 'battery' | 'tabs' | 'storage' | 'updates' | 'thermals' | 'charger';
  source: 'llm' | 'fallback';
  provider?: string;
}

export type RelativeId = 'mamaji' | 'buaji' | 'chachaji' | 'fufaji';

export interface RelativeInfo {
  id: RelativeId;
  name: string;
  role: string;
  emoji: string;
  signatureLine: string;
  accent: string;
}

export interface NegotiationMessage {
  id: string;
  speaker: 'relative' | 'user' | 'system';
  relativeId?: RelativeId;
  text: string;
  moodDelta?: number;
  dealDelta?: number;
  grantedItem?: string;
  timestamp: string;
}

export interface NegotiationChoice {
  id: string;
  label: string;
  tone: 'generous' | 'charming' | 'bluff' | 'bribe';
  replyPreview: string;
}

export interface NegotiationState {
  round: number;
  maxRounds: number;
  fufaMood: number; // 0-100; 0 => walkout
  dealScore: number; // 0-100
  agreedItems: string[];
  status: 'active' | 'settled' | 'walkout';
  messages: NegotiationMessage[];
}

export interface WeddingRecord {
  id: string;
  kundli: KundliResult;
  agreedDowry: string[];
  auntyRoast?: string;
  padosiRumour?: string;
  customVenue?: string;
  createdAt: string;
  isOverrideElopement?: boolean;
}

export interface BlessingEntry {
  id: string;
  author: string;
  message: string;
  shagunGift: string;
  createdAt: string;
}

export interface RoomData {
  code: string;
  host: LaptopBiodata;
  guest?: LaptopBiodata;
  result?: KundliResult;
  status: 'waiting' | 'ready' | 'matched';
  createdAt: string;
  updatedAt: string;
}

export type GossipTriggerMoment = 'post-biodata' | 'post-kundli' | 'manual';

export interface AppSettings {
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  petalsEnabled: boolean;
  reducedMotion: boolean;
}

export type AppRouteKey =
  | 'home'
  | 'biodata'
  | 'matches'
  | 'kundli'
  | 'negotiation'
  | 'result'
  | 'gallery'
  | 'about';
