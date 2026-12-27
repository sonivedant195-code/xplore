import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Cpu, HardDrive, MapPin, Battery, ShieldCheck, Sparkles, Quote } from 'lucide-react';
import type { LaptopBiodata, WeddingRecord } from '@/types/rishta';
import { APP_META } from '@/lib/constants';
import { getSafeQrValue, stripUnconsentedPhotos } from '@/lib/sharePayload';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import {
  PaisleyCorner,
  ToranBanner,
  KalashIcon,
  ShubhLabhHeader,
  DiyaLamp,
} from '@/components/ui/SvgMotifs';
import { WaxSeal } from '@/components/ui/WaxSeal';
import { ProfileArt } from '@/components/ui/ProfileArt';

export interface RishtaCertificateProps {
  record: WeddingRecord;
  shareUrl: string;
  isPublicView?: boolean;
  animatedSeal?: boolean;
  id?: string;
  className?: string;
}

function getProfileKey(biodata: LaptopBiodata): string | undefined {
  if ('profileKey' in biodata && typeof biodata.profileKey === 'string') {
    return biodata.profileKey;
  }
  return biodata.photoPreset || undefined;
}

function getImageUrl(biodata: LaptopBiodata): string | undefined {
  if ('imageUrl' in biodata && typeof biodata.imageUrl === 'string') {
    return biodata.imageUrl;
  }
  return undefined;
}

function PartnerCard({
  partner,
  roleLabel,
}: {
  partner: LaptopBiodata;
  roleLabel: string;
}) {
  return (
    <div className="flex flex-col items-center text-center bg-[#FFF9EE]/90 border border-[#D99B16]/50 rounded-sm px-3 py-4 shadow-sm min-w-0">
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E6E0B] mb-2">
        {roleLabel}
      </span>

      <OrnateFrame
        sticker={partner.frameSticker}
        label={partner.formFactor}
        size="sm"
        className="mb-4"
      >
        <ProfileArt
          profileKey={getProfileKey(partner)}
          photoDataUrl={partner.photoDataUrl}
          imageUrl={getImageUrl(partner)}
          name={partner.name}
          gotra={partner.gotra}
          alt={`${partner.name} portrait`}
          className="w-full h-full"
        />
      </OrnateFrame>

      <h3 className="font-display text-xl sm:text-2xl leading-tight text-[#5B0A1E] break-words max-w-full">
        {partner.name}
      </h3>
      <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#5B0A1E] text-[#FFC83D] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide">
        {partner.gotra} Gotra
      </p>

      <div className="mt-2.5 w-full space-y-1 text-[11px] sm:text-xs text-[#4A1220]">
        <p className="flex items-center justify-center gap-1.5 flex-wrap">
          <Cpu className="w-3.5 h-3.5 text-[#9E6E0B] shrink-0" aria-hidden="true" />
          <span>{partner.cpuCores} Cores • {partner.ramGb}GB RAM</span>
        </p>
        <p className="flex items-center justify-center gap-1.5 flex-wrap">
          <HardDrive className="w-3.5 h-3.5 text-[#9E6E0B] shrink-0" aria-hidden="true" />
          <span>{partner.storageGb}GB • {partner.ageYears} yrs old</span>
        </p>
        <p className="flex items-center justify-center gap-1.5 flex-wrap">
          <Battery className="w-3.5 h-3.5 text-[#9E6E0B] shrink-0" aria-hidden="true" />
          <span>
            {partner.batteryLevel}% Battery
            {partner.batteryCharging ? ' (On Charger)' : ''}
          </span>
        </p>
      </div>
    </div>
  );
}

export const RishtaCertificate = forwardRef<HTMLDivElement, RishtaCertificateProps>(
  function RishtaCertificate(
    {
      record,
      shareUrl,
      isPublicView = false,
      animatedSeal = true,
      id,
      className = '',
    },
    ref
  ) {
    // STRICT PRIVACY: strip webcam/uploaded photos on public view unless consented
    const partnerA = isPublicView
      ? stripUnconsentedPhotos(record.kundli.partnerA)
      : record.kundli.partnerA;
    const partnerB = isPublicView
      ? stripUnconsentedPhotos(record.kundli.partnerB)
      : record.kundli.partnerB;

    const venue = record.customVenue?.trim() || record.kundli.venue || APP_META.defaultVenue;
    const score = record.kundli.totalScore;
    const maxScore = record.kundli.maxScore || 36;
    const issuedDate = (() => {
      try {
        return new Date(record.createdAt).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
      } catch {
        return record.createdAt;
      }
    })();

    return (
      <div
        ref={ref}
        id={id}
        className={`w-full max-w-[820px] mx-auto bg-[#4B0718] p-3 sm:p-6 md:p-7 rounded-sm ${className}`}
      >
        <div className="patrika-card patrika-grain relative overflow-hidden p-2 sm:p-3">
          {/* Corner Paisley Motifs */}
          <div className="pointer-events-none absolute top-1.5 left-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90">
            <PaisleyCorner flip="tl" className="w-full h-full" />
          </div>
          <div className="pointer-events-none absolute top-1.5 right-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90">
            <PaisleyCorner flip="tr" className="w-full h-full" />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90">
            <PaisleyCorner flip="bl" className="w-full h-full" />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-10 h-10 sm:w-12 sm:h-12 opacity-90">
            <PaisleyCorner flip="br" className="w-full h-full" />
          </div>

          <div className="patrika-inner-border relative z-10 px-3 py-4 sm:px-7 sm:py-6">
            {/* Festive Top Toran */}
            <div className="w-full overflow-hidden -mt-2 mb-2">
              <ToranBanner className="w-full max-h-12" />
            </div>

            {/* Shubh Labh Header */}
            <div className="flex justify-center mb-2">
              <ShubhLabhHeader className="max-w-full" />
            </div>

            {/* Title Block */}
            <header className="text-center border-b-2 border-[#D99B16]/50 pb-4 mb-5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#5B0A1E] border border-[#FFC83D] px-3 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#FFC83D] mb-2">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Official Matrimonial Decree</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl text-[#5B0A1E] leading-tight tracking-wide">
                Official Rishta Certificate
              </h1>
              <p className="font-aunty text-sm sm:text-base text-[#7A142D] mt-1">
                Registered under the Silicon Parivaar Act, 1998 • Certified by SharmajiAunty.dll
              </p>

              {record.isOverrideElopement && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-sm bg-[#FF2E88] text-[#FFF4E0] border-2 border-[#5B0A1E] px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-sm">
                  <span>Court Marriage / Elopement Override</span>
                </div>
              )}
            </header>

            {/* Couple Portraits + Guna Medallion */}
            <section className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-5 mb-5">
              <PartnerCard partner={partnerA} roleLabel="Partner A • Vadhu / Var" />

              <div className="flex flex-col items-center justify-center text-center px-1 py-1">
                <KalashIcon className="w-10 h-10 sm:w-12 sm:h-12 mb-1" />
                <span className="font-aunty text-lg text-[#9E6E0B] font-bold leading-none mb-2">
                  weds
                </span>
                <div className="rounded-full bg-[#5B0A1E] border-[3px] border-[#FFC83D] px-4 py-3 shadow-md ring-2 ring-[#5B0A1E]/20 min-w-[116px]">
                  <div className="font-display text-2xl sm:text-3xl text-[#FFC83D] leading-none">
                    {score} / {maxScore}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFF4E0] mt-1">
                    Gunas
                  </div>
                </div>
                <p className="mt-2 max-w-[140px] text-[11px] font-semibold text-[#5B0A1E] leading-snug">
                  {record.kundli.verdictTitle}
                </p>
              </div>

              <PartnerCard partner={partnerB} roleLabel="Partner B • Jeevan Sathi" />
            </section>

            {/* Key Wedding Details */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div className="bg-[#FFF9EE] border border-[#D99B16]/60 rounded-sm px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E6E0B]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Shubh Muhurat Date</span>
                </div>
                <p className="mt-1 text-sm sm:text-base font-semibold text-[#3D0513] break-words">
                  {record.kundli.muhuratDate}
                </p>
              </div>

              <div className="bg-[#FFF9EE] border border-[#D99B16]/60 rounded-sm px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9E6E0B]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Shaadi Venue</span>
                </div>
                <p className="mt-1 text-sm sm:text-base font-semibold text-[#3D0513] break-words">
                  {venue}
                </p>
              </div>
            </section>

            {/* Agreed Shagun / Dowry List */}
            {record.agreedDowry.length > 0 && (
              <section className="mb-4 bg-[#FCE7C4]/80 border border-dashed border-[#9E6E0B] rounded-sm px-3.5 py-3">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B0A1E] mb-2">
                  <ShieldCheck className="w-4 h-4 text-[#9E6E0B] shrink-0" aria-hidden="true" />
                  <span>Agreed Shagun &amp; Courtroom Settlement Items</span>
                </h4>
                <ul className="flex flex-wrap gap-2">
                  {record.agreedDowry.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E0] border border-[#D99B16] px-2.5 py-1 text-xs font-medium text-[#3D0513]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF2E88] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Verdict Summary + Aunty Quote & Padosi Rumour */}
            <section className="space-y-2.5 mb-5">
              <p className="text-center text-xs sm:text-sm text-[#4A1220] bg-[#FFF9EE]/75 border border-[#D99B16]/40 rounded-sm px-3 py-2 italic">
                “{record.kundli.verdictSummary}”
              </p>

              {(record.auntyRoast || record.padosiRumour) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {record.auntyRoast && (
                    <blockquote className="bg-[#FFF9EE] border-l-4 border-[#FF2E88] px-3 py-2.5 rounded-r-sm">
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#CC1666] mb-1">
                        <Quote className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Aunty Verdict</span>
                      </div>
                      <p className="font-aunty text-xs sm:text-sm text-[#3D0513] leading-snug">
                        “{record.auntyRoast}”
                      </p>
                    </blockquote>
                  )}

                  {record.padosiRumour && (
                    <blockquote className="bg-[#FFF9EE] border-l-4 border-[#D99B16] px-3 py-2.5 rounded-r-sm">
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#9E6E0B] mb-1">
                        <Quote className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Padosi Rumour Bureau</span>
                      </div>
                      <p className="font-aunty text-xs sm:text-sm text-[#3D0513] leading-snug">
                        “{record.padosiRumour}”
                      </p>
                    </blockquote>
                  )}
                </div>
              )}
            </section>

            {/* Footer: Signatures, Wax Seal, QR Code */}
            <footer className="border-t-2 border-dashed border-[#9E6E0B]/55 pt-4 flex flex-col sm:flex-row items-center justify-between gap-5">
              {/* Signatures */}
              <div className="text-center sm:text-left space-y-2 order-2 sm:order-1">
                <div className="flex items-end justify-center sm:justify-start gap-4">
                  <div className="text-center">
                    <div className="font-aunty text-base font-bold text-[#5B0A1E] border-b border-[#5B0A1E]/50 px-2">
                      Shri CPU Dev
                    </div>
                    <div className="text-[10px] text-[#7A142D] uppercase tracking-wider mt-0.5">
                      Chief Pandit
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-aunty text-base font-bold text-[#5B0A1E] border-b border-[#5B0A1E]/50 px-2">
                      Smt. Sharmaji
                    </div>
                    <div className="text-[10px] text-[#7A142D] uppercase tracking-wider mt-0.5">
                      Head Aunty
                    </div>
                  </div>
                </div>
                <div className="text-[11px] font-exe text-[#5B0A1E] tracking-wide">
                  CERT ID: {record.id} • ISSUED: {issuedDate}
                </div>
                <p className="text-[11px] font-semibold text-[#9E6E0B]">
                  {APP_META.name} — {APP_META.closing}
                </p>
              </div>

              {/* Animated Gold Wax Seal */}
              <div className="shrink-0 order-1 sm:order-2 flex items-center justify-center">
                <WaxSeal
                  label="VERIFIED"
                  sublabel="RISHTA.EXE"
                  animated={animatedSeal}
                  size="md"
                />
              </div>

              {/* Real Scannable QR Code */}
              <div className="flex flex-col items-center text-center order-3 shrink-0">
                <div className="bg-white p-2 border-2 border-[#5B0A1E] shadow-sm rounded-sm">
                  <QRCodeSVG
                    value={getSafeQrValue(shareUrl, record.id)}
                    size={88}
                    level="L"
                    fgColor="#3D0513"
                    bgColor="#FFFFFF"
                    includeMargin={false}
                  />
                </div>
                <span className="mt-1.5 text-[10px] font-semibold text-[#5B0A1E] max-w-[132px] leading-tight">
                  Scan with any phone for the Wedding Page!
                </span>
              </div>
            </footer>

            {/* Bottom decorative diyas on larger screens */}
            <div className="hidden sm:flex items-center justify-between mt-3 px-6 pointer-events-none opacity-85">
              <DiyaLamp className="w-7 h-7" />
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#9E6E0B] font-semibold">
                {APP_META.event}
              </span>
              <DiyaLamp className="w-7 h-7" />
            </div>
          </div>
        </div>
      </div>
    );
  }
);

export default RishtaCertificate;
