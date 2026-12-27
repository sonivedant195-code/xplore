import { useMemo, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  Heart,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { WeddingRecord } from '@/types/rishta';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';
import { KalashIcon } from '@/components/ui/SvgMotifs';
import { ProfileArt } from '@/components/ui/ProfileArt';

export interface GalleryScreenProps {
  weddings: WeddingRecord[];
  onOpenWedding: (record: WeddingRecord) => void;
  onGoKundli: () => void;
}

type FilterMode = 'all' | 'matched' | 'elopements';

export function GalleryScreen({
  weddings,
  onOpenWedding,
  onGoKundli,
}: GalleryScreenProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [clearedAll, setClearedAll] = useState(false);

  const activeWeddings = useMemo(() => {
    if (clearedAll) return [];
    const hidden = new Set(removedIds);
    return weddings.filter((w) => !hidden.has(w.id));
  }, [weddings, removedIds, clearedAll]);

  const filteredWeddings = useMemo(() => {
    if (filter === 'matched') {
      return activeWeddings.filter((w) => w.kundli.matched && !w.isOverrideElopement);
    }
    if (filter === 'elopements') {
      return activeWeddings.filter((w) => Boolean(w.isOverrideElopement));
    }
    return activeWeddings;
  }, [activeWeddings, filter]);

  const handleDeleteOne = (id: string) => {
    sfx.playClick();
    setRemovedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleClearAll = () => {
    sfx.playClick();
    setClearedAll(true);
  };

  const handleRestoreAll = () => {
    sfx.playWin98Ding();
    setClearedAll(false);
    setRemovedIds([]);
  };

  const hasHidden = clearedAll || removedIds.length > 0;

  return (
    <section className="w-full max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
      <Win98Window
        title="ALBUMS.EXE — Saved Wedding Certificates & Patrikas"
        variant="maroon"
        badge={`${activeWeddings.length} SAVED`}
        className="w-full"
        bodyClassName="p-3 sm:p-5 space-y-5"
      >
        {/* Top Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#808080]/50 pb-3">
          <div>
            <h1 className="font-display text-2xl sm:text-4xl text-[#5B0A1E] leading-tight">
              Family Shaadi Album
            </h1>
            <p className="font-aunty text-sm text-[#7A142D]">
              Every rishta fixed, eloped, or wax-sealed on this browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasHidden && (
              <button
                type="button"
                onClick={handleRestoreAll}
                className="win98-button inline-flex items-center gap-1.5 px-3 py-1.5 text-sm"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Restore Album</span>
              </button>
            )}

            {activeWeddings.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="win98-button inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#C62828]"
              >
                <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Clear View</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onGoKundli();
              }}
              className="btn-shaadi rounded-sm px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>New Kundli Match</span>
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        {activeWeddings.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${activeWeddings.length})` },
                {
                  id: 'matched',
                  label: `Aunty Approved (${
                    activeWeddings.filter((w) => w.kundli.matched && !w.isOverrideElopement).length
                  })`,
                },
                {
                  id: 'elopements',
                  label: `Court Marriages (${
                    activeWeddings.filter((w) => Boolean(w.isOverrideElopement)).length
                  })`,
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setFilter(item.id);
                }}
                className={`rounded-full px-3.5 py-1 text-xs font-bold border transition-colors ${
                  filter === item.id
                    ? 'bg-[#5B0A1E] text-[#FFC83D] border-[#FFC83D]'
                    : 'bg-[#FFF9EE] text-[#4A1220] border-[#D99B16]/70 hover:bg-[#FCE7C4]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {activeWeddings.length === 0 ? (
          <div className="patrika-card rounded-sm p-8 sm:p-12 text-center space-y-4">
            <KalashIcon className="w-16 h-16 mx-auto opacity-90" />
            <h2 className="font-display text-3xl text-[#5B0A1E]">
              {hasHidden ? 'Album View Cleared!' : 'Zero Shaadi Cards Yet!'}
            </h2>
            <p className="font-aunty text-base text-[#4A1220] max-w-md mx-auto">
              {hasHidden
                ? 'You cleared the current album view. Restore it anytime or match two brand-new laptops.'
                : 'Your shaadi album is emptier than a fresh Arch Linux install. Let’s fix your laptop’s first rishta!'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              {hasHidden && (
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  className="btn-gold rounded-sm px-5 py-2.5 text-sm inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Restore Saved Rishtas</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onGoKundli();
                }}
                className="btn-shaadi rounded-sm px-5 py-2.5 text-sm inline-flex items-center gap-2"
              >
                <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Match a Kundli Now</span>
              </button>
            </div>
          </div>
        ) : filteredWeddings.length === 0 ? (
          <div className="win98-inset p-6 text-center bg-[#FFF9EE]">
            <p className="font-aunty text-base text-[#5B0A1E]">
              No wedding records match this filter yet!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredWeddings.map((record) => {
              const dateText = (() => {
                try {
                  return new Date(record.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });
                } catch {
                  return record.kundli.muhuratDate;
                }
              })();

              return (
                <article
                  key={record.id}
                  className="patrika-card patrika-grain rounded-sm p-2.5 flex flex-col justify-between transition-transform hover:-translate-y-1"
                >
                  <div className="patrika-inner-border p-3.5 flex flex-col h-full justify-between gap-3">
                    <div className="space-y-3">
                      {/* Header Row */}
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center rounded-full bg-[#5B0A1E] border border-[#FFC83D] px-2.5 py-0.5 text-[11px] font-bold text-[#FFC83D] shrink-0">
                          {record.kundli.totalScore} / {record.kundli.maxScore} Gunas
                        </span>

                        {record.isOverrideElopement && (
                          <span className="inline-flex items-center rounded-sm bg-[#FF2E88] text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0">
                            Elopement
                          </span>
                        )}
                      </div>

                      {/* Mini Portraits */}
                      <div className="flex items-center justify-center gap-3 py-1">
                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#D99B16] bg-[#FCE7C4] shadow-sm shrink-0">
                          <ProfileArt
                            photoDataUrl={record.kundli.partnerA.photoDataUrl}
                            profileKey={record.kundli.partnerA.photoPreset}
                            name={record.kundli.partnerA.name}
                            gotra={record.kundli.partnerA.gotra}
                            alt={record.kundli.partnerA.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <Heart className="w-5 h-5 fill-[#FF2E88] text-[#5B0A1E] shrink-0" aria-hidden="true" />
                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#D99B16] bg-[#FCE7C4] shadow-sm shrink-0">
                          <ProfileArt
                            photoDataUrl={record.kundli.partnerB.photoDataUrl}
                            profileKey={record.kundli.partnerB.photoPreset}
                            name={record.kundli.partnerB.name}
                            gotra={record.kundli.partnerB.gotra}
                            alt={record.kundli.partnerB.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>

                      {/* Names & Meta */}
                      <div className="text-center">
                        <h3 className="font-display text-xl text-[#5B0A1E] leading-tight break-words">
                          {record.kundli.partnerA.name}
                        </h3>
                        <p className="font-aunty text-xs text-[#9E6E0B] font-bold">weds</p>
                        <h3 className="font-display text-xl text-[#5B0A1E] leading-tight break-words">
                          {record.kundli.partnerB.name}
                        </h3>
                        <p className="mt-1.5 text-[11px] text-[#4A1220]">
                          {record.kundli.partnerA.gotra} × {record.kundli.partnerB.gotra} Gotra
                        </p>
                      </div>

                      <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#7A142D]">
                        <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{dateText}</span>
                        {record.agreedDowry.length > 0 && (
                          <span className="ml-1 font-semibold">
                            • {record.agreedDowry.length} shagun
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-2 border-t border-dashed border-[#9E6E0B]/50 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          onOpenWedding(record);
                        }}
                        className="btn-gold rounded-sm flex-1 px-3 py-2 text-xs inline-flex items-center justify-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Open Wedding Page</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteOne(record.id)}
                        title="Remove from album view"
                        aria-label={`Remove ${record.kundli.partnerA.name} and ${record.kundli.partnerB.name} from album view`}
                        className="win98-button p-2 text-[#C62828] shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Win98Window>
    </section>
  );
}

export default GalleryScreen;
