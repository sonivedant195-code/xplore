import type { LaptopBiodata, RoastResponse } from '@/types/rishta';
import { sanitizeAuntyText } from '@/lib/safety';

interface RoastTemplate {
  build: (b: LaptopBiodata, hobby: string, flaw: string) => string;
  scoreAdjust: number;
  stamp: RoastResponse['verdictStamp'];
  mood: RoastResponse['auntyMood'];
}

const ROAST_TEMPLATES: RoastTemplate[] = [
  {
    build: (b, hobby, flaw) =>
      `Hai Ram! "${b.name}" ${b.ageYears} saal ka ho gaya aur gotra ${b.gotra}?! Battery ${b.batteryLevel}% pe kaamp rahi hai, ${b.ramGb}GB RAM mein sapne dekh rahe ho. Upar se shauk hai "${hobby}" — shaadi ke baad charger kaun uthayega? Aur "${flaw}" toh rishte ke pehle din hi bhaanda phod dega!`,
    scoreAdjust: -1,
    stamp: 'NEEDS CHAI',
    mood: 'shocked',
  },
  {
    build: (b, hobby, flaw) =>
      `Arre suno ji, "${b.name}" ki biodata dekh ke mera Wi-Fi khud disconnect ho gaya! ${b.cpuCores} cores aur ${b.ramGb}GB RAM leke mohalle mein baraat nikaalne chale ho? "${hobby}" wala shauk chhodo beta, warna Fufaji poochenge: "${flaw}" ka ilaj thermal paste se hoga ya kapaas ke tel se?`,
    scoreAdjust: 0,
    stamp: 'BORDERLINE',
    mood: 'dramatic',
  },
  {
    build: (b, hobby, flaw) =>
      `Shabash, "${b.name}" ${b.gotra} khandaan ka hai par lakshan bilkul pending update jaise hain! ${b.ageYears} saal ki umar mein ${b.batteryLevel}% battery? Mere pados wale Mixer Grinder ka backup isse zyada hai! Upar se "${hobby}" — beta pehle "${flaw}" fix karo, phir mithai khilana.`,
    scoreAdjust: -2,
    stamp: 'REJECT',
    mood: 'disappointed',
  },
  {
    build: (b, hobby, flaw) =>
      `Arey waah! "${b.name}" (${b.formFactor}) dekh ke ek pal ko laga achha rishta hai — ${b.cpuCores} cores aur ${b.ramGb}GB RAM theek-thaak hain. Par jaise hi maine "${hobby}" padha, meri chai chhalak gayi! Aur yeh "${flaw}" sun ke Sharma ji ki MacBook has rahi thi. Thoda restart maaro beta.`,
    scoreAdjust: 2,
    stamp: 'BORDERLINE',
    mood: 'amused',
  },
  {
    build: (b, hobby, flaw) =>
      `Beta, ${b.gotra} gotra ke rishte mein thoda soch-vichar lagta hai. "${b.name}" ke ${b.storageGb}GB storage mein kya-kya chhupa rakha hai? Pakka 32 GB "Final_REAL_FINAL" folders honge! ${b.batteryLevel}% battery aur "${hobby}" dekh ke toh lagta hai pandit ji bhi powerbank leke aayenge. "${flaw}" pehle sudhaaro!`,
    scoreAdjust: 0,
    stamp: 'NEEDS CHAI',
    mood: 'dramatic',
  },
  {
    build: (b, hobby, flaw) =>
      `Sachi bataun "${b.name}" ke malik? ${b.ageYears} saal ki machine se aaj kal ki ${b.screenSize} duniya mein shaadi karwana risky business hai! ${b.cpuCores} cores mehnat kar rahe hain bechare, par "${hobby}" ke bojh tale dab gaye. Aur yeh "${flaw}" sun ke buaji ne shagun ka lifafa waapis jeb mein rakh liya!`,
    scoreAdjust: -1,
    stamp: 'BORDERLINE',
    mood: 'disappointed',
  },
  {
    build: (b, hobby, flaw) =>
      `Chalo kisi mein toh dum hai! "${b.name}" ne ${b.cpuCores} cores aur ${b.ramGb}GB RAM ke saath aukaat dikhayi hai. Par "${b.gotra}" wale zyada attitude rakhte hain — "${hobby}" ko bio mein "passion" likh doge toh hum bewakoof hain kya? Bas yeh "${flaw}" samdhi ji ko shaadi ke din mat dikhana!`,
    scoreAdjust: 3,
    stamp: 'PASS',
    mood: 'blessing',
  },
  {
    build: (b, hobby, flaw) =>
      `Uff! "${b.name}" ki battery ${b.batteryLevel}% dekh ke mujhe chinta ho gayi — ${b.batteryCharging ? 'abhi bhi charger ke sahare zinda hai!' : 'bina charger ke kab band ho jaye pata nahi!'} ${b.ramGb}GB RAM mein "${hobby}" karwana matlab Maruti 800 mein baraat le jaana. Upar se "${flaw}" — beta yeh rishta toh chai se nahi, UPS se chalega!`,
    scoreAdjust: -1,
    stamp: 'NEEDS CHAI',
    mood: 'shocked',
  },
  {
    build: (b, hobby, flaw) =>
      `Arre "${b.name}" ka ${b.formFactor} avatar toh smart hai, lekin andar ka haal dekho: ${b.ageYears} saal purana chassis, ${b.gotra} gotra, aur aadat "${hobby}". Mere zamane mein laptops sirf Tally aur Paint chalate the! Yeh "${flaw}" wali baat kisi aur ko mat batana, sirf humse hi nahi chhupegi.`,
    scoreAdjust: 1,
    stamp: 'BORDERLINE',
    mood: 'amused',
  },
  {
    build: (b, hobby, flaw) =>
      `Na ji na! Main "${b.name}" ko seedha green signal nahi dungi. Dekho: ${b.cpuCores} cores theek hain, ${b.ramGb}GB RAM bhi guzaara hai, par ${b.gotra} khandaan ke nakhre + "${hobby}" = pure shaadi drama! Aur "${flaw}" ke liye toh alag se extended warranty aur pandit ji dono lagenge.`,
    scoreAdjust: -1,
    stamp: 'BORDERLINE',
    mood: 'disappointed',
  },
  {
    build: (b, hobby, flaw) =>
      `Balle balle! "${b.name}" ka confidence mujhe pasand aaya — ${b.ageYears} saal ka experienced ${b.formFactor}, ${b.cpuCores} cores ka jigar, aur ${b.storageGb}GB memory mein mohalle ke saare photos aa jayenge! Bas "${hobby}" aur "${flaw}" thoda sambhal lo, warna mandap mein cooling fan baja ke sharminda karega.`,
    scoreAdjust: 2,
    stamp: 'PASS',
    mood: 'blessing',
  },
  {
    build: (b, hobby, flaw) =>
      `Dekho beta, sach kadwa hota hai aur meri chai meethi: "${b.name}" (${b.gotra}) ka battery score ${b.batteryLevel}% hai, aur tum maang rahe ho royal shaadi? "${hobby}" se ghar nahi chalta! Upar se "${flaw}" sun ke router wale bhi sigh maar rahe hain. Ek baar thermal paste lagao, phir try karna!`,
    scoreAdjust: -2,
    stamp: 'REJECT',
    mood: 'shocked',
  },
  {
    build: (b, hobby, flaw) =>
      `Oho! "${b.name}" ne apna gotra "${b.gotra}" likha hai — matlab update aur argument dono guarantee! ${b.ramGb}GB RAM mein itne bade armaan aur hobby hai "${hobby}"? Chalo chhodo, dil toh safai se kaam karta hai, par "${flaw}" wala bug live demo ke din phoot gaya toh log kya kahenge?!`,
    scoreAdjust: 1,
    stamp: 'NEEDS CHAI',
    mood: 'amused',
  },
  {
    build: (b, hobby, flaw) =>
      `Aaj tak itni dramatic biodata sirf Sharma ji ke printer ne bheji thi! "${b.name}" ke ${b.cpuCores} cores toh theek hain, par ${b.batteryLevel}% battery aur "${flaw}" sun ke lagta hai vidaai ke time charger cable se bandhna padega. "${hobby}" kam karo beta, phir dekhte hain kundli kitni khulti hai!`,
    scoreAdjust: 0,
    stamp: 'BORDERLINE',
    mood: 'dramatic',
  },
];

function computeBaseScore(biodata: LaptopBiodata): number {
  let score = 5;
  if (biodata.ramGb >= 16) score += 1.5;
  else if (biodata.ramGb <= 4) score -= 1.2;

  if (biodata.cpuCores >= 8) score += 1;
  else if (biodata.cpuCores <= 2) score -= 0.8;

  if (biodata.batteryLevel >= 75) score += 0.8;
  else if (biodata.batteryLevel < 25) score -= 1.5;

  if (biodata.ageYears <= 2) score += 0.8;
  else if (biodata.ageYears >= 6) score -= 1.2;

  return score;
}

function stableSeed(biodata: LaptopBiodata): number {
  const str = `${biodata.name}|${biodata.gotra}|${biodata.ageYears}|${biodata.ramGb}|${biodata.cpuCores}|${biodata.batteryLevel}`;
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function buildFallbackRoast(biodata: LaptopBiodata, attempt = 0): RoastResponse {
  const seed = stableSeed(biodata);
  const safeAttempt = Math.max(0, Math.floor(attempt));
  const index = (seed + safeAttempt * 3) % ROAST_TEMPLATES.length;
  const template = ROAST_TEMPLATES[index];

  const hobby =
    biodata.hobbies && biodata.hobbies.length > 0
      ? biodata.hobbies[safeAttempt % biodata.hobbies.length]
      : '47 Chrome tabs khol ke bhaagna';
  const flaw = biodata.biggestFlaw?.trim() || 'demo ke waqt fan ka hawai jahaaz banana';

  const rawScore = computeBaseScore(biodata) + template.scoreAdjust + ((safeAttempt % 3) - 1) * 0.5;
  const scoreOutOf10 = Math.max(2, Math.min(9, Math.round(rawScore)));

  let verdictStamp: RoastResponse['verdictStamp'] = template.stamp;
  if (scoreOutOf10 >= 8) {
    verdictStamp = 'PASS';
  } else if (scoreOutOf10 <= 3) {
    verdictStamp = 'REJECT';
  }

  const rawText = template.build(biodata, hobby, flaw);

  return {
    roast: sanitizeAuntyText(rawText),
    scoreOutOf10,
    verdictStamp,
    auntyMood: template.mood,
    source: 'fallback',
    provider: 'SharmajiAunty.dll (Local)',
  };
}
