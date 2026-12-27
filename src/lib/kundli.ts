import { APP_META, MATCH_THRESHOLD, MAX_GUNAS } from '@/lib/constants';
import type { GotraOS, GunaItem, KundliResult, LaptopBiodata } from '@/types/rishta';

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pairSeed(a: LaptopBiodata, b: LaptopBiodata, tag: string): number {
  const keyA = `${a.name.trim().toLowerCase()}|${a.gotra}|${a.formFactor}|${a.ramGb}|${a.cpuCores}|${a.ageYears}`;
  const keyB = `${b.name.trim().toLowerCase()}|${b.gotra}|${b.formFactor}|${b.ramGb}|${b.cpuCores}|${b.ageYears}`;
  const ordered = [keyA, keyB].sort().join('::');
  return hashString(`${ordered}::${tag}`);
}

function toVerdict(score: number, maxScore: number): GunaItem['verdict'] {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.65) return 'Shubh';
  if (ratio >= 0.35) return 'Theek-Thaak';
  return 'Dosha';
}

const OS_GROUP: Record<GotraOS, string> = {
  Windows: 'win',
  'Dual-Boot': 'hybrid',
  Linux: 'unix-open',
  macOS: 'apple',
  iOS: 'apple',
  Android: 'unix-open',
  ChromeOS: 'cloud',
  PrinterOS: 'chaotic',
  Firmware: 'embedded',
};

const FORM_FACTOR_RANK: Record<LaptopBiodata['formFactor'], number> = {
  'Gaming Rig': 5,
  Desktop: 4,
  Ultrabook: 4,
  Laptop: 3,
  Tablet: 2,
  Phone: 2,
  Peripheral: 1,
};

function isApplePair(a: GotraOS, b: GotraOS): boolean {
  return OS_GROUP[a] === 'apple' && OS_GROUP[b] === 'apple';
}

function isClassicClash(a: GotraOS, b: GotraOS): boolean {
  const pair = [a, b].sort().join('+');
  return (
    pair === 'Linux+macOS' ||
    pair === 'Linux+Windows' ||
    pair === 'PrinterOS+macOS' ||
    pair === 'Linux+PrinterOS' ||
    pair === 'PrinterOS+Windows' ||
    pair === 'Firmware+macOS'
  );
}

function computeVarna(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  const diff = Math.abs(FORM_FACTOR_RANK[a.formFactor] - FORM_FACTOR_RANK[b.formFactor]);
  const score = diff <= 1 ? 1 : 0;
  const reason =
    score === 1
      ? `${a.formFactor} aur ${b.formFactor} ka posture aur table-presence shandar jachta hai.`
      : `${a.formFactor} aur ${b.formFactor} ke beech desk-status gap hai — Sharma ji zaroor poochenge.`;
  return {
    name: 'Varna',
    sanskritLabel: 'वर्ण (Status)',
    laptopDimension: 'Form factor prestige',
    score,
    maxScore: 1,
    verdict: toVerdict(score, 1),
    reason,
  };
}

function computeVashya(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  let score = 1;
  let reason = `${a.gotra} aur ${b.gotra} beech-beech mein Bluetooth pairing ke liye maan jayenge.`;

  if (a.gotra === b.gotra || isApplePair(a.gotra, b.gotra)) {
    score = 2;
    reason = `Shubh sam-gotra / ecosystem yog! ${a.gotra} aur ${b.gotra} bina dongle drama ke sync honge.`;
  } else if (isClassicClash(a.gotra, b.gotra)) {
    score = 0;
    reason = `Teekhi OS takraar! ${a.gotra} aur ${b.gotra} ke parivaar default browser pe hi lad padenge.`;
  } else if (OS_GROUP[a.gotra] === OS_GROUP[b.gotra] || a.gotra === 'Dual-Boot' || b.gotra === 'Dual-Boot') {
    score = 2;
    reason = `${a.gotra} aur ${b.gotra} mein mutual understanding hai — updates baant ke install kar lenge.`;
  }

  return {
    name: 'Vashya',
    sanskritLabel: 'वश्य (Control)',
    laptopDimension: 'OS dominance harmony',
    score,
    maxScore: 2,
    verdict: toVerdict(score, 2),
    reason,
  };
}

function computeTara(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  const minBat = Math.min(a.batteryLevel, b.batteryLevel);
  const avgBat = (a.batteryLevel + b.batteryLevel) / 2;
  let score = 1;
  let reason = 'Ek ke paas charge hai, dusra socket dhoond raha hai — relationship balance average hai.';

  if (minBat >= 65 && avgBat >= 75) {
    score = 3;
    reason = `Dono ki battery mazboot hai (${a.batteryLevel}% & ${b.batteryLevel}%)! Bina powerbank Bhopal Lake drive pakki.`;
  } else if (minBat >= 40 && avgBat >= 55) {
    score = 2;
    reason = `Battery backup decent hai (${a.batteryLevel}% & ${b.batteryLevel}%) — bas long honeymoon ke liye cable rakh lena.`;
  } else if (minBat < 20 && !a.batteryCharging && !b.batteryCharging) {
    score = 0;
    reason = `Low-battery manglik alert! (${a.batteryLevel}% & ${b.batteryLevel}%) — mandap mein light gayi toh rishta band!`;
  } else if (a.gotra === 'PrinterOS' || b.gotra === 'PrinterOS') {
    score = minBat < 25 ? 0 : 1;
    reason = 'Ek partner bina wall socket ke ek minute nahi jeeta — power-cut dosha active.';
  }

  return {
    name: 'Tara',
    sanskritLabel: 'तारा (Destiny)',
    laptopDimension: 'Battery & uptime destiny',
    score,
    maxScore: 3,
    verdict: toVerdict(score, 3),
    reason,
  };
}

function computeYoni(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  let score = 2;
  const hasPrinter = a.gotra === 'PrinterOS' || b.gotra === 'PrinterOS';
  const hasMac = a.gotra === 'macOS' || b.gotra === 'macOS';
  const hasLegacy = a.ageYears >= 6 || b.ageYears >= 6;
  const hasUniversal = a.formFactor === 'Laptop' || b.formFactor === 'Laptop' || a.gotra === 'Dual-Boot' || b.gotra === 'Dual-Boot';

  if (a.gotra === b.gotra) {
    score = 4;
  } else if (hasPrinter && hasMac) {
    score = 0;
  } else if (hasPrinter && hasLegacy) {
    score = 1;
  } else if (isClassicClash(a.gotra, b.gotra)) {
    score = 1;
  } else if (hasUniversal && !hasMac) {
    score = 3;
  } else if (isApplePair(a.gotra, b.gotra)) {
    score = 4;
  } else {
    score = 2 + (pairSeed(a, b, 'yoni') % 2);
  }

  const reason =
    score >= 3
      ? `USB-C, HDMI aur Wi-Fi handshake bilkul makkhan jaisa! Dongle kharcha minimal hoga.`
      : score === 2
        ? `Adapter lagana padega, par ek decent ₹1,299 hub se ghar bas jayega.`
        : `Severe dongle mismatch! ${a.name} aur ${b.name} ke ports ek dusre se baat tak nahi karte.`;

  return {
    name: 'Yoni',
    sanskritLabel: 'योनि (Ports)',
    laptopDimension: 'Port & dongle chemistry',
    score,
    maxScore: 4,
    verdict: toVerdict(score, 4),
    reason,
  };
}

function computeGrahaMaitri(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  const coreRatio = Math.min(a.cpuCores, b.cpuCores) / Math.max(1, Math.max(a.cpuCores, b.cpuCores));
  const ramRatio = Math.min(a.ramGb, b.ramGb) / Math.max(1, Math.max(a.ramGb, b.ramGb));
  const combined = (coreRatio + ramRatio) / 2;

  let score = 1;
  if (combined >= 0.75) score = 5;
  else if (combined >= 0.5) score = 4;
  else if (combined >= 0.35) score = 3;
  else if (combined >= 0.2) score = 2;
  else score = 1;

  if (a.cpuCores <= 2 && b.cpuCores <= 2 && a.ramGb <= 2 && b.ramGb <= 2) {
    score = Math.min(score, 3);
  }

  const reason =
    score >= 4
      ? `Processing chemistry superb! (${a.cpuCores}c/${a.ramGb}GB × ${b.cpuCores}c/${b.ramGb}GB) — dono ek speed pe sochte hain.`
      : score >= 2
        ? `Ek tezz thread chalata hai, dusra chai bana ke sochta hai — phir bhi multitasking ho jayegi.`
        : `Bhaari core-gap! (${a.cpuCores}c/${a.ramGb}GB vs ${b.cpuCores}c/${b.ramGb}GB) — ek ka tab load hoga tab dusra so chuka hoga.`;

  return {
    name: 'Graha Maitri',
    sanskritLabel: 'ग्रह मैत्री (CPU)',
    laptopDimension: 'CPU cores & chipset friendship',
    score,
    maxScore: 5,
    verdict: toVerdict(score, 5),
    reason,
  };
}

function computeGana(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  const ageDiff = Math.abs(a.ageYears - b.ageYears);
  const maxAge = Math.max(a.ageYears, b.ageYears);
  let score = 3;

  if (ageDiff <= 1 && maxAge <= 5) {
    score = 6;
  } else if (ageDiff <= 2) {
    score = 5;
  } else if (ageDiff <= 3) {
    score = 4;
  } else if (ageDiff <= 5) {
    score = 3;
  } else if (ageDiff <= 7) {
    score = 2;
  } else {
    score = 1;
  }

  if (isClassicClash(a.gotra, b.gotra) && ageDiff >= 3) {
    score = Math.max(0, score - 1);
  }

  const reason =
    score >= 5
      ? `Umr aur thermal temperament bilkul barabar (${a.ageYears}y × ${b.ageYears}y) — shaadi ke baad fan shaant rahenge.`
      : score >= 3
        ? `Thoda age gap hai (${a.ageYears}y vs ${b.ageYears}y), par Arctic thermal paste se gussa thanda ho jayega.`
        : `Bada thermal clash! Ek naya cool machine, dusra experienced jet-engine (${a.ageYears}y vs ${b.ageYears}y).`;

  return {
    name: 'Gana',
    sanskritLabel: 'गण (Thermals)',
    laptopDimension: 'Age & thermal temperament',
    score,
    maxScore: 6,
    verdict: toVerdict(score, 6),
    reason,
  };
}

function tokenizeHobbies(hobbies: string[]): Set<string> {
  const stopWords = new Set(['the', 'and', 'for', 'with', 'into', 'from', 'your', 'that', 'this', 'only']);
  const tokens = new Set<string>();
  for (const hobby of hobbies) {
    for (const raw of hobby.toLowerCase().split(/[^a-z0-9]+/)) {
      if (raw.length >= 4 && !stopWords.has(raw)) {
        tokens.add(raw);
      }
    }
  }
  return tokens;
}

function computeBhakoot(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  const setA = tokenizeHobbies(a.hobbies);
  const setB = tokenizeHobbies(b.hobbies);
  let overlap = 0;
  for (const token of setA) {
    if (setB.has(token)) overlap += 1;
  }

  let score = 0;
  if (isClassicClash(a.gotra, b.gotra)) {
    score = overlap >= 1 ? 3 : 1 + (pairSeed(a, b, 'bhakoot-clash') % 2);
  } else if (overlap >= 2) {
    score = 7;
  } else if (overlap === 1) {
    score = 6;
  } else if (a.gotra === b.gotra || isApplePair(a.gotra, b.gotra)) {
    score = 5 + (pairSeed(a, b, 'bhakoot-same') % 3);
  } else {
    score = 3 + (pairSeed(a, b, 'bhakoot') % 3);
  }

  const reason =
    score >= 5
      ? `Workload vibe zabardast milti hai! Raat 2 baje Chrome tabs aur YouTube playlists dono enjoy karenge.`
      : score >= 3
        ? `Thode alag shauk hain, par ek coding karega aur dusra Spotify bajayega — team acchi hai.`
        : `Workload Bhakoot mismatch! Ek ko silence pasand hai, dusre ko deadline pe hang hone ki aadat hai.`;

  return {
    name: 'Bhakoot',
    sanskritLabel: 'भकूट (Vibe)',
    laptopDimension: 'Hobbies & workload vibe',
    score,
    maxScore: 7,
    verdict: toVerdict(score, 7),
    reason,
  };
}

function computeNadi(a: LaptopBiodata, b: LaptopBiodata): GunaItem {
  const bothLowBattery = a.batteryLevel < 35 && b.batteryLevel < 35;
  const hasPrinter = a.gotra === 'PrinterOS' || b.gotra === 'PrinterOS';
  const bothSameBrandHigh = a.gotra === b.gotra && a.batteryLevel >= 55 && b.batteryLevel >= 55;
  let score = 4;

  if (bothLowBattery || (hasPrinter && isClassicClash(a.gotra, b.gotra))) {
    score = 0;
  } else if (isClassicClash(a.gotra, b.gotra)) {
    score = a.batteryLevel >= 70 && b.batteryLevel >= 70 ? 2 : 1;
  } else if (bothSameBrandHigh) {
    score = 8;
  } else if (OS_GROUP[a.gotra] === OS_GROUP[b.gotra] && Math.min(a.batteryLevel, b.batteryLevel) >= 45) {
    score = 7;
  } else if (a.batteryLevel >= 60 && b.batteryLevel >= 60) {
    score = 6 + (pairSeed(a, b, 'nadi-good') % 2);
  } else if (Math.min(a.batteryLevel, b.batteryLevel) >= 35) {
    score = 4 + (pairSeed(a, b, 'nadi-mid') % 2);
  } else {
    score = 2;
  }

  const reason =
    score >= 6
      ? `Charger voltage aur future-proofing dono solid! 5 saal tak battery swap ki chinta nahi.`
      : score >= 3
        ? `Future-proofing theek hai, bas ek universal 100W GaN charger shaadi mein zaroor khareed lena.`
        : `NADI DOSHA! Dono ka charger voltage aur OS roadmap alag hai — 15A stabilizer aur pandit ji dono lagenge!`;

  return {
    name: 'Nadi',
    sanskritLabel: 'नाड़ी (Voltage)',
    laptopDimension: 'Charger voltage & future-proofing',
    score,
    maxScore: 8,
    verdict: toVerdict(score, 8),
    reason,
  };
}

const MUHURAT_SLOTS = [
  '14 Feb 2027, 11:59 PM (Post-Windows-Update Muhurat)',
  '21 Nov 2026, 09:30 PM (Full Battery Shukla Paksha)',
  '08 Dec 2026, 04:04 PM (Error-Free Shubh Ghadi)',
  '19 Jan 2027, 08:15 PM (Zero-Lag Amrit Kaal)',
  '03 Mar 2027, 10:24 PM (1024-Bit Auspicious Night)',
  '27 Feb 2027, 07:45 PM (Wi-Fi Full-Bars Muhurat)',
  '12 Apr 2027, 06:30 PM (Thermal-Cool Sandhya)',
  '29 Oct 2026, 02:56 AM (Byte-Aligned Shubh Bela)',
];

export function generateMuhuratDate(seed: string): string {
  const idx = hashString(seed || 'rishta-exe') % MUHURAT_SLOTS.length;
  return MUHURAT_SLOTS[idx];
}

export function computeKundli(
  partnerA: LaptopBiodata,
  partnerB: LaptopBiodata,
  roomCode?: string,
): KundliResult {
  const gunas: GunaItem[] = [
    computeVarna(partnerA, partnerB),
    computeVashya(partnerA, partnerB),
    computeTara(partnerA, partnerB),
    computeYoni(partnerA, partnerB),
    computeGrahaMaitri(partnerA, partnerB),
    computeGana(partnerA, partnerB),
    computeBhakoot(partnerA, partnerB),
    computeNadi(partnerA, partnerB),
  ];

  const totalScore = gunas.reduce((sum, item) => sum + item.score, 0);
  const matched = totalScore >= MATCH_THRESHOLD;
  const nadi = gunas[7];

  let doshaAlert: string | null = null;
  if (nadi.score <= 2) {
    doshaAlert =
      'MAHADOSHA: Nadi Dosha detected! Dono laptops ke charger voltage aur OS roadmap takra rahe hain — upaay: 1 Tube Thermal Paste + 140W GaN Charger mandap pe daan karein.';
  } else if (gunas[1].score === 0) {
    doshaAlert =
      'UP-DOSHA: Gotra Vashya Clash! Inter-OS shaadi mein default browser aur Wi-Fi password par roz charcha hogi.';
  } else if (gunas[2].score === 0) {
    doshaAlert =
      'BATTERY MANGLIK: Low-battery yog! Powerbank ke bina baraat nikalna mana hai.';
  }

  let verdictTitle = '';
  let verdictSummary = '';

  if (totalScore >= 30) {
    verdictTitle = 'SHAHI JODI — BIOS Se Likhi Hui Shaadi!';
    verdictSummary = `${partnerA.name} aur ${partnerB.name} ke ${totalScore}/36 gun mile hain! Mohalle mein laddoo baanto, IT support ki zaroorat hi nahi padegi.`;
  } else if (totalScore >= 24) {
    verdictTitle = 'UTTAM MILAN — Baraat Book Kar Do!';
    verdictSummary = `${totalScore}/36 gunon ke saath yeh rishta bilkul compile ho gaya hai. Chhote-mote bugs pyaar aur reboot se fix ho jayenge.`;
  } else if (totalScore >= MATCH_THRESHOLD) {
    verdictTitle = 'SHUBH PASS — Thode Chai-Adjustments Chalenge';
    verdictSummary = `${totalScore}/36 gun (threshold 18 crossed!). Aunty ji ne grudgingly haan kar di hai — bas extended warranty ready rakho.`;
  } else if (totalScore >= 12) {
    verdictTitle = 'KUNDLI WARNING — Fufaji Walkout Risk!';
    verdictSummary = `Sirf ${totalScore}/36 gun mile hain. Blue-screen of heartbreak ka khatra hai, par brave couples love-marriage override kar sakte hain!`;
  } else {
    verdictTitle = 'CRITICAL DOSHA — Blue Screen Alert!';
    verdictSummary = `Sirf ${totalScore}/36 gun! Pandit ji ka processor overheat ho gaya — agar phir bhi shaadi karni hai toh bhaag ke cloud pe nikah karo!`;
  }

  const orderedIds = [partnerA.id, partnerB.id].sort().join('_');
  const seed = `${orderedIds}|${partnerA.gotra}|${partnerB.gotra}`;

  return {
    id: `kundli-${hashString(seed).toString(36)}`,
    partnerA,
    partnerB,
    totalScore,
    maxScore: MAX_GUNAS,
    matched,
    gunas,
    doshaAlert,
    verdictTitle,
    verdictSummary,
    muhuratDate: generateMuhuratDate(seed),
    venue: APP_META.defaultVenue,
    matchedAt: new Date().toISOString(),
    roomCode,
  };
}

export function computeQuickCompatibility(partnerA: LaptopBiodata, partnerB: LaptopBiodata): number {
  return computeKundli(partnerA, partnerB).totalScore;
}
