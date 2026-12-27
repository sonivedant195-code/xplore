import { useState } from 'react';
import {
  FileHeart,
  Flame,
  Compass,
  Scale,
  MessageCircleWarning,
  Zap,
  ArrowRight,
  Info,
  Sparkles,
  ScrollText,
  Users,
  Heart,
} from 'lucide-react';
import type { LaptopBiodata } from '@/types/rishta';
import { APP_META } from '@/lib/constants';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import { ProfileArt } from '@/components/ui/ProfileArt';
import {
  PaisleyCorner,
  ToranBanner,
  DiyaLamp,
  KalashIcon,
  ShubhLabhHeader,
  SparkleCluster,
} from '@/components/ui/SvgMotifs';

export interface HomeScreenProps {
  hasBiodata: boolean;
  userBiodata: LaptopBiodata | null;
  weddingsCount: number;
  onStartRishta: () => void;
  onOpenMatches: () => void;
  onOpenKundli: () => void;
  onOpenJudgeMatch: () => void;
  onOpenNegotiation: () => void;
  onSummonGossip: () => void;
  onOpenAbout: () => void;
}

const FEATURED_KEYWORDS = [
  'printer kumar',
  'router devi',
  'thinkpad uncle',
  'usb-c tiwari',
  'airpods didi',
];

const TICKER_ITEMS = [
  'BREAKING: 42,069 laptops still single',
  'Printer Kumar accepts 2 paper trays',
  "Sharma ji's MacBook got engaged at 100% battery",
  'xplore.exe Bhopal Special',
  'ThinkPad Uncle rejects USB-C rishtas',
  '64 open Chrome tabs considered Mangal Dosha',
];

const RASAMS = [
  {
    step: '01',
    title: 'Patrika Biodata',
    exe: 'BIODATA.EXE',
    desc: 'Auto-scan CPU, RAM & battery, pose in our golden webcam frame, pick gotra & flaws.',
    emoji: '📜',
  },
  {
    step: '02',
    title: 'Aunty Roast & Gossip',
    exe: 'AUNTY.DLL',
    desc: 'AI Sharmaji Aunty rates your specs out of 10 while Padosi Aunty leaks mohalla tea.',
    emoji: '🫖',
  },
  {
    step: '03',
    title: '36-Guna Kundli',
    exe: 'KUNDLI.EXE',
    desc: 'Match locally or live with a friend’s laptop via room code. 18+ gunas = Shaadi fix!',
    emoji: '🔮',
  },
  {
    step: '04',
    title: 'QR Card or BSOD',
    exe: 'COURT.EXE',
    desc: 'Survive dowry negotiation with Fufaji, print a QR wedding card — or crash in BSOD shame.',
    emoji: '💍',
  },
];

export function HomeScreen({
  hasBiodata,
  userBiodata,
  weddingsCount,
  onStartRishta,
  onOpenMatches,
  onOpenKundli,
  onOpenJudgeMatch,
  onOpenNegotiation,
  onSummonGossip,
  onOpenAbout,
}: HomeScreenProps) {
  const [heroEmblemFailed, setHeroEmblemFailed] = useState(false);
  const [auntyImgFailed, setAuntyImgFailed] = useState(false);

  const featuredProfiles = (() => {
    const picked = FEATURED_KEYWORDS.map((kw) =>
      MATCH_PROFILES.find((p) => p.name.toLowerCase().includes(kw)),
    ).filter((p): p is NonNullable<typeof p> => Boolean(p));

    if (picked.length >= 4) return picked;
    return MATCH_PROFILES.slice(0, 5);
  })();

  const fire = (fn: () => void) => {
    sfx.unlock();
    sfx.playClick();
    fn();
  };

  const quickLaunchApps = [
    {
      exe: 'BIODATA.EXE',
      label: 'Make Biodata',
      sub: 'Specs + Webcam',
      icon: <FileHeart className="w-6 h-6" />,
      bg: 'from-rani to-sindoor',
      onClick: onStartRishta,
    },
    {
      exe: 'MATCHES.EXE',
      label: 'Swipe Matches',
      sub: 'Hot Single Tech',
      icon: <Flame className="w-6 h-6" />,
      bg: 'from-marigold to-rani',
      onClick: onOpenMatches,
    },
    {
      exe: 'KUNDLI.EXE',
      label: 'Kundli Match',
      sub: '36-Guna Check',
      icon: <Compass className="w-6 h-6" />,
      bg: 'from-winteal-light to-winteal-dark',
      onClick: onOpenKundli,
    },
    {
      exe: 'COURT.EXE',
      label: 'Dowry Court',
      sub: 'Face Fufaji',
      icon: <Scale className="w-6 h-6" />,
      bg: 'from-amber-400 to-gold-antique',
      onClick: onOpenNegotiation,
    },
    {
      exe: 'GOSSIP.EXE',
      label: 'Padosi Gossip',
      sub: 'Mohalla Tea',
      icon: <MessageCircleWarning className="w-6 h-6" />,
      bg: 'from-purple-600 to-fuchsia-800',
      onClick: onSummonGossip,
    },
    {
      exe: 'JUDGE_MATCH.EXE',
      label: 'Judge Match',
      sub: 'Live 2-Device',
      icon: <Zap className="w-6 h-6" />,
      bg: 'from-win98-navy to-winteal',
      onClick: onOpenJudgeMatch,
    },
  ];

  const tickerText = TICKER_ITEMS.join('  •  ');

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-6 sm:space-y-8 overflow-x-clip">
      {/* Festive Marquee Ticker Ribbon */}
      <div
        className="w-full overflow-hidden rounded-full border-2 border-gold bg-maroon-deep shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
        aria-label="Breaking shaadi news ticker"
      >
        <div className="flex items-center">
          <div className="shrink-0 bg-gold text-maroon-deep font-exe text-sm sm:text-base px-3 py-1 font-bold tracking-wider border-r-2 border-maroon z-10">
            LIVE TEA
          </div>
          <div className="flex-1 overflow-hidden py-1">
            <div className="flex w-max animate-marquee hover:[animation-play-state:paused] whitespace-nowrap font-exe text-base sm:text-lg text-cream tracking-wide">
              <span className="pr-10">• {tickerText}</span>
              <span className="pr-10" aria-hidden="true">
                • {tickerText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Stage: Main Shadi Patrika + Peeking Sharmaji Aunty */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 items-center">
        {/* Ornate Cream Shadi Patrika Hero Card */}
        <section className="patrika-card patrika-grain rounded-2xl p-3 sm:p-5 overflow-hidden">
          <div className="patrika-inner-border rounded-xl px-4 sm:px-8 pt-3 pb-7 relative overflow-hidden">
            {/* 4 Paisley Corners */}
            <PaisleyCorner
              flip="tl"
              className="pointer-events-none absolute top-1.5 left-1.5 w-11 h-11 sm:w-14 sm:h-14 opacity-90"
            />
            <PaisleyCorner
              flip="tr"
              className="pointer-events-none absolute top-1.5 right-1.5 w-11 h-11 sm:w-14 sm:h-14 opacity-90"
            />
            <PaisleyCorner
              flip="bl"
              className="pointer-events-none absolute bottom-1.5 left-1.5 w-11 h-11 sm:w-14 sm:h-14 opacity-90"
            />
            <PaisleyCorner
              flip="br"
              className="pointer-events-none absolute bottom-1.5 right-1.5 w-11 h-11 sm:w-14 sm:h-14 opacity-90"
            />

            <div className="-mx-3 sm:-mx-6 mb-2">
              <ToranBanner className="w-full h-9 sm:h-10" />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center">
              <ShubhLabhHeader className="w-full max-w-md mb-1" />
              <p className="text-[11px] sm:text-xs font-bold tracking-[0.16em] text-sindoor uppercase mb-3">
                {APP_META.event}
              </p>

              {/* Hero Emblem flanked by Diyas on desktop */}
              <div className="flex items-center justify-center gap-4 sm:gap-8 mb-3">
                <div className="hidden sm:block w-11 h-11 opacity-95">
                  <DiyaLamp className="w-full h-full" />
                </div>

                <div className="relative">
                  <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1.5 bg-gradient-to-br from-gold-pale via-gold to-gold-antique shadow-[0_0_26px_rgba(255,200,61,0.5)]">
                    <div className="w-full h-full rounded-full overflow-hidden border-2 border-maroon bg-maroon-deep flex items-center justify-center">
                      {!heroEmblemFailed ? (
                        <img
                          src="/images/hero-emblem.jpg"
                          alt="Rishta.exe Golden Wedding Emblem"
                          onError={() => setHeroEmblemFailed(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-20 h-20 flex items-center justify-center">
                          <KalashIcon className="w-full h-full" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="pointer-events-none absolute -top-2 -right-3 w-9 h-9">
                    <SparkleCluster className="w-full h-full" />
                  </div>
                </div>

                <div className="hidden sm:block w-11 h-11 opacity-95">
                  <DiyaLamp className="w-full h-full" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-maroon text-gold font-exe text-sm tracking-widest border border-gold mb-2">
                <span>{APP_META.version}</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-maroon leading-[0.98] drop-shadow-[0_2px_0_rgba(255,200,61,0.85)]">
                {APP_META.name}
              </h1>

              <p className="font-aunty text-lg sm:text-2xl font-bold text-rani-deep mt-2 max-w-xl leading-snug">
                &ldquo;{APP_META.tagline}&rdquo;
              </p>

              <p className="text-sm sm:text-base text-maroon-deep/90 font-medium mt-1.5 max-w-lg leading-relaxed">
                {APP_META.pitch}
              </p>

              {/* Signature CTA Cluster */}
              <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => fire(onStartRishta)}
                  className="btn-shaadi animate-wobble w-full sm:w-auto min-h-[54px] px-8 py-3 rounded-2xl text-lg inline-flex items-center justify-center gap-2"
                >
                  <span>Find a rishta</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => fire(onOpenJudgeMatch)}
                  className="btn-gold w-full sm:w-auto min-h-[50px] px-5 py-2.5 rounded-xl text-sm sm:text-base inline-flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>Live Judge Match</span>
                </button>

                <button
                  type="button"
                  onClick={() => fire(onOpenMatches)}
                  className="btn-teal w-full sm:w-auto min-h-[50px] px-5 py-2.5 rounded-xl text-sm sm:text-base inline-flex items-center justify-center gap-2"
                >
                  <Flame className="w-4 h-4" />
                  <span>Swipe Matches</span>
                </button>
              </div>

              {/* Compact Stats Strip */}
              <div className="mt-6 pt-4 border-t border-dashed border-gold-antique/50 w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div>
                  <div className="font-display text-xl sm:text-2xl text-maroon leading-none">
                    42,069
                  </div>
                  <div className="font-exe text-xs sm:text-sm text-maroon/75 uppercase">
                    Laptops Single
                  </div>
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl text-rani-deep leading-none">
                    {weddingsCount}
                  </div>
                  <div className="font-exe text-xs sm:text-sm text-maroon/75 uppercase">
                    Shaadis Fixed
                  </div>
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl text-winteal-dark leading-none">
                    14
                  </div>
                  <div className="font-exe text-xs sm:text-sm text-maroon/75 uppercase">
                    Relatives Judging
                  </div>
                </div>
                <div>
                  <div className="font-display text-xl sm:text-2xl text-gold-antique leading-none">
                    36
                  </div>
                  <div className="font-exe text-xs sm:text-sm text-maroon/75 uppercase">
                    Gunas Max
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Animated Sharmaji Aunty Peeking Card */}
        <aside className="flex flex-col items-center lg:items-stretch">
          <div className="animate-peek w-full max-w-[300px]">
            {/* Kalam Speech Bubble */}
            <div className="relative bg-cream text-maroon-deep border-2 border-gold rounded-2xl px-4 py-3 mb-3 shadow-[0_10px_24px_rgba(0,0,0,0.4)]">
              <p className="font-aunty text-base sm:text-lg font-bold leading-snug text-center">
                &ldquo;Beta, laptop ki shaadi kab?&rdquo;
              </p>
              <p className="font-exe text-xs text-sindoor text-center mt-0.5 tracking-wide">
                — SHARMAJI AUNTY, CHIEF JUDGE
              </p>
              <div
                aria-hidden="true"
                className="w-4 h-4 bg-cream border-r-2 border-b-2 border-gold rotate-45 absolute -bottom-2.5 left-1/2 -translate-x-1/2"
              />
            </div>

            <Win98Window
              title="SHARMAJI_AUNTY.EXE"
              variant="maroon"
              badge="ONLINE"
              bodyClassName="p-2.5 space-y-2.5"
            >
              <div className="win98-inset overflow-hidden aspect-square bg-maroon-deep relative">
                {!auntyImgFailed ? (
                  <img
                    src="/images/sharmaji-aunty.jpg"
                    alt="Sharmaji Aunty peeking judgmentally"
                    onError={() => setAuntyImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-cream p-4 text-center">
                    <span className="text-5xl mb-2">🧐</span>
                    <span className="font-aunty text-sm">Aunty is adjusting her glasses...</span>
                  </div>
                )}
                <div className="absolute bottom-0 inset-x-0 bg-maroon/90 text-gold font-exe text-xs px-2 py-1 text-center tracking-wider">
                  STATUS: JUDGING YOUR CHROME TABS
                </div>
              </div>

              <button
                type="button"
                onClick={() => fire(onSummonGossip)}
                className="win98-button w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 text-maroon"
              >
                <MessageCircleWarning className="w-4 h-4 text-rani-deep" />
                <span>Summon Mohalla Tea</span>
              </button>
            </Win98Window>
          </div>
        </aside>
      </div>

      {/* Active Candidate Banner (when user already created biodata) */}
      {hasBiodata && userBiodata && (
        <section className="patrika-card patrika-grain rounded-2xl px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row items-center gap-4 border-gold">
          <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden border-2 border-gold shadow-md bg-maroon-deep">
            <ProfileArt
              photoDataUrl={userBiodata.photoDataUrl}
              profileKey={userBiodata.photoPreset}
              name={userBiodata.name}
              gotra={userBiodata.gotra}
              alt={userBiodata.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-700 text-cream font-exe text-xs tracking-wider mb-1">
              <Sparkles className="w-3 h-3" />
              <span>YOUR ACTIVE CANDIDATE</span>
            </div>
            <h2 className="font-display text-2xl text-maroon leading-tight truncate">
              {userBiodata.name}
            </h2>
            <p className="text-xs sm:text-sm text-maroon-deep/85">
              {userBiodata.gotra} Gotra • {userBiodata.cpuCores} Cores • {userBiodata.ramGb}GB RAM •{' '}
              {userBiodata.batteryLevel}% Battery
            </p>
          </div>

          <div className="flex flex-wrap justify-center sm:justify-end gap-2 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => fire(onStartRishta)}
              className="win98-button min-h-[44px] px-3.5 inline-flex items-center gap-1.5"
            >
              <ScrollText className="w-4 h-4" />
              <span>View Patrika</span>
            </button>
            <button
              type="button"
              onClick={() => fire(onOpenKundli)}
              className="btn-shaadi min-h-[44px] px-4 rounded-lg text-sm inline-flex items-center gap-1.5"
            >
              <Heart className="w-4 h-4" />
              <span>Match Kundli</span>
            </button>
          </div>
        </section>
      )}

      {/* Windows 98 Quick-Launch Desktop Icons Grid */}
      <section>
        <Win98Window
          title="C:\RISHTA\DESKTOP — Quick-Launch Programs"
          variant="teal"
          badge="6 apps"
          bodyClassName="p-3 sm:p-5 bg-[#006b6b]"
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2 w-full text-xs">
              <span className="font-exe text-sm text-neutral-800">
                Select an .EXE icon to begin auspicious ceremony
              </span>
              <button
                type="button"
                onClick={() => fire(onOpenAbout)}
                className="inline-flex items-center gap-1 font-exe text-sm text-win98-navy underline hover:text-rani-deep min-h-[32px]"
              >
                <Info className="w-3.5 h-3.5" />
                <span>About {APP_META.name} →</span>
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
            {quickLaunchApps.map((app) => (
              <button
                key={app.exe}
                type="button"
                onClick={() => fire(app.onClick)}
                className="group min-h-[112px] p-2.5 rounded-sm bg-black/15 hover:bg-win98-navy/85 border border-transparent hover:border-dotted hover:border-gold focus-visible:outline-dashed focus-visible:outline-gold transition-all flex flex-col items-center justify-center text-center gap-1.5"
              >
                <div
                  className={`w-12 h-12 rounded-lg bg-gradient-to-br ${app.bg} text-cream border-2 border-cream/90 shadow-[3px_3px_0_rgba(0,0,0,0.45)] flex items-center justify-center group-hover:scale-110 transition-transform`}
                >
                  {app.icon}
                </div>
                <span className="font-exe text-sm sm:text-base text-white leading-tight drop-shadow-[1px_1px_0_rgba(0,0,0,0.9)] break-all">
                  {app.exe}
                </span>
                <span className="text-[11px] font-semibold text-gold-pale leading-none">
                  {app.label}
                </span>
                <span className="text-[10px] text-cream/75 leading-none">{app.sub}</span>
              </button>
            ))}
          </div>
        </Win98Window>
      </section>

      {/* Featured Single Profiles Mini Horizontal Showcase Strip */}
      <section className="space-y-3 min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 font-exe text-sm tracking-widest uppercase text-gold">
              <Users className="w-4 h-4" />
              <span>Fresh Rishtas • Bhopal Edition</span>
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-cream leading-tight">
              Featured Single Profiles
            </h2>
          </div>
          <button
            type="button"
            onClick={() => fire(onOpenMatches)}
            className="btn-gold min-h-[44px] px-4 rounded-xl text-sm inline-flex items-center gap-1.5"
          >
            <span>View All &amp; Swipe</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex lg:grid lg:grid-cols-5 gap-3.5 overflow-x-auto pb-3 snap-x snap-mandatory -mx-3 px-3 sm:mx-0 sm:px-0">
          {featuredProfiles.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => fire(onOpenMatches)}
              className="snap-start shrink-0 w-[235px] sm:w-[250px] lg:w-auto text-left patrika-card patrika-grain rounded-2xl p-3 flex flex-col gap-2.5 hover:-translate-y-1 transition-transform group"
            >
              <OrnateFrame
                sticker={profile.frameSticker}
                label={profile.city}
                size="sm"
                className="mx-auto mt-1"
              >
                <div className="w-full h-full overflow-hidden bg-maroon-deep">
                  <ProfileArt
                    profileKey={profile.profileKey}
                    imageUrl={profile.imageUrl}
                    photoDataUrl={profile.photoDataUrl}
                    name={profile.name}
                    gotra={profile.gotra}
                    alt={profile.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </OrnateFrame>

              <div className="space-y-1 min-w-0 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg text-maroon leading-tight truncate">
                    {profile.name}
                  </h3>
                  <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-maroon text-gold">
                    {profile.gotra}
                  </span>
                </div>
                <p className="text-xs font-semibold text-winteal-dark truncate">
                  {profile.occupation}
                </p>
                <p className="font-exe text-xs text-maroon/75 truncate">
                  Package: {profile.salaryInCycles}
                </p>
                {profile.redFlags[0] && (
                  <p className="text-[11px] bg-rose-100 border border-sindoor/30 text-sindoor px-2 py-0.5 rounded-md truncate">
                    🚩 {profile.redFlags[0]}
                  </p>
                )}
                <p className="font-aunty text-xs text-maroon-deep/85 leading-snug line-clamp-2 mt-auto pt-1">
                  &ldquo;{profile.auntyOneLiner}&rdquo;
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* How Shaadi Works in 4 Rasams */}
      <section className="space-y-3">
        <div className="text-center sm:text-left">
          <span className="font-exe text-sm tracking-widest uppercase text-gold">
            Shubh Vivah Ceremony Guide
          </span>
          <h2 className="font-display text-2xl sm:text-3xl text-cream leading-tight">
            How Shaadi Works in 4 Rasams
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {RASAMS.map((rasam, idx) => (
            <div
              key={rasam.step}
              className="relative patrika-card patrika-grain rounded-2xl p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-maroon text-gold font-exe text-sm tracking-wider">
                  <span>RASAM {rasam.step}</span>
                </span>
                <span className="text-2xl" aria-hidden="true">
                  {rasam.emoji}
                </span>
              </div>
              <h3 className="font-display text-xl text-maroon leading-tight">{rasam.title}</h3>
              <p className="font-exe text-xs text-winteal-dark tracking-wider">{rasam.exe}</p>
              <p className="text-xs sm:text-sm text-maroon-deep/90 leading-relaxed">{rasam.desc}</p>

              {idx < RASAMS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-gold border-2 border-maroon text-maroon items-center justify-center shadow-md"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="text-center font-aunty text-sm sm:text-base text-gold-pale pt-2">
          {APP_META.closing} Built with excessive chai for {APP_META.event}.
        </p>
      </section>
    </div>
  );
}
