import { ArrowLeft, HeartHandshake } from 'lucide-react';
import type { KundliResult } from '@/types/rishta';
import { ElopeGameModal } from '@/components/game/ElopeGameModal';

export interface ElopeEscapeScreenProps {
  result: KundliResult | null;
  onEscaped: (stats: {
    distance: number;
    score: number;
    coins: number;
    endless: boolean;
  }) => void;
  onSkipToCertificate: () => void;
  onBackToResult: () => void;
  onGoMatches: () => void;
}

export function ElopeEscapeScreen({
  result,
  onEscaped,
  onSkipToCertificate,
  onBackToResult,
  onGoMatches,
}: ElopeEscapeScreenProps) {
  const partnerAName = result?.partnerA.name ?? 'Chintu Dell';
  const partnerBName = result?.partnerB.name ?? 'Router Devi';

  return (
    <section className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-3 min-h-[calc(100dvh-140px)] flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={result ? onBackToResult : onGoMatches}
          className="win98-button inline-flex items-center gap-1.5 text-sm px-3 py-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{result ? 'Back to Rejection' : 'Find Matches'}</span>
        </button>

        {!result && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#2A030E]/80 border border-[#FFC83D]/60 text-[#FFE082] text-xs font-exe tracking-wide rounded-sm">
            <HeartHandshake className="w-3.5 h-3.5 text-[#FFC83D]" aria-hidden="true" />
            <span>Demo Couple: Chintu Dell ❤️ Router Devi</span>
          </div>
        )}
      </div>

      <ElopeGameModal
        partnerAName={partnerAName}
        partnerBName={partnerBName}
        onEscaped={onEscaped}
        onSkipToCertificate={onSkipToCertificate}
        onBackToRejection={result ? onBackToResult : onGoMatches}
      />
    </section>
  );
}

export default ElopeEscapeScreen;
