import React from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, Gift, ScrollText, TrendingUp } from 'lucide-react';
import { Win98Window } from '@/components/ui/Win98Window';

interface DowryLedgerProps {
  fufaMood: number;
  dealScore: number;
  agreedItems: string[];
  round: number;
  maxRounds: number;
}

function getFufaMoodMeta(mood: number): {
  label: string;
  emoji: string;
  barClass: string;
  badgeClass: string;
} {
  if (mood <= 0) {
    return {
      label: 'Walked out with chappal!',
      emoji: '🤬',
      barClass: 'bg-red-700',
      badgeClass: 'bg-red-100 text-red-900 border-red-600',
    };
  }
  if (mood < 25) {
    return {
      label: 'About to walk out!',
      emoji: '😤',
      barClass: 'bg-gradient-to-r from-red-700 to-red-500 animate-pulse',
      badgeClass: 'bg-red-100 text-red-900 border-red-500',
    };
  }
  if (mood < 50) {
    return {
      label: 'Needs urgent chai',
      emoji: '😒',
      barClass: 'bg-gradient-to-r from-marigold-deep to-marigold',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-500',
    };
  }
  if (mood < 75) {
    return {
      label: 'Mildly impressed',
      emoji: '🤨',
      barClass: 'bg-gradient-to-r from-gold-rich to-gold',
      badgeClass: 'bg-yellow-100 text-yellow-900 border-yellow-600',
    };
  }
  if (mood < 90) {
    return {
      label: 'Almost smiling!',
      emoji: '😊',
      barClass: 'bg-gradient-to-r from-winteal to-emerald-500',
      badgeClass: 'bg-teal-100 text-teal-900 border-teal-600',
    };
  }
  return {
    label: 'Dancing on baraat!',
    emoji: '🕺',
    barClass: 'bg-gradient-to-r from-emerald-500 via-gold to-rani',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-600',
  };
}

function getDealMeta(score: number): string {
  if (score >= 80) return 'Royal Shaadi Deal';
  if (score >= 55) return 'Solid Shagun';
  if (score >= 30) return 'Haggling in Progress';
  return 'Tension at Mandap';
}

export const DowryLedger: React.FC<DowryLedgerProps> = ({
  fufaMood,
  dealScore,
  agreedItems,
  round,
  maxRounds,
}) => {
  const clampedMood = Math.max(0, Math.min(100, Math.round(fufaMood)));
  const clampedDeal = Math.max(0, Math.min(100, Math.round(dealScore)));
  const moodMeta = getFufaMoodMeta(clampedMood);

  return (
    <Win98Window
      title="SHAGUN_LEDGER.TXT — Notepad"
      badge={`R${Math.min(round, maxRounds)}/${maxRounds}`}
      icon={<ScrollText className="h-4 w-4 text-gold" />}
      className="w-full"
      bodyClassName="p-0"
    >
      <div className="bg-cream p-3.5 sm:p-4 space-y-4 text-maroon">
        {/* Round Progress Header */}
        <div className="flex items-center justify-between border-b border-dashed border-gold-antique/50 pb-2.5">
          <span className="font-exe text-sm sm:text-base uppercase tracking-wide text-maroon-soft">
            Courtroom Round
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: maxRounds }, (_, idx) => {
              const r = idx + 1;
              const isDone = r < round;
              const isCurr = r === round;
              return (
                <span
                  key={r}
                  className={`w-6 h-5 flex items-center justify-center font-exe text-xs border ${
                    isCurr
                      ? 'bg-rani text-cream border-maroon font-bold'
                      : isDone
                      ? 'bg-gold text-maroon border-gold-antique'
                      : 'bg-cream-aged text-maroon-soft border-gold-antique/30'
                  }`}
                >
                  {r}
                </span>
              );
            })}
          </div>
        </div>

        {/* Fufa ji Mood Meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-bold flex items-center gap-1.5">
              <span>{moodMeta.emoji}</span>
              <span>Fufa ji Mood</span>
            </span>
            <span className="font-exe text-lg">{clampedMood}%</span>
          </div>
          <div className="win98-inset h-4 p-0.5 bg-white">
            <motion.div
              animate={{ width: `${clampedMood}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 20 }}
              className={`h-full ${moodMeta.barClass}`}
            />
          </div>
          <div className="flex justify-end">
            <span className={`text-[11px] font-bold px-2 py-0.5 border ${moodMeta.badgeClass}`}>
              {moodMeta.label}
            </span>
          </div>
        </div>

        {/* Deal Satisfaction Meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-bold flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-winteal" />
              <span>Deal Satisfaction</span>
            </span>
            <span className="font-exe text-lg">{clampedDeal}%</span>
          </div>
          <div className="win98-inset h-3.5 p-0.5 bg-white">
            <motion.div
              animate={{ width: `${clampedDeal}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 20 }}
              className="h-full bg-gradient-to-r from-winteal via-gold-rich to-gold"
            />
          </div>
          <p className="text-[11px] text-maroon-soft text-right font-medium">{getDealMeta(clampedDeal)}</p>
        </div>

        {/* Agreed Tech Dowry Items */}
        <div className="pt-2 border-t border-dashed border-gold-antique/50 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-maroon">
              <Gift className="h-4 w-4 text-rani" />
              <span>Agreed Tech Shagun</span>
            </span>
            <span className="font-exe text-sm bg-maroon text-gold px-1.5 py-0.5">
              {agreedItems.length} ITEM{agreedItems.length === 1 ? '' : 'S'}
            </span>
          </div>

          {agreedItems.length === 0 ? (
            <div className="win98-inset bg-cream-warm/60 p-3 text-center">
              <p className="font-aunty text-xs text-maroon-soft">
                Abhi tak ek USB cable bhi decide nahi hui...
              </p>
            </div>
          ) : (
            <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {agreedItems.map((item, idx) => (
                <motion.li
                  key={`${item}-${idx}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2 bg-cream-warm border border-gold-antique/35 px-2.5 py-1.5 text-xs sm:text-[13px] font-medium"
                >
                  <CheckSquare className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        {/* Ledger Footer Note */}
        <div className="text-[10px] font-exe text-maroon-soft/80 border-t border-gold-antique/25 pt-2 flex justify-between">
          <span>*Zero real dowry accepted</span>
          <span>100% RAM &amp; Chai jokes</span>
        </div>
      </div>
    </Win98Window>
  );
};
