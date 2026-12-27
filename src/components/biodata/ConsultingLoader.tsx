import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { CONSULTING_STEPS } from '@/lib/constants';
import { Win98Window } from '@/components/ui/Win98Window';
import { MandalaSpinner } from '@/components/ui/SvgMotifs';
import { sfx } from '@/lib/audio';

export interface ConsultingLoaderProps {
  visible: boolean;
  laptopName: string;
  onComplete: () => void;
}

const TOTAL_MS = 2600;
const SEGMENTS = 16;

export function ConsultingLoader({ visible, laptopName, onComplete }: ConsultingLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [cancelJoke, setCancelJoke] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!visible) {
      setProgress(0);
      setStepIdx(0);
      setCancelJoke(null);
      return;
    }

    const start = performance.now();
    let completed = false;

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / TOTAL_MS) * 100));
      setProgress(pct);
      const nextStep = Math.min(
        CONSULTING_STEPS.length - 1,
        Math.floor((elapsed / TOTAL_MS) * CONSULTING_STEPS.length),
      );
      setStepIdx(nextStep);

      if (elapsed >= TOTAL_MS && !completed) {
        completed = true;
        window.clearInterval(interval);
        sfx.playWin98Ding();
        window.setTimeout(() => {
          onCompleteRef.current();
        }, 120);
      }
    }, 60);

    return () => {
      window.clearInterval(interval);
    };
  }, [visible]);

  const handleFakeCancel = () => {
    sfx.unlock();
    sfx.playClick();
    setCancelJoke('Nice try! Mausaji already saw it.');
  };

  const filledSegments = Math.max(1, Math.round((progress / 100) * SEGMENTS));
  const currentStep = CONSULTING_STEPS[stepIdx] ?? CONSULTING_STEPS[0];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm crt-scanlines flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Consulting 14 relatives"
        >
          <motion.div
            initial={{ scale: 0.9, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="w-full max-w-md"
          >
            <Win98Window
              title="Consulting 14 relatives..."
              variant="teal"
              badge={`${progress}%`}
              onClose={handleFakeCancel}
              bodyClassName="p-4 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <div className="w-16 h-16 rounded-full border-2 border-gold overflow-hidden bg-maroon-deep shadow-md">
                    {!imgFailed ? (
                      <img
                        src="/images/sharmaji-aunty.jpg"
                        alt="Sharmaji Aunty inspecting biodata"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover animate-peek"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">
                        🧐
                      </div>
                    )}
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <MandalaSpinner size={26} className="shrink-0 animate-spin [animation-duration:8s]" />
                    <p className="font-display text-lg text-maroon truncate">
                      Evaluating {laptopName || 'your laptop'}...
                    </p>
                  </div>
                  <p className="font-aunty text-xs text-maroon/80 leading-snug">
                    Forwarding biodata to 3 family WhatsApp groups with &ldquo;Good Morning&rdquo;
                    flower GIFs.
                  </p>
                </div>
              </div>

              {/* Current step readout */}
              <div className="win98-inset px-3 py-2">
                <p className="font-exe text-base text-win98-navy leading-snug">
                  &gt; {currentStep}
                  <span className="animate-blink inline-block ml-0.5">_</span>
                </p>
              </div>

              {/* Authentic chunky segmented Win98 progress bar */}
              <div className="space-y-1">
                <div
                  className="win98-inset p-1 grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${SEGMENTS}, minmax(0, 1fr))` }}
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  {Array.from({ length: SEGMENTS }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-5 transition-colors duration-100 ${
                        i < filledSegments
                          ? i % 2 === 0
                            ? 'bg-win98-navy'
                            : 'bg-winteal'
                          : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex justify-between font-exe text-xs text-neutral-700">
                  <span>Source: SharmajiAunty.dll</span>
                  <span>{progress}% Complete</span>
                </div>
              </div>

              {cancelJoke && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-amber-100 border-2 border-sindoor px-3 py-2 flex items-center gap-2 text-xs sm:text-sm font-bold text-sindoor"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{cancelJoke}</span>
                </motion.div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleFakeCancel}
                  className="win98-button min-h-[44px] px-5"
                >
                  Cancel
                </button>
              </div>
            </Win98Window>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
