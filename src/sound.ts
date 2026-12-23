let audioCtx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted) return null;
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function setSoundMuted(next: boolean) {
  muted = next;
}

export function isSoundMuted(): boolean {
  return muted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playStepSound() {
  playTone(320, 0.09, 'triangle', 0.07);
}

export function playDiceSound() {
  for (let i = 0; i < 5; i++) {
    playTone(180 + Math.random() * 180, 0.055, 'triangle', 0.06, i * 0.08);
  }
}

export function playCoinSound() {
  playTone(988, 0.14, 'sine', 0.07, 0);
  playTone(1319, 0.24, 'sine', 0.06, 0.07);
}

export function playErrorSound() {
  playTone(230, 0.18, 'triangle', 0.07, 0);
  playTone(185, 0.24, 'triangle', 0.06, 0.09);
}

export function playCardSound() {
  playTone(520, 0.1, 'sine', 0.05, 0);
  playTone(660, 0.14, 'sine', 0.05, 0.05);
}

export function playMissionFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, 0.28, 'triangle', 0.08, i * 0.09));
}
