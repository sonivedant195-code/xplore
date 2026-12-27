import type { GossipResponse, GossipTriggerMoment, LaptopBiodata } from '@/types/rishta';
import { sanitizeAuntyText } from '@/lib/safety';

interface RumourTemplate {
  moment: GossipTriggerMoment | 'any';
  topic: GossipResponse['topic'];
  intensity: GossipResponse['intensity'];
  build: (b: LaptopBiodata, partner?: LaptopBiodata, score?: number) => string;
}

const RUMOUR_TEMPLATES: RumourTemplate[] = [
  // post-biodata rumours
  {
    moment: 'post-biodata',
    topic: 'tabs',
    intensity: 'Mohalla Breaking News',
    build: (b) =>
      `Maine suna hai "${b.name}" ne 64 Chrome tabs khole hain aur ek bhi band karne se mana kar diya — bolta hai "baad mein padhunga" since 2024!`,
  },
  {
    moment: 'post-biodata',
    topic: 'battery',
    intensity: 'Hot Tea',
    build: (b) =>
      `Maine suna hai "${b.name}" ka charger ek minute hatane se hi yeh ${b.batteryLevel}% se seedha existential crisis mein chala jata hai.`,
  },
  {
    moment: 'post-biodata',
    topic: 'storage',
    intensity: 'Mohalla Breaking News',
    build: (b) =>
      `Maine suna hai "${b.name}" ke ${b.storageGb}GB storage mein 19 GB toh sirf "New Folder (7)" aur bhool chuke screenshots hain.`,
  },
  {
    moment: 'post-biodata',
    topic: 'updates',
    intensity: 'Hot Tea',
    build: (b) =>
      `Maine suna hai "${b.name}" ne pichhle 14 mahine se "Remind me tonight" click karke ${b.gotra} update ko ghost kar rakha hai!`,
  },
  {
    moment: 'post-biodata',
    topic: 'thermals',
    intensity: 'Hot Tea',
    build: (b) =>
      `Maine suna hai jab "${b.name}" pe 2 tabs aur ek PDF khulti hai, pados wale hostel ki mombatti apne aap pighalne lagti hai.`,
  },
  {
    moment: 'post-biodata',
    topic: 'charger',
    intensity: 'Mild Chai',
    build: (b) =>
      `Maine suna hai "${b.name}" sirf corner seat wali train ticket leta hai kyunki wall socket se alag hona isse bardasht nahi.`,
  },

  // post-kundli rumours
  {
    moment: 'post-kundli',
    topic: 'tabs',
    intensity: 'Mohalla Breaking News',
    build: (b, p, score) =>
      `Maine suna hai "${b.name}" aur "${p?.name ?? 'samne wale rishte'}" ka Milan ${score ?? 21}/36 aaya hai — ab dono milke 120 Chrome tabs sambhalenge!`,
  },
  {
    moment: 'post-kundli',
    topic: 'updates',
    intensity: 'Hot Tea',
    build: (b, p, score) =>
      `Maine suna hai kundli milan (${score ?? 18}/36) ke baad "${b.name}" ne chupke se apna gotra update restart pe daal diya — taaki "${p?.name ?? 'sasural wale'}" ko late na ho!`,
  },
  {
    moment: 'post-kundli',
    topic: 'charger',
    intensity: 'Mohalla Breaking News',
    build: (b, p) =>
      `Maine suna hai "${b.name}" aur "${p?.name ?? 'dusre laptop'}" ke beech ek hi charger cable share karne pe pehli shaadi se pehle chhoti behes ho chuki hai.`,
  },
  {
    moment: 'post-kundli',
    topic: 'thermals',
    intensity: 'Hot Tea',
    build: (b, p, score) =>
      `Maine suna hai pandit ji ne ${score ?? 19}/36 dekh ke dono ko free cooling pad aur 1 tube thermal paste bless karne ko kaha hai ("${b.name}" × "${p?.name ?? 'match'}").`,
  },
  {
    moment: 'post-kundli',
    topic: 'battery',
    intensity: 'Hot Tea',
    build: (b, p) =>
      `Maine suna hai "${p?.name ?? 'sasural wale'}" bol rahe hain ki vidaai ke waqt "${b.name}" ki battery kam se kam 80% charged honi chahiye — no excuses!`,
  },

  // manual / any rumours
  {
    moment: 'manual',
    topic: 'storage',
    intensity: 'Hot Tea',
    build: (b) =>
      `Maine suna hai "${b.name}" ka Recycle Bin itna bhara hua hai ki usmein 2022 ke lost assignments aur teen purani presentations rent de rahi hain.`,
  },
  {
    moment: 'manual',
    topic: 'thermals',
    intensity: 'Mohalla Breaking News',
    build: (b) =>
      `Maine suna hai "${b.name}" ka cooling fan raat ko itni tez chalta hai ki mohalle ke guard ko laga Bhopal airport se Indigo flight nikal rahi hai!`,
  },
  {
    moment: 'manual',
    topic: 'battery',
    intensity: 'Mild Chai',
    build: (b) =>
      `Maine suna hai "${b.name}" apni battery health percentage ko relative logon se chhupa ke rakhta hai — bas "plugged in, vibe check" bolta hai.`,
  },
  {
    moment: 'any',
    topic: 'updates',
    intensity: 'Mild Chai',
    build: (b) =>
      `Maine suna hai "${b.name}" ne raat 3 baje chupke se reboot kiya aur subah bole "kuch nahi hua, main toh so raha tha."`,
  },
  {
    moment: 'any',
    topic: 'charger',
    intensity: 'Hot Tea',
    build: (b) =>
      `Maine suna hai "${b.name}" ne shaadi ke gift registry mein sirf 3-metre braided cable aur ek non-bending adapter likha hai.`,
  },
  {
    moment: 'any',
    topic: 'tabs',
    intensity: 'Mild Chai',
    build: (b) =>
      `Maine suna hai "${b.name}" ke ${b.ramGb}GB RAM ne ek WhatsApp group banaya hai jiska naam hai "Please Close One Tab".`,
  },
  {
    moment: 'any',
    topic: 'storage',
    intensity: 'Mild Chai',
    build: (b) =>
      `Maine suna hai "${b.name}" ke Downloads folder mein aaj bhi "hackathon_pitch_final_FINAL_v9.pptx" zinda hai aur pension maang raha hai.`,
  },
];

let manualCounter = 0;

function pickIndex(biodata: LaptopBiodata, moment: GossipTriggerMoment, poolLen: number, partner?: LaptopBiodata, score?: number): number {
  const seedStr = `${biodata.name}|${moment}|${partner?.name ?? ''}|${score ?? 0}|${biodata.ramGb}|${biodata.batteryLevel}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 33 + seedStr.charCodeAt(i)) >>> 0;
  }
  const offset = moment === 'manual' ? manualCounter++ : 0;
  return (hash + offset) % poolLen;
}

export function buildFallbackGossip(
  biodata: LaptopBiodata,
  moment: GossipTriggerMoment,
  partner?: LaptopBiodata,
  score?: number,
): GossipResponse {
  const eligible = RUMOUR_TEMPLATES.filter((t) => t.moment === moment || t.moment === 'any');
  const pool = eligible.length > 0 ? eligible : RUMOUR_TEMPLATES;
  const chosen = pool[pickIndex(biodata, moment, pool.length, partner, score)];
  const rawRumour = chosen.build(biodata, partner, score);

  return {
    rumour: sanitizeAuntyText(rawRumour),
    intensity: chosen.intensity,
    topic: chosen.topic,
    source: 'fallback',
    provider: 'MohallaWhisper.dll (Local)',
  };
}
