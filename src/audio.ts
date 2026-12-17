/** Tiny WebAudio synth for SFX (no audio files needed). */

let ac: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean): void {
  muted = m;
}

export function ensureAudio(): void {
  if (!ac) {
    try {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) ac = new Ctor();
    } catch {
      ac = null;
    }
  }
  if (ac && ac.state === 'suspended') void ac.resume();
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0): void {
  if (muted || !ac) return;
  try {
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch {
    /* ignore */
  }
}

const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0];

export const sfx = {
  select(i: number): void {
    tone(SCALE[Math.min(i, SCALE.length - 1)], 0.14, 'triangle', 0.16);
  },
  success(): void {
    [523.3, 659.3, 784.0].forEach((f, i) => tone(f, 0.22, 'sine', 0.17, i * 0.08));
  },
  error(): void {
    tone(150, 0.25, 'sawtooth', 0.12);
    tone(120, 0.25, 'sawtooth', 0.1, 0.1);
  },
  dup(): void {
    tone(330, 0.1, 'square', 0.07);
    tone(330, 0.1, 'square', 0.07, 0.13);
  },
  hint(): void {
    tone(880, 0.12, 'sine', 0.12);
    tone(1175, 0.2, 'sine', 0.12, 0.09);
  },
  win(): void {
    // Layer a plucked melody over a bass line and a sustained final chord.
    const beat = 0.145;
    [523, 659, 784, 1047, 0, 988, 880, 784, 659, 784, 1047, 1319, 1175, 0, 1047].forEach((hz, i) => {
      if (!hz) return;
      tone(hz, i === 14 ? 1.15 : 0.32, 'triangle', 0.15, i * beat);
      tone(hz * 2, 0.18, 'sine', 0.045, i * beat);
    });
    [131, 175, 196, 196, 131].forEach((n, i) => tone(n, 0.62, 'sine', 0.14, [0, 4, 8, 12, 14][i] * beat));
    [392, 523, 659].forEach((n) => tone(n, 1.05, 'sine', 0.07, 14 * beat));
  },
  whoop(): void {
    if (!ac || muted) return;
    const osc = ac.createOscillator(),
      gain = ac.createGain(),
      now = ac.currentTime;
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(940, now + 0.32);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.52);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.17);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.55);
  },
};
