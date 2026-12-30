"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { COLS, ROWS } from "@/game/board";
import { playSfx } from "@/game/audio";
import { getItem, maxLevel } from "@/game/chains";
import { GENERATORS } from "@/game/destinations";
import type { Cell, GeneratorId, Piece } from "@/game/types";
import { useGame, usePlace } from "@/store/game";
import { useUi } from "@/store/ui";
import { Icon } from "../Icon";
import { hasWebGL, useLowQuality } from "../quality";
import { SceneBoundary } from "../SceneView";
import { GAP, type DragState } from "./Board3D";

const Board3D = dynamic(() => import("./Board3D"), { ssr: false });

/** Space around the grid so tall or dragged models are not clipped. */
const BLEED = 0.55;

interface Gesture {
  from: number;
  startX: number;
  startY: number;
  moved: boolean;
}

const cellAt = (x: number, y: number) => {
  const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-cell]");
  return el ? Number(el.dataset.cell) : null;
};

const canPair = (a: Piece | null, b: Piece | null) =>
  !!a && !!b && a.kind === "item" && b.kind === "item" && a.id === b.id && a.level === b.level && a.level < maxLevel(a.id);

export function Board() {
  const cells = usePlace().cells;
  const move = useGame((s) => s.move);
  const tapGenerator = useGame((s) => s.tapGenerator);
  const selected = useUi((s) => s.selected);
  const select = useUi((s) => s.select);
  const low = useLowQuality();
  const flat = !hasWebGL();
  const frame = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  // Pointer position lives in a ref so dragging never re-renders the board
  const drag = useRef<DragState>({ from: -1, x: 0, y: 0, active: false });

  useEffect(() => {
    const el = frame.current!;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      // the tray around the grid is thinner on phones, see .board-tray
      const tray = window.innerWidth < 500 ? 12 : 24;
      const fit = Math.min((width - tray - GAP * (COLS - 1)) / COLS, (height - tray - 6 - GAP * (ROWS - 1)) / ROWS);
      setSize(Math.max(22, Math.min(140, Math.floor(fit))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function track(e: React.PointerEvent) {
    const box = grid.current!.getBoundingClientRect();
    drag.current.x = e.clientX - (box.left + box.width / 2);
    drag.current.y = box.top + box.height / 2 - e.clientY;
  }

  function cancel() {
    drag.current.active = false;
    setGesture(null);
    setOver(null);
  }

  function down(e: React.PointerEvent, index: number) {
    const cell = cells[index];
    if (cell.locked) {
      playSfx("nope");
      useUi.getState().toast("ui:crate", "Merge next to a crate to open it");
      return;
    }
    if (!cell.piece) {
      if (selected !== null && cells[selected]?.piece) move(selected, index);
      select(null);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current.from = index;
    drag.current.active = false;
    track(e);
    setGesture({ from: index, startX: e.clientX, startY: e.clientY, moved: false });
  }

  function moveDrag(e: React.PointerEvent) {
    if (!gesture) return;
    track(e);
    const moved = gesture.moved || Math.hypot(e.clientX - gesture.startX, e.clientY - gesture.startY) > 8;
    if (!moved) return;
    drag.current.active = true;
    if (!gesture.moved) setGesture({ ...gesture, moved });
    const target = cellAt(e.clientX, e.clientY);
    setOver(target !== null && !cells[target].locked ? target : null);
  }

  function up(e: React.PointerEvent) {
    if (!gesture) return;
    const { from, moved } = gesture;
    if (moved) {
      track(e);
      const to = cellAt(e.clientX, e.clientY);
      if (to !== null && to !== from && !cells[to].locked) {
        move(from, to);
        select(to);
      }
      cancel();
      return;
    }
    cancel();
    // A tap: generators produce, a second matching item merges, anything else gets selected
    const piece = cells[from].piece;
    if (!piece) return;
    if (piece.kind === "generator") {
      select(from);
      tapGenerator(from);
    } else if (selected !== null && selected !== from && canPair(cells[selected]?.piece ?? null, piece)) {
      move(selected, from);
      select(from);
    } else {
      select(from);
    }
  }

  const dragFrom = gesture?.moved ? gesture.from : null;
  const focusIndex = dragFrom ?? selected;
  const focus = focusIndex !== null ? (cells[focusIndex]?.piece ?? null) : null;
  const hints = new Set(cells.flatMap((c, i) => (i !== focusIndex && !c.locked && canPair(focus, c.piece) ? [i] : [])));

  const width = COLS * size + GAP * (COLS - 1);
  const height = ROWS * size + GAP * (ROWS - 1);
  const bleed = Math.round(size * BLEED);

  return (
    <div ref={frame} className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center">
      {size > 0 && (
        <div className="board-tray">
          <div ref={grid} className="relative touch-none select-none" style={{ width, height }}>
            {!flat && (
              <div className="pointer-events-none absolute" style={{ left: -bleed, top: -bleed, width: width + bleed * 2, height: height + bleed * 2 }}>
                <SceneBoundary fallback={null}>
                  <Board3D cells={cells} size={size} selected={selected} over={over} hover={hover} dragFrom={dragFrom} hints={hints} drag={drag} low={low} />
                </SceneBoundary>
              </div>
            )}
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${COLS}, ${size}px)`, gridAutoRows: size, gap: GAP }}>
              {cells.map((cell, i) => (
                <Tile
                  key={i}
                  index={i}
                  cell={cell}
                  size={size}
                  flat={flat}
                  selected={selected === i}
                  // touch has no hover, so only a mouse or trackpad lifts tiles
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onPointerDown={(e) => down(e, i)}
                  onPointerMove={moveDrag}
                  onPointerUp={up}
                  onPointerCancel={cancel}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface TileProps extends React.HTMLAttributes<HTMLButtonElement> {
  index: number;
  cell: Cell;
  size: number;
  /** no 3D: the tile has to show its own content */
  flat: boolean;
  selected: boolean;
}

/** Transparent touch target over a 3D tile, carrying the level badge and accessible name. */
function Tile({ index, cell, size, flat, selected, ...handlers }: TileProps) {
  const { piece, locked } = cell;
  const label = locked
    ? "Locked crate"
    : piece
      ? piece.kind === "generator"
        ? GENERATORS[piece.id as GeneratorId].name
        : `${getItem(piece.id, piece.level).name}, level ${piece.level}${piece.kind === "bubble" ? " bubble" : ""}`
      : "Empty tile";

  return (
    <button type="button" data-cell={index} aria-label={label} className={`relative rounded-xl ${flat ? `${locked ? "bg-amber-700 text-amber-50" : "bg-orange-50 text-stone-700"} ${selected ? "ring-4 ring-rose-400" : ""}` : ""}`} {...handlers}>
      {flat && (locked || piece) && (
        <span className="pointer-events-none block overflow-hidden text-center leading-tight font-bold break-words" style={{ fontSize: Math.max(8, size * 0.19) }}>
          {locked ? "Crate" : label.split(",")[0]}
        </span>
      )}
      {!locked && piece && piece.kind !== "generator" && size >= 30 && (
        <span
          key={piece.uid}
          className={`badge ${piece.level === maxLevel(piece.id) ? "badge-max" : ""}`}
          style={size > 60 ? { fontSize: size * 0.14, lineHeight: `${size * 0.19}px`, minWidth: size * 0.23 } : undefined}
        >
          {piece.level === maxLevel(piece.id) ? "★" : piece.level}
        </span>
      )}
      {!locked && piece?.kind === "generator" && (
        <span className="pointer-events-none absolute -top-0.5 -right-0.5">
          <Icon k="ui:bolt" size={Math.max(12, size * 0.34)} />
        </span>
      )}
    </button>
  );
}
