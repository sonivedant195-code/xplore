import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FileEdit, ScrollText } from 'lucide-react';
import type { LaptopBiodata } from '@/types/rishta';
import { BiodataForm } from '@/components/biodata/BiodataForm';
import { ConsultingLoader } from '@/components/biodata/ConsultingLoader';
import { BiodataCard } from '@/components/biodata/BiodataCard';
import { sfx } from '@/lib/audio';

export interface BiodataScreenProps {
  biodata: LaptopBiodata | null;
  onSaveBiodata: (biodata: LaptopBiodata) => void;
  onConsultAunty: (biodata: LaptopBiodata) => void;
  auntyPanel?: ReactNode;
  consultingAunty?: boolean;
  onGoMatches: () => void;
  onGoKundli: () => void;
}

export function BiodataScreen({
  biodata,
  onSaveBiodata,
  onConsultAunty,
  auntyPanel,
  consultingAunty = false,
  onGoMatches,
  onGoKundli,
}: BiodataScreenProps) {
  const [viewMode, setViewMode] = useState<'form' | 'card'>(biodata ? 'card' : 'form');
  const [pendingBiodata, setPendingBiodata] = useState<LaptopBiodata | null>(null);
  const [showLoader, setShowLoader] = useState(false);

  const handleFormSubmit = (submitted: LaptopBiodata) => {
    setPendingBiodata(submitted);
    setShowLoader(true);
  };

  const handleLoaderComplete = () => {
    if (!pendingBiodata) {
      setShowLoader(false);
      return;
    }
    const finalBiodata = pendingBiodata;
    setShowLoader(false);
    setPendingBiodata(null);
    onSaveBiodata(finalBiodata);
    sfx.playCardFlip();
    setViewMode('card');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeBiodata = biodata ?? pendingBiodata;

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-win98-navy/85 border border-gold text-gold font-exe text-sm tracking-widest">
            <span>BIODATA.EXE</span>
            <span>•</span>
            <span>SHADI PATRIKA MAKER</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-gold-foil leading-tight">
            {viewMode === 'card' && biodata ? 'Your Official Shadi Patrika' : 'Make Laptop Biodata'}
          </h1>
          <p className="text-sm sm:text-base text-cream/85 max-w-2xl">
            {viewMode === 'card' && biodata
              ? 'Print-worthy 1990s wedding biodata ready for WhatsApp forwards, judges, and Sharmaji Aunty.'
              : 'Auto-scan specs, dress up your laptop in a golden frame, and confess its darkest Chrome tab habits.'}
          </p>
        </div>

        {biodata && (
          <div className="inline-flex p-1 rounded-xl bg-maroon-deep/90 border-2 border-gold/60 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                sfx.playClick();
                setViewMode('card');
              }}
              className={`min-h-[44px] px-3.5 rounded-lg text-sm font-bold inline-flex items-center gap-1.5 transition-all ${
                viewMode === 'card'
                  ? 'bg-gold text-maroon-deep shadow-sm'
                  : 'text-cream/80 hover:text-gold'
              }`}
            >
              <ScrollText className="w-4 h-4" />
              <span>Patrika Card</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                sfx.playClick();
                setViewMode('form');
              }}
              className={`min-h-[44px] px-3.5 rounded-lg text-sm font-bold inline-flex items-center gap-1.5 transition-all ${
                viewMode === 'form'
                  ? 'bg-gold text-maroon-deep shadow-sm'
                  : 'text-cream/80 hover:text-gold'
              }`}
            >
              <FileEdit className="w-4 h-4" />
              <span>Edit Form</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content with 3D Flip Reveal */}
      <div className="perspective-1200">
        {viewMode === 'form' || !activeBiodata ? (
          <motion.div
            key="biodata-form-view"
            initial={{ opacity: 0, rotateY: -12 }}
            animate={{ opacity: 1, rotateY: 0 }}
            transition={{ duration: 0.38, ease: 'easeOut' }}
            className="preserve-3d"
          >
            <BiodataForm initialBiodata={biodata} onSubmit={handleFormSubmit} />
          </motion.div>
        ) : (
          <motion.div
            key={`biodata-card-${activeBiodata.id}`}
            initial={{ opacity: 0, rotateY: 90, scale: 0.96 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 130, damping: 18 }}
            className={`preserve-3d ${
              auntyPanel
                ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.85fr)] gap-6 items-start'
                : 'max-w-3xl mx-auto'
            }`}
          >
            <BiodataCard
              biodata={activeBiodata}
              onEdit={() => setViewMode('form')}
              onConsultAunty={() => onConsultAunty(activeBiodata)}
              onGoMatches={onGoMatches}
              onGoKundli={onGoKundli}
              consultingBusy={consultingAunty}
            />

            {auntyPanel && (
              <div className="w-full min-w-0 lg:sticky lg:top-4">{auntyPanel}</div>
            )}
          </motion.div>
        )}
      </div>

      <ConsultingLoader
        visible={showLoader}
        laptopName={pendingBiodata?.name ?? 'Your Laptop'}
        onComplete={handleLoaderComplete}
      />
    </div>
  );
}
