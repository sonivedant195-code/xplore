type PowerUpSfxKind = 'boost' | 'shield' | 'magnet';

let enabled = true;
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioCtx) return audioCtx;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    audioCtx = new Ctor();
  } catch {
    return null;
  }
  return audioCtx;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors when autoplay is blocked or device has no audio output.
  }
}

export const runnerSfx = {
  setEnabled(on: boolean): void {
    enabled = on;
  },

  isEnabled(): boolean {
    return enabled;
  },

  unlock(): void {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  },

  playCoin(combo: number): void {
    const semitones = Math.min(Math.max(0, combo - 1), 12);
    const mult = Math.pow(2, semitones / 12);
    playTone(587.33 * mult, 880 * mult, 0.09, 'triangle', 0.14);
    playTone(880 * mult, 1174.66 * mult, 0.1, 'sine', 0.09, 0.045);
  },

  playJump(): void {
    playTone(220, 520, 0.14, 'triangle', 0.15);
    playTone(330, 620, 0.1, 'sine', 0.06, 0.03);
  },

  playSlide(): void {
    playTone(360, 120, 0.18, 'sawtooth', 0.08);
    playTone(180, 90, 0.16, 'triangle', 0.08, 0.02);
  },

  playLaneSwitch(): void {
    playTone(290, 420, 0.065, 'sine', 0.08);
  },

  playStumble(): void {
    playTone(180, 68, 0.22, 'sawtooth', 0.18);
    playTone(120, 52, 0.26, 'square', 0.09, 0.04);
  },

  playCaught(): void {
    playTone(310, 190, 0.16, 'sawtooth', 0.18);
    playTone(220, 130, 0.2, 'sawtooth', 0.18, 0.14);
    playTone(145, 70, 0.36, 'square', 0.16, 0.3);
  },

  playPowerUp(kind: PowerUpSfxKind): void {
    if (kind === 'boost') {
      playTone(330, 660, 0.12, 'sawtooth', 0.12);
      playTone(495, 990, 0.16, 'triangle', 0.14, 0.08);
      playTone(660, 1320, 0.22, 'sine', 0.14, 0.16);
    } else if (kind === 'shield') {
      playTone(392, 523.25, 0.14, 'sine', 0.14);
      playTone(523.25, 783.99, 0.22, 'triangle', 0.12, 0.09);
    } else {
      playTone(440, 659.25, 0.1, 'triangle', 0.12);
      playTone(659.25, 880, 0.14, 'triangle', 0.12, 0.07);
      playTone(554.37, 830.61, 0.18, 'sine', 0.11, 0.14);
    }
  },

  playShieldBreak(): void {
    playTone(900, 260, 0.16, 'square', 0.12);
    playTone(620, 180, 0.22, 'triangle', 0.12, 0.05);
  },

  playAuntyAlert(): void {
    playTone(520, 740, 0.09, 'sawtooth', 0.11);
    playTone(740, 520, 0.11, 'sawtooth', 0.11, 0.09);
  },

  playEscapeFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      playTone(n, n * 1.02, 0.22, 'triangle', 0.15, i * 0.09);
      playTone(n * 0.5, n * 0.5, 0.24, 'sine', 0.08, i * 0.09);
    });
  },
};
