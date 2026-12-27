import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BatteryWarning,
  Cpu,
  Flame,
  HardDrive,
  Layers,
  PlugZap,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
  Radio,
  Sparkles,
} from 'lucide-react';
import type { GossipResponse, GossipTriggerMoment } from '@/types/rishta';
import { sfx } from '@/lib/audio';
import { speakAsPersona, stopSpeech, isSpeechSupported } from '@/lib/speech';
import { Win98Window } from '@/components/ui/Win98Window';
import { ProfileArt } from '@/components/ui/ProfileArt';
import { VoiceWaveform } from '@/components/aunty/VoiceWaveform';

export interface PadosiGossipModalProps {
  open: boolean;
  gossip: GossipResponse | null;
  loading: boolean;
  moment: GossipTriggerMoment;
  voiceEnabled: boolean;
  onClose: () => void;
  onNextRumour: () => void;
}

const MOMENT_SUBTITLE: Record<GossipTriggerMoment, string> = {
  'post-biodata': '🚨 Fresh Leak: Right after Biodata submission!',
  'post-kundli': '📿 Pandit Ji Ki Line Se Direct Khabar!',
  manual: '☕ Mohalla Hotline • On-Demand Chai Spill',
};

const INTENSITY_STYLES: Record<GossipResponse['intensity'], string> = {
  'Mild Chai': 'bg-amber-100 text-amber-900 border-amber-500/60',
  'Hot Tea': 'bg-orange-100 text-orange-900 border-orange-500/70',
  'Mohalla Breaking News': 'bg-sindoor text-white border-gold animate-pulse',
};

const TOPIC_META: Record<GossipResponse['topic'], { label: string; icon: React.ReactNode }> = {
  battery: { label: 'battery', icon: <BatteryWarning className="w-3 h-3" /> },
  tabs: { label: 'tabs', icon: <Layers className="w-3 h-3" /> },
  storage: { label: 'storage', icon: <HardDrive className="w-3 h-3" /> },
  updates: { label: 'updates', icon: <RefreshCw className="w-3 h-3" /> },
  thermals: { label: 'thermals', icon: <Flame className="w-3 h-3" /> },
  charger: { label: 'charger', icon: <PlugZap className="w-3 h-3" /> },
};

export const PadosiGossipModal: React.FC<PadosiGossipModalProps> = ({
  open,
  gossip,
  loading,
  moment,
  voiceEnabled,
  onClose,
  onNextRumour,
}) => {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const wasOpenRef = useRef(false);
  const lastSpokenRef = useRef('');
  const lastTickRef = useRef(0);
  const typingTimerRef = useRef<number | null>(null);

  const speechSupported = useMemo(() => isSpeechSupported(), []);

  const stopVoice = () => {
    stopSpeech();
    setIsSpeaking(false);
  };

  const handleClose = () => {
    stopVoice();
    sfx.playClick();
    onClose();
  };

  const triggerSpeak = (text: string) => {
    if (!speechSupported) return;
    sfx.unlock();
    stopVoice();
    setIsSpeaking(true);
    speakAsPersona(text, 'padosi', {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  // Play pop-up sound on open transition and stop voice on close
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      sfx.unlock();
      sfx.playGossipPop();
      lastSpokenRef.current = '';
    }
    if (!open && wasOpenRef.current) {
      stopVoice();
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    }
    wasOpenRef.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Typewriter reveal + auto voice for Padosi Aunty
  useEffect(() => {
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (!open || loading || !gossip?.rumour) {
      if (loading) {
        setDisplayedText('');
        setTypingDone(false);
      }
      return;
    }

    const fullText = gossip.rumour;
    const rumourKey = `${fullText}|${gossip.topic}|${gossip.intensity}`;
    setDisplayedText('');
    setTypingDone(false);

    let index = 0;
    typingTimerRef.current = window.setInterval(() => {
      index += 1;
      setDisplayedText(fullText.slice(0, index));

      const now = Date.now();
      if (index % 3 === 0 && now - lastTickRef.current > 85) {
        lastTickRef.current = now;
        sfx.playTypeTick();
      }

      if (index >= fullText.length) {
        if (typingTimerRef.current !== null) {
          window.clearInterval(typingTimerRef.current);
          typingTimerRef.current = null;
        }
        setTypingDone(true);
      }
    }, 26);

    if (voiceEnabled && speechSupported && lastSpokenRef.current !== rumourKey) {
      lastSpokenRef.current = rumourKey;
      triggerSpeak(fullText);
    }

    return () => {
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, loading, gossip, voiceEnabled, speechSupported]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      if (typingTimerRef.current !== null) window.clearInterval(typingTimerRef.current);
    };
  }, []);

  const revealInstantly = () => {
    if (!gossip?.rumour || typingDone) return;
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setDisplayedText(gossip.rumour);
    setTypingDone(true);
  };

  const topicMeta = gossip ? TOPIC_META[gossip.topic] : null;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center md:items-end md:justify-end p-3 sm:p-4 md:p-6 md:pb-14 pointer-events-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="padosi-gossip-title"
        >
          {/* Subtle dim backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1.5px] pointer-events-auto"
            aria-hidden="true"
          />

          {/* Iconic Windows 98 Teal Pop-up with slide-in & shake */}
          <motion.div
            initial={{ opacity: 0, x: 110, y: 36, scale: 0.9, rotate: 2.5 }}
            animate={{
              opacity: 1,
              x: [0, -8, 7, -5, 4, -2, 0],
              y: 0,
              scale: 1,
              rotate: [0, -1, 0.8, -0.4, 0],
            }}
            exit={{ opacity: 0, x: 120, y: 20, scale: 0.92 }}
            transition={{
              opacity: { duration: 0.2 },
              scale: { type: 'spring', stiffness: 280, damping: 22 },
              x: { duration: 0.52, ease: 'easeOut', delay: 0.08 },
              rotate: { duration: 0.52, ease: 'easeOut', delay: 0.08 },
            }}
            className="relative z-10 w-full max-w-[420px] max-h-[82vh] overflow-y-auto pointer-events-auto"
          >
            <Win98Window
              title="MAINE_SUNA_HAI.EXE"
              variant="teal"
              badge="MOHALLA ALERT"
              onClose={handleClose}
              className="w-full crt-scanlines"
              bodyClassName="bg-[#008080]/10 p-3 sm:p-4"
              footer={
                <div className="flex items-center justify-between gap-2 text-[11px] font-exe text-win98-shadow">
                  <span className="inline-flex items-center gap-1">
                    <Radio className="w-3 h-3 text-winteal" />
                    Ch. 404 • Balcony Network
                  </span>
                  <span>
                    {gossip ? (gossip.source === 'llm' ? 'LIVE AI GOSSIP' : 'LOCAL CHAI TAPE') : 'TUNING...'}
                  </span>
                </div>
              }
            >
              {/* Moment banner */}
              <div className="mb-3 px-2.5 py-1 bg-[#008080] text-white font-exe text-sm tracking-wide flex items-center justify-between gap-2 shadow-inner">
                <span id="padosi-gossip-title" className="truncate">
                  {MOMENT_SUBTITLE[moment]}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" />
              </div>

              {/* Portrait + meta badges */}
              <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                  <div className="win98-inset p-1 bg-white w-[84px] h-[84px] sm:w-[92px] sm:h-[92px] animate-peek">
                    {!portraitFailed ? (
                      <img
                        src="/images/padosi-aunty.jpg"
                        alt="Padosi Aunty whispering gossip"
                        className="w-full h-full object-cover object-top"
                        onError={() => setPortraitFailed(true)}
                      />
                    ) : (
                      <ProfileArt
                        profileKey="padosi"
                        name="Padosi Aunty"
                        className="w-full h-full"
                      />
                    )}
                  </div>
                  <span className="absolute -bottom-2 -right-2 bg-rani text-white border border-gold text-[10px] font-exe px-1.5 py-0.5 rounded shadow">
                    LIVE
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-exe text-xl leading-none text-[#004d4d] font-bold">
                    Padosi Aunty (3rd Floor)
                  </h4>
                  <p className="text-[11px] text-win98-shadow mt-0.5 leading-snug">
                    Binoculars charged. Balcony Wi-Fi active. Source: “Bas mujhe kisi ne bataya...”
                  </p>

                  {gossip && !loading && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border rounded-sm ${INTENSITY_STYLES[gossip.intensity]}`}
                      >
                        {gossip.intensity}
                      </span>
                      {topicMeta && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-exe uppercase bg-white border border-win98-dark text-[#005757]">
                          {topicMeta.icon}
                          {topicMeta.label}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Typewriter gossip box */}
              <div
                onClick={revealInstantly}
                title={typingDone ? undefined : 'Click to reveal full rumour'}
                className="win98-inset mt-3.5 p-3 min-h-[108px] bg-[#fffdf7] relative cursor-pointer"
              >
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-5 text-center">
                    <Cpu className="w-6 h-6 text-[#008080] animate-spin mb-2" />
                    <p className="font-exe text-base text-[#005757]">
                      INTERCEPTING_WHATSAPP_FORWARD.DLL...
                    </p>
                    <p className="font-aunty text-xs text-win98-shadow mt-0.5">
                      Suno suno, chai rakh ke aayi hoon...
                    </p>
                  </div>
                ) : gossip ? (
                  <>
                    <p
                      className="font-aunty text-[17px] leading-relaxed text-[#222222]"
                      aria-live="polite"
                    >
                      “{displayedText}
                      {!typingDone && (
                        <span
                          className="inline-block w-2 h-4 bg-[#008080] ml-0.5 align-middle animate-blink"
                          aria-hidden="true"
                        />
                      )}
                      {typingDone && '”'}
                    </p>
                    {!typingDone && (
                      <p className="text-[10px] font-exe text-win98-dark mt-2 text-right">
                        [tap to skip typing]
                      </p>
                    )}
                  </>
                ) : (
                  <p className="font-aunty text-sm text-win98-shadow">
                    Arre aaj mohalla shaant hai... koi rumour load karo!
                  </p>
                )}
              </div>

              {/* Voice indicator strip */}
              <div className="mt-3 flex items-center justify-between gap-2 bg-[#c0c0c0] border border-win98-dark px-2.5 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <VoiceWaveform active={isSpeaking} color="teal" bars={6} className="h-4 px-0" />
                  <span className="font-exe text-sm text-[#111111] truncate">
                    {!speechSupported
                      ? 'Text-only mode'
                      : isSpeaking
                        ? 'Whispering fast...'
                        : voiceEnabled
                          ? 'Voice ready'
                          : 'Voice muted'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={!gossip || loading || !speechSupported}
                    onClick={() => gossip && triggerSpeak(gossip.rumour)}
                    className="win98-button text-xs py-0.5 px-2 inline-flex items-center gap-1"
                    aria-label="Replay Padosi Aunty whisper"
                  >
                    <Volume2 className="w-3 h-3" />
                    Replay Whisper
                  </button>
                  <button
                    type="button"
                    disabled={!isSpeaking}
                    onClick={stopVoice}
                    className="win98-button text-xs py-0.5 px-2 inline-flex items-center gap-1"
                    aria-label="Stop Padosi Aunty voice"
                  >
                    <Square className="w-3 h-3" />
                    Stop Voice
                  </button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    stopVoice();
                    sfx.playGossipPop();
                    onNextRumour();
                  }}
                  className="btn-teal rounded-sm px-3 py-2 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Aur Sunao! (Next Rumour)
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="win98-button py-2 px-3 text-sm inline-flex items-center justify-center gap-1.5 font-bold"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  Mute / Close Pop-up
                </button>
              </div>
            </Win98Window>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PadosiGossipModal;
