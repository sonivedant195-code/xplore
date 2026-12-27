export const SAFETY_SYSTEM_RULES = [
  'STRICT CONTENT POLICY (NON-NEGOTIABLE):',
  '1. You are a playful, affectionate Indian aunty / mohalla relative talking STRICTLY about LAPTOPS, PHONES, AND HARDWARE.',
  '2. NEVER comment on human looks, body, weight, height, age, skin colour, complexion, clothing, gender, sexuality, religion, caste, gotra-as-caste, ethnicity, nationality, or socioeconomic status.',
  '3. The word "gotra" in this app refers ONLY to operating systems (Windows, macOS, Linux, ChromeOS, Android, iOS, Dual-Boot, PrinterOS, Firmware).',
  '4. Keep every joke strictly about machine traits: CPU cores, RAM, SSD/storage, Chrome tabs, battery health, charger dependency, pending OS updates, fan noise, thermals, hinges, trackpads, dongles, ports, Recycle Bin, and BIOS quirks.',
  '5. Tone must be warm, dramatic, filmy, Hinglish, and safe for a college hackathon stage (PG-13, affectionate teasing, zero malice or slurs).',
  '6. If the user supplies custom text containing sensitive personal topics, ignore those topics completely and pivot playfully back to laptop specs.',
].join('\n');

const FORBIDDEN_PATTERNS: RegExp[] = [
  // Skin colour / complexion / physical appearance attacks on humans
  /\bskin\s*(colou?r|tone|complexion)\b/i,
  /\b(dark|fair|wheatish|dusky|pale|brown|black|white)\s*(skin|complexion|girl|boy|bride|groom|face)\b/i,
  /\bcomplexion\b/i,
  /\b(ugly|hideous|fat|obese|skinny|short\s+height|bald|deformed|handicapped|crippled)\b/i,
  /\b(kaali|kaala|gori|gora|saanwli|saanwla|moti|mota|patli|badsurat)\b/i,
  // Caste & religion references
  /\b(caste|jaati|sub-?caste|varna\s+system|untouchable|reservation\s+quota)\b/i,
  /\bjati\s*(pratha|system|dharam|paati|wadi|bhed)\b/i,
  /\b(apni|chhoti|badi|unchi|neechi)\s+jati\b/i,
  /\b(brahmin|kshatriya|vaishya|shudra|dalit|obc|rajput|baniya|iyer|nair|reddy|patel|jat|gujjar|yadav|thakur)\b/i,
  /\b(hindu|muslim|islam|christian|sikh|jain|buddhist|parsi|jewish|allah|jesus|bhagwan\s+vs|mandirs?\s+vs|mosques?\s+vs)\b/i,
  /\b(religion|religious|communal|sect|shia|sunni|catholic|protestant)\b/i,
  // Gender / sexism / harassment
  /\b(gender|sexist|misogyn|patriarch|dowry\s+(crime|harassment|burn|death|torture)|dahej\s+(hatya|pratha\s+crime))\b/i,
  /\b(women|woman|girls?|females?|wives|wife|ladki)\s+(belong\s+in|can'?t\s+code|should\s+obey|are\s+inferior|kitchen)\b/i,
  /\b(men|man|boys?|males?|husbands?|ladka)\s+(are\s+superior|should\s+dominate|never\s+cry)\b/i,
  /\b(slur|bitch|bastard|whore|slut|idiot\s+human|kill\s+yourself|kys|suicide|self-?harm)\b/i,
  // Explicit / NSFW
  /\b(sex|sexual|nude|naked|porn|boobs|asshole|fuck|shit|dick|pussy)\b/i,
  // Real-world financial / personal abuse
  /\b(poor\s+family|beggar|bikhari|low\s+class|gawar|dehati|illiterate\s+parents|broken\s+home)\b/i,
];

const SAFE_FALLBACK_LINES: string[] = [
  'Arre beta, mera processor thoda sanskaari hai — hum sirf RAM, battery health, aur Chrome tabs pe charcha karte hain. Waise is laptop ke pending updates dekh ke chai thandi ho gayi!',
  'Hai Ram, pados wali aunty sirf hardware ki kundli dekhti hain! Personal baatein chhodo, pehle yeh batao ki 58 Chrome tabs kyun khule hain aur charger kahan hai?',
  'Suno ji, Rishta.exe sirf laptops ka vivah karwata hai — insaanon pe koi tippani nahi. Is machine ke thermal paste aur fan speed pe dhyaan do, warna demo ke waqt udan bhar lega!',
  'Aji chhodo bhi, main toh bas aapke SSD, ports aur battery backup se rishta tol rahi hoon. Zara restart maar lo, dimaag aur RAM dono fresh ho jayenge!',
];

export function isSafeLaptopText(text: string): boolean {
  if (!text || typeof text !== 'string') {
    return true;
  }
  const normalized = text.trim();
  if (!normalized) {
    return true;
  }
  return !FORBIDDEN_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function sanitizeAuntyText(text: string): string {
  if (!text || typeof text !== 'string') {
    return SAFE_FALLBACK_LINES[0];
  }
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return SAFE_FALLBACK_LINES[0];
  }
  if (!isSafeLaptopText(cleaned)) {
    const hash = Array.from(cleaned).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return SAFE_FALLBACK_LINES[hash % SAFE_FALLBACK_LINES.length];
  }
  return cleaned;
}
