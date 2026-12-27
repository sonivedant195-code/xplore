import type { LaptopBiodata, NegotiationChoice, RelativeId, RelativeInfo } from '@/types/rishta';
import { sanitizeAuntyText } from '@/lib/safety';

export const RELATIVES: Record<RelativeId, RelativeInfo> = {
  mamaji: {
    id: 'mamaji',
    name: 'Mamaji (64GB RAM)',
    role: 'Head of Spec Verification & Sweets',
    emoji: '🧐',
    signatureLine: 'Mithai baad mein, pehle clock speed aur DDR generation batao!',
    accent: '#008080',
  },
  buaji: {
    id: 'buaji',
    name: 'Buaji (Thermal Inspector)',
    role: 'Chief Cooling & Fan-Noise Critic',
    emoji: '💅',
    signatureLine: 'Haan theek hai, par mere bete ke laptop ka hinge bilkul aawaz nahi karta!',
    accent: '#DB2777',
  },
  chachaji: {
    id: 'chachaji',
    name: 'Chachaji (Warranty Walle)',
    role: 'Legal Counsel, Bill & Adapter Desk',
    emoji: '📋',
    signatureLine: 'Original dibba, GST bill, aur 3-year warranty — warna sign nahi karunga!',
    accent: '#D97706',
  },
  fufaji: {
    id: 'fufaji',
    name: 'Fufaji (Chief Roothna Officer)',
    role: 'Supreme Veto Authority & Chai Judge',
    emoji: '😤',
    signatureLine: 'Mujhse bina pooche Windows Update kaise on kar diya? Main ghar ja raha hoon!',
    accent: '#991B1B',
  },
};

export const DOWRY_ITEMS: string[] = [
  '64GB DDR5 RAM',
  '140W GaN Fast Charger (Original Box)',
  '2TB Gen4 NVMe SSD',
  'RGB Mechanical Keyboard',
  'Arctic Thermal Paste Tube',
  '3-Year Extended Warranty',
  'Aluminium Cooling Pad',
  'Braided 3m USB-C Cable',
];

export function getRoundChoices(round: number, partner?: LaptopBiodata): NegotiationChoice[] {
  const partnerName = partner?.name ?? 'samdhi ji ka laptop';
  switch (round) {
    case 1:
      return [
        {
          id: 'r1-generous',
          label: 'Offer 64GB DDR5 RAM + sweet box',
          tone: 'generous',
          replyPreview: `Arre Mamaji, "${partnerName}" ke liye 64GB DDR5 RAM bilkul tayyar hai!`,
        },
        {
          id: 'r1-charming',
          label: 'Praise Mamaji’s Wi-Fi speed first',
          tone: 'charming',
          replyPreview: 'Mamaji, aapke ghar ka fiber plan toh Bhopal mein famous hai!',
        },
        {
          id: 'r1-bluff',
          label: 'Claim "already ordered from Nehru Place"',
          tone: 'bluff',
          replyPreview: 'Tension mat lo, courier tracking link kal subah aa jayega!',
        },
        {
          id: 'r1-bribe',
          label: 'Slide hot samosa + USB-C cable under table',
          tone: 'bribe',
          replyPreview: 'Ek 3m braided cable aur garam samosa — deal smooth ho jaye!',
        },
      ];
    case 2:
      return [
        {
          id: 'r2-generous',
          label: 'Promise Arctic Thermal Paste + Cooling Pad',
          tone: 'generous',
          replyPreview: 'Buaji, bilkul zero fan noise guarantee — Arctic paste aur cooling pad dono!',
        },
        {
          id: 'r2-charming',
          label: 'Compliment Buaji’s silent laptop hinge',
          tone: 'charming',
          replyPreview: 'Sach mein Buaji, aapke laptop ka thermal discipline hamare liye inspiration hai!',
        },
        {
          id: 'r2-bluff',
          label: 'Bluff "sound is just Dolby Turbo Boost"',
          tone: 'bluff',
          replyPreview: 'Woh Indigo jet aawaz nahi hai Buaji, special surround sound mode hai!',
        },
        {
          id: 'r2-bribe',
          label: 'Promise RGB Mechanical Keyboard for cousin',
          tone: 'bribe',
          replyPreview: 'Chhote bhai ke liye glowing mechanical keyboard pakka samjho!',
        },
      ];
    case 3:
      return [
        {
          id: 'r3-generous',
          label: 'Bundle 3-Year Warranty + Original 140W GaN Charger',
          tone: 'generous',
          replyPreview: 'Chachaji, original dibba, GST bill, aur 3-year warranty — sab ready hai!',
        },
        {
          id: 'r3-charming',
          label: 'Show neatly filed PDF receipts folder',
          tone: 'charming',
          replyPreview: 'Dekho Chachaji, ek ek serial number folder mein date-wise rakha hai!',
        },
        {
          id: 'r3-bluff',
          label: 'Say "cloud backup covers hardware damage too"',
          tone: 'bluff',
          replyPreview: 'Chachaji, Google Drive sab sambhal lega, paper bill ki kya zaroorat?',
        },
        {
          id: 'r3-bribe',
          label: 'Slip in a 2TB Gen4 NVMe SSD gift',
          tone: 'bribe',
          replyPreview: 'Ek 2TB Gen4 SSD aapke Desktop ke liye side mein rakh diya hai!',
        },
      ];
    default:
      return [
        {
          id: 'r4-generous',
          label: 'Give Fufaji first seat near wall socket + full shagun',
          tone: 'generous',
          replyPreview: 'Fufaji, mandap ki VIP charging seat aur poora tech shagun aapka!',
        },
        {
          id: 'r4-charming',
          label: 'Ask Fufaji to press the ceremonial Restart button',
          tone: 'charming',
          replyPreview: 'Fufaji, aapke shubh haathon se hi pehla boot aur mithai hogi!',
        },
        {
          id: 'r4-bluff',
          label: 'Say "Fufaji, Linux doesn’t need your approval"',
          tone: 'bluff',
          replyPreview: 'Hum open-source shaadi kar rahe hain, veto option disabled hai!',
        },
        {
          id: 'r4-bribe',
          label: 'Bribe with 140W GaN Charger + Masala Chai',
          tone: 'bribe',
          replyPreview: 'Ek garam masala chai aur 140W GaN brick — maan jaiye Fufaji!',
        },
      ];
  }
}

const ROUND_SPEAKERS: Record<number, RelativeId> = {
  1: 'mamaji',
  2: 'buaji',
  3: 'chachaji',
  4: 'fufaji',
};

const ROUND_DEFAULT_ITEMS: Record<number, string[]> = {
  1: ['64GB DDR5 RAM', 'Braided 3m USB-C Cable'],
  2: ['Arctic Thermal Paste Tube', 'Aluminium Cooling Pad', 'RGB Mechanical Keyboard'],
  3: ['3-Year Extended Warranty', '2TB Gen4 NVMe SSD', '140W GaN Fast Charger (Original Box)'],
  4: ['140W GaN Fast Charger (Original Box)', 'Braided 3m USB-C Cable', '64GB DDR5 RAM'],
};

export function buildFallbackNegotiationReply(params: {
  round: number;
  choice: NegotiationChoice;
  customText?: string;
  partnerA: LaptopBiodata;
  partnerB: LaptopBiodata;
  fufaMood: number;
  dealScore: number;
}): {
  relativeId: RelativeId;
  text: string;
  moodDelta: number;
  dealDelta: number;
  grantedItem?: string;
} {
  const { round, choice, customText, partnerA, partnerB, fufaMood } = params;
  const relativeId: RelativeId = ROUND_SPEAKERS[round] ?? 'fufaji';
  const items = ROUND_DEFAULT_ITEMS[round] ?? DOWRY_ITEMS;

  let moodDelta = 0;
  let dealDelta = 0;
  let grantedItem: string | undefined;
  let text = '';

  const customSuffix =
    customText && customText.trim().length > 0
      ? ` Aur haan, "${customText.trim().slice(0, 60)}" wali baat note kar li — `
      : ' ';

  if (choice.tone === 'generous') {
    moodDelta = 14;
    dealDelta = 24;
    grantedItem = items[0];
    if (relativeId === 'mamaji') {
      text = `Wah beta! "${partnerA.name}" aur "${partnerB.name}" ke liye ${grantedItem} sun ke dil khush ho gaya!${customSuffix}Mithai lao bhai, spec sheet pass hai!`;
    } else if (relativeId === 'buaji') {
      text = `Chalo, kam se kam kisi ne meri thermal paste wali baat maani! ${grantedItem} lock karo.${customSuffix}Cooling achhi rahi toh shaadi mein full naach hoga.`;
    } else if (relativeId === 'chachaji') {
      text = `Sign kar diya maine file pe! ${grantedItem} aur GST bill ke saath koi dispute nahi bachta.${customSuffix}Ab sirf Fufaji ko manana baki hai.`;
    } else {
      text = `Hmph... theek hai! VIP socket seat aur ${grantedItem} dekh ke mera gussa 12% kam hua.${customSuffix}Chalo shubh vivah fix karo, par chai adrak wali chahiye!`;
    }
  } else if (choice.tone === 'charming') {
    moodDelta = 10;
    dealDelta = 15;
    grantedItem = round % 2 === 0 ? items[1] : undefined;
    if (relativeId === 'mamaji') {
      text = `Arre waah, zabaan mein SSD se zyada speed hai!${customSuffix}Theek hai, mere fiber plan ki tareef ki toh chhota concession de raha hoon.`;
    } else if (relativeId === 'buaji') {
      text = `Haan haan, maska toh achha lagate ho!${customSuffix}Chalo fan noise thoda maaf kiya — par ek ${items[0]} ready rakhna.`;
    } else if (relativeId === 'chachaji') {
      text = `Folder date-wise rakha hai? Aaj kal ke bacchon mein itna discipline kam dikhta hai!${customSuffix}File aage badha di maine.`;
    } else {
      text = `Oho, mere haath se pehla Reboot?${customSuffix}${fufaMood < 35 ? 'Pehle kyun nahi bola! Chalo mood bach gaya.' : 'Shabash, sanskaar BIOS mein installed lagte hain!'}`;
    }
  } else if (choice.tone === 'bribe') {
    moodDelta = 6;
    dealDelta = 19;
    grantedItem = items[items.length - 1];
    if (relativeId === 'mamaji') {
      text = `Shh... sabke saamne samosa aur ${grantedItem} mat ghumao!${customSuffix}Chalo Mamaji khush, spec check mein 2 extra marks!`;
    } else if (relativeId === 'buaji') {
      text = `Chhote ke liye ${grantedItem}? Arre beta, pehle bolte toh aise kyun behes karti!${customSuffix}Green flag mil gaya!`;
    } else if (relativeId === 'chachaji') {
      text = `Ahem... main rishwat nahi leta, yeh toh "shagun storage upgrade" (${grantedItem}) hai!${customSuffix}Chalo stamp maar diya.`;
    } else {
      text = `Garam masala chai aur ${grantedItem}?! Hmph... Fufaji bikte nahi, bas thoda soften ho jaate hain.${customSuffix}Laao ek cup aur!`;
    }
  } else {
    // bluff
    moodDelta = relativeId === 'fufaji' ? -30 : -18;
    dealDelta = -10;
    if (relativeId === 'mamaji') {
      text = `Nehru Place ka courier tracking link abhi WhatsApp pe dikhao!${customSuffix}Itna aasaan nahi hai Mamaji ko overclock karna.`;
    } else if (relativeId === 'buaji') {
      text = `Dolby Turbo Boost?! Mujhe bewakoof samjha hai kya?${customSuffix}Woh literally cooling fan ki cheekh hai, thermal paste badlo!`;
    } else if (relativeId === 'chachaji') {
      text = `Cloud backup hardware toota hua hinge jod dega kya?!${customSuffix}Chachaji bill maangte hain, bahaane nahi!`;
    } else {
      text = `KAUNSI SHAADI?! Open-source bol ke Fufaji ko side karoge?${customSuffix}Main apna charger nikaal raha hoon — mana lo warna walkout!`;
    }
  }

  return {
    relativeId,
    text: sanitizeAuntyText(text),
    moodDelta,
    dealDelta,
    grantedItem,
  };
}
