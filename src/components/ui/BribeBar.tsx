import { useState } from 'react';
import { Coffee, RefreshCw } from 'lucide-react';
import { sfx } from '@/lib/audio';
import {
  BRIBE_ITEMS,
  canAffordBribe,
  pickBribeReaction,
  type BribeKind,
  type BribeTarget,
  type BribeWallet,
} from '@/lib/bribes';

export interface BribeBarProps {
  target: BribeTarget;
  title?: string;
  wallet: BribeWallet;
  onBribe: (kind: BribeKind, reaction: string) => boolean;
  onRefill: () => void;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
}

const TARGET_BENEFIT: Record<BribeTarget, Record<BribeKind, string>> = {
  pandit: {
    chai: '+2 Gunas',
    samosa: '+4 Gunas',
    combo: '+6 Gunas',
  },
  aunty: {
    chai: '+2 Rating',
    samosa: '+3 Rating',
    combo: '+5 Rating',
  },
  padosi: {
    chai: 'Soften Tea',
    samosa: 'PR Spin',
    combo: 'Zero Rumour',
  },
  fufaji: {
    chai: '+18% Mood',
    samosa: '+28% Mood',
    combo: '+42% Mood',
  },
};

export function BribeBar({
  target,
  title = 'Chai-Samosa Setting (Rishwat)',
  wallet,
  onBribe,
  onRefill,
  compact = false,
  disabled = false,
  className = '',
}: BribeBarProps) {
  const [lastReaction, setLastReaction] = useState<string | null>(null);
  const [count, setCount] = useState(0);

  const handleClick = (kind: BribeKind) => {
    if (disabled) return;
    if (!canAffordBribe(wallet, kind)) {
      sfx.playWin98Error();
      setLastReaction('Canteen khali hai! Click Refill to order fresh chai-samosa.');
      return;
    }
    const reaction = pickBribeReaction(target, kind, count + wallet.totalBribes);
    const ok = onBribe(kind, reaction);
    if (ok) {
      sfx.playWin98Ding();
      setCount((c) => c + 1);
      setLastReaction(reaction);
    }
  };

  const outOfStock = wallet.chai === 0 && wallet.samosa === 0;

  return (
    <div
      className={`rounded-md border-2 border-gold/80 bg-gradient-to-r from-[#3d0513] via-[#5b0a1e] to-[#3d0513] text-cream shadow-md ${
        compact ? 'p-2.5' : 'p-3 sm:p-3.5'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Coffee className="w-4 h-4 text-gold shrink-0" />
          <span className="font-exe text-sm sm:text-base tracking-wide text-gold truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-exe tracking-wider">
          <span className="px-1.5 py-0.5 rounded-sm bg-black/40 border border-gold/50 text-gold-pale">
            ☕ {wallet.chai}
          </span>
          <span className="px-1.5 py-0.5 rounded-sm bg-black/40 border border-gold/50 text-gold-pale">
            🥟 {wallet.samosa}
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onRefill();
              setLastReaction('Chotu canteen se garam chai aur samosa le aaya!');
            }}
            className="px-2 py-0.5 rounded-sm border border-emerald-400/70 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
            title="Refill Chai & Samosa from canteen"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{outOfStock ? 'Refill!' : 'Refill'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {(['chai', 'samosa', 'combo'] as BribeKind[]).map((kind) => {
          const item = BRIBE_ITEMS[kind];
          const affordable = canAffordBribe(wallet, kind);
          return (
            <button
              key={kind}
              type="button"
              disabled={disabled || !affordable}
              onClick={() => handleClick(kind)}
              className={`min-h-[44px] px-2 py-1.5 rounded-sm border text-center transition-all flex flex-col items-center justify-center leading-tight cursor-pointer ${
                affordable && !disabled
                  ? kind === 'combo'
                    ? 'border-gold bg-gradient-to-b from-amber-500 to-orange-600 text-[#26030c] hover:brightness-110 active:translate-y-[1px] font-bold'
                    : 'border-gold/70 bg-cream text-maroon-deep hover:bg-gold-pale active:translate-y-[1px] font-semibold'
                  : 'border-white/15 bg-black/30 text-cream/40 cursor-not-allowed'
              }`}
            >
              <span className="text-sm leading-none mb-0.5">{item.emoji}</span>
              <span className="text-[11px] sm:text-xs font-bold truncate max-w-full">
                {kind === 'combo' ? 'VIP Combo' : item.label}
              </span>
              <span
                className={`text-[10px] font-exe tracking-wide ${
                  kind === 'combo' && affordable ? 'text-[#3d0513]' : 'text-emerald-700'
                }`}
              >
                {TARGET_BENEFIT[target][kind]}
              </span>
            </button>
          );
        })}
      </div>

      {lastReaction && (
        <p className="mt-2 px-2.5 py-1.5 rounded-sm bg-black/35 border border-gold/30 font-aunty text-xs sm:text-sm text-gold-pale leading-snug">
          “{lastReaction}”
        </p>
      )}
    </div>
  );
}
