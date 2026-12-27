import type { ReactNode } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { sfx } from '@/lib/audio';

interface Win98WindowProps {
  title: string;
  icon?: ReactNode;
  variant?: 'teal' | 'maroon' | 'navy';
  onClose?: () => void;
  badge?: string;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
  footer?: ReactNode;
}

const TITLE_STYLES: Record<'teal' | 'maroon' | 'navy', string> = {
  teal: 'win98-titlebar-teal',
  maroon: 'win98-titlebar-maroon',
  navy: 'bg-gradient-to-r from-[#000080] via-[#0B3B8C] to-[#1084D0] text-white font-exe',
};

export function Win98Window({
  title,
  icon,
  variant = 'teal',
  onClose,
  badge,
  className = '',
  bodyClassName = '',
  children,
  footer,
}: Win98WindowProps) {
  const handleClose = () => {
    sfx.playClick();
    onClose?.();
  };

  return (
    <div
      className={`win98-surface max-w-full p-[3px] flex flex-col min-w-0 ${className}`}
      role="region"
      aria-label={title}
    >
      {/* Classic beveled title bar */}
      <div
        className={`${TITLE_STYLES[variant]} flex items-center justify-between gap-2 px-2 py-1 select-none min-h-[28px]`}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {icon && (
            <span className="shrink-0 flex items-center justify-center w-4 h-4 text-sm">
              {icon}
            </span>
          )}
          <span className="font-exe text-base sm:text-lg leading-none tracking-wide truncate">
            {title}
          </span>
          {badge && (
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] leading-none font-body font-bold uppercase tracking-wider bg-gold text-maroon-deep border border-maroon-deep/50 shrink-0">
              {badge}
            </span>
          )}
        </div>

        {/* Retro [?] and [X] buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="Help info"
            title="Powered by Rishta.exe 98 — Shaadi Service Pack 2"
            onClick={() => sfx.playClick()}
            className="win98-button !p-0 w-5 h-5 flex items-center justify-center !text-xs leading-none"
          >
            <HelpCircle className="w-3 h-3 stroke-[2.6]" />
          </button>
          <button
            type="button"
            aria-label={onClose ? 'Close window' : 'Window close disabled'}
            onClick={onClose ? handleClose : undefined}
            disabled={!onClose}
            className="win98-button !p-0 w-5 h-5 flex items-center justify-center !text-xs leading-none"
          >
            <X className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Window body */}
      <div className={`min-w-0 flex-1 p-2.5 sm:p-4 text-[#111111] ${bodyClassName}`}>
        {children}
      </div>

      {/* Optional sunken Windows 98 status bar */}
      {footer && (
        <div className="mt-0.5 px-1 pb-1">
          <div className="win98-inset !bg-[#C0C0C0] px-2 py-1 text-xs font-exe tracking-wide text-[#222222] flex items-center justify-between gap-2 min-w-0">
            {footer}
          </div>
        </div>
      )}
    </div>
  );
}
