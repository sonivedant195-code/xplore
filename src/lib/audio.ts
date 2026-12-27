/**
 * Pure Web Audio API sound engine for Rishta.exe.
 * Zero external MP3s — all sounds synthesized on the fly with graceful fallback
 * for missing AudioContext, autoplay locks, and mute toggles.
 */

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

class RishtaAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private noiseBuffer: AudioBuffer | null = null;
  private kamleshAudio: HTMLAudioElement | null = null;
  private kundliRejectAudio: HTMLAudioElement | null = null;
  private kundliRejectStopTimer: number | null = null;
  private kundliRejectFadeInterval: number | null = null;
  private kundliAcceptAudio: HTMLAudioElement | null = null;
  private kundliAcceptStopTimer: number | null = null;
  private kundliAcceptFadeInterval: number | null = null;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const Ctor = getAudioContextCtor();
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      try {
        void this.ctx.resume();
      } catch {
        // Autoplay restriction — ignore silently until next gesture.
      }
    }

    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private safePlay(fn: (ctx: AudioContext, now: number) => void): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      fn(ctx, ctx.currentTime);
    } catch {
      // Never let Web Audio throw into UI event handlers.
    }
  }

  private playNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    gainPeak: number,
    q = 1.2
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(Math.max(40, freqStart), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  private playTone(
    ctx: AudioContext,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    startTime: number,
    duration: number,
    gainPeak: number,
    attack = 0.01
  ): void {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private playDholBeat(
    ctx: AudioContext,
    startTime: number,
    isBass: boolean,
    volume = 0.22
  ): void {
    if (isBass) {
      // Deep dhak/bayan thump
      this.playTone(ctx, 'sine', 135, 58, startTime, 0.24, volume, 0.006);
      this.playTone(ctx, 'triangle', 190, 72, startTime, 0.14, volume * 0.45, 0.004);
      this.playNoiseBurst(ctx, startTime, 0.06, 'lowpass', 520, 180, volume * 0.25, 0.8);
    } else {
      // Crisp dayan "na/tin" rim slap
      this.playTone(ctx, 'triangle', 390, 225, startTime, 0.11, volume * 0.65, 0.003);
      this.playNoiseBurst(ctx, startTime, 0.075, 'bandpass', 1800, 900, volume * 0.42, 1.5);
    }
  }

  setEnabled(on: boolean): void {
    this.enabled = Boolean(on);
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  unlock(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore unlock failure gracefully.
    }
  }

  playClick(): void {
    this.safePlay((ctx, now) => {
      this.playNoiseBurst(ctx, now, 0.025, 'highpass', 1800, 2800, 0.09, 1);
      this.playTone(ctx, 'square', 680, 280, now, 0.032, 0.045, 0.002);
    });
  }

  playWin98Ding(): void {
    this.safePlay((ctx, now) => {
      // Warm sparkling bell triad evocative of classic Windows chimes
      const notes = [880, 1318.51, 1760];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.022;
        this.playTone(ctx, 'sine', freq, freq, t, 0.72, 0.095 - idx * 0.015, 0.006);
        this.playTone(ctx, 'triangle', freq * 2, freq * 2, t, 0.35, 0.028, 0.005);
      });
    });
  }

  playWin98Error(): void {
    this.safePlay((ctx, now) => {
      // Classic stern Win98 "dong!" chord
      const freqs = [155.56, 207.65, 246.94, 311.13];
      freqs.forEach((f, idx) => {
        this.playTone(ctx, idx % 2 === 0 ? 'sawtooth' : 'triangle', f, f * 0.985, now, 0.42, 0.055, 0.005);
      });
      this.playTone(ctx, 'sine', 98, 72, now, 0.36, 0.14, 0.004);
    });
  }

  playStampSlam(): void {
    this.safePlay((ctx, now) => {
      // Heavy desk thud + ink pad slap
      this.playTone(ctx, 'sine', 165, 42, now, 0.22, 0.28, 0.003);
      this.playTone(ctx, 'triangle', 220, 62, now, 0.14, 0.14, 0.003);
      this.playNoiseBurst(ctx, now, 0.11, 'bandpass', 950, 260, 0.2, 0.9);
      this.playNoiseBurst(ctx, now + 0.015, 0.045, 'highpass', 2200, 1200, 0.08, 1.1);
    });
  }

  playWaxSeal(): void {
    this.safePlay((ctx, now) => {
      // Soft molten press followed by delicate brass stamp chime
      this.playTone(ctx, 'sine', 120, 56, now, 0.15, 0.16, 0.008);
      this.playNoiseBurst(ctx, now, 0.09, 'lowpass', 720, 260, 0.12, 1.2);
      const t = now + 0.07;
      this.playTone(ctx, 'sine', 1046.5, 1046.5, t, 0.48, 0.07, 0.006);
      this.playTone(ctx, 'sine', 1567.98, 1567.98, t + 0.03, 0.42, 0.05, 0.006);
    });
  }

  playCardFlip(): void {
    this.safePlay((ctx, now) => {
      this.playNoiseBurst(ctx, now, 0.13, 'bandpass', 700, 2400, 0.11, 2.2);
      this.playTone(ctx, 'triangle', 320, 540, now, 0.09, 0.03, 0.01);
    });
  }

  playSwipeRight(): void {
    this.safePlay((ctx, now) => {
      // Joyful shaadi spark ascending chime
      const seq = [523.25, 659.25, 783.99, 1046.5];
      seq.forEach((f, i) => {
        const t = now + i * 0.055;
        this.playTone(ctx, 'sine', f, f, t, 0.28, 0.085, 0.006);
        this.playTone(ctx, 'triangle', f * 1.5, f * 1.5, t, 0.14, 0.022, 0.005);
      });
    });
  }

  playSwipeLeft(): void {
    this.safePlay((ctx, now) => {
      // Wry descending "nahi chalega" boop
      this.playTone(ctx, 'triangle', 392, 261.63, now, 0.16, 0.1, 0.006);
      this.playTone(ctx, 'sine', 293.66, 174.61, now + 0.1, 0.22, 0.085, 0.008);
    });
  }

  playTypeTick(): void {
    this.safePlay((ctx, now) => {
      const jitter = 0.92 + Math.random() * 0.16;
      this.playNoiseBurst(ctx, now, 0.018, 'bandpass', 2400 * jitter, 1700 * jitter, 0.045, 2.5);
      this.playTone(ctx, 'square', 520 * jitter, 320 * jitter, now, 0.016, 0.018, 0.002);
    });
  }

  playCameraShutter(): void {
    this.safePlay((ctx, now) => {
      // Crisp vintage DSLR two-stage mechanical shutter click
      this.playNoiseBurst(ctx, now, 0.035, 'bandpass', 2600, 1200, 0.2, 1.4);
      this.playTone(ctx, 'square', 420, 120, now, 0.028, 0.07, 0.002);
      this.playNoiseBurst(ctx, now + 0.068, 0.052, 'bandpass', 1900, 760, 0.16, 1.2);
      this.playTone(ctx, 'triangle', 260, 95, now + 0.07, 0.04, 0.06, 0.002);
    });
  }

  playTempleBell(): void {
    this.safePlay((ctx, now) => {
      // Resonant brass mandir ghanta with rich inharmonic partials
      const base = 528;
      const partials: Array<[number, number, number]> = [
        [1, 0.13, 1.9],
        [2.02, 0.075, 1.35],
        [2.99, 0.05, 1.05],
        [4.18, 0.032, 0.72],
        [5.44, 0.02, 0.45],
      ];
      partials.forEach(([ratio, peak, dur]) => {
        this.playTone(ctx, 'sine', base * ratio, base * ratio * 0.997, now, dur, peak, 0.004);
      });
      this.playNoiseBurst(ctx, now, 0.028, 'highpass', 3200, 2200, 0.07, 2);
    });
  }

  playDrumroll(): void {
    this.safePlay((ctx, now) => {
      // Escalating festive dholak/snare roll building anticipation
      const totalHits = 18;
      let cursor = now;
      for (let i = 0; i < totalHits; i += 1) {
        const progress = i / (totalHits - 1);
        const step = 0.072 - progress * 0.034;
        const amp = 0.045 + progress * 0.11;
        this.playNoiseBurst(ctx, cursor, 0.04, 'bandpass', 1100 + progress * 750, 620, amp, 1.8);
        this.playTone(ctx, 'triangle', 160 + progress * 40, 110, cursor, 0.045, amp * 0.48, 0.003);
        cursor += step;
      }
      // Final punch hit
      this.playDholBeat(ctx, cursor + 0.02, true, 0.2);
    });
  }

  playShehnaiFanfare(): void {
    this.safePlay((ctx, now) => {
      // Festive wedding shehnai melody in joyful Raag Bilawal / Kalyan feel
      // Notes (Hz): Sa=293.66(D4), Re=329.63, Ga=369.99(F#4), Ma#=415.3, Pa=440, Dha=493.88, Ni=554.37, Sa'=587.33
      const phrase: Array<{ freq: number; glideFrom?: number; t: number; dur: number; amp: number }> = [
        { freq: 369.99, glideFrom: 329.63, t: 0.0, dur: 0.24, amp: 0.11 }, // Ga
        { freq: 440.0, glideFrom: 392.0, t: 0.22, dur: 0.22, amp: 0.12 },   // Pa
        { freq: 493.88, t: 0.42, dur: 0.18, amp: 0.12 },                    // Dha
        { freq: 587.33, glideFrom: 523.25, t: 0.58, dur: 0.34, amp: 0.14 }, // Sa'
        { freq: 554.37, t: 0.92, dur: 0.14, amp: 0.11 },                    // Ni
        { freq: 587.33, t: 1.06, dur: 0.16, amp: 0.12 },                    // Sa'
        { freq: 493.88, t: 1.22, dur: 0.18, amp: 0.11 },                    // Dha
        { freq: 440.0, glideFrom: 493.88, t: 1.38, dur: 0.26, amp: 0.12 },  // Pa
        { freq: 587.33, glideFrom: 440.0, t: 1.66, dur: 0.58, amp: 0.14 },  // Grand Sa' hold
      ];

      // Subtle festive drone (tanpura Sa)
      this.playTone(ctx, 'triangle', 146.83, 146.83, now, 2.35, 0.032, 0.08);
      this.playTone(ctx, 'sine', 220.0, 220.0, now, 2.35, 0.022, 0.1);

      phrase.forEach((n) => {
        const start = now + n.t;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        const initialFreq = n.glideFrom ?? n.freq;
        osc.frequency.setValueAtTime(initialFreq, start);
        if (n.glideFrom) {
          osc.frequency.exponentialRampToValueAtTime(n.freq, start + Math.min(0.085, n.dur * 0.42));
        }

        // Gentle expressive vibrato (andolan)
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(5.6, start);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(n.freq * 0.011, start);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        // Nasal double-reed formant bandpass filter for authentic shehnai warmth
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(Math.min(2200, n.freq * 2.7), start);
        filter.Q.setValueAtTime(3.2, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(n.amp, start + 0.035);
        gain.gain.setValueAtTime(n.amp * 0.9, start + Math.max(0.04, n.dur - 0.06));
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur + 0.05);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        lfo.start(start);
        osc.stop(start + n.dur + 0.08);
        lfo.stop(start + n.dur + 0.08);
      });

      // Celebratory baraat dhol pattern underneath (dha-dhin-dhin-dha)
      const beats: Array<[number, boolean, number]> = [
        [0.0, true, 0.2],
        [0.24, false, 0.14],
        [0.44, true, 0.17],
        [0.64, false, 0.15],
        [0.92, true, 0.2],
        [1.14, false, 0.16],
        [1.34, false, 0.14],
        [1.64, true, 0.24],
        [1.92, false, 0.15],
        [2.08, true, 0.22],
      ];
      beats.forEach(([t, bass, vol]) => this.playDholBeat(ctx, now + t, bass, vol));
    });
  }

  playSadTrombone(): void {
    this.safePlay((ctx, now) => {
      // Iconic comic descending wah-wah-wah-waaaah
      const notes: Array<{ f1: number; f2: number; t: number; dur: number; wobble?: boolean }> = [
        { f1: 293.66, f2: 286, t: 0.0, dur: 0.29 },
        { f1: 277.18, f2: 270, t: 0.34, dur: 0.29 },
        { f1: 261.63, f2: 254, t: 0.68, dur: 0.29 },
        { f1: 246.94, f2: 222.0, t: 1.02, dur: 0.85, wobble: true },
      ];

      notes.forEach((n) => {
        const start = now + n.t;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(n.f1, start);
        osc.frequency.linearRampToValueAtTime(n.f2, start + n.dur);

        if (n.wobble) {
          const lfo = ctx.createOscillator();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(6.2, start + 0.12);
          const lfoGain = ctx.createGain();
          lfoGain.gain.setValueAtTime(5.5, start + 0.12);
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          lfo.start(start + 0.12);
          lfo.stop(start + n.dur + 0.05);
        }

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, start);
        filter.frequency.exponentialRampToValueAtTime(420, start + n.dur);
        filter.Q.setValueAtTime(2.5, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur + 0.04);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + n.dur + 0.06);
      });
    });
  }

  playGossipPop(): void {
    this.safePlay((ctx, now) => {
      // Cheeky whispering neighbor "psst-POP!" double bubble chime
      this.playTone(ctx, 'sine', 420, 920, now, 0.075, 0.11, 0.005);
      this.playTone(ctx, 'sine', 580, 1280, now + 0.075, 0.085, 0.12, 0.005);
      this.playTone(ctx, 'triangle', 1480, 1660, now + 0.15, 0.14, 0.055, 0.005);
    });
  }

  playExcitedAccept(): void {
    this.safePlay((ctx, now) => {
      // Bright, excited rising major fanfare + sparkling chimes + tiny festive dhol double-tap
      const arp = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      arp.forEach((f, idx) => {
        const t = now + idx * 0.048;
        this.playTone(ctx, 'triangle', f, f * 1.015, t, 0.24, 0.11, 0.005);
        this.playTone(ctx, 'sine', f * 1.5, f * 1.5, t + 0.01, 0.18, 0.032, 0.004);
      });
      // Joyful final sparkle chord
      const chordTime = now + 0.29;
      [1046.5, 1318.51, 1567.98].forEach((f) => {
        this.playTone(ctx, 'sine', f, f, chordTime, 0.52, 0.068, 0.008);
      });
      // Playful celebratory dhol bounce
      this.playDholBeat(ctx, now + 0.02, true, 0.14);
      this.playDholBeat(ctx, now + 0.16, false, 0.12);
      this.playDholBeat(ctx, now + 0.28, true, 0.18);
    });
  }

  playSadReject(): void {
    this.safePlay((ctx, now) => {
      // Dramatic drooping sad sigh ("aww... nooo...") with gentle vibrato sag
      const notes: Array<{ f1: number; f2: number; t: number; dur: number; wobble?: boolean }> = [
        { f1: 392.0, f2: 370.0, t: 0.0, dur: 0.22 },
        { f1: 349.23, f2: 329.63, t: 0.24, dur: 0.24 },
        { f1: 311.13, f2: 246.94, t: 0.5, dur: 0.62, wobble: true },
      ];
      notes.forEach((n) => {
        const start = now + n.t;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(n.f1, start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(60, n.f2), start + n.dur);

        if (n.wobble) {
          const lfo = ctx.createOscillator();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(5.4, start + 0.08);
          const lfoGain = ctx.createGain();
          lfoGain.gain.setValueAtTime(6.0, start + 0.08);
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          lfo.start(start + 0.08);
          lfo.stop(start + n.dur + 0.05);
        }

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, start);
        filter.frequency.exponentialRampToValueAtTime(360, start + n.dur);
        filter.Q.setValueAtTime(2.2, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.1, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur + 0.04);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + n.dur + 0.06);
      });
      // Soft deflated low thud
      this.playTone(ctx, 'sine', 128, 62, now + 0.5, 0.45, 0.09, 0.01);
    });
  }

  playRunawayBoing(): void {
    this.safePlay((ctx, now) => {
      // Cheeky cartoon spring "BOING-oing-oing!" when a laptop resists rejection
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(310, now + 0.19);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.28);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.4);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  stopKamleshClip(): void {
    if (!this.kamleshAudio) return;
    try {
      this.kamleshAudio.pause();
      this.kamleshAudio.currentTime = 0;
    } catch {
      // Ignore audio stop errors.
    }
  }

  playKamleshClip(onEnded?: () => void): boolean {
    if (!this.enabled || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return false;
    }
    try {
      if (!this.kamleshAudio) {
        this.kamleshAudio = new Audio('/audio/kamlesh.mp3');
        this.kamleshAudio.preload = 'auto';
      }
      this.stopKamleshClip();
      this.kamleshAudio.volume = 1.0;
      this.kamleshAudio.onended = () => onEnded?.();
      const playPromise = this.kamleshAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay blocked or missing file — fall back to dramatic synth sting.
          this.playKamleshDunDunDun();
          onEnded?.();
        });
      }
      return true;
    } catch {
      this.playKamleshDunDunDun();
      onEnded?.();
      return false;
    }
  }

  stopKundliRejectSnippet(): void {
    if (this.kundliRejectStopTimer !== null) {
      window.clearTimeout(this.kundliRejectStopTimer);
      this.kundliRejectStopTimer = null;
    }
    if (this.kundliRejectFadeInterval !== null) {
      window.clearInterval(this.kundliRejectFadeInterval);
      this.kundliRejectFadeInterval = null;
    }
    if (!this.kundliRejectAudio) return;
    try {
      this.kundliRejectAudio.pause();
      this.kundliRejectAudio.currentTime = 0;
      this.kundliRejectAudio.volume = 0.85;
    } catch {
      // Ignore audio stop errors.
    }
  }

  playKundliRejectSnippet(durationMs = 11000, startSec = 0): boolean {
    if (!this.enabled || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return false;
    }
    try {
      if (!this.kundliRejectAudio) {
        this.kundliRejectAudio = new Audio('/audio/kundli-reject.mp3');
        this.kundliRejectAudio.preload = 'metadata';
      }
      this.stopKundliRejectSnippet();
      const audio = this.kundliRejectAudio;
      audio.volume = 0.85;
      audio.currentTime = startSec;

      const fadeDurationMs = 2400;
      const fadeStartMs = Math.max(800, durationMs - fadeDurationMs);
      const startFade = () => {
        const startVol = audio.volume;
        const steps = 16;
        const stepMs = fadeDurationMs / steps;
        let step = 0;
        this.kundliRejectFadeInterval = window.setInterval(() => {
          step += 1;
          audio.volume = Math.max(0, startVol * (1 - step / steps));
          if (step >= steps) {
            this.stopKundliRejectSnippet();
          }
        }, stepMs);
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          this.stopKundliRejectSnippet();
          this.playSadTrombone();
        });
      }

      this.kundliRejectStopTimer = window.setTimeout(() => {
        this.kundliRejectStopTimer = null;
        startFade();
      }, fadeStartMs);
      return true;
    } catch {
      this.playSadTrombone();
      return false;
    }
  }

  stopKundliAcceptBgm(): void {
    if (this.kundliAcceptStopTimer !== null) {
      window.clearTimeout(this.kundliAcceptStopTimer);
      this.kundliAcceptStopTimer = null;
    }
    if (this.kundliAcceptFadeInterval !== null) {
      window.clearInterval(this.kundliAcceptFadeInterval);
      this.kundliAcceptFadeInterval = null;
    }
    if (!this.kundliAcceptAudio) return;
    try {
      this.kundliAcceptAudio.pause();
      this.kundliAcceptAudio.currentTime = 100;
      this.kundliAcceptAudio.volume = 0.85;
    } catch {
      // Ignore audio stop errors.
    }
  }

  playKundliAcceptBgm(startSec = 100, durationMs = 20000): boolean {
    if (!this.enabled || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return false;
    }
    try {
      if (!this.kundliAcceptAudio) {
        this.kundliAcceptAudio = new Audio('/audio/kundli-accept.mp3');
        this.kundliAcceptAudio.preload = 'metadata';
      }
      this.stopKundliAcceptBgm();
      const audio = this.kundliAcceptAudio;
      audio.volume = 0.85;

      const fadeDurationMs = 2200;
      const fadeStartMs = Math.max(1000, durationMs - fadeDurationMs);
      const startFade = () => {
        const startVol = audio.volume;
        const steps = 16;
        const stepMs = fadeDurationMs / steps;
        let step = 0;
        this.kundliAcceptFadeInterval = window.setInterval(() => {
          step += 1;
          audio.volume = Math.max(0, startVol * (1 - step / steps));
          if (step >= steps) {
            this.stopKundliAcceptBgm();
          }
        }, stepMs);
      };

      const startPlayback = () => {
        try {
          if (Number.isFinite(audio.duration) && startSec < audio.duration) {
            audio.currentTime = startSec;
          } else {
            audio.currentTime = startSec;
          }
        } catch {
          // Wait for seekable range silently.
        }
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            this.stopKundliAcceptBgm();
            this.playShehnaiFanfare();
          });
        }
        this.kundliAcceptStopTimer = window.setTimeout(() => {
          this.kundliAcceptStopTimer = null;
          startFade();
        }, fadeStartMs);
      };

      if (audio.readyState >= 1) {
        startPlayback();
      } else {
        const onMeta = () => {
          audio.removeEventListener('loadedmetadata', onMeta);
          startPlayback();
        };
        audio.addEventListener('loadedmetadata', onMeta);
        audio.load();
      }
      return true;
    } catch {
      this.playShehnaiFanfare();
      return false;
    }
  }

  playKamleshDunDunDun(): void {
    this.safePlay((ctx, now) => {
      // Iconic dramatic "DUN... DUN... DUNNN!" entrance sting for Kamlesh
      const hits: Array<{ t: number; dur: number; freqs: number[]; amp: number }> = [
        { t: 0.0, dur: 0.34, freqs: [110.0, 146.83, 220.0], amp: 0.16 },   // DUN
        { t: 0.38, dur: 0.34, freqs: [103.83, 138.59, 207.65], amp: 0.17 }, // DUN
        { t: 0.78, dur: 1.05, freqs: [87.31, 130.81, 174.61, 207.65], amp: 0.19 }, // DUNNN!
      ];

      hits.forEach((h, hitIdx) => {
        const start = now + h.t;
        // Punchy sub/timpani drop
        this.playTone(ctx, 'sine', 150 - hitIdx * 12, 46, start, Math.min(0.45, h.dur), h.amp * 1.15, 0.005);
        this.playNoiseBurst(ctx, start, 0.09, 'lowpass', 780, 180, h.amp * 0.45, 0.9);

        // Dramatic brassy chord stab
        h.freqs.forEach((f) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, start);
          if (hitIdx === 2) {
            osc.frequency.linearRampToValueAtTime(f * 0.985, start + h.dur);
          }

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(hitIdx === 2 ? 1650 : 1250, start);
          filter.frequency.exponentialRampToValueAtTime(340, start + h.dur);
          filter.Q.setValueAtTime(2.6, start);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(h.amp * 0.42, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + h.dur + 0.05);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          osc.start(start);
          osc.stop(start + h.dur + 0.08);
        });
      });
    });
  }

  playVerdictPass(): void {
    this.safePlay((ctx, now) => {
      // Warm rising golden synth chord (C5–E5–G5–C6) with gentle shimmer
      const chord: Array<{ freq: number; delay: number; dur: number; peak: number }> = [
        { freq: 523.25, delay: 0.0, dur: 1.05, peak: 0.085 },  // C5
        { freq: 659.25, delay: 0.055, dur: 1.0, peak: 0.078 }, // E5
        { freq: 783.99, delay: 0.11, dur: 0.95, peak: 0.072 }, // G5
        { freq: 1046.5, delay: 0.165, dur: 1.15, peak: 0.08 }, // C6
      ];
      chord.forEach(({ freq, delay, dur, peak }) => {
        const t = now + delay;
        this.playTone(ctx, 'triangle', freq * 0.996, freq, t, dur, peak, 0.035);
        this.playTone(ctx, 'sine', freq * 2, freq * 2, t + 0.015, dur * 0.72, peak * 0.28, 0.03);
      });
      // Soft golden shimmer tail
      this.playTone(ctx, 'sine', 1567.98, 1567.98, now + 0.24, 0.85, 0.025, 0.06);
    });
  }

  playVerdictFail(): void {
    this.safePlay((ctx, now) => {
      // Low dramatic descending bass thud/drone (165Hz -> 62Hz) + muted low triangle interval
      this.playTone(ctx, 'sine', 165, 62, now, 0.85, 0.22, 0.012);
      this.playTone(ctx, 'triangle', 123.47, 55.0, now + 0.03, 0.9, 0.09, 0.025);
      this.playTone(ctx, 'triangle', 92.5, 49.0, now + 0.06, 0.95, 0.07, 0.035);
      this.playNoiseBurst(ctx, now, 0.18, 'lowpass', 360, 90, 0.1, 1.1);
    });
  }

  playMissionPassed(): void {
    this.safePlay((ctx, now) => {
      // Short crisp uplifting 4-note retro chime (quiet peak gain)
      const notes: Array<[number, number, number]> = [
        [523.25, 0.0, 0.16],   // C5
        [659.25, 0.085, 0.16], // E5
        [783.99, 0.17, 0.18],  // G5
        [1046.5, 0.255, 0.42], // C6
      ];
      notes.forEach(([freq, offset, dur]) => {
        const t = now + offset;
        this.playTone(ctx, 'triangle', freq, freq, t, dur, 0.06, 0.006);
        this.playTone(ctx, 'sine', freq * 2, freq * 2, t, dur * 0.65, 0.018, 0.005);
      });
    });
  }

  playCalmShehnai(): () => void {
    if (!this.enabled) return () => {};
    const ctx = this.ensureContext();
    if (!ctx) return () => {};

    const nodes: AudioScheduledSourceNode[] = [];
    const gains: GainNode[] = [];
    try {
      const now = ctx.currentTime;
      // Soft calm tanpura drone (C4)
      const drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.setValueAtTime(261.63, now);
      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.linearRampToValueAtTime(0.04, now + 0.15);
      droneGain.gain.linearRampToValueAtTime(0.0001, now + 2.3);
      drone.connect(droneGain);
      droneGain.connect(ctx.destination);
      drone.start(now);
      drone.stop(now + 2.35);
      nodes.push(drone);
      gains.push(droneGain);

      // Gentle reed-like calm shehnai phrase
      const phrase: Array<[number, number, number]> = [
        [523.25, 0.0, 0.48],  // Sa
        [587.33, 0.45, 0.42], // Re
        [659.25, 0.85, 0.5],  // Ga
        [783.99, 1.32, 0.65], // Pa
      ];
      phrase.forEach(([freq, offset, dur]) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 0.98, now + offset);
        osc.frequency.exponentialRampToValueAtTime(freq, now + offset + 0.1);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq * 2.1, now + offset);
        filter.Q.setValueAtTime(2.8, now + offset);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.linearRampToValueAtTime(0.065, now + offset + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);

        osc.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.04);
        nodes.push(osc);
        gains.push(g);
      });
    } catch {
      return () => {};
    }

    return () => {
      try {
        const t = ctx.currentTime;
        gains.forEach((g) => {
          g.gain.cancelScheduledValues(t);
          g.gain.setTargetAtTime(0.0001, t, 0.015);
        });
        nodes.forEach((n) => {
          try {
            n.stop(t + 0.04);
          } catch {
            // Already stopped
          }
        });
      } catch {
        // Ignore stop cleanup issues
      }
    };
  }

  playRecordScratch(): void {
    this.safePlay((ctx, now) => {
      // Snappy vinyl needle rip / downward scratch
      this.playNoiseBurst(ctx, now, 0.24, 'bandpass', 2400, 340, 0.2, 2.2);
      this.playTone(ctx, 'sawtooth', 920, 110, now, 0.22, 0.14, 0.005);
      this.playTone(ctx, 'square', 460, 75, now + 0.08, 0.16, 0.06, 0.004);
    });
  }

  playFightImpact(): void {
    this.safePlay((ctx, now) => {
      // Comic slap / bonk / flying samosa impact
      const pitchShift = 0.85 + Math.random() * 0.35;
      this.playNoiseBurst(ctx, now, 0.085, 'bandpass', 1400 * pitchShift, 380, 0.16, 1.4);
      this.playTone(ctx, 'triangle', 260 * pitchShift, 72, now, 0.11, 0.16, 0.004);
    });
  }
}

export const sfx = new RishtaAudioEngine();
