import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Heart, Info, Sparkles } from 'lucide-react';
import { APP_META, NAV_ITEMS } from '@/lib/constants';
import { sfx } from '@/lib/audio';
import { KalashIcon } from '@/components/ui/SvgMotifs';

interface TopHeaderProps {
  onSummonGossip: () => void;
  hasBiodata: boolean;
  shortlistCount: number;
  onOpenAbout: () => void;
  gossipUnread: number;
  missionBadge?: ReactNode;
}

export function TopHeader({
  onSummonGossip,
  hasBiodata,
  shortlistCount,
  onOpenAbout,
  gossipUnread,
  missionBadge,
}: TopHeaderProps) {
  const { pathname } = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-maroon-deep via-maroon to-maroon-deep border-b-2 border-gold shadow-[0_6px_22px_rgba(12,0,5,0.48)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 h-14 sm:h-[60px] flex items-center justify-between gap-2 min-w-0">
        {/* Brand mark */}
        <Link
          to="/"
          onClick={() => sfx.playClick()}
          className="flex items-center gap-2 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm"
        >
          <span className="relative flex items-center justify-center w-9 h-9 rounded-sm bg-gradient-to-br from-gold-pale/20 to-maroon-deep border border-gold/80 shadow-inner group-hover:scale-105 transition-transform">
            <KalashIcon className="w-7 h-7" />
          </span>
          <div className="flex flex-col leading-none">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg sm:text-xl text-gold-foil tracking-wide whitespace-nowrap">
                {APP_META.name}
              </span>
              <span className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-exe tracking-wider bg-winteal text-cream border border-gold/60 rounded-[2px] leading-none">
                98 SP2
              </span>
            </div>
            <span className="hidden sm:block text-[10px] font-exe text-cream/80 tracking-[0.14em] uppercase whitespace-nowrap">
              Laptop Matrimony • Bhopal
            </span>
          </div>
        </Link>

        {/* Compact desktop navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-0.5 lg:gap-1.5 min-w-0"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            const showMatchesBadge = item.key === 'matches' && shortlistCount > 0;
            const showBiodataDot = item.key === 'biodata' && !hasBiodata;
            return (
              <Link
                key={item.key}
                to={item.path}
                onClick={() => sfx.playClick()}
                className={`relative px-2 lg:px-3 py-1.5 rounded-sm text-xs lg:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all flex items-center gap-1 lg:gap-1.5 ${
                  active
                    ? 'text-gold-pale bg-gold/15 border border-gold/60 shadow-[inset_0_-2px_0_#FFC83D]'
                    : 'text-cream/90 border border-transparent hover:text-gold-pale hover:bg-cream/5'
                }`}
              >
                <span className="lg:hidden">{item.shortLabel}</span>
                <span className="hidden lg:inline">{item.label}</span>
                {showBiodataDot && (
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full bg-rani animate-pulse"
                    title="Create your laptop biodata"
                  />
                )}
                {showMatchesBadge && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-rani text-cream text-[10px] font-bold leading-none shadow-sm">
                    <Heart className="w-2.5 h-2.5 fill-current" />
                    {shortlistCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right utility actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {missionBadge}

          {/* Compact shortlist pill on mobile */}
          {shortlistCount > 0 && (
            <Link
              to="/matches"
              onClick={() => sfx.playClick()}
              className="flex md:hidden items-center gap-1 px-2 py-1 rounded-full bg-rani/90 border border-gold/80 text-cream text-[11px] font-bold leading-none"
              aria-label={`${shortlistCount} shortlisted matches`}
            >
              <Heart className="w-3 h-3 fill-current" />
              <span>{shortlistCount}</span>
            </Link>
          )}

          {/* Padosi Aunty gossip bell */}
          <button
            type="button"
            onClick={() => {
              sfx.playGossipPop();
              onSummonGossip();
            }}
            aria-label="Summon Padosi Aunty gossip"
            title="Summon Padosi Aunty for Mohalla Gossip!"
            className={`relative h-9 px-2 sm:px-2.5 rounded-sm border border-gold/80 bg-maroon-soft hover:bg-maroon-glow text-gold-pale flex items-center gap-1.5 transition-all cursor-pointer active:translate-y-[1px] ${
              gossipUnread > 0 ? 'animate-wobble ring-1 ring-rani' : ''
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline text-xs font-semibold whitespace-nowrap">
              Gossip
            </span>
            {gossipUnread > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rani text-cream border border-gold-pale text-[10px] font-bold flex items-center justify-center leading-none shadow-md">
                {gossipUnread > 9 ? '9+' : gossipUnread}
              </span>
            )}
          </button>

          {/* About / Pitch Deck button */}
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onOpenAbout();
            }}
            aria-label="About Rishta.exe"
            title="About & Judge Pitch Deck"
            className="h-9 px-2 sm:px-2.5 rounded-sm border border-gold/60 bg-maroon-deep/70 hover:bg-gold/20 text-cream hover:text-gold-pale flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Info className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline text-xs font-semibold">About</span>
          </button>

          {/* Subtle festive spark indicator on widescreens */}
          <span
            className="hidden xl:inline-flex items-center justify-center text-gold/80"
            aria-hidden="true"
          >
            <Sparkles className="w-4 h-4" />
          </span>
        </div>
      </div>
    </header>
  );
}
