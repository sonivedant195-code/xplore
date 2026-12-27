import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Flower2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import type { AppSettings } from '@/types/rishta';
import { sfx } from '@/lib/audio';
import { KalashIcon } from '@/components/ui/SvgMotifs';
import { StartMenu } from '@/components/layout/StartMenu';

interface DesktopTaskbarProps {
  activeRoute: string;
  onSummonGossip: () => void;
  gossipUnread: number;
  settings: AppSettings;
  onToggleSetting: (key: keyof AppSettings) => void;
  openWindows: { label: string; path: string }[];
  onOpenAbout: () => void;
}

function formatTrayClock(date: Date): string {
  try {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, '0');
    const suffix = h >= 12 ? 'PM' : 'AM';
    return `${h % 12 || 12}:${m} ${suffix}`;
  }
}

export function DesktopTaskbar({
  activeRoute,
  onSummonGossip,
  gossipUnread,
  settings,
  onToggleSetting,
  openWindows,
  onOpenAbout,
}: DesktopTaskbarProps) {
  const [startOpen, setStartOpen] = useState(false);
  const [clockText, setClockText] = useState(() => formatTrayClock(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(formatTrayClock(new Date()));
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <StartMenu
        open={startOpen}
        onClose={() => setStartOpen(false)}
        onSummonGossip={onSummonGossip}
        onOpenAbout={onOpenAbout}
        settings={settings}
        onToggleSetting={onToggleSetting}
      />

      <footer
        aria-label="Windows 98 Taskbar"
        className="hidden md:flex fixed bottom-0 left-0 right-0 z-40 h-[42px] bg-win98-face border-t-2 border-t-white shadow-[0_-1px_0_#DFDFDF,0_-3px_14px_rgba(0,0,0,0.4)] px-1.5 items-center justify-between gap-2 select-none"
      >
        {/* Left: Start button + divider + open window pills */}
        <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setStartOpen((prev) => !prev);
            }}
            aria-expanded={startOpen}
            aria-haspopup="menu"
            className={`h-[30px] px-2.5 flex items-center gap-1.5 text-[#111111] font-bold text-xs cursor-pointer shrink-0 ${
              startOpen
                ? 'bg-[#B0B0B0] shadow-win98-pressed'
                : 'bg-win98-face shadow-win98 hover:bg-[#CBCBCB]'
            }`}
          >
            <KalashIcon className="w-4 h-4 shrink-0" />
            <span className="font-body tracking-tight">Start</span>
          </button>

          {/* Raised divider handle */}
          <span className="w-[2px] h-6 bg-[#808080] border-r border-white shrink-0" />

          {/* Open window tabs */}
          <div className="flex items-center gap-1 min-w-0 overflow-hidden">
            {openWindows.map((win) => {
              const active =
                win.path === '/'
                  ? activeRoute === '/'
                  : activeRoute.startsWith(win.path);
              return (
                <Link
                  key={win.path}
                  to={win.path}
                  onClick={() => sfx.playClick()}
                  className={`h-[28px] px-2.5 max-w-[165px] flex items-center gap-1.5 font-exe text-sm tracking-wide truncate transition-colors ${
                    active
                      ? 'bg-[#D6D6D6] text-maroon-deep font-bold shadow-win98-pressed border border-[#808080]/30'
                      : 'bg-win98-face text-[#111111] shadow-win98 hover:bg-[#CACACA]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-[1px] shrink-0 ${
                      active ? 'bg-rani' : 'bg-winteal'
                    }`}
                  />
                  <span className="truncate">{win.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Classic sunken System Tray */}
        <div className="win98-inset !bg-[#C0C0C0] h-[30px] px-2 flex items-center gap-2 shrink-0 text-[#111111]">
          <button
            type="button"
            onClick={() => {
              onToggleSetting('sfxEnabled');
              sfx.playClick();
            }}
            title={settings.sfxEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            aria-label={settings.sfxEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            className="hover:text-maroon cursor-pointer p-0.5"
          >
            {settings.sfxEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#666666]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onToggleSetting('voiceEnabled');
            }}
            title={settings.voiceEnabled ? 'Disable Aunty Voice' : 'Enable Aunty Voice'}
            aria-label={settings.voiceEnabled ? 'Disable Aunty Voice' : 'Enable Aunty Voice'}
            className="hover:text-maroon cursor-pointer p-0.5"
          >
            {settings.voiceEnabled ? (
              <Mic className="w-4 h-4 text-winteal" />
            ) : (
              <MicOff className="w-4 h-4 text-[#666666]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onToggleSetting('petalsEnabled');
            }}
            title={settings.petalsEnabled ? 'Hide Marigold Petals' : 'Show Marigold Petals'}
            aria-label={settings.petalsEnabled ? 'Hide Marigold Petals' : 'Show Marigold Petals'}
            className="hover:text-marigold-deep cursor-pointer p-0.5"
          >
            <Flower2
              className={`w-4 h-4 ${
                settings.petalsEnabled ? 'text-marigold-deep' : 'text-[#666666]'
              }`}
            />
          </button>

          {/* Blinking Padosi gossip tray icon */}
          <button
            type="button"
            onClick={() => {
              sfx.playGossipPop();
              onSummonGossip();
            }}
            title="Padosi Aunty Gossip Alert!"
            aria-label="Summon Padosi Aunty Gossip"
            className={`relative hover:text-rani cursor-pointer p-0.5 ${
              gossipUnread > 0 ? 'text-rani animate-pulse' : 'text-maroon'
            }`}
          >
            <Bell className="w-4 h-4" />
            {gossipUnread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rani border border-white" />
            )}
          </button>

          <span className="w-[1px] h-4 bg-[#808080]" />

          <span
            className="font-exe text-sm leading-none tracking-wide text-[#111111] whitespace-nowrap min-w-[58px] text-right"
            title="Local / IST Time"
          >
            {clockText}
          </span>
        </div>
      </footer>
    </>
  );
}
