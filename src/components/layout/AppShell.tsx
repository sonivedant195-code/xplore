import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { AppSettings } from '@/types/rishta';
import { NAV_ITEMS } from '@/lib/constants';
import { MarigoldPetals } from '@/components/ui/MarigoldPetals';
import { ToranBanner } from '@/components/ui/SvgMotifs';
import { TopHeader } from '@/components/layout/TopHeader';
import { DesktopTaskbar } from '@/components/layout/DesktopTaskbar';
import { MobileDock } from '@/components/layout/MobileDock';

interface AppShellProps {
  children: ReactNode;
  settings: AppSettings;
  onToggleSetting: (key: keyof AppSettings) => void;
  hasBiodata: boolean;
  shortlistCount: number;
  gossipUnread: number;
  onSummonGossip: () => void;
  onOpenAbout: () => void;
  missionBadge?: ReactNode;
  petalBoost?: boolean;
  shake?: boolean;
}

export function AppShell({
  children,
  settings,
  onToggleSetting,
  hasBiodata,
  shortlistCount,
  gossipUnread,
  onSummonGossip,
  onOpenAbout,
  missionBadge,
  petalBoost = false,
  shake = false,
}: AppShellProps) {
  const { pathname } = useLocation();

  const petalsActive = settings.petalsEnabled && !settings.reducedMotion;
  const openWindows = NAV_ITEMS.map((item) => ({
    label: item.exe,
    path: item.path,
  }));

  return (
    <div
      className={`relative min-h-[100dvh] flex flex-col overflow-x-clip ${
        shake ? 'shake-dramatic' : ''
      }`}
    >
      {/* Ambient marigold petal canvas layer */}
      <MarigoldPetals
        active={petalsActive}
        density={petalBoost ? 'celebration' : 'light'}
      />

      {/* Sticky maroon & gold header */}
      <TopHeader
        onSummonGossip={onSummonGossip}
        hasBiodata={hasBiodata}
        shortlistCount={shortlistCount}
        onOpenAbout={onOpenAbout}
        gossipUnread={gossipUnread}
        missionBadge={missionBadge}
      />

      {/* Subtle festive toran garland beneath top bar */}
      <div className="relative z-10 w-full pointer-events-none select-none overflow-hidden -mt-[2px]">
        <ToranBanner className="w-full h-7 sm:h-9 opacity-90 drop-shadow-[0_3px_6px_rgba(20,0,8,0.45)]" />
      </div>

      {/* Main routed viewport */}
      <main className="relative z-10 flex-1 w-full pb-shell-safe">
        {children}
      </main>

      {/* Desktop Win98 bottom taskbar */}
      <DesktopTaskbar
        activeRoute={pathname}
        onSummonGossip={onSummonGossip}
        gossipUnread={gossipUnread}
        settings={settings}
        onToggleSetting={onToggleSetting}
        openWindows={openWindows}
        onOpenAbout={onOpenAbout}
      />

      {/* Mobile thumb-friendly bottom navigation dock */}
      <MobileDock
        shortlistCount={shortlistCount}
        onSummonGossip={onSummonGossip}
        gossipUnread={gossipUnread}
      />
    </div>
  );
}
