"use client";

import { useEffect, useRef, useState } from "react";
import { createController, LCD_HEIGHT, LCD_WIDTH, type Button } from "@/tamagotchi/controller";
import { usePet } from "@/tamagotchi/store";

const BUTTONS: { id: Button; hint: string }[] = [
  { id: "A", hint: "Confirm or interact" },
  { id: "B", hint: "Move to the next choice" },
  { id: "C", hint: "Cancel or go back" },
];
/** Kept between visits, so menus and the guessing game are where you left them. */
let toy: ReturnType<typeof createController> | null = null;

const KEYS: Record<string, Button> = { a: "A", b: "B", c: "C", "1": "A", "2": "B", "3": "C" };

export default function Pet() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [controller] = useState(() => (toy ??= createController()));
  const [status, setStatus] = useState("");
  const [down, setDown] = useState<Button | null>(null);

  function redraw() {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    controller.draw(g);
    setStatus(controller.describe());
  }

  function press(button: Button) {
    controller.press(button);
    redraw();
  }

  useEffect(() => {
    usePet.getState().tick();
    redraw();
    const frames = setInterval(redraw, 100);
    const life = setInterval(() => usePet.getState().tick(), 5000);
    let release: ReturnType<typeof setTimeout>;
    const keydown = (event: KeyboardEvent) => {
      const button = KEYS[event.key.toLowerCase()];
      if (!button || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      setDown(button);
      clearTimeout(release);
      release = setTimeout(() => setDown(null), 140);
      press(button);
    };
    window.addEventListener("keydown", keydown);
    return () => {
      clearInterval(frames);
      clearInterval(life);
      clearTimeout(release);
      window.removeEventListener("keydown", keydown);
    };
    // the controller is created once and reads fresh state itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="toy-stage">
      <div className="toy" role="group" aria-label="Pocket pet toy">
        <span className="toy-loop" aria-hidden />
        <div className="toy-shell">
          <span className="toy-brand" aria-hidden>
            ★ POCKET PIP ★
          </span>
          <div className="toy-bezel">
            <div className="toy-glass">
              <canvas ref={canvas} width={LCD_WIDTH} height={LCD_HEIGHT} className="toy-lcd" aria-hidden />
            </div>
          </div>
          <div className="toy-buttons">
            {BUTTONS.map(({ id, hint }) => (
              <span key={id} className="toy-slot">
                {/* data-quiet: the toy has its own beeps */}
                <button type="button" data-quiet className={`toy-button ${down === id ? "toy-down" : ""}`} aria-label={`${id}: ${hint}`} title={hint} onClick={() => press(id)} />
                <span aria-hidden>{id}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        {status}
      </p>
      <p className="toy-help">A confirm · B move · C back</p>
    </div>
  );
}
