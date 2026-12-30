"use client";

/**
 * A keypad phone holding its own collection of games, separate from GIMBOT.
 * None of the games exist yet; this is their shelf and roadmap.
 */
import { useEffect, useRef, useState } from "react";
import { beep } from "@/game/audio";
import { goBack } from "../nav";
import { PixelText } from "../arcade/PixelText";

const GAMES = ["Space Impact", "Snake Classic", "Bantumi"];

/** remembered, so leaving a game lands on its row again */
let picked = 0;

const KEYPAD = [
  ["1", ""],
  ["2", "abc"],
  ["3", "def"],
  ["4", "ghi"],
  ["5", "jkl"],
  ["6", "mno"],
  ["7", "pqrs"],
  ["8", "tuv"],
  ["9", "wxyz"],
  ["*", "+"],
  ["0", "␣"],
  ["#", "⇧"],
];

export default function Nostalgia() {
  const [cursor, setCursor] = useState(picked);
  const [asked, setAsked] = useState(false);

  function move(step: number) {
    beep([1320]);
    setCursor((c) => (picked = (c + step + GAMES.length) % GAMES.length));
    setAsked(false);
  }

  function choose(index = cursor) {
    setCursor((picked = index));
    beep([220, 180]);
    setAsked(true);
  }

  /** the number keys jump around the list the way they did on a phone: 2 up, 8 down, 5 select */
  function key(label: string) {
    if (label === "2") move(-1);
    else if (label === "8") move(1);
    else if (label === "5") choose();
    else beep([880 + Number(label || 0) * 40]);
  }

  const latest = useRef({ move, choose });
  useEffect(() => {
    latest.current = { move, choose };
  });

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code === "ArrowUp") latest.current.move(-1);
      else if (event.code === "ArrowDown") latest.current.move(1);
      // Enter on a focused button already clicks it
      else if (event.code === "Enter" && !(event.target instanceof HTMLButtonElement)) latest.current.choose();
      else if (event.code === "Escape" || event.code === "Backspace") goBack();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);

  return (
    <div className="nk-stage">
      <div className="nk" role="group" aria-label="Nostalgia keypad phone">
        <div className="nk-face">
          <span className="nk-speaker" aria-hidden />
          <div className="nk-lcd">
            <div className="nk-status" aria-hidden>
              <span>▂▄▆█</span>
              <span>▮▮▮</span>
            </div>
            <PixelText text="NOSTALGIA" className="nk-title" />
            <ul className="nk-menu" aria-label="Planned games">
              {GAMES.map((name, i) => (
                <li key={name}>
                  <button type="button" data-quiet aria-current={i === cursor} className="nk-row" onClick={() => choose(i)}>
                    <PixelText text={name} className="nk-line" />
                    <span className="nk-tag">SOON</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="nk-note" role="status">
              {asked ? `${GAMES[cursor]} is coming soon!` : "New games are on the way"}
            </p>
            <div className="nk-labels" aria-hidden>
              <span>Select</span>
              <span>Back</span>
            </div>
          </div>
        </div>

        <div className="nk-keys">
          <div className="nk-controls">
            <button type="button" data-quiet className="nk-soft" aria-label="Select" onClick={() => choose()}>
              —
            </button>
            <span className="nk-rocker">
              <button type="button" data-quiet aria-label="Up" onClick={() => move(-1)}>
                ▲
              </button>
              <button type="button" data-quiet aria-label="Down" onClick={() => move(1)}>
                ▼
              </button>
            </span>
            <button type="button" data-quiet className="nk-soft" aria-label="Back" onClick={goBack}>
              —
            </button>
          </div>
          <div className="nk-pad">
            {KEYPAD.map(([label, letters]) => (
              <button type="button" data-quiet key={label} className="nk-key" onClick={() => key(label)}>
                <b>{label}</b>
                <small>{letters}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
