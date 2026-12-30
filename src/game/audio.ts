// All sound is synthesised with WebAudio, so the game ships without audio files.

let ctx: AudioContext | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;

export const audioSettings = { sound: true };

function context(): AudioContext | null {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, delay: number, length: number, volume: number, type: OscillatorType = "sine") {
  const ac = context();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export type Sfx = "spawn" | "merge" | "serve" | "coin" | "nope" | "unlock";

export function playSfx(name: Sfx, level = 1) {
  if (!audioSettings.sound) return;
  switch (name) {
    case "spawn":
      tone(420 + Math.random() * 60, 0, 0.12, 0.08, "triangle");
      break;
    case "merge":
      tone(440 * 2 ** (level / 6), 0, 0.15, 0.12);
      tone(660 * 2 ** (level / 6), 0.07, 0.2, 0.1);
      break;
    case "serve":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.3, 0.1));
      break;
    case "coin":
      tone(988, 0, 0.08, 0.07, "square");
      tone(1319, 0.07, 0.18, 0.06, "square");
      break;
    case "unlock":
      [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.45, 0.1, "triangle"));
      break;
    case "nope":
      tone(180, 0, 0.18, 0.1, "triangle");
      break;
  }
}

// A gentle looping waltz over four chords
const CHORDS = [
  [262, 330, 392],
  [220, 262, 330],
  [175, 220, 262],
  [196, 247, 294],
];
const MELODY = [784, 659, 587, 659, 523, 587, 659, 784, 880, 784, 659, 523];

export function setMusic(on: boolean) {
  if (!on) {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    return;
  }
  if (musicTimer || !context()) return;
  let beat = 0;
  musicTimer = setInterval(() => {
    if (document.hidden) return;
    const chord = CHORDS[Math.floor(beat / 6) % CHORDS.length];
    if (beat % 3 === 0) tone(chord[0] / 2, 0, 1.1, 0.045);
    else chord.forEach((f) => tone(f, 0, 0.5, 0.012, "triangle"));
    if (beat % 2 === 0) tone(MELODY[(beat / 2) % MELODY.length], 0.05, 0.8, 0.022);
    beat++;
  }, 420);
}
