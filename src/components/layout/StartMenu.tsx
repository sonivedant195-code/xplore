import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Flower2,
  Gavel,
  Heart,
  Home,
  Images,
  Info,
  MessageCircleWarning,
  Mic,
  MicOff,
  ScrollText,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppSettings } from '@/types/rishta';
import { sfx } from '@/lib/audio';

interface StartMenuProps {
  open: boolean;
  onClose: () => void;
  onSummonGossip: () => void;
  onOpenAbout: () => void;
  settings: AppSettings;
  onToggleSetting: (key: keyof AppSettings) => void;
}

const MENU_LINKS = [
  { label: 'Home Mandap', sub: 'WELCOME.EXE', path: '/', icon: Home },
  { label: 'Create Biodata', sub: 'BIODATA.EXE', path: '/biodata', icon: FileText },
  { label: 'Swipe Matches', sub: 'MATCHES.EXE', path: '/matches', icon: Heart },
  { label: 'Kundli Milan', sub: 'KUNDLI.EXE', path: '/kundli', icon: ScrollText },
  { label: 'Dowry Courtroom', sub: 'COURT.EXE', path: '/negotiation', icon: Gavel },
  { label: 'Shaadi Albums', sub: 'ALBUMS.EXE', path: '/gallery', icon: Images },
] as const;

export function StartMenu({
  open,
  onClose,
  onSummonGossip,
  onOpenAbout,
  settings,
  onToggleSetting,
}: StartMenuProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleGo = (path: string) => {
    sfx.playClick();
    navigate(path);
    onClose();
  };

  return (
    <>
      {/* Click-outside backdrop */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Authentic Win98 popup Start Menu */}
      <div
        role="menu"
        aria-label="Rishta.exe Start Menu"
        className="fixed left-1.5 bottom-[44px] z-50 w-[268px] max-w-[92vw] win98-surface p-[3px] flex select-none"
      >
        {/* Classic vertical sidebar strip styled maroon-gold */}
        <div className="w-8 shrink-0 bg-gradient-to-t from-maroon-deep via-maroon to-gold-antique flex items-end justify-center pb-3 pt-4 border-r border-gold/50">
          <span
            className="font-exe text-base tracking-[0.22em] text-gold-pale whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            <strong className="text-cream">RISHTA.EXE</strong> 98
          </span>
        </div>

        {/* Right command stack */}
        <div className="flex-1 flex flex-col py-1 min-w-0">
          <div className="px-2.5 py-1 text-[11px] font-exe uppercase tracking-widest text-[#555555] border-b border-[#808080]/40 mb-0.5 flex items-center justify-between">
            <span>Programs</span>
            <Sparkles className="w-3 h-3 text-maroon" />
          </div>

          {MENU_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                role="menuitem"
                onClick={() => handleGo(item.path)}
                className="w-full px-2.5 py-1.5 flex items-center gap-2.5 text-left text-[#111111] hover:bg-win98-navy hover:text-cream transition-colors cursor-pointer group"
              >
                <Icon className="w-4 h-4 shrink-0 text-maroon group-hover:text-gold" />
                <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{item.label}</span>
                  <span className="font-exe text-[11px] opacity-65 shrink-0">{item.sub}</span>
                </div>
              </button>
            );
          })}

          <div className="my-1 border-t border-[#808080] border-b border-b-white" />

          {/* Special actions */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              sfx.playGossipPop();
              onSummonGossip();
              onClose();
            }}
            className="w-full px-2.5 py-1.5 flex items-center gap-2.5 text-left text-[#111111] hover:bg-maroon hover:text-gold-pale transition-colors cursor-pointer group"
          >
            <MessageCircleWarning className="w-4 h-4 shrink-0 text-rani group-hover:text-gold" />
            <span className="text-xs font-semibold truncate">Summon Padosi Aunty</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              sfx.playClick();
              onOpenAbout();
              onClose();
            }}
            className="w-full px-2.5 py-1.5 flex items-center gap-2.5 text-left text-[#111111] hover:bg-win98-navy hover:text-cream transition-colors cursor-pointer group"
          >
            <Info className="w-4 h-4 shrink-0 text-winteal group-hover:text-gold" />
            <span className="text-xs font-semibold truncate">About / Pitch Deck</span>
          </button>

          <div className="my-1 border-t border-[#808080] border-b border-b-white" />

          {/* Quick toggles */}
          <div className="px-2.5 py-1 text-[11px] font-exe uppercase tracking-widest text-[#555555]">
            Control Panel
          </div>

          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={settings.sfxEnabled}
            onClick={() => {
              onToggleSetting('sfxEnabled');
              sfx.playClick();
            }}
            className="w-full px-2.5 py-1 flex items-center justify-between text-xs text-[#111111] hover:bg-win98-navy hover:text-cream cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {settings.sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              Sound Effects
            </span>
            <span className="font-exe text-xs">{settings.sfxEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={settings.voiceEnabled}
            onClick={() => {
              sfx.playClick();
              onToggleSetting('voiceEnabled');
            }}
            className="w-full px-2.5 py-1 flex items-center justify-between text-xs text-[#111111] hover:bg-win98-navy hover:text-cream cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {settings.voiceEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              Aunty Voice
            </span>
            <span className="font-exe text-xs">{settings.voiceEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={settings.petalsEnabled}
            onClick={() => {
              sfx.playClick();
              onToggleSetting('petalsEnabled');
            }}
            className="w-full px-2.5 py-1 flex items-center justify-between text-xs text-[#111111] hover:bg-win98-navy hover:text-cream cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Flower2 className="w-3.5 h-3.5" />
              Marigold Petals
            </span>
            <span className="font-exe text-xs">{settings.petalsEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
