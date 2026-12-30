"use client";

/** GIMBOT: a handheld console whose screen holds the game library and the games. */
import { useEffect, useRef, useState, type RefObject } from "react";
import { useRecords } from "@/arcade/records";
import { COLORS } from "@/arcade/stack";
import { beep } from "@/game/audio";
import type { Controls, HardwareButton } from "../arcade/console";
import { PixelText } from "../arcade/PixelText";
import { StackGame } from "../arcade/StackGame";
import { goBack } from "../nav";

const GAMES = [
  { name: "Neon Stack", ready: true },
  { name: "Snake", ready: false },
  { name: "Paddle Duel", ready: false },
  { name: "Brick Breaker", ready: false },
  { name: "Memory Match", ready: false },
  { name: "Mine Puzzle", ready: false },
];

/** keys that light up the matching hardware button */
const KEY_BUTTONS: Record<string, HardwareButton> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyX: "a",
  Space: "a",
  KeyZ: "b",
  Enter: "start",
  Backspace: "select",
  KeyC: "select",
};

/** Remembered so that returning to the tab goes straight back to what was on screen. */
let inGame = false;
let picked = 0;

function lastPlayed(at: number) {
  const minutes = Math.floor((Date.now() - at) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function Library({ controls, launch }: { controls: RefObject<Controls | null>; launch: () => void }) {
  const [cursor, setCursor] = useState(picked);
  const [soon, setSoon] = useState(false);
  const { best, highestLevel, gamesPlayed, last } = useRecords();

  function choose(index: number) {
    picked = (index + GAMES.length) % GAMES.length;
    setCursor(picked);
    setSoon(false);
  }

  function open(index: number) {
    choose(index);
    if (GAMES[picked].ready) {
      beep([784, 1175]);
      launch();
    } else {
      beep([220, 180]);
      setSoon(true);
    }
  }

  /** Set by B or Select; acted on once the tap is over, so it cannot land on the next screen */
  const leaving = useRef(false);
  const leave = () => {
    if (!leaving.current) return;
    leaving.current = false;
    goBack();
  };

  function button(name: HardwareButton) {
    leaving.current = false;
    if (name === "up" || name === "left") choose(cursor - 1);
    else if (name === "down" || name === "right") choose(cursor + 1);
    if (name === "a" || name === "start") return open(cursor);
    const back = name === "b" || name === "select";
    beep([back ? 700 : 1050]);
    // the library is the console's top level, so back leaves for the Game Collection
    leaving.current = back;
    if (back) setSoon(false);
  }

  const latest = useRef(button);
  useEffect(() => {
    latest.current = button;
    controls.current = { press: (name) => latest.current(name), release: () => {}, click: leave };
  });

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const name = KEY_BUTTONS[event.code] ?? (event.code === "Escape" ? "b" : undefined);
      if (!name || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      latest.current(name);
      // a key has no tap to wait for
      if (leaving.current) {
        leaving.current = false;
        goBack();
      }
    };
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("keydown", keydown);
      controls.current = null;
    };
  }, [controls]);

  const game = GAMES[cursor];
  return (
    <div className="lcd-library">
      <div className="lcd-blocks" aria-hidden>
        {Object.values(COLORS).map((color, i) => (
          <i key={color} style={{ background: color, left: `${6 + i * 13.5}%`, animationDelay: `${-i * 0.7}s` }} />
        ))}
      </div>
      <PixelText text="GAME LIBRARY" className="lcd-title text-cyan-300" />
      <ul className="lcd-menu" aria-label="Games">
        {GAMES.map((g, i) => (
          <li key={g.name}>
            <button type="button" data-quiet aria-current={i === cursor} className="lcd-row" onClick={() => open(i)}>
              <PixelText text={`${i === cursor ? ">" : " "} ${g.name}`} className="lcd-line" />
              <span className={g.ready ? "lcd-tag text-emerald-300" : "lcd-tag text-fuchsia-300/80"}>{g.ready ? "PLAY" : "SOON"}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="lcd-note text-indigo-200/90" role="status">
        {!game.ready ? (
          soon ? <span className="text-fuchsia-300">{game.name} is coming soon!</span> : "Coming soon"
        ) : (
          <>
            Best {best.toLocaleString("en-GB")} · level {highestLevel || "–"} · played {gamesPlayed}
            <br />
            {last ? `Last played ${lastPlayed(last.at)}: ${last.score.toLocaleString("en-GB")} points` : "Not played yet"}
          </>
        )}
      </p>
      <p className="lcd-note text-indigo-300/60">A / START: play · B / SELECT: back</p>
    </div>
  );
}

export default function Arcade() {
  const [playing, setPlaying] = useState(inGame);
  const [down, setDown] = useState<HardwareButton[]>([]);
  const controls = useRef<Controls>(null);
  const show = (game: boolean) => setPlaying((inGame = game));

  useEffect(() => {
    void useRecords.persist.rehydrate();
    const mark = (event: KeyboardEvent) => {
      const name = KEY_BUTTONS[event.code];
      if (!name) return;
      setDown((list) => (event.type === "keydown" ? [...list.filter((b) => b !== name), name] : list.filter((b) => b !== name)));
    };
    const clear = () => setDown([]);
    window.addEventListener("keydown", mark);
    window.addEventListener("keyup", mark);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", mark);
      window.removeEventListener("keyup", mark);
      window.removeEventListener("blur", clear);
    };
  }, []);

  /** Props shared by every physical button */
  const hardware = (name: HardwareButton, label: string, className: string) => (
    <button
      type="button"
      data-quiet
      aria-label={label}
      className={`${className} ${down.includes(name) ? "gb-down" : ""}`}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        controls.current?.press(name);
      }}
      onPointerUp={() => controls.current?.release(name)}
      onPointerCancel={() => controls.current?.release(name)}
      onLostPointerCapture={() => controls.current?.release(name)}
      // detail 0: a focused button pressed from the keyboard
      onClick={(e) => {
        if (e.detail === 0) {
          controls.current?.press(name);
          controls.current?.release(name);
        }
        controls.current?.click?.();
      }}
    />
  );

  return (
    <div className="gb-stage">
      <div className="gb" role="group" aria-label="GIMBOT handheld console">
        <div className="gb-bezel">
          <span className="gb-power" aria-hidden />
          <div className="gb-glass">
            {playing ? <StackGame controls={controls} onExit={() => show(false)} /> : <Library controls={controls} launch={() => show(true)} />}
          </div>
        </div>
        <span className="gb-brand" aria-hidden>
          GIMBOT
        </span>
        <div className="gb-dpad">
          {hardware("up", "Up", "gb-arm gb-up")}
          {hardware("left", "Left", "gb-arm gb-left")}
          <span className="gb-hub" aria-hidden />
          {hardware("right", "Right", "gb-arm gb-right")}
          {hardware("down", "Down", "gb-arm gb-bottom")}
        </div>
        <div className="gb-ab">
          <span className="gb-slot">
            {hardware("b", "B", "gb-round")}
            <span aria-hidden>B</span>
          </span>
          <span className="gb-slot gb-raised">
            {hardware("a", "A", "gb-round")}
            <span aria-hidden>A</span>
          </span>
        </div>
        <div className="gb-system">
          <span className="gb-slot">
            {hardware("select", "Select", "gb-pill")}
            <span aria-hidden>SELECT</span>
          </span>
          <span className="gb-slot">
            {hardware("start", "Start", "gb-pill")}
            <span aria-hidden>START</span>
          </span>
        </div>
        <div className="gb-grill" aria-hidden>
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
