import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Calendar, MapPin, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import type { GunaItem, KundliResult } from '@/types/rishta';
import { PaisleyCorner, ShubhLabhHeader } from '@/components/ui/SvgMotifs';

interface GunaBreakdownProps {
  result: KundliResult;
}

function getVerdictBadge(verdict: GunaItem['verdict']) {
  switch (verdict) {
    case 'Shubh':
      return {
        pill: 'bg-emerald-100 text-emerald-900 border-emerald-600',
        bar: 'from-winteal via-emerald-500 to-gold',
        icon: <Sparkles className="h-3.5 w-3.5" />,
      };
    case 'Theek-Thaak':
      return {
        pill: 'bg-amber-100 text-amber-900 border-amber-600',
        bar: 'from-marigold-deep via-marigold to-gold',
        icon: <ShieldCheck className="h-3.5 w-3.5" />,
      };
    case 'Dosha':
      return {
        pill: 'bg-red-100 text-red-900 border-red-600',
        bar: 'from-sindoor via-rani-deep to-rani',
        icon: <XCircle className="h-3.5 w-3.5" />,
      };
  }
}

export const GunaBreakdown: React.FC<GunaBreakdownProps> = ({ result }) => {
  const percent = Math.round((result.totalScore / result.maxScore) * 100);

  return (
    <div className="patrika-card patrika-grain overflow-hidden p-3 sm:p-6">
      <PaisleyCorner flip="tl" className="pointer-events-none absolute top-2 left-2 w-9 h-9 opacity-65" />
      <PaisleyCorner flip="tr" className="pointer-events-none absolute top-2 right-2 w-9 h-9 opacity-65" />
      <PaisleyCorner flip="bl" className="pointer-events-none absolute bottom-2 left-2 w-9 h-9 opacity-65" />
      <PaisleyCorner flip="br" className="pointer-events-none absolute bottom-2 right-2 w-9 h-9 opacity-65" />

      <div className="patrika-inner-border relative z-10 p-3 sm:p-6 space-y-5">
        {/* Top Shadi Patrika Header */}
        <div className="text-center space-y-2 border-b-2 border-dashed border-gold-antique/45 pb-5">
          <ShubhLabhHeader />
          <p className="font-exe text-xs sm:text-sm tracking-[0.2em] text-rani-deep uppercase">
            Ashtakoota Milan Patrika • 8-Guna Compatibility Ledger
          </p>
          <h3 className="font-display text-2xl sm:text-4xl text-maroon leading-tight">
            {result.partnerA.name} <span className="text-rani">×</span> {result.partnerB.name}
          </h3>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs sm:text-sm">
            <span
              className={`font-exe text-base sm:text-lg px-3 py-1 border-2 ${
                result.matched
                  ? 'bg-emerald-100 border-emerald-700 text-emerald-950'
                  : 'bg-red-100 border-red-700 text-red-950'
              }`}
            >
              {result.totalScore} / {result.maxScore} GUNAS ({percent}%)
            </span>
            <span className="font-exe text-sm sm:text-base px-2.5 py-1 bg-maroon text-gold border border-gold">
              {result.matched ? 'SHUBH MILAN' : 'DOSHA ALERT'}
            </span>
            {result.roomCode && (
              <span className="font-exe text-sm sm:text-base px-2.5 py-1 bg-winteal text-cream border border-win98-shadow">
                ROOM: {result.roomCode}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-maroon-soft pt-1">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-gold-antique" />
              Muhurat: <strong className="text-maroon">{result.muhuratDate}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-rani-deep" />
              Mandap: <strong className="text-maroon">{result.venue}</strong>
            </span>
          </div>
        </div>

        {/* Highlighted Dosha Alert Box */}
        {result.doshaAlert && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="win98-surface p-1 border-2 border-sindoor"
          >
            <div className="bg-sindoor text-cream font-exe text-sm sm:text-base px-3 py-1 flex items-center gap-2 tracking-wide">
              <AlertTriangle className="h-4 w-4 text-gold shrink-0" />
              <span>DOSHA_WARNING.SYS — CRITICAL FAMILY OBJECTION</span>
            </div>
            <div className="bg-red-50 text-red-950 p-3 sm:p-4 text-sm font-medium border border-red-300">
              <span className="font-bold uppercase tracking-wide text-red-700">Pandit Warning: </span>
              {result.doshaAlert}
            </div>
          </motion.div>
        )}

        {/* 8-Row Ledger */}
        <div className="space-y-3">
          {/* Desktop Column Labels */}
          <div className="hidden md:grid md:grid-cols-[175px_150px_1fr_130px] gap-4 px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-gold-antique border-b border-gold-antique/35">
            <span>Guna (Sanskrit)</span>
            <span>Laptop Dimension</span>
            <span>Score Bar &amp; Pandit Comment</span>
            <span className="text-right">Score / Verdict</span>
          </div>

          {result.gunas.map((guna, idx) => {
            const pct = guna.maxScore > 0 ? Math.min(100, Math.round((guna.score / guna.maxScore) * 100)) : 0;
            const style = getVerdictBadge(guna.verdict);

            return (
              <motion.div
                key={guna.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.28 }}
                className="bg-cream/95 border border-gold-antique/35 shadow-sm p-3 sm:p-3.5 md:grid md:grid-cols-[175px_150px_1fr_130px] md:items-center gap-3 md:gap-4"
              >
                {/* Name & Sanskrit */}
                <div className="flex items-start justify-between md:block gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-exe text-xs bg-maroon/10 text-maroon px-1.5 py-0.5 border border-maroon/20">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-lg text-maroon leading-none">{guna.name}</span>
                    </div>
                    <p className="text-xs text-maroon-soft mt-0.5 font-medium">{guna.sanskritLabel}</p>
                  </div>

                  {/* Mobile score pill */}
                  <div className="md:hidden text-right shrink-0">
                    <div className="font-exe text-xl text-maroon leading-none">
                      {guna.score}/{guna.maxScore}
                    </div>
                    <span
                      className={`mt-1 inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 border ${style.pill}`}
                    >
                      {style.icon}
                      {guna.verdict}
                    </span>
                  </div>
                </div>

                {/* Laptop Dimension */}
                <div className="mt-2 md:mt-0">
                  <span className="inline-block text-xs font-semibold bg-cream-warm text-maroon px-2 py-0.5 border border-gold-antique/30">
                    {guna.laptopDimension}
                  </span>
                </div>

                {/* Animated Bar + Reason */}
                <div className="mt-2.5 md:mt-0 space-y-1.5">
                  <div className="w-full h-3 bg-cream-aged border border-maroon/25 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.1 + idx * 0.06, duration: 0.55, ease: 'easeOut' }}
                      className={`h-full bg-gradient-to-r ${style.bar}`}
                    />
                  </div>
                  <p className="text-xs sm:text-[13px] text-maroon-soft font-aunty leading-snug">
                    &ldquo;{guna.reason}&rdquo;
                  </p>
                </div>

                {/* Desktop Score & Verdict */}
                <div className="hidden md:flex flex-col items-end gap-1">
                  <span className="font-exe text-2xl text-maroon leading-none">
                    {guna.score} <span className="text-sm text-maroon-soft">/ {guna.maxScore}</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 border ${style.pill}`}
                  >
                    {style.icon}
                    {guna.verdict}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Verdict Summary Seal */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-maroon text-cream p-4 border-2 border-gold">
          <div className="space-y-0.5">
            <p className="font-exe text-xs tracking-widest text-gold uppercase">
              Final Pandit Verdict • {result.verdictTitle}
            </p>
            <p className="text-xs sm:text-sm text-cream/90 leading-relaxed">{result.verdictSummary}</p>
          </div>
          <div className="shrink-0 bg-gold text-maroon font-exe text-center px-3 py-2 border-2 border-cream leading-tight">
            <div className="text-xs uppercase">Threshold</div>
            <div className="text-lg font-bold">18+ = SHUBH</div>
          </div>
        </div>
      </div>
    </div>
  );
};
