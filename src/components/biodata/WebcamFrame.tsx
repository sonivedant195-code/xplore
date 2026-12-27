import { useEffect, useRef, useState } from 'react';
import { Camera, Upload, RotateCcw, FlipHorizontal, ShieldCheck, AlertTriangle, StopCircle, Sparkles } from 'lucide-react';
import type { FrameSticker, GotraOS, LaptopBiodata } from '@/types/rishta';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import { ProfileArt } from '@/components/ui/ProfileArt';
import { sfx } from '@/lib/audio';

export interface WebcamFrameProps {
  photoDataUrl: string | null;
  photoPreset: string;
  photoIsLiveCapture: boolean;
  photoConsentPublic: boolean;
  frameSticker: FrameSticker;
  gotra: GotraOS;
  name: string;
  onChange: (
    patch: Partial<
      Pick<
        LaptopBiodata,
        'photoDataUrl' | 'photoPreset' | 'photoIsLiveCapture' | 'photoConsentPublic' | 'frameSticker'
      >
    >,
  ) => void;
}

const STUDIO_PRESETS: { id: string; label: string; subtitle: string; bg: string; emoji: string }[] = [
  { id: 'classic-laptop', label: 'Classic Laptop', subtitle: 'Sanskari Silver', bg: 'from-amber-100 to-rose-100', emoji: '💻' },
  { id: 'gaming-rig', label: 'Gaming Rig', subtitle: 'RGB Baraat', bg: 'from-purple-900 to-pink-700', emoji: '🎮' },
  { id: 'mac-royal', label: 'Mac Royal', subtitle: 'Shahi Unibody', bg: 'from-slate-100 to-amber-100', emoji: '👑' },
  { id: 'linux-penguin', label: 'Linux Rishi', subtitle: 'Open Gotra', bg: 'from-emerald-100 to-cyan-100', emoji: '🐧' },
  { id: 'retro-crt', label: 'Retro CRT', subtitle: '1998 Vintage', bg: 'from-teal-900 to-slate-800', emoji: '🖥️' },
];

const STICKER_OPTIONS: { id: FrameSticker; label: string; emoji: string }[] = [
  { id: 'none', label: 'Plain Gold', emoji: '✨' },
  { id: 'garland', label: 'Garland', emoji: '🌼' },
  { id: 'sehra', label: 'Sehra', emoji: '👑' },
  { id: 'dupatta', label: 'Dupatta', emoji: '🧣' },
  { id: 'shades', label: 'Shades', emoji: '😎' },
];

const MAX_DIM = 420;
const JPEG_QUALITY = 0.78;

function compressImageToDataUrl(
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  mirror = false,
): string {
  const safeW = Math.max(1, srcWidth);
  const safeH = Math.max(1, srcHeight);
  const side = Math.min(safeW, safeH);
  const sx = (safeW - side) / 2;
  const sy = (safeH - side) / 2;
  const target = Math.min(MAX_DIM, side);

  const canvas = document.createElement('canvas');
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.save();
  if (mirror) {
    ctx.translate(target, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, sx, sy, side, side, 0, 0, target, target);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

export function WebcamFrame({
  photoDataUrl,
  photoPreset,
  photoIsLiveCapture,
  photoConsentPublic,
  frameSticker,
  gotra,
  name,
  onChange,
}: WebcamFrameProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const countdownTimerRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [mirrored, setMirrored] = useState(true);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashing, setFlashing] = useState(false);
  const [processingUpload, setProcessingUpload] = useState(false);

  const stopStream = () => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdown(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {
        // Autoplay may wait briefly for frame metadata
      });
    }
  }, [cameraActive]);

  const startCamera = async () => {
    sfx.unlock();
    sfx.playClick();
    setCameraError(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Webcam API unavailable on this browser/origin. No tension — upload a photo or pick a vintage studio portrait below!',
      );
      return;
    }

    try {
      stopStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraError(
        'Camera permission denied or no webcam found. No worries! Upload a photo or pick a vintage studio portrait below.',
      );
      setCameraActive(false);
    }
  };

  const snapNow = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('Camera warming up — give it a second and click Snap again!');
      return;
    }

    sfx.playCameraShutter();
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 260);

    const dataUrl = compressImageToDataUrl(video, video.videoWidth, video.videoHeight, mirrored);
    if (dataUrl) {
      onChange({
        photoDataUrl: dataUrl,
        photoIsLiveCapture: true,
      });
      stopStream();
    }
  };

  const triggerCountdownSnap = () => {
    sfx.unlock();
    sfx.playClick();
    if (countdown !== null) return;

    let remaining = 3;
    setCountdown(remaining);
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdown(null);
        snapNow();
      } else {
        setCountdown(remaining);
      }
    }, 850);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setCameraError('Please upload an image file (JPG, PNG, WebP).');
      return;
    }

    setCameraError(null);
    setProcessingUpload(true);
    stopStream();

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const compressed = compressImageToDataUrl(img, img.naturalWidth, img.naturalHeight, false);
        if (compressed) {
          sfx.playCameraShutter();
          onChange({
            photoDataUrl: compressed,
            photoIsLiveCapture: true,
          });
        }
        setProcessingUpload(false);
      };
      img.onerror = () => {
        setCameraError('Could not read that image. Try another photo or studio preset!');
        setProcessingUpload(false);
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      } else {
        setProcessingUpload(false);
      }
    };
    reader.onerror = () => {
      setCameraError('Upload failed — try another image file.');
      setProcessingUpload(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (presetId: string) => {
    sfx.unlock();
    sfx.playClick();
    stopStream();
    setCameraError(null);
    onChange({
      photoDataUrl: null,
      photoPreset: presetId,
      photoIsLiveCapture: false,
    });
  };

  const handleRetake = () => {
    sfx.unlock();
    sfx.playClick();
    onChange({
      photoDataUrl: null,
      photoIsLiveCapture: false,
    });
    void startCamera();
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-[auto_minmax(0,1fr)] gap-6 items-start">
        {/* Golden Ornate Portrait Preview */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <OrnateFrame
              sticker={frameSticker}
              label={name.trim() || 'Future Dulha / Dulhan'}
              size="lg"
            >
              <div className="relative w-full h-full bg-maroon-deep overflow-hidden">
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className={`w-full h-full object-cover ${mirrored ? '-scale-x-100' : ''}`}
                    />
                    <div className="pointer-events-none absolute inset-3 border-2 border-dashed border-gold/70 rounded-sm" />
                    <div className="pointer-events-none absolute top-2 left-2 bg-sindoor/90 text-cream font-exe text-xs px-2 py-0.5 rounded-sm animate-pulse">
                      LIVE STUDIO
                    </div>
                  </>
                ) : (
                  <ProfileArt
                    photoDataUrl={photoDataUrl}
                    profileKey={photoPreset}
                    name={name.trim() || 'Laptop Ji'}
                    gotra={gotra}
                    alt={name.trim() || 'Candidate portrait'}
                    className="w-full h-full object-cover"
                  />
                )}

                {countdown !== null && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="font-display text-7xl text-gold drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)] animate-ping">
                      {countdown}
                    </span>
                  </div>
                )}

                {flashing && (
                  <div className="pointer-events-none absolute inset-0 bg-white z-20 transition-opacity duration-200" />
                )}
              </div>
            </OrnateFrame>
          </div>
          <p className="font-aunty text-xs text-maroon/80 mt-2 text-center">
            {photoIsLiveCapture && photoDataUrl
              ? 'Photo compressed to 420×420 JPEG for fast shaadi loading'
              : 'Pose with your laptop — or pick a vintage preset!'}
          </p>
        </div>

        {/* Studio Controls */}
        <div className="space-y-4 min-w-0">
          {/* Camera + Upload Action Buttons */}
          <div className="flex flex-wrap gap-2.5">
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="btn-shaadi min-h-[44px] px-4 py-2 rounded-lg text-sm inline-flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>{photoDataUrl ? 'Retake via Webcam' : 'Open Webcam Studio'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={triggerCountdownSnap}
                  disabled={countdown !== null}
                  className="btn-shaadi min-h-[44px] px-4 py-2 rounded-lg text-sm inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{countdown !== null ? `Smile! ${countdown}...` : '3-2-1 Click Photo!'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setMirrored((m) => !m);
                  }}
                  className="btn-gold min-h-[44px] px-3 py-2 rounded-lg text-sm inline-flex items-center gap-1.5"
                >
                  <FlipHorizontal className="w-4 h-4" />
                  <span>{mirrored ? 'Mirror: ON' : 'Mirror: OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    stopStream();
                  }}
                  className="win98-button min-h-[44px] px-3 inline-flex items-center gap-1.5"
                >
                  <StopCircle className="w-4 h-4" />
                  <span>Close Cam</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                sfx.playClick();
                fileInputRef.current?.click();
              }}
              disabled={processingUpload}
              className="btn-teal min-h-[44px] px-4 py-2 rounded-lg text-sm inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>{processingUpload ? 'Resizing...' : 'Upload Photo'}</span>
            </button>

            {photoDataUrl && !cameraActive && (
              <button
                type="button"
                onClick={handleRetake}
                className="win98-button min-h-[44px] px-3 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Clear Photo</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload laptop portrait photo"
            />
          </div>

          {cameraError && (
            <div className="bg-amber-50 border-2 border-amber-600 rounded-lg px-3 py-2.5 flex items-start gap-2 text-amber-950 text-xs sm:text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Frame Sticker Picker */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-maroon">
              Golden Frame Sticker
            </label>
            <div className="flex flex-wrap gap-2">
              {STICKER_OPTIONS.map((opt) => {
                const active = frameSticker === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.unlock();
                      sfx.playClick();
                      onChange({ frameSticker: opt.id });
                    }}
                    className={`min-h-[44px] px-3 py-1.5 rounded-lg border-2 text-sm font-semibold inline-flex items-center gap-1.5 transition-all ${
                      active
                        ? 'bg-maroon text-gold border-gold shadow-sm scale-[1.03]'
                        : 'bg-cream text-maroon border-gold/60 hover:bg-cream-warm'
                    }`}
                  >
                    <span aria-hidden="true">{opt.emoji}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Studio Placeholder Portraits */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-maroon">
              Studio Placeholder Portraits (Demo-Safe!)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {STUDIO_PRESETS.map((preset) => {
                const selected = !photoDataUrl && photoPreset === preset.id;
                const isDark = preset.id === 'gaming-rig' || preset.id === 'retro-crt';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`min-h-[68px] p-2 rounded-lg border-2 flex flex-col items-center justify-center text-center transition-all bg-gradient-to-br ${preset.bg} ${
                      selected
                        ? 'border-rani ring-2 ring-gold shadow-md scale-[1.03]'
                        : 'border-gold-antique/50 hover:border-maroon'
                    }`}
                  >
                    <span className="text-xl leading-none mb-1" aria-hidden="true">
                      {preset.emoji}
                    </span>
                    <span
                      className={`text-[11px] font-bold leading-tight ${
                        isDark ? 'text-cream' : 'text-maroon-deep'
                      }`}
                    >
                      {preset.label}
                    </span>
                    <span
                      className={`text-[10px] leading-tight mt-0.5 ${
                        isDark ? 'text-gold-pale' : 'text-maroon/75'
                      }`}
                    >
                      {preset.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Critical Privacy Checkbox */}
          <label className="flex items-start gap-3 p-3 rounded-lg bg-cream-warm border-2 border-gold-antique/60 cursor-pointer select-none min-h-[44px]">
            <input
              type="checkbox"
              checked={photoConsentPublic}
              onChange={(e) => {
                sfx.unlock();
                sfx.playClick();
                onChange({ photoConsentPublic: e.target.checked });
              }}
              className="mt-0.5 w-5 h-5 accent-rani shrink-0 cursor-pointer"
            />
            <span className="text-xs sm:text-sm text-maroon-deep leading-snug space-y-1">
              <span className="flex items-center gap-1.5 font-bold text-maroon">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                Public QR Privacy Permission
              </span>
              <span className="block">
                Allow my webcam/uploaded photo on the public <code>/wedding/:id</code> QR page (if
                unchecked, only a cute monogram crest is shown publicly)
              </span>
              <span className="block font-exe text-sm text-winteal-dark">
                Status:{' '}
                {photoConsentPublic
                  ? 'Photo visible on shared QR card'
                  : 'Monogram crest only publicly (Safe default)'}
              </span>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
