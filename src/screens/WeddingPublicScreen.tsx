import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileBadge2,
  Heart,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { WeddingRecord } from '@/types/rishta';
import { getSyncModeLabel, loadWeddingRecord } from '@/lib/firebase';
import {
  buildWeddingShareUrl,
  decodeWeddingPayload,
  stripUnconsentedPhotos,
} from '@/lib/sharePayload';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';
import { RishtaCertificate } from '@/components/result/RishtaCertificate';
import { WeddingCardView } from '@/components/result/WeddingCardView';
import { AshirwadWall } from '@/components/wedding/AshirwadWall';

export interface WeddingPublicScreenProps {
  onCreateOwn: () => void;
  onTriggerCelebration: () => void;
}

function sanitizeRecordForPublic(raw: WeddingRecord): WeddingRecord {
  return {
    ...raw,
    kundli: {
      ...raw.kundli,
      partnerA: stripUnconsentedPhotos(raw.kundli.partnerA),
      partnerB: stripUnconsentedPhotos(raw.kundli.partnerB),
    },
  };
}

function firePublicConfetti() {
  try {
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.5 },
      colors: ['#FFC83D', '#FF2E88', '#FF9800', '#FFF4E0'],
    });
  } catch {
    // Ignore in constrained browsers
  }
}

export function WeddingPublicScreen({
  onCreateOwn,
  onTriggerCelebration,
}: WeddingPublicScreenProps) {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const encodedPayload = searchParams.get('d');

  const [record, setRecord] = useState<WeddingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'certificate' | 'patrika'>('certificate');
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const celebratedRef = useRef<string>('');

  const showToast = useCallback((text: string, kind: 'success' | 'error' = 'success') => {
    setToast({ text, kind });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3800);
  }, []);

  useEffect(() => {
    let active = true;

    async function resolveWedding() {
      setLoading(true);
      let stored: WeddingRecord | null = null;
      if (id) {
        try {
          stored = await loadWeddingRecord(id);
        } catch {
          stored = null;
        }
      }

      const decoded = encodedPayload ? decodeWeddingPayload(encodedPayload) : null;

      let resolved: WeddingRecord | null = null;
      if (stored && decoded) {
        resolved = {
          ...decoded,
          ...stored,
          agreedDowry: stored.agreedDowry?.length ? stored.agreedDowry : decoded.agreedDowry,
          auntyRoast: stored.auntyRoast || decoded.auntyRoast,
          padosiRumour: stored.padosiRumour || decoded.padosiRumour,
          customVenue: stored.customVenue || decoded.customVenue,
        };
      } else if (stored) {
        resolved = stored;
      } else if (decoded) {
        resolved = decoded;
      }

      if (!active) return;
      setRecord(resolved ? sanitizeRecordForPublic(resolved) : null);
      setLoading(false);
    }

    void resolveWedding();
    return () => {
      active = false;
    };
  }, [id, encodedPayload]);

  // Fire celebration once when the wedding page successfully resolves
  useEffect(() => {
    if (!record) return;
    if (celebratedRef.current === record.id) return;
    celebratedRef.current = record.id;
    onTriggerCelebration();
    firePublicConfetti();
    sfx.playShehnaiFanfare();
  }, [record, onTriggerCelebration]);

  const safeRecord = useMemo(
    () => (record ? sanitizeRecordForPublic(record) : null),
    [record]
  );

  const shareUrl = useMemo(() => {
    if (!safeRecord) return '';
    try {
      return buildWeddingShareUrl(safeRecord);
    } catch {
      return typeof window !== 'undefined' ? window.location.href : '';
    }
  }, [safeRecord]);

  const handleDownloadPng = async () => {
    if (!cardRef.current || !safeRecord) return;
    sfx.playClick();
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#4B0718',
      });
      const link = document.createElement('a');
      link.download = `rishta-wedding-${safeRecord.id}-${activeTab}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Wedding card PNG saved!');
      sfx.playWin98Ding();
    } catch {
      showToast('Could not generate PNG in this browser. Try taking a screenshot!', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!shareUrl) return;
    sfx.playClick();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        showToast('Wedding Page link copied!');
        window.setTimeout(() => setCopied(false), 2400);
        return;
      }
    } catch {
      // Fallback below
    }
    showToast('Copy the URL directly from your browser address bar.', 'error');
  };

  const handleShowerPetals = useCallback(() => {
    onTriggerCelebration();
    firePublicConfetti();
  }, [onTriggerCelebration]);

  if (loading) {
    return (
      <section className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-12">
        <Win98Window
          title="LOADING_MANDAP.EXE"
          variant="maroon"
          badge="SYNCING"
          bodyClassName="p-8 text-center space-y-3"
        >
          <Loader2 className="w-10 h-10 text-[#5B0A1E] animate-spin mx-auto" aria-hidden="true" />
          <p className="font-display text-2xl text-[#5B0A1E]">
            Decorating the Digital Mandap...
          </p>
          <p className="text-xs sm:text-sm text-[#4A1220]">
            Fetching certificates, marigold garlands, and Pandit ji’s ledger.
          </p>
        </Win98Window>
      </section>
    );
  }

  if (!safeRecord) {
    return (
      <section className="w-full max-w-xl mx-auto px-3 sm:px-4 py-10">
        <Win98Window
          title="BROKEN_MANDAP.EXE — 404 Wedding Not Found"
          variant="navy"
          badge="ERR 404"
          bodyClassName="p-6 text-center space-y-4"
        >
          <div className="w-16 h-16 rounded-full bg-[#C62828]/15 border-2 border-[#C62828] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-9 h-9 text-[#C62828]" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl text-[#5B0A1E]">
            Broken Mandap! Wedding Not Found
          </h1>
          <p className="font-aunty text-base text-[#4A1220]">
            Either this rishta link is incomplete, Fufa ji accidentally deleted the URL, or the shaadi card was opened without its <code className="font-exe text-sm bg-[#FCE7C4] px-1">?d=</code> payload.
          </p>
          <p className="font-exe text-xs text-[#7A142D]">
            REQUESTED ID: {id || '(missing)'}
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onCreateOwn();
            }}
            className="btn-shaadi rounded-sm px-6 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Make a Rishta for YOUR Laptop!</span>
          </button>
        </Win98Window>
      </section>
    );
  }

  const syncLabel = getSyncModeLabel();

  return (
    <section className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6">
      {/* Public Invite Banner */}
      <header className="text-center space-y-2">
        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC83D] text-[#3D0513] border-2 border-[#5B0A1E] px-3.5 py-1 text-xs font-bold uppercase tracking-widest shadow">
            <Heart className="w-3.5 h-3.5 fill-[#FF2E88] text-[#FF2E88]" aria-hidden="true" />
            <span>Public Wedding Page</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-[#3D0513]/85 text-[#FCE7C4] border border-[#FFC83D]/50 px-3 py-1 text-[11px] font-exe tracking-wider">
            {syncLabel}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl text-gold-foil leading-tight">
          {safeRecord.kundli.partnerA.name} weds {safeRecord.kundli.partnerB.name}
        </h1>
        <p className="font-aunty text-sm sm:text-base text-[#FCE7C4]">
          You are cordially invited to view the official certificate &amp; leave a blessing below!
        </p>
      </header>

      {toast && (
        <div
          role="status"
          className={`max-w-xl mx-auto rounded-sm px-4 py-2 border-2 text-xs sm:text-sm font-semibold text-center ${
            toast.kind === 'error'
              ? 'bg-[#C62828] border-[#FFC83D] text-white'
              : 'bg-[#1B5E20] border-[#FFC83D] text-[#FFF4E0]'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* View Toggle & Export Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            setActiveTab('certificate');
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm text-xs sm:text-sm font-bold border-2 ${
            activeTab === 'certificate'
              ? 'bg-[#FFC83D] text-[#3D0513] border-[#5B0A1E]'
              : 'bg-[#3D0513]/80 text-[#FFF4E0] border-[#FFC83D]/50'
          }`}
        >
          <FileBadge2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Official Certificate</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            setActiveTab('patrika');
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm text-xs sm:text-sm font-bold border-2 ${
            activeTab === 'patrika'
              ? 'bg-[#FFC83D] text-[#3D0513] border-[#5B0A1E]'
              : 'bg-[#3D0513]/80 text-[#FFF4E0] border-[#FFC83D]/50'
          }`}
        >
          <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Shadi Patrika Card</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="btn-gold rounded-sm px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          ) : (
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{downloading ? 'Saving...' : 'Download PNG'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyUrl}
          className="btn-teal rounded-sm px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
        >
          {copied ? (
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{copied ? 'Copied!' : 'Copy Link'}</span>
        </button>
      </div>

      {/* Certificate / Card — ALWAYS isPublicView={true} */}
      <div>
        {activeTab === 'certificate' ? (
          <RishtaCertificate
            ref={cardRef}
            id="public-certificate-export"
            record={safeRecord}
            shareUrl={shareUrl}
            isPublicView={true}
            animatedSeal={true}
          />
        ) : (
          <WeddingCardView
            ref={cardRef}
            id="public-patrika-export"
            record={safeRecord}
            shareUrl={shareUrl}
            isPublicView={true}
            animatedSeal={true}
          />
        )}
      </div>

      {/* Live Ashirwad Wall Guestbook */}
      <AshirwadWall weddingId={safeRecord.id} onShowerPetals={handleShowerPetals} />

      {/* Viral CTA */}
      <div className="patrika-card rounded-sm p-5 sm:p-7 text-center space-y-3 max-w-2xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E6E0B]">
          Your Laptop Is Also Getting Old...
        </p>
        <h2 className="font-display text-2xl sm:text-4xl text-[#5B0A1E]">
          Don’t let it stay single in 2026!
        </h2>
        <p className="font-aunty text-sm sm:text-base text-[#4A1220]">
          Generate your laptop’s biodata, face an AI aunty roast, match 36 Gunas, and get your own wax-sealed Shadi Patrika in 60 seconds.
        </p>
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onCreateOwn();
          }}
          className="btn-shaadi rounded-sm px-6 py-3 text-sm sm:text-base inline-flex items-center gap-2 mt-1"
        >
          <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Make a Rishta for YOUR Laptop!</span>
        </button>
      </div>
    </section>
  );
}

export default WeddingPublicScreen;
