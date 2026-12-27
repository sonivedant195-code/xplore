import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Home,
  LayoutGrid,
  Lock,
  Presentation,
  ShieldCheck,
  Sparkles,
  UserPlus,
  HeartHandshake,
} from 'lucide-react';
import { APP_META } from '@/lib/constants';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';
import { KalashIcon } from '@/components/ui/SvgMotifs';
import { WaxSeal } from '@/components/ui/WaxSeal';

export interface AboutScreenProps {
  onGoHome: () => void;
  onStartBiodata: () => void;
  onOpenKundli: () => void;
}

interface PitchSlide {
  num: string;
  tag: string;
  title: string;
  subtitle: string;
  bullets: string[];
  highlight: string;
}

const PITCH_SLIDES: PitchSlide[] = [
  {
    num: '01',
    tag: 'TITLE',
    title: 'Rishta.exe',
    subtitle: 'Your laptop is 4 years old. Log kya kahenge?',
    bullets: [
      'A 1990s Indian Shadi Patrika meets Windows 98 matrimonial matchmaking — built exclusively for your laptop.',
      `Created for ${APP_META.event}.`,
      'Live hardware reading, AI aunty judgment, 36-Guna kundli matching, courtroom dowry talks & shareable QR wedding pages.',
    ],
    highlight: APP_META.pitch,
  },
  {
    num: '02',
    tag: 'THE PROBLEM',
    title: 'Lonely Laptops Everywhere',
    subtitle: 'Millions of machines carry 64 Chrome tabs alone.',
    bullets: [
      'No emotional support when Windows Update restarts during a deadline.',
      'Constant comparisons to Sharma ji’s brand-new M4 MacBook.',
      'Zero family-approved venues for peripherals, dual-boots, or aging chargers to settle down.',
    ],
    highlight: 'Single laptop = critical RAM sadness + mohalla gossip.',
  },
  {
    num: '03',
    tag: 'THE SOLUTION',
    title: 'Silicon Parivaar Matchmaking',
    subtitle: 'We find a life partner for your laptop, and an AI aunty rejects it.',
    bullets: [
      'Auto-detects CPU cores, RAM, screen size & battery level straight from the browser (with manual fallbacks).',
      'Transforms dry system specs into dramatic Shadi Biodata cards with OS Gotras & red flags.',
      'Delivers museum-grade wax-sealed PNG certificates and live QR wedding guestbooks.',
    ],
    highlight: 'Turning hackathon tech into pure Indian family comedy.',
  },
  {
    num: '04',
    tag: 'HOW IT WORKS',
    title: '4 Steps From Single to Shagun',
    subtitle: 'Zero sign-up required. Instant demo flow on mobile or desktop.',
    bullets: [
      '1. BIODATA.EXE — Read hardware specs, choose your gotra, hobbies, flaws & optional webcam photo.',
      '2. MATCHES.EXE — Swipe through hilarious eligible laptops & gadgets curated by Aunties.',
      '3. KUNDLI.EXE — Calculate 36 Ashtakoota Gunas solo, against a judge, or live via room code!',
      '4. COURT.EXE & RESULT — Negotiate dowry with Fufa ji, download PNG Patrika, & open the Ashirwad Wall.',
    ],
    highlight: 'Complete end-to-end story in under 90 seconds.',
  },
  {
    num: '05',
    tag: 'WHY IT IS ABSURD',
    title: 'Live Judge Match Demo',
    subtitle: 'Hand the laptop to a judge. Let SharmajiAunty.dll judge their RAM.',
    bullets: [
      'Open Kundli Matcher and pair two real laptops in the room using a live shareable room code — or manual Judge Mode.',
      'Watch the authentic 36-Guna meter crash straight into a Windows 98 Blue Screen of Death (RISHTA_NOT_FOUND) if scores fall under 18!',
      'Override the Aunty anyway for a rebellious Court Marriage certificate with full QR guestbook.',
    ],
    highlight: 'Best experienced live on stage with audio SFX turned ON!',
  },
  {
    num: '06',
    tag: 'TECH STACK',
    title: 'Serious Engineering, Silly Premise',
    subtitle: 'Resilient offline-first architecture built for live demo reliability.',
    bullets: [
      'Frontend: React 18, TypeScript (strict), Vite, Tailwind CSS, Framer Motion, Lucide Icons.',
      'Exports & FX: html-to-image (2× PNG), qrcode.react (inline SVG QR), canvas-confetti, Web Audio API SFX.',
      'Sync & Sharing: Firebase Realtime Database live Ashirwad Wall + serverless base64 ?d= URL payloads + BroadcastChannel & localStorage fallback.',
      'AI Layer: Aunty Roast & Padosi Rumour API endpoints with instant deterministic fallback engine.',
    ],
    highlight: 'Zero broken demos — every feature degrades gracefully without Wi-Fi or API keys.',
  },
  {
    num: '07',
    tag: 'CLOSING',
    title: 'Shaadi fix. Bug nahi.',
    subtitle: 'Built with chai, CSS bevels, and 14 opinionated relatives in Bhopal.',
    bullets: [
      'Fully responsive from 390px mobile to 1440px widescreen projector.',
      'Privacy-first photo consent guard on every public QR link.',
      'Ready for judges to scan, bless the couple, and download their own certificate!',
    ],
    highlight: 'Thank you for visiting Rishta.exe — please collect your shagun envelope!',
  },
];

export function AboutScreen({
  onGoHome,
  onStartBiodata,
  onOpenKundli,
}: AboutScreenProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [viewAll, setViewAll] = useState(false);

  const slide = PITCH_SLIDES[slideIndex];

  const handlePrev = () => {
    sfx.playClick();
    setSlideIndex((prev) => (prev === 0 ? PITCH_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    sfx.playClick();
    setSlideIndex((prev) => (prev === PITCH_SLIDES.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
      <Win98Window
        title="PITCH_DECK.EXE — README.TXT (For Judges)"
        variant="maroon"
        badge="7 SLIDES"
        className="w-full"
        bodyClassName="p-3 sm:p-5 space-y-5"
      >
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#808080]/50 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-exe text-[#008080] tracking-wider uppercase">
              <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{APP_META.event}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl text-[#5B0A1E] leading-tight">
              About &amp; Hackathon Pitch Deck
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setViewAll((v) => !v);
            }}
            className="win98-button inline-flex items-center justify-center gap-1.5 px-3.5 py-2 self-start sm:self-auto"
          >
            <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{viewAll ? 'Carousel View' : 'View All 7 Slides'}</span>
          </button>
        </div>

        {/* Slide Carousel OR All 7 Grid */}
        {!viewAll ? (
          <div className="space-y-4">
            {/* Slide Selector Dots/Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {PITCH_SLIDES.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSlideIndex(idx);
                  }}
                  className={`px-2.5 py-1 text-[11px] font-exe rounded-sm border transition-colors ${
                    idx === slideIndex
                      ? 'bg-[#5B0A1E] text-[#FFC83D] border-[#FFC83D]'
                      : 'bg-[#DFDFDF] text-[#222] border-[#808080] hover:bg-white'
                  }`}
                >
                  {s.num} {s.tag}
                </button>
              ))}
            </div>

            {/* Active Slide Card */}
            <article className="patrika-card patrika-grain rounded-sm p-3 sm:p-4">
              <div className="patrika-inner-border p-5 sm:p-8 space-y-5 min-h-[300px] flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#5B0A1E] text-[#FFC83D] border border-[#FFC83D] px-3 py-0.5 text-[11px] font-exe tracking-widest">
                      SLIDE {slide.num} / 07 • {slide.tag}
                    </span>
                    {slideIndex === 6 ? (
                      <WaxSeal label="SHIP" sublabel="IT NOW" animated={false} size="sm" />
                    ) : (
                      <KalashIcon className="w-8 h-8" />
                    )}
                  </div>

                  <div>
                    <h2 className="font-display text-3xl sm:text-5xl text-[#5B0A1E] leading-tight">
                      {slide.title}
                    </h2>
                    <p className="font-aunty text-base sm:text-xl text-[#9E6E0B] mt-1">
                      {slide.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2">
                    {slide.bullets.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm sm:text-base text-[#3D0513] leading-relaxed"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#FF2E88] mt-2 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#5B0A1E] text-[#FFC83D] border-2 border-[#FFC83D] rounded-sm px-4 py-2.5 text-xs sm:text-sm font-semibold text-center">
                  {slide.highlight}
                </div>
              </div>
            </article>

            {/* Prev / Next Controls */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrev}
                className="win98-button inline-flex items-center gap-1.5 px-4 py-2"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <span className="font-exe text-lg text-[#5B0A1E]">
                {slideIndex + 1} / {PITCH_SLIDES.length}
              </span>

              <button
                type="button"
                onClick={handleNext}
                className="btn-gold rounded-sm inline-flex items-center gap-1.5 px-4 py-2 text-sm"
              >
                <span>Next Slide</span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PITCH_SLIDES.map((s, idx) => (
              <article
                key={s.num}
                className="patrika-card rounded-sm p-4 space-y-2.5 flex flex-col justify-between cursor-pointer hover:ring-2 hover:ring-[#FF2E88]"
                onClick={() => {
                  sfx.playClick();
                  setSlideIndex(idx);
                  setViewAll(false);
                }}
              >
                <div className="space-y-2">
                  <span className="inline-block font-exe text-xs bg-[#5B0A1E] text-[#FFC83D] px-2 py-0.5 rounded-sm">
                    SLIDE {s.num} • {s.tag}
                  </span>
                  <h3 className="font-display text-2xl text-[#5B0A1E] leading-tight">
                    {s.title}
                  </h3>
                  <p className="font-aunty text-sm text-[#7A142D]">{s.subtitle}</p>
                  <ul className="space-y-1.5 text-xs text-[#3D0513]">
                    {s.bullets.map((b, bi) => (
                      <li key={bi} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF2E88] mt-1.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-[11px] font-bold text-[#9E6E0B] pt-2 border-t border-dashed border-[#D99B16]/60">
                  {s.highlight}
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Privacy & Safety Commitment */}
        <section className="win98-inset bg-[#FFF9EE] p-4 sm:p-5 space-y-3 border-l-4 border-[#008080]">
          <h3 className="font-display text-xl sm:text-2xl text-[#005757] flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#008080] shrink-0" aria-hidden="true" />
            <span>Privacy &amp; Safety Commitment</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-[#222]">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#008080] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>Consent-First Photos:</strong> Webcam and uploaded photos are strictly{' '}
                <em>unchecked by default</em>. Public QR pages always strip unconsented photos.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Cpu className="w-4 h-4 text-[#008080] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>Read-Only Specs:</strong> Uses standard browser hardware hints only (with manual overrides) — no tracking or invasive fingerprinting.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#008080] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>Safe Offline Fallbacks:</strong> Runs smoothly even without external API keys or Firebase credentials, storing wedding albums locally.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Links Bar */}
        <div className="pt-2 border-t border-[#808080]/50 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onGoHome();
            }}
            className="win98-button inline-flex items-center gap-1.5 px-4 py-2"
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onStartBiodata();
            }}
            className="btn-gold rounded-sm inline-flex items-center gap-1.5 px-4 py-2 text-sm"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Start Laptop Biodata</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onOpenKundli();
            }}
            className="btn-shaadi rounded-sm inline-flex items-center gap-1.5 px-5 py-2 text-sm"
          >
            <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Try Live Judge Kundli Match</span>
          </button>
        </div>
      </Win98Window>
    </section>
  );
}

export default AboutScreen;
