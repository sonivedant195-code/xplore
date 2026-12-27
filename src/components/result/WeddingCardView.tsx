import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Heart, MapPin, Calendar, Wifi, Flame, Cable, Zap } from 'lucide-react';
import type { LaptopBiodata, WeddingRecord } from '@/types/rishta';
import { APP_META } from '@/lib/constants';
import { getSafeQrValue, stripUnconsentedPhotos } from '@/lib/sharePayload';
import {
  PaisleyCorner,
  ToranBanner,
  ShubhLabhHeader,
  KalashIcon,
} from '@/components/ui/SvgMotifs';
import { WaxSeal } from '@/components/ui/WaxSeal';
import { ProfileArt } from '@/components/ui/ProfileArt';

export interface WeddingCardViewProps {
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

const ITINERARY_ITEMS = [
  {
    event: 'Haldi',
    detail: 'Thermal Paste Application',
    time: '10:00 AM',
    icon: Flame,
  },
  {
    event: 'Baraat',
    detail: '100Mbps Wi-Fi Procession',
    time: '05:30 PM',
    icon: Wifi,
  },
  {
    event: 'Pheras',
    detail: '7 USB-C Cycles',
    time: '07:15 PM',
    icon: Cable,
  },
  {
    event: 'Reception',
    detail: 'Free 140W Charging',
    time: '08:30 PM',
    icon: Zap,
  },
] as const;

export const WeddingCardView = forwardRef<HTMLDivElement, WeddingCardViewProps>(
  function WeddingCardView(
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
    // STRICT PRIVACY: never expose unconsented webcam photos on public view
    const partnerA = isPublicView
      ? stripUnconsentedPhotos(record.kundli.partnerA)
      : record.kundli.partnerA;
    const partnerB = isPublicView
      ? stripUnconsentedPhotos(record.kundli.partnerB)
      : record.kundli.partnerB;

    const venue = record.customVenue?.trim() || record.kundli.venue || APP_META.defaultVenue;

    return (
      <div
        ref={ref}
        id={id}
        className={`w-full max-w-[540px] mx-auto bg-[#4B0718] p-3 sm:p-6 rounded-sm ${className}`}
      >
        <div className="patrika-card patrika-grain relative overflow-hidden p-2">
          {/* Corner Paisley ornaments */}
          <div className="pointer-events-none absolute top-1.5 left-1.5 w-9 h-9 sm:w-11 sm:h-11 opacity-90">
            <PaisleyCorner flip="tl" className="w-full h-full" />
          </div>
          <div className="pointer-events-none absolute top-1.5 right-1.5 w-9 h-9 sm:w-11 sm:h-11 opacity-90">
            <PaisleyCorner flip="tr" className="w-full h-full" />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-9 h-9 sm:w-11 sm:h-11 opacity-90">
            <PaisleyCorner flip="bl" className="w-full h-full" />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-9 h-9 sm:w-11 sm:h-11 opacity-90">
            <PaisleyCorner flip="br" className="w-full h-full" />
          </div>

          {/* Inner Royal Border */}
          <div className="border-2 border-[#5B0A1E] p-1">
            <div className="patrika-inner-border relative z-10 px-4 py-5 sm:px-7 sm:py-6 text-center">
              <div className="-mt-3 mb-2 overflow-hidden">
                <ToranBanner className="w-full max-h-11" />
              </div>

              <div className="flex justify-center mb-2">
                <ShubhLabhHeader className="max-w-full" />
              </div>

              {/* Blessings Header */}
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#9E6E0B]">
                || Shree Ganeshaya Namah ||
              </p>
              <p className="font-aunty text-sm sm:text-base text-[#5B0A1E] mt-2 leading-relaxed">
                With the blessings of <strong className="font-bold">Shri CPU Dev</strong> &amp;{' '}
                <strong className="font-bold">Smt. RAM Devi</strong>
              </p>
              <p className="text-[11px] sm:text-xs text-[#7A142D] mt-1">
                we cordially invite your esteemed device &amp; charger to witness the auspicious union of
              </p>

              {/* Groom / Partner A */}
              <div className="mt-5 flex flex-col items-center">
                <div className="w-20 h-20 rounded-full overflow-hidden border-[3px] border-[#D99B16] shadow-md bg-[#FCE7C4] mb-2">
                  <ProfileArt
                    profileKey={getProfileKey(partnerA)}
                    photoDataUrl={partnerA.photoDataUrl}
                    imageUrl={getImageUrl(partnerA)}
                    name={partnerA.name}
                    gotra={partnerA.gotra}
                    alt={`${partnerA.name} portrait`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11px] font-aunty text-[#9E6E0B] font-bold tracking-wide">
                  Chi. (Groom / Partner A)
                </span>
                <h2 className="font-display text-3xl sm:text-4xl text-[#5B0A1E] leading-tight mt-0.5 break-words max-w-full">
                  {partnerA.name}
                </h2>
                <p className="text-xs text-[#4A1220] mt-1">
                  {partnerA.gotra} Gotra • {partnerA.cpuCores}C / {partnerA.ramGb}GB RAM / {partnerA.storageGb}GB
                </p>
                <p className="font-aunty text-xs text-[#7A142D]">
                  ({partnerA.formFactor} Parivaar • Battery {partnerA.batteryLevel}%)
                </p>
              </div>

              {/* Weds Divider */}
              <div className="my-4 flex items-center justify-center gap-3">
                <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#D99B16] to-[#5B0A1E]" />
                <div className="flex flex-col items-center px-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#5B0A1E] border-2 border-[#FFC83D] px-3.5 py-1 text-[#FFC83D] shadow-sm">
                    <Heart className="w-3.5 h-3.5 fill-[#FF2E88] text-[#FF2E88]" aria-hidden="true" />
                    <span className="font-display text-sm tracking-wider">WEDS</span>
                    <Heart className="w-3.5 h-3.5 fill-[#FF2E88] text-[#FF2E88]" aria-hidden="true" />
                  </div>
                  <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#9E6E0B]">
                    {record.kundli.totalScore} / {record.kundli.maxScore} Gunas
                  </span>
                </div>
                <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#D99B16] to-[#5B0A1E]" />
              </div>

              {/* Bride / Partner B */}
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 rounded-full overflow-hidden border-[3px] border-[#D99B16] shadow-md bg-[#FCE7C4] mb-2">
                  <ProfileArt
                    profileKey={getProfileKey(partnerB)}
                    photoDataUrl={partnerB.photoDataUrl}
                    imageUrl={getImageUrl(partnerB)}
                    name={partnerB.name}
                    gotra={partnerB.gotra}
                    alt={`${partnerB.name} portrait`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11px] font-aunty text-[#9E6E0B] font-bold tracking-wide">
                  Sau. (Bride / Partner B)
                </span>
                <h2 className="font-display text-3xl sm:text-4xl text-[#5B0A1E] leading-tight mt-0.5 break-words max-w-full">
                  {partnerB.name}
                </h2>
                <p className="text-xs text-[#4A1220] mt-1">
                  {partnerB.gotra} Gotra • {partnerB.cpuCores}C / {partnerB.ramGb}GB RAM / {partnerB.storageGb}GB
                </p>
                <p className="font-aunty text-xs text-[#7A142D]">
                  ({partnerB.formFactor} Khandaan • Battery {partnerB.batteryLevel}%)
                </p>
              </div>

              {record.isOverrideElopement && (
                <div className="mt-3 inline-block rounded-sm bg-[#FF2E88] text-[#FFF4E0] border border-[#5B0A1E] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                  Special Edition: Love Marriage Override
                </div>
              )}

              {/* Muhurat & Venue Maroon Ribbon */}
              <div className="mt-5 bg-[#5B0A1E] text-[#FFF4E0] border-2 border-[#FFC83D] rounded-sm px-4 py-3 space-y-2 shadow-md">
                <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#FFC83D]">
                  <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{record.kundli.muhuratDate}</span>
                </div>
                <div className="h-px bg-[#FFC83D]/30" />
                <div className="flex items-start justify-center gap-2 text-xs sm:text-sm text-[#FFF4E0]">
                  <MapPin className="w-4 h-4 text-[#FFC83D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="break-words">{venue}</span>
                </div>
              </div>

              {/* Program / Itinerary */}
              <section className="mt-5 text-left bg-[#FFF9EE] border border-[#D99B16]/60 rounded-sm p-3.5 sm:p-4">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <KalashIcon className="w-5 h-5" />
                  <h3 className="font-display text-lg sm:text-xl text-[#5B0A1E] tracking-wide">
                    Program / Itinerary
                  </h3>
                  <KalashIcon className="w-5 h-5" />
                </div>

                <ul className="space-y-2.5">
                  {ITINERARY_ITEMS.map(({ event, detail, time, icon: Icon }) => (
                    <li
                      key={event}
                      className="flex items-center justify-between gap-2 text-xs sm:text-sm border-b border-dotted border-[#D99B16]/60 pb-2 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-[#5B0A1E] text-[#FFC83D] inline-flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <span className="font-bold text-[#5B0A1E]">{event}:</span>{' '}
                          <span className="text-[#4A1220]">{detail}</span>
                        </div>
                      </div>
                      <span className="font-exe text-sm text-[#9E6E0B] whitespace-nowrap shrink-0">
                        {time}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Agreed Shagun Note */}
              {record.agreedDowry.length > 0 && (
                <p className="mt-3 text-[11px] text-[#5B0A1E] bg-[#FCE7C4]/80 border border-dashed border-[#9E6E0B]/70 rounded-sm px-3 py-2">
                  <strong className="uppercase tracking-wider">Shagun Settlement:</strong>{' '}
                  {record.agreedDowry.join(' • ')}
                </p>
              )}

              {/* RSVP Block */}
              <div className="mt-4 pt-3 border-t border-dashed border-[#9E6E0B]/60">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9E6E0B]">
                  RSVP
                </p>
                <p className="font-aunty text-sm sm:text-base font-bold text-[#5B0A1E]">
                  Team Rishta.exe &amp; 14 Opinionated Relatives
                </p>
                <p className="text-[11px] italic text-[#7A142D]">
                  No boxed mithai please — blessings, thermal paste &amp; long USB-C cables only.
                </p>
              </div>

              {/* Wax Seal + QR */}
              <div className="mt-4 pt-3 border-t border-[#D99B16]/40 flex flex-col sm:flex-row items-center justify-center gap-5">
                <WaxSeal
                  label="PATRIKA"
                  sublabel="SHUBH VIVAH"
                  animated={animatedSeal}
                  size="sm"
                />

                <div className="flex flex-col items-center">
                  <div className="bg-white p-1.5 border-2 border-[#5B0A1E] rounded-sm shadow-sm">
                    <QRCodeSVG
                      value={getSafeQrValue(shareUrl, record.id)}
                      size={78}
                      level="L"
                      fgColor="#3D0513"
                      bgColor="#FFFFFF"
                      includeMargin={false}
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-semibold text-[#5B0A1E]">
                    Scan for Ashirwad Wall!
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#9E6E0B] font-semibold">
                {APP_META.closing}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

export default WeddingCardView;
