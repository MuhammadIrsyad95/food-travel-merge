"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  CLEAR_TIME, COLORS, COLS, ghostY, hardDrop, HIDDEN, hold, matrixOf, move, newGame, rotate, ROWS, softDrop, update,
  type Game, type GameEvent, type Kind,
} from "@/arcade/stack";
import { useRecords } from "@/arcade/records";
import { beep } from "@/game/audio";
import type { Controls, HardwareButton } from "./console";
import { PixelText } from "./PixelText";

type Action = "left" | "right" | "down" | "cw" | "ccw" | "drop" | "hold";

const KEYS: Record<string, Action> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowDown: "down",
  ArrowUp: "cw",
  KeyX: "cw",
  KeyZ: "ccw",
  Space: "drop",
  KeyC: "hold",
  ShiftLeft: "hold",
  ShiftRight: "hold",
};
/** keys for the menus drawn over the field */
const MENU_KEYS: Record<string, HardwareButton> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Enter: "start",
  Space: "a",
  KeyX: "a",
  KeyZ: "b",
  Backspace: "select",
};
/** holding these keeps going: delay before the first repeat, then the pace */
const REPEAT: Partial<Record<Action, [number, number]>> = { left: [170, 50], right: [170, 50], down: [40, 40] };

const SOUNDS: Record<GameEvent, number[]> = {
  move: [330],
  rotate: [494],
  hold: [392, 587],
  drop: [147, 98],
  lock: [165],
  line: [523, 659, 784],
  quad: [523, 659, 784, 1047, 1319],
  level: [784, 988, 1175],
  over: [392, 330, 262, 196, 131],
};

/** Kept outside the component so a game survives a visit to another tab. */
let saved: Game | null = null;

function block(g: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, ghost = false) {
  const pad = Math.max(0.5, size * 0.04);
  g.beginPath();
  g.roundRect(x + pad, y + pad, size - pad * 2, size - pad * 2, size * 0.18);
  if (ghost) {
    g.strokeStyle = color;
    g.lineWidth = Math.max(1, size * 0.08);
    g.globalAlpha = 0.55;
    g.stroke();
    g.globalAlpha = 1;
    return;
  }
  g.fillStyle = color;
  g.fill();
  // glossy top edge and a shaded base
  g.fillStyle = "rgb(255 255 255 / 0.45)";
  g.fillRect(x + size * 0.18, y + size * 0.13, size * 0.64, size * 0.12);
  g.fillStyle = "rgb(20 0 40 / 0.25)";
  g.fillRect(x + size * 0.14, y + size * 0.74, size * 0.72, size * 0.13);
}

function drawBoard(canvas: HTMLCanvasElement, game: Game) {
  const g = canvas.getContext("2d")!;
  const size = canvas.width / COLS;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.strokeStyle = "rgb(150 170 255 / 0.09)";
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 1; x < COLS; x++) g.rect(Math.round(x * size) + 0.5, 0, 0, canvas.height);
  for (let y = 1; y < ROWS; y++) g.rect(0, Math.round(y * size) + 0.5, canvas.width, 0);
  g.stroke();

  const flash = game.clearing ? game.clearing.left / CLEAR_TIME : 0;
  game.board.forEach((row, y) => {
    const clearing = game.clearing?.rows.includes(y);
    row.forEach((kind, x) => {
      if (!kind || y < HIDDEN) return;
      block(g, x * size, (y - HIDDEN) * size, size, game.status === "over" ? "#5a5378" : COLORS[kind]);
    });
    if (clearing) {
      g.fillStyle = `rgb(255 255 255 / ${0.35 + 0.65 * flash})`;
      const width = canvas.width * Math.min(1, flash * 1.4);
      g.fillRect((canvas.width - width) / 2, (y - HIDDEN) * size, width, size);
    }
  });

  if (game.status === "ready" || game.status === "over" || game.clearing) return;
  const { shape, x, y, kind } = game.piece;
  const landing = ghostY(game);
  for (const [top, ghost] of [[landing, true], [y, false]] as const) {
    shape.forEach((row, r) =>
      row.forEach((filled, c) => {
        if (filled && top + r >= HIDDEN) block(g, (x + c) * size, (top + r - HIDDEN) * size, size, COLORS[kind], ghost);
      }),
    );
  }
}

/** A small preview of one piece, centred. */
function Mini({ kind, dim }: { kind: Kind | null; dim?: boolean }) {
  const cells = kind ? matrixOf(kind).flatMap((row, y) => row.flatMap((on, x) => (on ? [{ x, y }] : []))) : [];
  const xs = cells.map((c) => c.x);
  const ys = cells.map((c) => c.y);
  const offsetX = kind ? (4 - (Math.max(...xs) - Math.min(...xs) + 1)) / 2 - Math.min(...xs) : 0;
  const offsetY = kind ? (2 - (Math.max(...ys) - Math.min(...ys) + 1)) / 2 - Math.min(...ys) : 0;
  return (
    <svg viewBox="0 0 4 2" className={`stack-mini ${dim ? "opacity-35" : ""}`} aria-label={kind ? `${kind} piece` : "empty"}>
      {kind && cells.map((c) => <rect key={`${c.x}${c.y}`} x={c.x + offsetX + 0.05} y={c.y + offsetY + 0.05} width={0.9} height={0.9} rx={0.18} fill={COLORS[kind]} />)}
    </svg>
  );
}

const snapshot = (game: Game) => ({
  status: game.status,
  score: game.score,
  level: game.level,
  lines: game.lines,
  held: game.held,
  canHold: game.canHold,
  next: game.queue.slice(0, 3),
  callout: game.callout,
});

/** The game as it runs on the console's screen. All input arrives from the hardware buttons or the keyboard. */
export function StackGame({ onExit, controls }: { onExit: () => void; controls: RefObject<Controls | null> }) {
  const game = useRef<Game>(null);
  if (!game.current) game.current = saved ??= newGame();
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState(() => snapshot(game.current!));
  const [isBest, setIsBest] = useState(false);
  const [choice, setChoice] = useState(0);
  const overAt = useRef(0);
  const best = useRecords((s) => s.best);
  const held = useRef(new Map<Action, ReturnType<typeof setTimeout>>());

  const keep = () => {
    const g = game.current!;
    if (g.status !== "ready") useRecords.getState().record(g.score, g.level);
  };

  function release(action?: Action) {
    for (const [name, timer] of held.current) {
      if (action && name !== action) continue;
      clearTimeout(timer);
      held.current.delete(name);
    }
  }

  function act(action: Action) {
    const g = game.current!;
    if (action === "left") move(g, -1);
    else if (action === "right") move(g, 1);
    else if (action === "down") softDrop(g);
    else if (action === "cw") rotate(g, 1);
    else if (action === "ccw") rotate(g, -1);
    else if (action === "drop") hardDrop(g);
    else hold(g);
  }

  function press(action: Action) {
    if (game.current!.status !== "playing") return;
    release(action);
    // pressing one direction cancels the other
    if (action === "left") release("right");
    if (action === "right") release("left");
    act(action);
    const repeat = REPEAT[action];
    if (!repeat) return;
    const again = (delay: number) => {
      held.current.set(action, setTimeout(() => {
        act(action);
        again(repeat[1]);
      }, delay));
    };
    again(repeat[0]);
  }

  function pause() {
    const g = game.current!;
    if (g.status !== "playing") return;
    release();
    g.status = "paused";
    keep();
  }

  function resume() {
    if (game.current!.status === "paused") game.current!.status = "playing";
  }

  function start() {
    keep();
    release();
    if (game.current!.status !== "ready") game.current = saved = newGame();
    game.current!.status = "playing";
    setIsBest(false);
    useRecords.getState().started();
  }

  function options(): { label: string; run: () => void }[] {
    const status = game.current!.status;
    const library = { label: "Library", run: onExit };
    if (status === "paused") return [{ label: "Resume", run: resume }, { label: "Restart", run: start }, library];
    return [{ label: status === "over" ? "Play again" : "Start", run: start }, library];
  }

  function button(name: HardwareButton) {
    const status = game.current!.status;
    if (status === "playing") {
      if (name === "left" || name === "right" || name === "down") press(name);
      else if (name === "up") press("drop");
      else if (name === "a") press("cw");
      else if (name === "b") press("ccw");
      else if (name === "select") press("hold");
      else pause();
      return;
    }
    // buttons still being mashed as the game ends must not skip the score
    if (status === "over" && performance.now() - overAt.current < 700) return;
    const list = options();
    const current = Math.min(choice, list.length - 1);
    beep([name === "a" || name === "start" ? 1320 : 700]);
    if (name === "up" || name === "left") setChoice((current + list.length - 1) % list.length);
    else if (name === "down" || name === "right") setChoice((current + 1) % list.length);
    else if (name === "b" || name === "select") onExit();
    else {
      setChoice(0);
      if (name === "start" && status === "paused") resume();
      else list[current].run();
    }
  }

  // the console and the key listener always reach the newest handlers
  const latest = useRef(button);
  useEffect(() => {
    latest.current = button;
    controls.current = {
      press: (name) => latest.current(name),
      release: (name) => {
        if (name === "left" || name === "right" || name === "down") release(name);
      },
    };
  });

  useEffect(() => {
    const board = canvas.current!;
    const holder = frame.current!;
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const cell = Math.max(8, Math.floor(Math.min((width - 8) / COLS, (height - 8) / ROWS)));
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      board.style.width = `${cell * COLS}px`;
      board.style.height = `${cell * ROWS}px`;
      board.width = Math.round(cell * COLS * ratio);
      board.height = Math.round(cell * ROWS * ratio);
      drawBoard(board, game.current!);
    });
    resize.observe(holder);

    let previous = performance.now();
    let shown = "";
    let animation = requestAnimationFrame(function tick(now) {
      const g = game.current!;
      // a long stall must not drop the piece through several rows at once
      update(g, Math.min(50, now - previous));
      previous = now;
      for (const event of g.events.splice(0)) {
        beep(SOUNDS[event]);
        if (event === "over") {
          release();
          overAt.current = performance.now();
          setChoice(0);
          setIsBest(g.score > useRecords.getState().best);
          useRecords.getState().record(g.score, g.level);
        }
      }
      drawBoard(board, g);
      const view = snapshot(g);
      const key = JSON.stringify(view);
      if (key !== shown) {
        shown = key;
        setHud(view);
      }
      animation = requestAnimationFrame(tick);
    });

    const keydown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code === "KeyP" || event.code === "Escape") {
        event.preventDefault();
        if (game.current!.status === "paused") resume();
        else pause();
        return;
      }
      if (game.current!.status !== "playing") {
        const name = MENU_KEYS[event.code];
        if (!name) return;
        event.preventDefault();
        if (!event.repeat) latest.current(name);
        return;
      }
      const action = KEYS[event.code];
      if (!action) return;
      event.preventDefault(); // no page scrolling, and space must not click a focused button
      if (!event.repeat) press(action);
    };
    const keyup = (event: KeyboardEvent) => {
      const action = KEYS[event.code];
      if (action) release(action);
    };
    const hidden = () => {
      if (document.hidden) pause();
    };
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", pause);
    window.addEventListener("pagehide", keep);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      controls.current = null;
      pause();
      keep();
      cancelAnimationFrame(animation);
      resize.disconnect();
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", pause);
      window.removeEventListener("pagehide", keep);
      document.removeEventListener("visibilitychange", hidden);
    };
    // the handlers only reach the game through refs, so one set lasts the whole visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playing = hud.status === "playing";

  const stat = (label: string, value: number) => (
    <div className="stack-panel">
      <PixelText text={label} className="stack-label" />
      <p className="stack-value">{value}</p>
    </div>
  );

  const list: string[] = hud.status === "paused" ? ["Resume", "Restart", "Library"] : [hud.status === "over" ? "Play again" : "Start", "Library"];

  return (
    <div className="stack">
      <div className="stack-info">
        <div className="stack-panel">
          <PixelText text="HOLD" className="stack-label" />
          <Mini kind={hud.held} dim={!hud.canHold} />
        </div>
        {stat("SCORE", hud.score)}
        {stat("LEVEL", hud.level)}
        {stat("LINES", hud.lines)}
      </div>

      <div ref={frame} className="stack-frame">
        <div className="relative">
          <canvas ref={canvas} className="stack-board" aria-label={`Playing field. Score ${hud.score}, level ${hud.level}`} />
          {playing && hud.callout && (
            <p key={hud.callout.id} className="stack-callout">
              {hud.callout.text}
            </p>
          )}
        </div>
      </div>

      <div className="stack-info">
        <div className="stack-panel">
          <PixelText text="NEXT" className="stack-label" />
          {hud.next.map((kind, i) => (
            <Mini key={i} kind={hud.status === "ready" ? null : kind} dim={i > 0} />
          ))}
        </div>
        {stat("BEST", Math.max(best, hud.score))}
      </div>

      {!playing && (
        <div className="stack-overlay" role="dialog" aria-label={hud.status === "over" ? "Game over" : hud.status === "paused" ? "Paused" : "Ready"}>
          <PixelText text={hud.status === "over" ? "GAME OVER" : hud.status === "paused" ? "PAUSED" : "READY?"} className="lcd-title text-cyan-300" />
          {hud.status === "over" && (
            <p className="lcd-note text-white">
              {hud.score.toLocaleString("en-GB")} points, level {hud.level}
              {isBest && <span className="block text-amber-300">New personal best!</span>}
            </p>
          )}
          <ul className="lcd-menu">
            {list.map((label, i) => (
              <li key={label}>
                <button type="button" data-quiet aria-current={i === choice} className="lcd-row" onClick={() => options()[i].run()} onPointerEnter={() => setChoice(i)}>
                  <PixelText text={`${i === choice ? ">" : " "} ${label}`} className="lcd-line" />
                </button>
              </li>
            ))}
          </ul>
          <p className="lcd-note text-indigo-200/80">
            ◀▶ move · ▼ soft · ▲ drop
            <br />A / B rotate · SELECT hold · START pause
          </p>
        </div>
      )}
    </div>
  );
}
