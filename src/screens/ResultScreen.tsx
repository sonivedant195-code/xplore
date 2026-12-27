import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Heart,
  Loader2,
  Lock,
  RefreshCw,
  ScrollText,
  Share2,
  ShieldAlert,
  Sparkles,
  FileBadge2,
} from 'lucide-react';
import type { KundliResult, WeddingRecord } from '@/types/rishta';
import { saveWeddingRecord } from '@/lib/firebase';
import { buildWeddingShareUrl } from '@/lib/sharePayload';
import { sfx } from '@/lib/audio';
import { createId } from '@/lib/storage';
import { Win98Window } from '@/components/ui/Win98Window';
import { RishtaCertificate } from '@/components/result/RishtaCertificate';
import { WeddingCardView } from '@/components/result/WeddingCardView';
import { RejectionScreen } from '@/components/result/RejectionScreen';

export interface ResultScreenProps {
  result: KundliResult | null;
  agreedDowry: string[];
  auntyRoast?: string;
  padosiRumour?: string;
  isOverrideElopement?: boolean;
  onRecordSaved: (record: WeddingRecord) => void;
  onTriggerShake: () => void;
  onTriggerCelebration: () => void;
  onOpenWeddingPage: (id: string, query?: string) => void;
  onGoMatches: () => void;
  onGoKundli: () => void;
  onGoBiodata: () => void;
  onStartEscape?: () => void;
  onCertificateDownloaded?: (matched: boolean) => void;
}

function sanitizeFilename(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'laptop';
}

function fireWeddingConfetti() {
  const colors = ['#FFC83D', '#FF2E88', '#FF9800', '#FFF4E0'];
  try {
    confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.58 },
      colors,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 58,
        origin: { x: 0.08, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 58,
        origin: { x: 0.92, y: 0.65 },
        colors,
      });
    }, 280);
  } catch {
    // Ignore confetti failures in constrained environments
  }
}

export function ResultScreen({
  result,
  agreedDowry,
  auntyRoast,
  padosiRumour,
  isOverrideElopement = false,
  onRecordSaved,
  onTriggerShake,
  onTriggerCelebration,
  onOpenWeddingPage,
  onGoMatches,
  onGoKundli,
  onGoBiodata,
  onStartEscape,
  onCertificateDownloaded,
}: ResultScreenProps) {
  const [activeTab, setActiveTab] = useState<'certificate' | 'patrika'>('certificate');
  const [elopedLocally, setElopedLocally] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [fallbackId] = useState(() => createId('rishta'));

  const cardRef = useRef<HTMLDivElement | null>(null);
  const savedKeyRef = useRef<string>('');
  const celebratedKeyRef = useRef<string>('');

  const showToast = useCallback((text: string, kind: 'success' | 'error' = 'success') => {
    setToast({ text, kind });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4200);
  }, []);

  const effectiveElopement = Boolean(isOverrideElopement || elopedLocally);
  const isSuccess = Boolean(result && (result.matched || effectiveElopement));

  const record = useMemo<WeddingRecord | null>(() => {
    if (!result) return null;
    const baseId = result.id?.trim() || fallbackId;
    const id = effectiveElopement && !result.matched ? `${baseId}-elope` : baseId;
    return {
      id,
      kundli: result,
      agreedDowry,
      auntyRoast,
      padosiRumour,
      customVenue: result.venue,
      createdAt: result.matchedAt || new Date().toISOString(),
      isOverrideElopement: effectiveElopement,
    };
  }, [result, fallbackId, effectiveElopement, agreedDowry, auntyRoast, padosiRumour]);

  const shareUrl = useMemo(() => {
    if (!record) return '';
    try {
      return buildWeddingShareUrl(record);
    } catch {
      return '';
    }
  }, [record]);

  const shareQuery = useMemo(() => {
    if (!shareUrl) return undefined;
    try {
      const parsed = new URL(shareUrl);
      return parsed.search || undefined;
    } catch {
      const idx = shareUrl.indexOf('?');
      return idx >= 0 ? shareUrl.slice(idx) : undefined;
    }
  }, [shareUrl]);

  // Persist record + fire celebrations on successful match
  useEffect(() => {
    if (!record || !isSuccess) return;

    const saveKey = `${record.id}|${record.agreedDowry.join(',')}|${String(
      Boolean(record.isOverrideElopement)
    )}|${record.auntyRoast ?? ''}|${record.padosiRumour ?? ''}`;

    if (savedKeyRef.current !== saveKey) {
      savedKeyRef.current = saveKey;
      onRecordSaved(record);
      void Promise.resolve(saveWeddingRecord(record)).catch(() => {
        // Already cached via parent callback; ignore remote failures silently
      });
    }

    if (celebratedKeyRef.current !== record.id) {
      celebratedKeyRef.current = record.id;
      onTriggerCelebration();
      fireWeddingConfetti();
      sfx.playKundliAcceptBgm(100, 20000);
      const sealTimer = window.setTimeout(() => {
        sfx.playWaxSeal();
      }, 480);
      return () => {
        window.clearTimeout(sealTimer);
        sfx.stopKundliAcceptBgm();
      };
    }
  }, [record, isSuccess, onRecordSaved, onTriggerCelebration]);

  const handleOverrideElope = useCallback(() => {
    setElopedLocally(true);
    showToast('Court Marriage approved! Aunties are dramatically fanning themselves.');
  }, [showToast]);

  const handleDownloadPng = async () => {
    if (!cardRef.current || !record) return;
    sfx.playClick();
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#4B0718',
      });
      const fileA = sanitizeFilename(record.kundli.partnerA.name);
      const fileB = sanitizeFilename(record.kundli.partnerB.name);
      const suffix = activeTab === 'certificate' ? 'certificate' : 'shadi-patrika';
      const link = document.createElement('a');
      link.download = `rishta-${fileA}-weds-${fileB}-${suffix}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('PNG saved! Frame it before Sharma ji asks for proof.');
      sfx.playWin98Ding();
      onCertificateDownloaded?.(Boolean(record.kundli.matched));
    } catch {
      showToast(
        'Browser blocked PNG export. Please take a screenshot or use Open Public Wedding Page!',
        'error'
      );
    } finally {
      setDownloading(false);
    }
  };

  const copyText = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.focus();
      el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    sfx.playClick();
    const ok = await copyText(shareUrl);
    if (ok) {
      setCopied(true);
      showToast('Public Wedding link copied! Paste it in the family WhatsApp group.');
      window.setTimeout(() => setCopied(false), 2500);
    } else {
      showToast('Could not auto-copy link. Open Public Wedding Page and copy the URL.', 'error');
    }
  };

  const handleShare = async () => {
    if (!shareUrl || !record) return;
    sfx.playClick();
    const shareTitle = `${record.kundli.partnerA.name} weds ${record.kundli.partnerB.name} — Rishta.exe`;
    const shareText = `Official ${record.kundli.totalScore}/36 Gunas match! Bless this laptop shaadi on the Ashirwad Wall:`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        showToast('Shared! Waiting for relatives to send shagun.');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    await handleCopyLink();
  };

  // Empty state if user navigates directly to /result without a match
  if (!result || !record) {
    return (
      <section className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-10">
        <Win98Window
          title="CERTIFICATE_NOT_FOUND.EXE"
          variant="navy"
          badge="NO MATCH"
          bodyClassName="p-6 text-center space-y-4"
        >
          <ScrollText className="w-12 h-12 text-[#5B0A1E] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-3xl text-[#5B0A1E]">
            No Rishta Ready Yet!
          </h2>
          <p className="text-sm text-[#4A1220]">
            Pandit ji needs a completed Kundli match before issuing the wax-sealed certificate.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onGoBiodata();
              }}
              className="btn-gold rounded-sm px-4 py-2 text-sm"
            >
              Create Laptop Biodata
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onGoMatches();
              }}
              className="win98-button px-4 py-2"
            >
              Swipe Matches
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onGoKundli();
              }}
              className="btn-shaadi rounded-sm px-4 py-2 text-sm"
            >
              Open Kundli Matcher
            </button>
          </div>
        </Win98Window>
      </section>
    );
  }

  // Rejection state (score < 18 and user hasn't eloped)
  if (!isSuccess) {
    return (
      <RejectionScreen
        result={result}
        onTriggerShake={onTriggerShake}
        onRetryMatches={onGoMatches}
        onRetryKundli={onGoKundli}
        onOverrideElope={() => {
          if (onStartEscape) {
            onStartEscape();
            return;
          }
          handleOverrideElope();
        }}
      />
    );
  }

  // Check webcam/upload privacy status for the public QR link notice
  const livePartners = [result.partnerA, result.partnerB].filter((p) => p.photoIsLiveCapture && p.photoDataUrl);
  const includedLiveCount = livePartners.filter((p) => p.photoConsentPublic).length;
  const hiddenLiveCount = livePartners.length - includedLiveCount;

  return (
    <section className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
      {/* Celebratory Header Bar */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC83D] text-[#3D0513] border-2 border-[#5B0A1E] px-4 py-1 text-xs font-bold uppercase tracking-widest shadow-md">
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {effectiveElopement && !result.matched
              ? 'Court Marriage Approved — Elopement Certificate Issued!'
              : 'Badhai Ho! Rishta Pakka Ho Gaya!'}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl text-gold-foil leading-tight">
          {result.partnerA.name} &amp; {result.partnerB.name}
        </h1>
        <p className="font-aunty text-sm sm:text-base text-[#FCE7C4]">
          {result.totalScore} / {result.maxScore} Gunas • Download your wax-sealed keepsake or share the live Wedding Page QR!
        </p>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`max-w-2xl mx-auto rounded-sm px-4 py-2.5 border-2 text-xs sm:text-sm font-semibold text-center shadow-lg ${
            toast.kind === 'error'
              ? 'bg-[#C62828] border-[#FFC83D] text-white'
              : 'bg-[#1B5E20] border-[#FFC83D] text-[#FFF4E0]'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Privacy Notice Banner */}
      <div
        className={`max-w-3xl mx-auto rounded-sm px-3.5 py-2.5 border flex items-start gap-2.5 text-xs sm:text-sm ${
          includedLiveCount > 0
            ? 'bg-[#FCE7C4] border-[#D99B16] text-[#3D0513]'
            : 'bg-[#FFF4E0]/95 border-[#008080] text-[#004444]'
        }`}
      >
        {includedLiveCount > 0 ? (
          <ShieldAlert className="w-4 h-4 text-[#C62828] shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <Lock className="w-4 h-4 text-[#008080] shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <p className="leading-snug">
          <strong>Public QR Privacy Check:</strong>{' '}
          {livePartners.length === 0 && (
            <span>No webcam/uploaded photos attached — only illustrated preset artwork is shared on the public Wedding Page &amp; QR link.</span>
          )}
          {includedLiveCount > 0 && hiddenLiveCount === 0 && (
            <span>
              Public photo consent is <strong>ON</strong> for {includedLiveCount} uploaded/webcam photo
              {includedLiveCount > 1 ? 's' : ''}, so they will appear on the public QR Wedding Page.
            </span>
          )}
          {hiddenLiveCount > 0 && includedLiveCount === 0 && (
            <span>
              Your live/webcam photo is kept <strong>private</strong> (consent unchecked). The public QR Wedding Page automatically replaces it with safe illustrated preset artwork!
            </span>
          )}
          {hiddenLiveCount > 0 && includedLiveCount > 0 && (
            <span>
              {includedLiveCount} consented photo is included on the public QR link; {hiddenLiveCount} unconsented photo is automatically hidden and replaced with preset artwork.
            </span>
          )}
        </p>
      </div>

      {/* Mode Toggle Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3" role="tablist" aria-label="Certificate format">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'certificate'}
          onClick={() => {
            sfx.playClick();
            setActiveTab('certificate');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm text-xs sm:text-sm font-bold border-2 transition-all ${
            activeTab === 'certificate'
              ? 'bg-[#FFC83D] text-[#3D0513] border-[#5B0A1E] shadow-md -translate-y-0.5'
              : 'bg-[#3D0513]/80 text-[#FFF4E0] border-[#FFC83D]/50 hover:border-[#FFC83D]'
          }`}
        >
          <FileBadge2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Official Certificate</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'patrika'}
          onClick={() => {
            sfx.playClick();
            setActiveTab('patrika');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm text-xs sm:text-sm font-bold border-2 transition-all ${
            activeTab === 'patrika'
              ? 'bg-[#FFC83D] text-[#3D0513] border-[#5B0A1E] shadow-md -translate-y-0.5'
              : 'bg-[#3D0513]/80 text-[#FFF4E0] border-[#FFC83D]/50 hover:border-[#FFC83D]'
          }`}
        >
          <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Shadi Patrika Card</span>
        </button>
      </div>

      {/* Primary Action Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="btn-shaadi rounded-sm px-4 sm:px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          ) : (
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{downloading ? 'Generating PNG...' : 'Download PNG'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onOpenWeddingPage(record.id, shareQuery);
          }}
          className="btn-gold rounded-sm px-4 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Open Public Wedding Page</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="btn-teal rounded-sm px-4 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
        >
          {copied ? (
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{copied ? 'Copied!' : 'Copy Wedding Link'}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="win98-button px-4 py-2 inline-flex items-center gap-1.5"
        >
          <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onGoMatches();
          }}
          className="win98-button px-4 py-2 inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Find Another Match</span>
        </button>
      </div>

      {/* Rendered Keepsake Artifact */}
      <div className="pt-1 pb-4">
        {activeTab === 'certificate' ? (
          <RishtaCertificate
            ref={cardRef}
            id="rishta-certificate-export"
            record={record}
            shareUrl={shareUrl}
            isPublicView={false}
            animatedSeal={true}
          />
        ) : (
          <WeddingCardView
            ref={cardRef}
            id="rishta-patrika-export"
            record={record}
            shareUrl={shareUrl}
            isPublicView={false}
            animatedSeal={true}
          />
        )}
      </div>
    </section>
  );
}

export default ResultScreen;
