import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Sparkles, Pencil, HeartHandshake, Compass, Loader2, ShieldCheck, AlertTriangle } from 'lucide-react';
import type { LaptopBiodata } from '@/types/rishta';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import { ProfileArt } from '@/components/ui/ProfileArt';
import {
  PaisleyCorner,
  ToranBanner,
  DiyaLamp,
  KalashIcon,
  ShubhLabhHeader,
} from '@/components/ui/SvgMotifs';
import { sfx } from '@/lib/audio';

export interface BiodataCardProps {
  biodata: LaptopBiodata;
  onEdit: () => void;
  onConsultAunty: () => void;
  onGoMatches: () => void;
  onGoKundli: () => void;
  consultingBusy?: boolean;
}

export function BiodataCard({
  biodata,
  onEdit,
  onConsultAunty,
  onGoMatches,
  onGoKundli,
  consultingBusy = false,
}: BiodataCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleDownloadPng = async () => {
    if (!cardRef.current || exporting) return;
    sfx.unlock();
    sfx.playClick();
    setExporting(true);
    setExportError(null);

    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#FFF4E0',
      });
      const slug =
        biodata.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'laptop';
      const link = document.createElement('a');
      link.download = `${slug}-shadi-patrika.png`;
      link.href = dataUrl;
      link.click();
      sfx.playStampSlam();
    } catch {
      setExportError(
        'Could not generate PNG in this browser right now. Take a screenshot of the card instead!',
      );
    } finally {
      setExporting(false);
    }
  };

  const rows: { label: string; value: string; accent?: boolean }[] = [
    { label: 'Hardware Gotra', value: `${biodata.gotra} (${biodata.formFactor})` },
    { label: 'Processor Kul', value: `${biodata.cpuCores} Logical Cores` },
    { label: 'Memory Wealth', value: `${biodata.ramGb} GB RAM • ${biodata.storageGb} GB Storage` },
    {
      label: 'Battery Sanskar',
      value: `${biodata.batteryLevel}% ${
        biodata.batteryCharging ? '(On Charger Support ⚡)' : '(Independent Battery)'
      }`,
    },
    { label: 'Display Dimension', value: biodata.screenSize || 'Standard Widescreen' },
    { label: 'Age / Vintage', value: `${biodata.ageYears} ${biodata.ageYears === 1 ? 'Year' : 'Years'}` },
    { label: 'Biggest Flaw', value: biodata.biggestFlaw, accent: true },
    { label: 'Expectation', value: biodata.expectation },
  ];

  if (biodata.dowryNote?.trim()) {
    rows.push({ label: 'Shagun / Dowry Note', value: biodata.dowryNote.trim() });
  }

  return (
    <div className="space-y-4 w-full">
      {/* Exportable Museum-Grade 1990s Shadi Patrika */}
      <div
        ref={cardRef}
        className="patrika-card patrika-grain rounded-2xl p-3 sm:p-5 overflow-hidden"
      >
        <div className="patrika-inner-border rounded-xl px-3 sm:px-6 pt-3 pb-5 relative overflow-hidden">
          {/* 4 Paisley Corners */}
          <PaisleyCorner
            flip="tl"
            className="pointer-events-none absolute top-1.5 left-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90"
          />
          <PaisleyCorner
            flip="tr"
            className="pointer-events-none absolute top-1.5 right-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90"
          />
          <PaisleyCorner
            flip="bl"
            className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90"
          />
          <PaisleyCorner
            flip="br"
            className="pointer-events-none absolute bottom-1.5 right-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90"
          />

          {/* Toran Garland Header */}
          <div className="-mx-2 sm:-mx-4 mb-2">
            <ToranBanner className="w-full h-9 sm:h-10" />
          </div>

          {/* Auspicious Invocation */}
          <div className="text-center space-y-1.5 mb-5 relative z-10">
            <ShubhLabhHeader className="w-full" />
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-maroon text-gold font-exe text-sm tracking-widest border border-gold">
              <span>OFFICIAL SHADI PATRIKA • BIODATA</span>
            </div>
          </div>

          {/* Portrait + Headline */}
          <div className="flex flex-col sm:flex-row items-center gap-5 mb-6 relative z-10">
            <div className="shrink-0">
              <OrnateFrame
                sticker={biodata.frameSticker}
                label={`${biodata.gotra} Gotra`}
                size="md"
              >
                <ProfileArt
                  photoDataUrl={biodata.photoDataUrl}
                  profileKey={biodata.photoPreset}
                  name={biodata.name}
                  gotra={biodata.gotra}
                  alt={biodata.name}
                  className="w-full h-full object-cover"
                />
              </OrnateFrame>
            </div>

            <div className="text-center sm:text-left space-y-2 min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold/25 border border-gold-antique/50 text-maroon text-xs font-bold uppercase tracking-wider">
                <span>{biodata.gotra} Crest</span>
                <span>•</span>
                <span>{biodata.formFactor}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl text-maroon leading-tight break-words">
                {biodata.name}
              </h2>

              <p className="font-aunty text-base sm:text-lg text-rani-deep leading-snug">
                &ldquo;{biodata.tagline}&rdquo;
              </p>

              <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
                {biodata.hobbies.map((hobby) => (
                  <span
                    key={hobby}
                    className="px-2.5 py-1 rounded-full bg-cream-warm border border-gold-antique/45 text-maroon-deep text-xs font-medium"
                  >
                    {hobby}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Printed Credentials Table */}
          <div className="relative z-10 rounded-xl border-2 border-gold-rich/80 overflow-hidden bg-cream/90 shadow-inner">
            <div className="bg-maroon text-gold px-3 py-1.5 font-exe text-sm tracking-widest flex items-center justify-between">
              <span>PARICHAY &amp; HARDWARE KUNDLI</span>
              <span>NO: {biodata.id.slice(-8).toUpperCase()}</span>
            </div>
            <dl className="divide-y divide-gold-antique/25">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className={`grid grid-cols-1 sm:grid-cols-[175px_minmax(0,1fr)] gap-0.5 sm:gap-3 px-3 py-2 text-xs sm:text-sm ${
                    row.accent ? 'bg-rose-100/75' : 'even:bg-cream-warm/50'
                  }`}
                >
                  <dt className="font-bold text-maroon uppercase tracking-wide text-[11px] sm:text-xs flex items-center">
                    {row.label}
                  </dt>
                  <dd
                    className={`font-medium break-words ${
                      row.accent ? 'text-sindoor font-semibold' : 'text-maroon-deep'
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Footer Auspicious Seal */}
          <div className="mt-5 pt-3 border-t border-dashed border-gold-antique/50 flex flex-wrap items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7">
                <DiyaLamp className="w-full h-full" />
              </div>
              <div className="w-7 h-7">
                <KalashIcon className="w-full h-full" />
              </div>
              <div className="leading-tight">
                <p className="font-display text-sm text-maroon">Rishta.exe Certified</p>
                <p className="font-exe text-xs text-maroon/70">Shaadi fix. Bug nahi.</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-maroon/80">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                {biodata.photoConsentPublic
                  ? 'Photo cleared for QR card'
                  : 'QR card uses monogram crest'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Export Warning if PNG failed */}
      {exportError && (
        <div className="bg-amber-100 border-2 border-amber-700 text-amber-950 rounded-lg px-3 py-2 text-xs sm:text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{exportError}</span>
        </div>
      )}

      {/* Action Buttons (kept outside cardRef so they aren't baked into PNG!) */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playClick();
            onConsultAunty();
          }}
          disabled={consultingBusy}
          className="btn-shaadi min-h-[48px] px-5 py-2.5 rounded-xl text-sm sm:text-base inline-flex items-center justify-center gap-2 flex-1 sm:flex-initial"
        >
          {consultingBusy ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>{consultingBusy ? 'Aunty Judging...' : 'Consult AI Aunty (Roast Me!)'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={exporting}
          className="btn-gold min-h-[48px] px-4 py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-2"
        >
          {exporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{exporting ? 'Printing...' : 'Download PNG'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playClick();
            onEdit();
          }}
          className="win98-button min-h-[48px] px-4 inline-flex items-center justify-center gap-2"
        >
          <Pencil className="w-4 h-4" />
          <span>Edit Biodata</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playClick();
            onGoMatches();
          }}
          className="btn-teal min-h-[48px] px-4 py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-2"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Go to Match Feed</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.unlock();
            sfx.playClick();
            onGoKundli();
          }}
          className="btn-gold min-h-[48px] px-4 py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-2"
        >
          <Compass className="w-4 h-4" />
          <span>Match Kundli Now</span>
        </button>
      </div>
    </div>
  );
}
