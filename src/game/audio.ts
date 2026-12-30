// Recorded sound played through WebAudio. Files and licences: public/audio/CREDITS.md

import type { DestinationId, Screen } from "./types";

export type Sfx = "tap" | "spawn" | "merge" | "crate" | "store" | "serve" | "coin" | "bubble" | "upgrade" | "reward" | "city" | "nope";

interface SfxDef {
  /** variants are played in turn */
  files: string[];
  /** ignore repeats that arrive sooner than this (ms) */
  gap: number;
  volume?: number;
  /** seconds to wait, so it does not land on top of the sound that caused it */
  delay?: number;
}

const SFX: Record<Sfx, SfxDef> = {
  tap: { files: ["tap-1"], gap: 70, volume: 0.7 },
  spawn: { files: ["bubble-1", "bubble-2"], gap: 90 },
  merge: { files: ["pop-1", "pop-2"], gap: 90 },
  crate: { files: ["tap-2"], gap: 150, delay: 0.14 },
  store: { files: ["step-1", "step-2"], gap: 120 },
  serve: { files: ["good-1", "good-2"], gap: 250 },
  coin: { files: ["star-1"], gap: 120 },
  bubble: { files: ["star-2"], gap: 200 },
  upgrade: { files: ["sticker"], gap: 500 },
  reward: { files: ["win-1"], gap: 800 },
  city: { files: ["win-2"], gap: 800 },
  nope: { files: ["oops-2"], gap: 350 },
};

/** Merges that reach this level get the glockenspiel instead of a pop. */
const HIGH_LEVEL = 5;
const HIGH_MERGE = "good-3";

/** Screens not listed here keep whatever was already playing. */
const MUSIC: Partial<Record<Screen, string>> = { board: "calm", home: "ukulele", restaurant: "ukulele", travel: "playful" };
const AMBIENCE: Partial<Record<DestinationId, string>> = { paris: "birds", venice: "stream", london: "rain", bali: "crickets" };

const FADE = 0.8;
const MAX_VOICES = 8;

export interface AudioSettings {
  sound: boolean;
  music: boolean;
  /** 0 to 1 */
  musicVolume: number;
  sfxVolume: number;
  ambienceVolume: number;
}

const settings: AudioSettings = { sound: true, music: false, musicVolume: 0.5, sfxVolume: 0.8, ambienceVolume: 0.6 };

type Bus = "music" | "sfx" | "ambience";

interface Engine {
  ctx: AudioContext;
  bus: Record<Bus, GainNode>;
}

/** A looping track that cross-fades when a different one is asked for. */
interface Bed {
  want: string | null;
  playing: { url: string; source: AudioBufferSourceNode; gain: GainNode } | null;
  loading: string | null;
}

let engine: Engine | null = null;
const music: Bed = { want: null, playing: null, loading: null };
const ambience: Bed = { want: null, playing: null, loading: null };
let musicTrack: string | null = null;
let ambienceTrack: string | null = null;

const effects = new Map<string, Promise<AudioBuffer | null>>();
const turns = new Map<Sfx, number>();
const lastPlayed = new Map<Sfx, number>();
let lastSfxAt = 0;
let voices = 0;

const url = (folder: string, name: string) => `/audio/${folder}/${name}.mp3`;

async function decode(ctx: AudioContext, path: string): Promise<AudioBuffer | null> {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${response.status}`);
    return await ctx.decodeAudioData(await response.arrayBuffer());
  } catch (error) {
    console.warn(`Could not load ${path}`, error);
    return null;
  }
}

function effect(ctx: AudioContext, name: string) {
  let buffer = effects.get(name);
  if (!buffer) {
    buffer = decode(ctx, url("sfx", name));
    effects.set(name, buffer);
  }
  return buffer;
}

function create(): Engine | null {
  if (engine) return engine;
  if (!window.AudioContext) return null;
  const ctx = new AudioContext();
  // A limiter on the way out keeps stacked sounds from getting loud
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  limiter.connect(ctx.destination);
  const bus = {} as Engine["bus"];
  for (const name of ["music", "sfx", "ambience"] as const) {
    bus[name] = ctx.createGain();
    bus[name].connect(limiter);
  }
  engine = { ctx, bus };
  applyVolumes();
  // Short and small, so fetch them all up front
  for (const name of [...Object.values(SFX).flatMap((s) => s.files), HIGH_MERGE]) void effect(ctx, name);
  return engine;
}

function applyVolumes() {
  if (!engine) return;
  const { ctx, bus } = engine;
  bus.music.gain.setTargetAtTime(settings.musicVolume, ctx.currentTime, 0.05);
  bus.sfx.gain.setTargetAtTime(settings.sfxVolume, ctx.currentTime, 0.05);
  bus.ambience.gain.setTargetAtTime(settings.ambienceVolume, ctx.currentTime, 0.05);
}

/** MP3 encoders pad both ends with silence; loop only the audible part so there is no gap. */
function loopPoints(buffer: AudioBuffer): [number, number] {
  const data = buffer.getChannelData(0);
  let start = 0;
  let end = data.length - 1;
  while (start < end && Math.abs(data[start]) < 0.001) start++;
  while (end > start && Math.abs(data[end]) < 0.001) end--;
  return [start / buffer.sampleRate, (end + 1) / buffer.sampleRate];
}

function fadeOut(ctx: AudioContext, track: NonNullable<Bed["playing"]>) {
  const now = ctx.currentTime;
  track.gain.gain.cancelScheduledValues(now);
  track.gain.gain.setValueAtTime(track.gain.gain.value, now);
  track.gain.gain.linearRampToValueAtTime(0, now + FADE);
  track.source.stop(now + FADE + 0.05);
}

async function update(bed: Bed, bus: Bus) {
  if (!engine || engine.ctx.state !== "running") return;
  const { ctx } = engine;
  const want = bed.want;
  if (bed.playing && bed.playing.url !== want) {
    fadeOut(ctx, bed.playing);
    bed.playing = null;
  }
  if (!want || bed.playing || bed.loading === want) return;
  bed.loading = want;
  const buffer = await decode(ctx, want);
  if (bed.loading === want) bed.loading = null;
  // the player may have moved on while this was loading
  if (!buffer || bed.want !== want || bed.playing) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const [start, end] = loopPoints(buffer);
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = start;
  source.loopEnd = end;
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE);
  source.connect(gain).connect(engine.bus[bus]);
  source.start(0, start);
  bed.playing = { url: want, source, gain };
}

function sync() {
  music.want = settings.music && settings.musicVolume > 0 && musicTrack ? url("music", musicTrack) : null;
  ambience.want = settings.sound && settings.ambienceVolume > 0 && ambienceTrack ? url("ambience", ambienceTrack) : null;
  void update(music, "music");
  void update(ambience, "ambience");
}

export function configureAudio(next: AudioSettings) {
  Object.assign(settings, next);
  applyVolumes();
  sync();
}

export function setScene(screen: Screen, city: DestinationId) {
  musicTrack = MUSIC[screen] ?? musicTrack;
  ambienceTrack = AMBIENCE[city] ?? null;
  sync();
}

export function playSfx(name: Sfx, level = 1) {
  if (!engine || !settings.sound || engine.ctx.state !== "running") return;
  const now = performance.now();
  const def = SFX[name];
  lastSfxAt = now;
  if (now - (lastPlayed.get(name) ?? -Infinity) < def.gap || voices >= MAX_VOICES) return;
  lastPlayed.set(name, now);

  const high = name === "merge" && level >= HIGH_LEVEL;
  const turn = turns.get(name) ?? 0;
  turns.set(name, turn + 1);
  const { ctx, bus } = engine;
  void effect(ctx, high ? HIGH_MERGE : def.files[turn % def.files.length]).then((buffer) => {
    // a sound that arrives late is worse than none
    if (!buffer || performance.now() - now > 400) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    if (name === "merge" && !high) source.playbackRate.value = 1 + Math.max(0, level - 2) * 0.08;
    const gain = ctx.createGain();
    gain.gain.value = def.volume ?? 1;
    source.connect(gain).connect(bus.sfx);
    voices++;
    source.onended = () => voices--;
    source.start(ctx.currentTime + (def.delay ?? 0));
  });
}

/** Square-wave chirps for the pocket pet, which beeps rather than plays recordings. */
export function beep(notes: number[]) {
  if (!engine || !settings.sound || engine.ctx.state !== "running") return;
  const { ctx, bus } = engine;
  notes.forEach((frequency, i) => {
    const start = ctx.currentTime + i * 0.08;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.06, start);
    gain.gain.setValueAtTime(0, start + 0.07);
    osc.connect(gain).connect(bus.sfx);
    osc.start(start);
    osc.stop(start + 0.08);
  });
}

/**
 * Browsers only allow sound after the player has interacted, so nothing is created
 * or fetched until then. Also gives every ordinary button its tap. Returns a cleanup.
 */
export function initAudio() {
  const unlock = () => {
    const current = create();
    if (current && current.ctx.state !== "running") void current.ctx.resume().then(sync);
    else sync();
  };
  // Runs after the button's own handler, which may already have made a more specific sound
  const tap = (event: MouseEvent) => {
    const button = (event.target as Element).closest?.("button");
    if (button && !button.hasAttribute("data-cell") && !button.hasAttribute("data-quiet") && performance.now() - lastSfxAt > 40) playSfx("tap");
  };
  const visibility = () => {
    if (!engine) return;
    if (document.hidden) void engine.ctx.suspend();
    else void engine.ctx.resume().then(sync);
  };
  const gestures = ["pointerup", "touchend", "click", "keydown"] as const;
  gestures.forEach((type) => window.addEventListener(type, unlock, { capture: true }));
  window.addEventListener("click", tap);
  document.addEventListener("visibilitychange", visibility);
  return () => {
    gestures.forEach((type) => window.removeEventListener(type, unlock, { capture: true }));
    window.removeEventListener("click", tap);
    document.removeEventListener("visibilitychange", visibility);
    music.want = ambience.want = null;
    void update(music, "music");
    void update(ambience, "ambience");
  };
}
