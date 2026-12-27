import type { GotraOS, DeviceFormFactor } from '@/types/rishta';

export const APP_META = {
  name: 'Rishta.exe',
  tagline: 'Your laptop is 4 years old. Log kya kahenge?',
  pitch: 'We find a life partner for your laptop, and an AI aunty rejects it.',
  closing: 'Shaadi fix. Bug nahi.',
  event: 'xplore.exe: Grand Theft Logic — Bhopal',
  version: 'v98.0.4 (Shaadi Service Pack 2)',
  defaultVenue: 'C:\\Users\\Heart\\Shaadi_Mandap.exe, Bhopal',
} as const;

export const COLORS = {
  maroon: '#5B0A1E',
  cream: '#FFF4E0',
  rani: '#FF2E88',
  gold: '#FFC83D',
  teal: '#008080',
  win98: '#C0C0C0',
} as const;

export const GOTRA_OPTIONS: { value: GotraOS; label: string; vibe: string }[] = [
  { value: 'Windows', label: 'Windows (Bharadwaj of Redmond)', vibe: 'Updates mid-shaadi' },
  { value: 'macOS', label: 'macOS (Cupertino Shahi Khandaan)', vibe: 'Expensive tastes, zero ports' },
  { value: 'Linux', label: 'Linux (Arch-Rishi Open Gotra)', vibe: 'Tells everyone at the mandap' },
  { value: 'ChromeOS', label: 'ChromeOS (Cloud Wale)', vibe: 'Lives entirely on Wi-Fi' },
  { value: 'Dual-Boot', label: 'Dual-Boot (Love Marriage Risk)', vibe: 'Confused family identity' },
  { value: 'Android', label: 'Android (Pocket Rishta)', vibe: 'Always customizable' },
  { value: 'iOS', label: 'iOS (Walled Garden Royal)', vibe: 'Green bubble trauma' },
];

export const FORM_FACTOR_OPTIONS: DeviceFormFactor[] = [
  'Laptop',
  'Ultrabook',
  'Gaming Rig',
  'Desktop',
  'Tablet',
  'Phone',
];

export const HOBBY_CHIPS: string[] = [
  'Hoarding 64 Chrome tabs',
  'Forgetting to restart',
  'Sounding like a jet engine',
  '2 AM YouTube rabbit holes',
  'Refusing software updates',
  'Dropping Wi-Fi during exams',
  'Dying at 14% battery',
  'Running VS Code + Spotify + prayer',
  'Eating RAM for breakfast',
  'Collecting 400 Downloads screenshots',
  'Heating up samosas on the keyboard',
  'Pretending to sleep in a backpack',
];

export const FLAW_OPTIONS: string[] = [
  'Screams like an Indigo flight when Chrome opens',
  'Dies in 18 minutes without charger support',
  'Keyboard spacebar only works if you pray first',
  'Still has "Windows Update pending" since 2023',
  'Hinge held together by hope and cello tape',
  'Refuses to connect to college Wi-Fi out of ego',
  '47 GB of mystery "Final_v2_REAL_FINAL" folders',
  'Screen brightness either "cave" or "sun"',
  'Gets jealous and freezes during live demos',
  'Trackpad clicks on its own like it is haunted',
];

export const EXPECTATION_OPTIONS: string[] = [
  'Charger-sharing soulmate with long cable',
  'Must accept 50+ open Chrome tabs without drama',
  'Looking for strong thermal paste & calm fans',
  'No OS snobs; inter-gotra shaadi welcome',
  'Someone with generous USB-C ports',
  'Family-oriented machine with active warranty',
];

export const CONSULTING_STEPS: string[] = [
  'Booting SharmajiAunty.dll...',
  'Consulting 14 relatives across 3 WhatsApp groups...',
  'Counting your unclosed Chrome tabs...',
  'Checking gotra clash with Mausaji...',
  'Measuring charger cable length...',
  'Inspecting suspicious Recycle Bin files...',
  'Asking Sharma ji’s MacBook for its opinion...',
  'Calculating exact thermal dosha...',
];

export const MATCH_THRESHOLD = 18;
export const MAX_GUNAS = 36;

export const SHAGUN_GIFTS: string[] = [
  '₹101 Shagun Envelope',
  '512MB Vintage RAM Stick',
  '1 Tube Thermal Paste',
  '2m Braided USB-C Cable',
  'Microfiber Screen Cloth',
  'Blessings + Free Chai',
];

export const NAV_ITEMS = [
  { key: 'home', path: '/', label: 'Home', shortLabel: 'Home', exe: 'WELCOME.EXE' },
  { key: 'biodata', path: '/biodata', label: 'Biodata', shortLabel: 'Biodata', exe: 'BIODATA.EXE' },
  { key: 'matches', path: '/matches', label: 'Matches', shortLabel: 'Swipe', exe: 'MATCHES.EXE' },
  { key: 'kundli', path: '/kundli', label: 'Kundli', shortLabel: 'Kundli', exe: 'KUNDLI.EXE' },
  { key: 'negotiation', path: '/negotiation', label: 'Dowry Talks', shortLabel: 'Family', exe: 'COURT.EXE' },
  { key: 'gallery', path: '/gallery', label: 'Albums', shortLabel: 'Albums', exe: 'ALBUMS.EXE' },
] as const;
