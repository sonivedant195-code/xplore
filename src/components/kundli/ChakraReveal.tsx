import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FastForward, Heart, Sparkles, ArrowRight, AlertOctagon } from 'lucide-react';
import type { KundliResult } from '@/types/rishta';
import { sfx } from '@/lib/audio';
import { MandalaSpinner, PaisleyCorner } from '@/components/ui/SvgMotifs';
import { OrnateFrame } from '@/components/ui/OrnateFrame';
import { ProfileArt } from '@/components/ui/ProfileArt';
import { StampOverlay } from '@/components/ui/StampOverlay';

interface ChakraRevealProps {
  result: KundliResult;
  onComplete: () => void;
}

type RevealPhase = 'spinning' | 'suspense' | 'revealed';

const CHAKRA_CAPTIONS = [
  'Consulting PanditGPT v98.exe...',
  'Checking Gotra clash & charger length...',
  'Counting Chrome tabs for hidden dosha...',
  'Calculating exact Mangal & Thermal energy...',
  'Asking Mama ji for final approval...',
];

function getProfileKey(source: { photoPreset?: string; profileKey?: string }): string | undefined {
  if ('profileKey' in source && typeof source.profileKey === 'string') {
    return source.profileKey;
  }
  return source.photoPreset;
}

export const ChakraReveal: React.FC<ChakraRevealProps> = ({ result, onComplete }) => {
  const [phase, setPhase] = useState<RevealPhase>('spinning');
  const [displayScore, setDisplayScore] = useState<number>(12);
  const [captionIdx, setCaptionIdx] = useState<number>(0);
  const [stampVisible, setStampVisible] = useState<boolean>(false);
  const [shaking, setShaking] = useState<boolean>(false);
  const completedRef = useRef(false);
  const revealedRef = useRef(false);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    sfx.unlock();
    sfx.playDrumroll();

    const rollInterval = window.setInterval(() => {
      if (revealedRef.current) return;
      const randomScore = 4 + Math.floor(Math.random() * 32);
      setDisplayScore(randomScore);
    }, 85);

    const captionInterval = window.setInterval(() => {
      setCaptionIdx((prev) => (prev + 1) % CHAKRA_CAPTIONS.length);
    }, 480);

    const suspenseTimer = window.setTimeout(() => {
      setPhase('suspense');
      const teaser = result.matched
        ? Math.max(0, result.totalScore - 2)
        : Math.min(36, result.totalScore + 3);
      setDisplayScore(teaser);
    }, 1750);

    let stampTimer: number | undefined;

    const revealTimer = window.setTimeout(() => {
      revealedRef.current = true;
      window.clearInterval(rollInterval);
      window.clearInterval(captionInterval);
      setDisplayScore(result.totalScore);
      setPhase('revealed');

      if (result.matched) {
        sfx.playKundliAcceptBgm(100, 20000);
      } else {
        sfx.playKundliRejectSnippet(11000, 0);
        setShaking(true);
      }

      stampTimer = window.setTimeout(() => {
        if (!completedRef.current) {
          setStampVisible(true);
          sfx.playStampSlam();
        }
      }, 160);
    }, 2450);

    const autoAdvanceTimer = window.setTimeout(() => {
      finishOnce();
    }, 4600);

    return () => {
      window.clearInterval(rollInterval);
      window.clearInterval(captionInterval);
      window.clearTimeout(suspenseTimer);
      window.clearTimeout(revealTimer);
      if (stampTimer !== undefined) {
        window.clearTimeout(stampTimer);
      }
      window.clearTimeout(autoAdvanceTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.id]);

  const handleSkip = () => {
    sfx.unlock();
    sfx.playClick();
    revealedRef.current = true;
    setDisplayScore(result.totalScore);
    setPhase('revealed');
    setStampVisible(true);
    finishOnce();
  };

  const partnerAKey = getProfileKey(result.partnerA as { photoPreset?: string; profileKey?: string });
  const partnerBKey = getProfileKey(result.partnerB as { photoPreset?: string; profileKey?: string });
  const partnerBImage = 'imageUrl' in result.partnerB ? (result.partnerB as { imageUrl?: string }).imageUrl : undefined;
  const partnerAImage = 'imageUrl' in result.partnerA ? (result.partnerA as { imageUrl?: string }).imageUrl : undefined;

  return (
    <div
      className={`patrika-card patrika-grain relative overflow-hidden p-5 sm:p-8 ${
        shaking ? 'shake-dramatic' : ''
      }`}
    >
      {/* Ornate corners */}
      <PaisleyCorner flip="tl" className="pointer-events-none absolute top-2 left-2 w-10 h-10 opacity-75" />
      <PaisleyCorner flip="tr" className="pointer-events-none absolute top-2 right-2 w-10 h-10 opacity-75" />
      <PaisleyCorner flip="bl" className="pointer-events-none absolute bottom-2 left-2 w-10 h-10 opacity-75" />
      <PaisleyCorner flip="br" className="pointer-events-none absolute bottom-2 right-2 w-10 h-10 opacity-75" />

      <div className="patrika-inner-border relative z-10 flex flex-col items-center px-3 py-6 sm:p-8 text-center">
        {/* Top bar with skip */}
        <div className="w-full flex items-center justify-between gap-2 mb-4">
          <span className="font-exe text-sm sm:text-base tracking-widest bg-maroon text-gold px-2.5 py-0.5 border border-gold">
            {phase === 'revealed' ? 'KUNDLI_DECODED.EXE' : 'ASHTAKOOTA_SCAN.EXE'}
          </span>
          {phase !== 'revealed' && (
            <button
              type="button"
              onClick={handleSkip}
              className="win98-button text-sm sm:text-base px-2.5 py-1 flex items-center gap-1"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Skip Animation</span>
            </button>
          )}
        </div>

        {/* Title */}
        <p className="font-exe text-base sm:text-lg text-rani-deep tracking-[0.18em] uppercase">
          {phase === 'revealed' ? '★ Final Verdict ★' : '॥ Shubh Milan Calculation ॥'}
        </p>
        <h2 className="font-display text-2xl sm:text-4xl text-maroon mt-1">
          {phase === 'revealed'
            ? result.verdictTitle
            : '36 mein se kitne guna milenge?'}
        </h2>

        {/* Flanking Portraits + Spinning Mandala */}
        <div className="relative mt-6 mb-4 w-full max-w-3xl grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-5 sm:gap-6">
          {/* Partner A */}
          <motion.div
            initial={{ x: -24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center"
          >
            <OrnateFrame
              sticker={result.partnerA.frameSticker}
              label={result.partnerA.gotra}
              size="sm"
            >
              <ProfileArt
                profileKey={partnerAKey}
                photoDataUrl={result.partnerA.photoDataUrl}
                imageUrl={partnerAImage}
                name={result.partnerA.name}
                gotra={result.partnerA.gotra}
                className="w-full h-full object-cover"
              />
            </OrnateFrame>
            <p className="font-display text-lg text-maroon mt-2 line-clamp-1">
              {result.partnerA.name}
            </p>
            <p className="text-xs text-maroon-soft">
              {result.partnerA.ramGb}GB • {result.partnerA.batteryLevel}% Battery
            </p>
          </motion.div>

          {/* Center Chakra + Score */}
          <div className="relative flex items-center justify-center w-48 h-48 sm:w-56 sm:h-56 mx-auto">
            {/* Glowing radial halo */}
            <motion.div
              animate={{
                scale: phase === 'revealed' ? [1, 1.18, 1.05] : [0.95, 1.12, 0.95],
                opacity: phase === 'revealed' ? 0.95 : [0.45, 0.85, 0.45],
              }}
              transition={{
                repeat: phase === 'revealed' ? 0 : Infinity,
                duration: 1.4,
              }}
              className="absolute inset-0 rounded-full blur-xl"
              style={{
                background:
                  phase === 'revealed' && !result.matched
                    ? 'radial-gradient(circle, rgba(220,38,38,0.55) 0%, rgba(91,10,30,0.1) 70%)'
                    : 'radial-gradient(circle, rgba(255,200,61,0.75) 0%, rgba(255,46,136,0.22) 60%, transparent 75%)',
              }}
            />

            {/* Spinning Golden Mandala */}
            <div
              className={`relative z-10 w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center ${
                phase === 'spinning'
                  ? 'animate-[spin_1.6s_linear_infinite]'
                  : phase === 'suspense'
                  ? 'animate-[spin_3.5s_linear_infinite]'
                  : 'transition-transform duration-700'
              }`}
            >
              <MandalaSpinner size={208} className="w-full h-full opacity-95" />
            </div>

            {/* Score Circle */}
            <div className="absolute z-20 flex flex-col items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-maroon border-4 border-gold shadow-gold-glow">
              <span className="font-exe text-xs text-gold-pale tracking-wider uppercase">
                {phase === 'revealed' ? 'TOTAL' : '36 SE...'}
              </span>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={phase === 'revealed' ? 'final' : displayScore}
                  initial={{ scale: phase === 'revealed' ? 1.8 : 0.8, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  className={`font-display text-4xl sm:text-5xl leading-none ${
                    phase === 'revealed'
                      ? result.matched
                        ? 'text-gold'
                        : 'text-red-400'
                      : 'text-cream'
                  }`}
                >
                  {displayScore}
                </motion.span>
              </AnimatePresence>
              <span className="font-exe text-sm text-gold/85">/ 36 GUNAS</span>
            </div>

            {/* Dramatic Stamp */}
            <StampOverlay
              text={result.matched ? 'SHUBH!' : 'DOSHA!'}
              subtext={result.matched ? 'SHAADI PAKKI' : 'CANCELLED'}
              color={result.matched ? 'green' : 'red'}
              visible={stampVisible}
              rotation={result.matched ? -12 : 10}
              className="z-30 -bottom-2 -right-3"
            />
          </div>

          {/* Partner B */}
          <motion.div
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center"
          >
            <OrnateFrame
              sticker={result.partnerB.frameSticker}
              label={result.partnerB.gotra}
              size="sm"
            >
              <ProfileArt
                profileKey={partnerBKey}
                photoDataUrl={result.partnerB.photoDataUrl}
                imageUrl={partnerBImage}
                name={result.partnerB.name}
                gotra={result.partnerB.gotra}
                className="w-full h-full object-cover"
              />
            </OrnateFrame>
            <p className="font-display text-lg text-maroon mt-2 line-clamp-1">
              {result.partnerB.name}
            </p>
            <p className="text-xs text-maroon-soft">
              {result.partnerB.ramGb}GB • {result.partnerB.batteryLevel}% Battery
            </p>
          </motion.div>
        </div>

        {/* Status Caption */}
        <div className="mt-4 min-h-[2.75rem] flex items-center justify-center px-3">
          {phase !== 'revealed' ? (
            <p className="font-aunty text-base sm:text-lg text-maroon-soft flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-rani animate-pulse shrink-0" />
              <span>{phase === 'suspense' ? 'Ek second... final ahuti lag rahi hai...' : CHAKRA_CAPTIONS[captionIdx]}</span>
            </p>
          ) : (
            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="space-y-2 max-w-xl"
            >
              <p
                className={`inline-flex items-center gap-2 px-4 py-1.5 font-exe text-base sm:text-lg border-2 ${
                  result.matched
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-600'
                    : 'bg-red-100 text-red-900 border-red-600'
                }`}
              >
                {result.matched ? (
                  <>
                    <Heart className="h-4 w-4 fill-emerald-600 text-emerald-600" />
                    <span>MATCH APPROVED — {result.totalScore}/36 Gunas (Shehnai Bajao!)</span>
                  </>
                ) : (
                  <>
                    <AlertOctagon className="h-4 w-4 text-red-600" />
                    <span>MATCH REJECTED — {result.totalScore}/36 Gunas (Log Kya Kahenge!)</span>
                  </>
                )}
              </p>
              <p className="text-xs sm:text-sm text-maroon-soft">{result.verdictSummary}</p>
            </motion.div>
          )}
        </div>

        {/* Proceed CTA when revealed */}
        {phase === 'revealed' && (
          <motion.button
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            type="button"
            onClick={() => {
              sfx.playClick();
              finishOnce();
            }}
            className="btn-shaadi mt-5 px-6 py-3 text-base sm:text-lg min-h-[46px] flex items-center gap-2"
          >
            <span>Open Full Ashtakoota Patrika</span>
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        )}
      </div>
    </div>
  );
};
