"use client";

/** Rollick, a full screen platform game with its own menus, opened from the Game Collection. */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { beep, playSfx } from "@/game/audio";
import { newRun, scoreOf, step, STEP, type GameEvent, type Input, type Run } from "@/rollick/engine";
import { LEVELS, ROWS, TILE } from "@/rollick/levels";
import { useRollick } from "@/rollick/records";
import { hero, render, type View } from "@/rollick/render";
import { useGame } from "@/store/game";
import { fullscreenSupported, isTouch, toggleFullscreen, useFullscreen } from "../fullscreen";
import { goBack } from "../nav";

type Menu = "title" | "levels" | "help" | "settings" | "playing" | "paused" | "over" | "complete";

/** Kept outside the component, so a run survives the phone's back button or a locked screen. */
let saved: Run | null = null;

const LEFT = ["ArrowLeft", "KeyA"];
const RIGHT = ["ArrowRight", "KeyD"];
const JUMP = ["Space", "ArrowUp", "KeyW"];

function sound(event: GameEvent) {
  if (event === "jump") beep([392, 587]);
  else if (event === "land") beep([165]);
  else if (event === "seed") playSfx("coin");
  else if (event === "bonus") playSfx("bubble");
  else if (event === "flag") playSfx("upgrade");
  else if (event === "die") playSfx("nope");
  else if (event === "spring") beep([330, 494, 740, 988]);
  else if (event === "crack") beep([147, 110]);
  else playSfx("reward");
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const snapshot = (run: Run) => ({
  index: run.index,
  rings: run.seeds.size,
  bonus: run.bonus.size,
  lives: run.lives,
  flag: run.flags.size > 0,
});

export default function Rollick() {
  const [menu, setMenu] = useState<Menu>(() => (saved ? "paused" : "title"));
  const run = useRef<Run>(saved ?? newRun(0));
  const [hud, setHud] = useState(() => snapshot(run.current));
  const [result, setResult] = useState({ rings: 0, bonus: 0, time: 0, score: 0, lives: 0 });
  const [touch, setTouch] = useState(isTouch);
  /** which on-screen keys are held, to show them pressed */
  const [held, setHeld] = useState({ left: false, right: false, jump: false });
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef<Input>({ left: false, right: false, jump: false });
  const keys = useRef(new Set<string>());
  const pad = useRef({ left: false, right: false, jump: false });
  /** the loop reads this rather than waiting for a render */
  const current = useRef<Menu>(menu);
  const records = useRollick();

  const sync = () => {
    input.current.left = pad.current.left || LEFT.some((k) => keys.current.has(k));
    input.current.right = pad.current.right || RIGHT.some((k) => keys.current.has(k));
    input.current.jump = pad.current.jump || JUMP.some((k) => keys.current.has(k));
  };
  const press = (change: Partial<typeof pad.current>) => {
    pad.current = { ...pad.current, ...change };
    setHeld(pad.current);
    sync();
  };
  const letGo = () => {
    keys.current.clear();
    press({ left: false, right: false, jump: false });
  };

  function show(next: Menu) {
    current.current = next;
    if (next !== "playing") letGo();
    setMenu(next);
  }

  function start(index: number) {
    run.current = saved = newRun(index);
    setHud(snapshot(run.current));
    show("playing");
  }

  function pause() {
    if (current.current === "playing") show("paused");
  }

  /** drop any run and go to one of the game's own menus */
  function quitTo(next: "title" | "levels") {
    saved = null;
    show(next);
  }

  function leave() {
    saved = null;
    goBack();
  }

  /** where Escape, and a Back button, lead from each screen */
  function back() {
    if (current.current === "playing") pause();
    else if (current.current === "paused") show("playing");
    else if (current.current === "title") leave();
    // settings opened from the pause menu return to it, with the run untouched
    else if (current.current === "settings" && saved) show("paused");
    else quitTo("title");
  }

  const actions = useRef({ back, pause, start, show });
  useEffect(() => {
    actions.current = { back, pause, start, show };
  });

  useEffect(() => {
    void useRollick.persist.rehydrate();
    const surface = canvas.current!;
    const g = surface.getContext("2d")!;
    const view: View = { width: 1, height: 1, scale: 1, left: 0, top: 0 };
    /** the living scenery behind the menus */
    const scenery = newRun(0);
    let portrait = false;
    let cssHeight = 1;
    let ratio = 1;
    let drawn: Run | null = null;

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      portrait = height > width;
      cssHeight = height;
      // at least 11 tiles across, and the whole height of a level
      view.scale = Math.min(height / (ROWS * TILE), width / (11 * TILE)) * ratio;
      view.width = surface.width;
      view.height = surface.height;
      drawn = null;
    });
    resize.observe(surface);

    let previous = performance.now();
    let shown = "";
    let banked = 0;
    let animated = 0;
    let animation = requestAnimationFrame(function tick(now) {
      // after a stall the game carries on from where it was, without a lurch
      const elapsed = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      const menuOnly = !saved && ["title", "levels", "help", "settings"].includes(current.current);
      const game = menuOnly ? scenery : run.current;
      if (game !== drawn) banked = game.seeds.size + game.bonus.size;
      // while a run is on hold, nothing on screen moves
      if (menuOnly || current.current === "playing") animated += elapsed;

      if (menuOnly) {
        // the hero bounces along the first level while the menu is up
        const t = (scenery.time += elapsed);
        const span = (scenery.level.cols - 8) * TILE;
        const travelled = (t * 70) % (span * 2);
        const bounce = Math.abs(Math.sin(t * 3.2));
        scenery.x = 3 * TILE + (travelled < span ? travelled : span * 2 - travelled);
        scenery.vx = travelled < span ? 120 : -120;
        scenery.facing = travelled < span ? 1 : -1;
        scenery.y = 11 * TILE - 12.5 - bounce * 70;
        scenery.squash = bounce < 0.2 ? 0.18 * (1 - bounce * 5) : -0.08 * (1 - bounce);
        scenery.roll = scenery.x / 12.5;
      } else if (current.current === "playing") {
        owed += elapsed;
        while (owed >= STEP) {
          step(game, input.current);
          owed -= STEP;
        }
        game.events.splice(0).forEach(sound);
        const collected = game.seeds.size + game.bonus.size;
        if (collected > banked) useRollick.getState().addSeeds(collected - banked);
        banked = collected;

        const latest = snapshot(game);
        const key = JSON.stringify(latest);
        if (key !== shown) {
          shown = key;
          setHud(latest);
        }
        if (game.status === "won") {
          const outcome = { seeds: game.seeds.size, bonus: game.bonus.size, time: game.time, score: scoreOf(game) };
          useRollick.getState().complete(game.index, outcome);
          setResult({ rings: outcome.seeds, bonus: outcome.bonus, time: outcome.time, score: outcome.score, lives: game.lives });
          saved = null;
          actions.current.show("complete");
        } else if (game.status === "over") {
          saved = null;
          actions.current.show("over");
        }
      }

      // the camera looks a little ahead and only drifts when the ball leaves the middle
      const across = view.width / view.scale;
      const down = view.height / view.scale;
      const ahead = game.x + game.vx * 0.45 + game.facing * 24;
      const limit = (x: number) => (game.level.cols * TILE <= across ? (game.level.cols * TILE - across) / 2 : Math.max(0, Math.min(game.level.cols * TILE - across, x)));
      const offset = ahead - (view.left + across / 2);
      const slack = across * 0.05;
      if (game !== drawn) view.left = limit(ahead - across / 2);
      else if (Math.abs(offset) > slack) view.left = limit(view.left + (offset - Math.sign(offset) * slack) * Math.min(1, elapsed * 5));
      // on a tall screen the thumb controls get the space under the level
      const controls = portrait ? Math.min(cssHeight * 0.22, 190) * (ratio / view.scale) : 0;
      view.top = ROWS * TILE - down + Math.max(0, Math.min(controls, down - ROWS * TILE));
      drawn = game;
      render(g, game, view, animated);
      animation = requestAnimationFrame(tick);
    });
    let owed = 0;

    const keydown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const playing = current.current === "playing";
      if (event.code === "Escape" || event.code === "Backspace" || (event.code === "KeyP" && (playing || current.current === "paused"))) {
        event.preventDefault();
        if (!event.repeat) actions.current.back();
      } else if (event.code === "KeyR" && (playing || current.current === "paused")) {
        event.preventDefault();
        if (!event.repeat) actions.current.start(run.current.index);
      } else if (playing && [...LEFT, ...RIGHT, ...JUMP].includes(event.code)) {
        event.preventDefault();
        keys.current.add(event.code);
        sync();
      }
    };
    const keyup = (event: KeyboardEvent) => {
      if (keys.current.delete(event.code)) {
        event.preventDefault();
        sync();
      }
    };
    const away = () => actions.current.pause();
    const hidden = () => {
      if (document.hidden) away();
    };
    const touched = (event: PointerEvent) => {
      if (event.pointerType === "touch") setTouch(true);
    };
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", away);
    window.addEventListener("pointerdown", touched);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      cancelAnimationFrame(animation);
      resize.disconnect();
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", away);
      window.removeEventListener("pointerdown", touched);
      document.removeEventListener("visibilitychange", hidden);
    };
    // everything inside reaches the game through refs, so one set lasts the whole visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Left and right are one pad, so a thumb can slide from one to the other. */
  const steer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const right = event.clientX > box.left + box.width / 2;
    press({ left: !right, right });
  };
  const stopSteering = () => press({ left: false, right: false });

  const level = LEVELS[hud.index];
  const next = hud.index + 1 < LEVELS.length ? hud.index + 1 : null;
  const resumeAt = Math.min(records.unlocked, LEVELS.length) - 1;
  const best = records.levels[hud.index];

  const button = (label: string, run: () => void, primary = false) => (
    <button type="button" autoFocus={primary} className={`rk-button ${primary ? "rk-primary" : ""}`} onClick={run}>
      {label}
    </button>
  );
  const toLevels = button("Level selection", () => quitTo("levels"));
  const toTitle = button("Main menu", () => quitTo("title"));
  const toCollection = button("Back to Game Collection", leave);

  return (
    <div className="rk" onContextMenu={(e) => e.preventDefault()}>
      <canvas ref={canvas} className="rk-canvas" aria-label={`Rollick, level ${hud.index + 1}, ${level.name}`} />

      {(menu === "playing" || menu === "paused") && (
        <div className="rk-hud">
          <span className="rk-chip">
            {hud.index + 1}. {level.name}
          </span>
          <span className="rk-chip" aria-label={`${hud.rings} of ${level.seeds.length} rings`}>
            <i className="rk-ring" />
            {hud.rings}/{level.seeds.length}
            {hud.bonus > 0 && <b className="text-sky-200">+{hud.bonus}</b>}
          </span>
          <span className="rk-chip" aria-label={`${hud.lives} lives`}>
            <b className="text-rose-300">♥</b>
            {hud.lives}
          </span>
          {hud.flag && <span className="rk-chip text-emerald-300">⚑ Saved</span>}
          <button type="button" className="rk-pause" aria-label="Pause" onClick={pause}>
            ❚❚
          </button>
        </div>
      )}

      {menu === "playing" && touch && (
        <div className="rk-controls">
          <div
            className="rk-steer"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              steer(e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && steer(e)}
            onPointerUp={stopSteering}
            onPointerCancel={stopSteering}
            onLostPointerCapture={stopSteering}
          >
            <span aria-label="Move left" className={held.left ? "rk-held" : ""}>
              ◀
            </span>
            <span aria-label="Move right" className={held.right ? "rk-held" : ""}>
              ▶
            </span>
          </div>
          <button
            type="button"
            data-quiet
            className={`rk-jump ${held.jump ? "rk-held" : ""}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              press({ jump: true });
            }}
            onPointerUp={() => press({ jump: false })}
            onPointerCancel={() => press({ jump: false })}
            onLostPointerCapture={() => press({ jump: false })}
          >
            JUMP
          </button>
        </div>
      )}

      {menu !== "playing" && (
        // a fresh element for each menu, so none opens already scrolled
        <div key={menu} className="rk-overlay" role="dialog" aria-label={menu}>
          <div data-menu={menu} className={`rk-panel ${menu === "levels" ? "rk-wide" : ""}`}>
            {menu === "title" && (
              <>
                <Hero />
                <h1 className="rk-logo">ROLLICK</h1>
                <p className="rk-note">Roll, bounce, collect rings and explore challenging worlds.</p>
                {button(records.unlocked > 1 ? `Play level ${resumeAt + 1}` : "Play", () => start(resumeAt), true)}
                {button("Level select", () => show("levels"))}
                {button("Instructions", () => show("help"))}
                {button("Settings", () => show("settings"))}
                {toCollection}
              </>
            )}

            {menu === "levels" && (
              <>
                <h2 className="rk-title">Levels</h2>
                <p className="rk-note">{records.totalSeeds} rings collected in all</p>
                <ul className="rk-levels">
                  {LEVELS.map((l, i) => {
                    const done = records.levels[i];
                    const open = i < records.unlocked;
                    return (
                      <li key={l.name}>
                        <button type="button" disabled={!open} className={`rk-level ${done ? "rk-done" : ""}`} onClick={() => start(i)}>
                          <b>{open ? i + 1 : "🔒︎"}</b>
                          <span>{l.name}</span>
                          <small>{done ? `✓ ${done.seeds}/${l.seeds.length} · ${clock(done.time)}` : open ? "New" : "Locked"}</small>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {button("Back", () => show("title"))}
                {toCollection}
              </>
            )}

            {menu === "help" && (
              <>
                <h2 className="rk-title">How to play</h2>
                <ul className="rk-help">
                  <li>Reach the lit doorway at the far end of each level.</li>
                  <li>Collect golden rings. Faint silver ones are hidden extras.</li>
                  <li>Touch a flag to save your place.</li>
                  <li>Spikes, saws, stampers, water and long drops cost a life. You have five per level.</li>
                  <li>Hold jump longer to go higher. Red pads fling you far up.</li>
                  <li>Keys: ← → or A D to roll, Space, ↑ or W to jump, P or Esc to pause, R to restart.</li>
                  <li>Touch: the arrows roll, JUMP jumps.</li>
                </ul>
                {button("Back", () => show("title"))}
                {toCollection}
              </>
            )}

            {menu === "settings" && (
              <>
                <h2 className="rk-title">Settings</h2>
                <SoundSettings />
                {button("Back", back)}
                {!saved && toCollection}
              </>
            )}

            {menu === "paused" && (
              <>
                <h2 className="rk-title">Paused</h2>
                <p className="rk-note">
                  Level {hud.index + 1}: {level.name}
                </p>
                {button("Resume", () => show("playing"), true)}
                {button("Restart level", () => start(hud.index))}
                {toLevels}
                {button("Settings", () => show("settings"))}
                {toTitle}
                {toCollection}
              </>
            )}

            {menu === "over" && (
              <>
                <h2 className="rk-title">Game over</h2>
                <p className="rk-note">Out of lives on {level.name}.</p>
                {button("Retry", () => start(hud.index), true)}
                {toLevels}
                {toTitle}
                {toCollection}
              </>
            )}

            {menu === "complete" && (
              <>
                {next === null && <Hero />}
                <h2 className="rk-title">{next === null ? "The last gate is open!" : "Level complete!"}</h2>
                <p className="rk-note">{next === null ? "You rolled all the way through all fifteen levels." : level.name}</p>
                <dl className="rk-results">
                  <dt>Rings</dt>
                  <dd>
                    {result.rings} / {level.seeds.length}
                  </dd>
                  <dt>Hidden rings</dt>
                  <dd>
                    {result.bonus} / {level.hidden.length}
                  </dd>
                  <dt>Time</dt>
                  <dd>{clock(result.time)}</dd>
                  <dt>Lives left</dt>
                  <dd>{result.lives}</dd>
                  <dt>Score</dt>
                  <dd>{result.score.toLocaleString("en-GB")}</dd>
                  {best && (
                    <>
                      <dt>Best record</dt>
                      <dd>
                        {best.seeds} rings · {clock(best.time)} · {best.score.toLocaleString("en-GB")}
                      </dd>
                    </>
                  )}
                </dl>
                {next !== null && button("Next level", () => start(next), true)}
                {button("Replay", () => start(hud.index), next === null)}
                {toLevels}
                {toTitle}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = canvas.current!.getContext("2d")!;
    g.setTransform(6, 0, 0, 6, 0, 0);
    hero(g, 16.7, 16.7, -0.25, 0, 0.3);
  }, []);
  return <canvas ref={canvas} width={200} height={200} className="rk-hero" aria-hidden />;
}

/** The game's own switches: the same settings as the rest of the game uses. */
function SoundSettings() {
  const { sound, music, sfxVolume, musicVolume, toggleSound, toggleMusic, setVolume } = useGame();
  const full = useFullscreen();
  const slider = (label: string, value: number, channel: "sfxVolume" | "musicVolume", muted: boolean) => (
    <label className={`rk-row ${muted ? "opacity-50" : ""}`}>
      {label}
      <input type="range" min={0} max={100} step={5} value={Math.round(value * 100)} onChange={(e) => setVolume(channel, Number(e.target.value) / 100)} />
    </label>
  );
  const flip = (label: string, on: boolean, run: () => void) => (
    <button type="button" role="switch" aria-checked={on} className="rk-row" onClick={run}>
      {label}
      <b>{on ? "On" : "Off"}</b>
    </button>
  );
  return (
    <>
      {flip("Sound effects", sound, toggleSound)}
      {slider("Effects volume", sfxVolume, "sfxVolume", !sound)}
      {flip("Background music", music, toggleMusic)}
      {slider("Music volume", musicVolume, "musicVolume", !music)}
      {fullscreenSupported() && flip("Full screen", full, () => void toggleFullscreen().catch(() => {}))}
    </>
  );
}
