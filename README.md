# Rishta.exe

> **"Your laptop is 4 years old. Log kya kahenge?"**  
> *We find a life partner for your laptop, and an AI aunty rejects it.*  
> Built for **xplore.exe: Grand Theft Logic** (Bhopal).

A lovingly over-engineered **1990s Indian wedding card meets broken Windows 98 pop-up** matrimonial web app for laptops — responsive on **both mobile phones and desktop PCs**.

---

## Features Built (Zero Shortcuts)

1. **Home (`WELCOME.EXE`)** — Falling marigold petals canvas, wobbling rani-pink *"Find a rishta"* button, peeking **Sharmaji Aunty** (`"Beta, laptop ki shaadi kab?"`), Windows 98 desktop icons + taskbar (PC) and bottom navigation dock (mobile), marquee ticker, featured singles showcase, and quick-launch **Live Judge Match**.
2. **Biodata Maker & Shadi Patrika Card (`BIODATA.EXE`)** — Name, Gotra (OS), Form Factor, Age, Hobbies, Biggest Flaw, Expectations, plus live browser auto-fill (`hardwareConcurrency`, `deviceMemory`, `screen`, `getBattery()` with manual fallback for Firefox/Safari). Includes a **live webcam studio** inside an ornate golden shaadi frame, file upload, studio placeholder portraits, stickers (`garland`, `sehra`, `dupatta`, `shades`), **public-photo consent checkbox (unchecked by default!)**, 3D flip + *"Consulting 14 relatives..."* Win98 loader, and downloadable PNG biodata card.
3. **AI Aunty — Sharmaji Aunty** — Dramatic side slide-in roast card in handwritten `Kalam` font, calling `/api/roast` (Vercel serverless function with Gemini / Groq / OpenAI support + rich Hinglish fallback engine). Speaks aloud via Web Speech API (`speechSynthesis`) with Indian English/Hindi voice preference, live waveform equalizer, replay/mute/copy, and strict laptop-only safety rules (never comments on looks, religion, caste, skin colour, or gender).
4. **Padosi Aunty Gossip Pop-up (`MAINE_SUNA_HAI.EXE`)** — Windows 98 teal `#008080` interrupting pop-up triggered automatically after Biodata and after Kundli score (plus summonable anytime!). Typewriter reveal + distinct higher/faster `speechSynthesis` voice pitch & rate. Strictly machine-only rumours (battery, Chrome tabs, storage, updates, thermals, charger).
5. **Match Feed (`MATCHES.EXE`)** — Interactive drag-to-swipe deck (touch + mouse + keyboard `←` / `→` / `↑` / `Space`) with 3D card flip across **12 quirky Indian tech profiles** (*Printer Kumar*, *Router Devi*, *ThinkPad Uncle*, *USB-C Tiwari*, *AirPods Didi*, *Projector Pandey*, *Raspberry Pi Raju*, *Kindle Mishra*, *Bluetooth Babita*, *Powerbank Sharma*, *Mechanical Malhotra*, *Monitor Verma*). Includes filter bar, shortlist/reject drawer with undo, and live compatibility scores against your laptop.
6. **Kundli Matching (`KUNDLI.EXE`)** — Deterministic **36-Guna Ashtakoota Milan** tailored for laptops (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi) with funny Hinglish reasons & Dosha alerts. Three modes:
   - **Quick Match** (against any Match Feed profile)
   - **Two-Laptop Room** (6-char room code + scannable QR code — live Firebase sync when configured, transparent same-device `BroadcastChannel` + QR snapshot fallback otherwise!)
   - **Judge's Laptop Quick Entry** (20-second live demo mode for judges!)
   - Includes spinning golden chakra suspense reveal (`"36 mein se... 7"`).
7. **Family Negotiation (`COURT.EXE`)** — Unhinged 4-round interactive dowry courtroom with **Mama ji**, **Bua ji**, **Chacha ji**, and **Fufa ji** arguing over DDR5 RAM, 140W GaN chargers, NVMe SSDs, thermal paste, and extended warranty. Tracks Fufa ji's mood meter (hits 0% => walkout!), deal satisfaction, and prints agreed tech shagun straight onto the wedding card!
8. **Rishta Certificate, Shadi Patrika Card & Rejection BSOD** —
   - **≥ 18 Gunas**: Confetti + marigold shower + synthesized Web Audio **Shehnai & Dhol fanfare**, slamming **gold wax seal**, **two exportable high-DPI PNG designs** (`html-to-image`): *Official Rishta Certificate* and *Classic Shadi Patrika Card*, plus real scannable **QR code** (`qrcode.react`).
   - **< 18 Gunas**: Screen shake + slamming giant red **`REJECTED`** stamp + toggleable **Windows 98 Blue Screen of Death** (`"Humari taraf se na hai"`).
9. **Public Wedding Page (`/wedding/:id`)** — Works on page refresh via `vercel.json` rewrite! Loads couple from Firebase → `localStorage` → compact `?d=` QR payload fallback (so scanning a QR on any phone works even without Firebase!). Enforces strict privacy consent: webcam photos **never** appear publicly unless the consent checkbox was ticked. Includes interactive **Ashirwad / Blessings Wall** (digital petal shower, temple bell SFX, shagun gifts).
10. **Saved Albums (`ALBUMS.EXE`) & Pitch Deck (`README.TXT`)** — History of generated rishtas plus a built-in 7-slide pitch view for judges.
11. **Zero-Asset Web Audio Synthesizer** — Synthesized shehnai melody, dhol beat, Win98 chimes/error chords, stamp slam, wax seal press, typewriter ticks, camera shutter, temple bell, drumroll, and sad trombone — zero broken MP3 links!

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Everything works **100% out of the box** without any API keys or Firebase configuration!

### Run Tests & Production Build

```bash
npm test
npm run typecheck
npm run build
```

---

## Optional Environment Variables (Live AI + Cross-Device Sync)

Copy `.env.example` to `.env.local` (or set in Vercel Project Settings):

- **AI Serverless Functions (`/api/roast`, `/api/gossip`, `/api/negotiate`)** — set **any one** of:
  - `GEMINI_API_KEY` (default model: `gemini-2.0-flash`)
  - `GROQ_API_KEY` (default model: `llama-3.1-8b-instant`)
  - `OPENAI_API_KEY` (default model: `gpt-4o-mini`)
  - Keys stay strictly server-side inside Vercel serverless functions.
- **Firebase Realtime Database** (for live internet two-laptop sync & shared public guestbook):
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_DATABASE_URL`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_STORAGE_BUCKET`
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `VITE_FIREBASE_APP_ID`

---

## Deploying to Vercel

1. Push this repo to GitHub and import into Vercel (framework preset: **Vite**).
2. `vercel.json` automatically keeps `/api/*` routed to serverless functions and rewrites `/wedding/:id` (and all client routes) to `/index.html` so browser refresh always works.
3. Add optional env vars above in Vercel Settings → Environment Variables and redeploy.

---

*Shaadi fix. Bug nahi.*
