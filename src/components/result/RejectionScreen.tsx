import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  HeartCrack,
  MonitorX,
  RefreshCw,
  RotateCcw,
  Sparkles,
  FileWarning,
} from 'lucide-react';
import type { KundliResult } from '@/types/rishta';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';
import { StampOverlay } from '@/components/ui/StampOverlay';
import { ProfileArt } from '@/components/ui/ProfileArt';

export interface RejectionScreenProps {
  result: KundliResult;
  walkoutReason?: string;
  onTriggerShake?: () => void;
  onRetryMatches: () => void;
  onRetryKundli: () => void;
  onOverrideElope: () => void;
}

export function RejectionScreen({
  result,
  walkoutReason,
  onTriggerShake,
  onRetryMatches,
  onRetryKundli,
  onOverrideElope,
}: RejectionScreenProps) {
  const [showBsod, setShowBsod] = useState(false);
  const [stampVisible, setStampVisible] = useState(false);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;

    onTriggerShake?.();
    sfx.playStampSlam();
    const stampTimer = window.setTimeout(() => {
      setStampVisible(true);
    }, 60);
    const soundTimer = window.setTimeout(() => {
      sfx.playKundliRejectSnippet(12000, 0);
    }, 280);

    return () => {
      window.clearTimeout(stampTimer);
      window.clearTimeout(soundTimer);
      sfx.stopKundliRejectSnippet();
    };
  }, [onTriggerShake]);

  useEffect(() => {
    if (!showBsod) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key.toLowerCase() === 'r') {
        setShowBsod(false);
        sfx.playClick();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showBsod]);

  const handleToggleBsod = () => {
    const next = !showBsod;
    setShowBsod(next);
    if (next) {
      sfx.playWin98Error();
    } else {
      sfx.playClick();
    }
  };

  const lowestGunas = [...result.gunas]
    .sort((a, b) => a.score / Math.max(a.maxScore, 1) - b.score / Math.max(b.maxScore, 1))
    .slice(0, 4);

  const scorePct = Math.min(100, Math.round((result.totalScore / Math.max(result.maxScore, 1)) * 100));

  if (showBsod) {
    return (
      <section className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-6">
        <div
          className="bg-[#0000AA] text-white font-exe crt-scanlines border-4 border-[#DFDFDF] shadow-2xl p-5 sm:p-10 min-h-[460px] flex flex-col justify-between"
          role="alert"
          aria-live="assertive"
        >
          <div className="space-y-5">
            <div className="flex justify-center">
              <span className="bg-[#C0C0C0] text-[#0000AA] px-4 py-0.5 text-xl sm:text-2xl tracking-wider font-bold">
                RISHTA.EXE
              </span>
            </div>

            <p className="text-lg sm:text-2xl leading-relaxed tracking-wide">
              A fatal exception <span className="text-[#FFC83D]">RISHTA_NOT_FOUND</span> has
              occurred at <span className="text-[#FFC83D]">0x0000DEAD</span> in VXD AUNTY(01) +
              00001420. The current rishta will be terminated immediately.
            </p>

            <div className="space-y-1.5 text-base sm:text-xl text-[#FFF4E0] border-l-2 border-[#FFC83D] pl-4">
              <p>
                * ERR_LOW_GUNAS ......... {result.totalScore}/{result.maxScore} (Required: 18/36)
              </p>
              <p>
                * CHARGER_INCOMPATIBLE .. {result.partnerA.gotra} &lt;X&gt; {result.partnerB.gotra}
              </p>
              <p>
                * FUFA_JI_DISAPPROVES ...{' '}
                {walkoutReason || 'He ate two gulab jamuns and still walked out.'}
              </p>
              <p>
                * DOSHA_ALERT ........... {result.doshaAlert || 'CRITICAL_AUNTY_SIDE_EYE_OVERFLOW'}
              </p>
              <p>
                * VICTIMS ............... {result.partnerA.name} &amp; {result.partnerB.name}
              </p>
            </div>

            <div className="space-y-1 text-lg sm:text-xl pt-2">
              <p>* Press ANY key to cry or find another laptop...</p>
              <p>* Press Enter/Esc to return to the Aunty Rejection Report.</p>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/30 flex flex-wrap items-center justify-center gap-3 font-body">
            <button
              type="button"
              onClick={handleToggleBsod}
              className="win98-button inline-flex items-center gap-2 px-4 py-2"
            >
              <FileWarning className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Toggle BSOD / Report</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onRetryMatches();
              }}
              className="btn-gold rounded-sm px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Try Another Laptop</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onOverrideElope();
              }}
              className="btn-shaadi rounded-sm px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Override Aunty &amp; Elope Anyway</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
      <Win98Window
        title="RISHTA_REJECTED.EXE — Humari Taraf Se Na Hai"
        variant="navy"
        badge={walkoutReason ? 'WALKOUT!' : `${result.totalScore}/${result.maxScore}`}
        onClose={onRetryMatches}
        className="w-full"
        bodyClassName="p-3 sm:p-5 space-y-5"
      >
        {/* Walkout Banner if Fufa ji left */}
        {walkoutReason && (
          <div className="bg-[#C62828] text-[#FFF4E0] border-2 border-[#FFC83D] px-4 py-3 rounded-sm flex items-start gap-3 shadow-md">
            <AlertTriangle className="w-5 h-5 text-[#FFC83D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold text-xs sm:text-sm uppercase tracking-wider">
                Emergency Mandap Alert: Fufa Ji Walkout!
              </p>
              <p className="text-sm mt-0.5 font-aunty">{walkoutReason}</p>
            </div>
          </div>
        )}

        {/* Cracked Faded Match Card with Slammed REJECTED Stamp */}
        <div className="relative overflow-hidden rounded-sm bg-[#EFE1C6] border-2 border-[#7A142D]/50 p-4 sm:p-6 shadow-inner">
          {/* Subtle Crack SVG Overlay */}
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full opacity-45 z-10"
            viewBox="0 0 600 280"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M285 0 L300 68 L272 118 L314 168 L286 226 L305 280"
              fill="none"
              stroke="#3D0513"
              strokeWidth="2.5"
            />
            <path
              d="M300 68 L365 95 L418 78"
              fill="none"
              stroke="#3D0513"
              strokeWidth="1.5"
            />
            <path
              d="M272 118 L208 140 L150 128"
              fill="none"
              stroke="#3D0513"
              strokeWidth="1.5"
            />
            <path
              d="M314 168 L392 192 L462 175"
              fill="none"
              stroke="#3D0513"
              strokeWidth="1.4"
            />
          </svg>

          <div className="relative z-0 opacity-75 grayscale-[60%]">
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#8F1D21]">
                <HeartCrack className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Rishta Cancelled</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl text-[#5B0A1E] mt-1 leading-tight">
                Humari taraf se na hai
              </h2>
              <p className="font-aunty text-sm sm:text-base text-[#5B0A1E] mt-1">
                {result.verdictSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 max-w-2xl mx-auto">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-sm overflow-hidden border-2 border-[#5B0A1E]/50 bg-[#DDD]">
                  <ProfileArt
                    photoDataUrl={result.partnerA.photoDataUrl}
                    profileKey={result.partnerA.photoPreset}
                    name={result.partnerA.name}
                    gotra={result.partnerA.gotra}
                    alt={result.partnerA.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="mt-2 font-display text-lg text-[#3D0513] leading-tight">
                  {result.partnerA.name}
                </p>
                <p className="text-xs text-[#5B0A1E]">
                  {result.partnerA.gotra} • {result.partnerA.ramGb}GB RAM
                </p>
              </div>

              <div className="flex flex-col items-center justify-center">
                <div className="rounded-full bg-[#3D0513] text-[#FFC83D] border-2 border-[#C62828] px-4 py-2 text-center">
                  <div className="font-display text-2xl leading-none">
                    {result.totalScore} / {result.maxScore}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest mt-0.5">Gunas</div>
                </div>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-sm overflow-hidden border-2 border-[#5B0A1E]/50 bg-[#DDD]">
                  <ProfileArt
                    photoDataUrl={result.partnerB.photoDataUrl}
                    profileKey={result.partnerB.photoPreset}
                    name={result.partnerB.name}
                    gotra={result.partnerB.gotra}
                    alt={result.partnerB.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="mt-2 font-display text-lg text-[#3D0513] leading-tight">
                  {result.partnerB.name}
                </p>
                <p className="text-xs text-[#5B0A1E]">
                  {result.partnerB.gotra} • {result.partnerB.ramGb}GB RAM
                </p>
              </div>
            </div>
          </div>

          {/* Slammed Red REJECTED Stamp */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20 p-2">
            <StampOverlay
              text="REJECTED"
              subtext={walkoutReason ? 'FUFA JI WALKOUT' : `${result.totalScore} / 36 GUNAS`}
              color="red"
              visible={stampVisible}
              rotation={-12}
            />
          </div>
        </div>

        {/* Guna Threshold Meter */}
        <div className="win98-inset p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#222] mb-1.5">
            <span>Compatibility Meter (18/36 minimum for Aunty blessing)</span>
            <span className="font-exe text-base text-[#C62828]">
              {result.totalScore} / {result.maxScore} Gunas
            </span>
          </div>
          <div className="relative h-5 bg-[#E2E2E2] border border-[#808080] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#8B0000] via-[#C62828] to-[#FF6B6B] transition-all duration-700"
              style={{ width: `${scorePct}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#000080]"
              style={{ left: '50%' }}
              title="18/36 Minimum Rishta Threshold"
            />
          </div>
          <div className="flex justify-between text-[10px] text-[#555] mt-1 font-exe">
            <span>0 (Disaster)</span>
            <span className="text-[#000080] font-bold">18 (Pass Mark)</span>
            <span>36 (Ideal)</span>
          </div>
        </div>

        {/* Why the Aunties Said NO */}
        <div className="space-y-2.5">
          <h3 className="font-exe text-xl text-[#5B0A1E] tracking-wide flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#C62828] shrink-0" aria-hidden="true" />
            <span>Why 14 Aunties Vetoed This Rishta</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {lowestGunas.map((guna) => (
              <div
                key={guna.name}
                className="bg-[#FFF9EE] border-l-4 border-[#C62828] border border-[#D99B16]/40 p-3 text-[#3D0513]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#5B0A1E]">
                    {guna.name}{' '}
                    <span className="font-normal text-xs text-[#7A142D]">
                      ({guna.laptopDimension})
                    </span>
                  </span>
                  <span className="font-exe text-base px-2 py-0.5 bg-[#C62828] text-white rounded-sm shrink-0">
                    {guna.score}/{guna.maxScore}
                  </span>
                </div>
                <p className="font-aunty text-xs sm:text-sm text-[#4A1220] mt-1 leading-snug">
                  “{guna.reason}”
                </p>
              </div>
            ))}
          </div>

          {result.doshaAlert && (
            <div className="bg-[#FFF4E0] border border-[#C62828] px-3 py-2 text-xs sm:text-sm text-[#5B0A1E]">
              <strong className="uppercase tracking-wider text-[#C62828]">Dosha Alert:</strong>{' '}
              {result.doshaAlert}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-[#808080]/50 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleToggleBsod}
              className="win98-button inline-flex items-center justify-center gap-2 px-4 py-2 text-[#0000AA] font-bold"
            >
              <MonitorX className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Toggle BSOD / Report</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onRetryMatches();
              }}
              className="btn-gold rounded-sm inline-flex items-center justify-center gap-2 px-4 py-2 text-sm"
            >
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Try Another Laptop (Swipe Feed)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onRetryKundli();
              }}
              className="win98-button inline-flex items-center justify-center gap-2 px-4 py-2"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Rematch Kundli</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onOverrideElope();
            }}
            className="btn-shaadi rounded-sm inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Override Aunty &amp; Elope Anyway (Court Marriage)</span>
          </button>
        </div>
      </Win98Window>
    </section>
  );
}

export default RejectionScreen;
