import { Link, useLocation } from 'react-router-dom';
import { Bell, FileText, Gavel, Heart, Home, ScrollText } from 'lucide-react';
import { sfx } from '@/lib/audio';

interface MobileDockProps {
  shortlistCount: number;
  onSummonGossip: () => void;
  gossipUnread: number;
}

const CORE_TABS = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Biodata', path: '/biodata', icon: FileText },
  { label: 'Swipe', path: '/matches', icon: Heart },
  { label: 'Kundli', path: '/kundli', icon: ScrollText },
  { label: 'Family', path: '/negotiation', icon: Gavel },
] as const;

export function MobileDock({
  shortlistCount,
  onSummonGossip,
  gossipUnread,
}: MobileDockProps) {
  const { pathname } = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="flex md:hidden fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-maroon-deep via-maroon to-maroon-soft border-t-2 border-gold shadow-[0_-6px_24px_rgba(12,0,5,0.6)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="w-full h-[64px] px-1 flex items-center justify-around">
        {CORE_TABS.map((tab) => {
          const active = isActive(tab.path);
          const Icon = tab.icon;
          const isSwipe = tab.path === '/matches';

          return (
            <Link
              key={tab.path}
              to={tab.path}
              onClick={() => sfx.playClick()}
              className={`relative flex-1 min-w-0 min-h-[48px] mx-0.5 px-1 rounded-md flex flex-col items-center justify-center gap-0.5 transition-all ${
                active
                  ? 'text-gold-pale bg-gold/15 border border-gold/60'
                  : 'text-cream/85 border border-transparent active:bg-cream/10'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className={`w-5 h-5 ${active ? 'scale-105' : ''}`} />
                {isSwipe && shortlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-rani text-cream border border-gold-pale text-[9px] font-bold flex items-center justify-center leading-none">
                    {shortlistCount > 9 ? '9+' : shortlistCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold tracking-tight leading-none truncate">
                {tab.label}
              </span>
              {active && (
                <span className="absolute bottom-1 w-5 h-[2px] rounded-full bg-gold" />
              )}
            </Link>
          );
        })}

        {/* Compact thumb-friendly gossip trigger */}
        <button
          type="button"
          onClick={() => {
            sfx.playGossipPop();
            onSummonGossip();
          }}
          aria-label="Summon Padosi Aunty gossip"
          className={`relative min-w-[46px] min-h-[48px] mx-0.5 px-1.5 rounded-md flex flex-col items-center justify-center gap-0.5 text-gold-pale border border-gold/40 bg-maroon-deep/60 active:bg-rani/40 cursor-pointer ${
            gossipUnread > 0 ? 'ring-1 ring-rani' : ''
          }`}
        >
          <div className="relative flex items-center justify-center">
            <Bell className={`w-4 h-4 ${gossipUnread > 0 ? 'animate-wobble text-rani' : ''}`} />
            {gossipUnread > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-rani text-cream text-[9px] font-bold flex items-center justify-center leading-none">
                {gossipUnread > 9 ? '9+' : gossipUnread}
              </span>
            )}
          </div>
          <span className="text-[9px] font-exe tracking-wide leading-none uppercase">Tea</span>
        </button>
      </div>
    </nav>
  );
}
