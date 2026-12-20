// Tiny 8-bit sounds synthesised with WebAudio: nothing to download, a few hundred bytes of code.
let audio: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

/** Call from a real click/tap: browsers only let audio start after a user gesture. */
export function unlockAudio() {
  if (!enabled) return;
  try {
    if (!audio) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      audio = new Ctor();
    }
    if (audio.state === "suspended") void audio.resume();
  } catch {
    audio = null;
  }
}

function blip(at: number, freq: number, dur: number, type: OscillatorType, gain = 0.05) {
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

export type SoundName = "tap" | "eat" | "level" | "evolve";

export function playSound(name: SoundName) {
  if (!enabled || !audio || audio.state !== "running") return;
  try {
    const t = audio.currentTime + 0.01;
    if (name === "tap") {
      blip(t, 880, 0.055, "square", 0.035);
      blip(t + 0.05, 1175, 0.05, "square", 0.03);
    } else if (name === "eat") {
      blip(t, 620, 0.07, "triangle", 0.06);
      blip(t + 0.085, 520, 0.07, "triangle", 0.06);
      blip(t + 0.17, 700, 0.08, "triangle", 0.05);
    } else if (name === "level") {
      [523, 659, 784].forEach((f, i) => blip(t + i * 0.09, f, 0.11, "square", 0.04));
    } else if (name === "evolve") {
      [392, 523, 659, 784, 1046].forEach((f, i) => blip(t + i * 0.12, f, 0.15, "square", 0.045));
    }
  } catch {
    /* sound must never break an action */
  }
}
