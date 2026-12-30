"use client";

/** The hub for the bonus games: each card drawn like the thing it opens. */
import { useUi } from "@/store/ui";
import { PETS, type Bitmap } from "@/tamagotchi/sprites";
import { needs } from "@/tamagotchi/sim";
import { usePet } from "@/tamagotchi/store";

/** Lit pixels of a small bitmap, for the toys' screens */
function Pixels({ art, x = 0, y = 0 }: { art: Bitmap; x?: number; y?: number }) {
  return art.flatMap((row, j) => [...row].map((bit, i) => (bit === "#" ? <rect key={`${i}-${j}`} x={x + i} y={y + j} width={1.02} height={1.02} /> : null)));
}

function MiniConsole() {
  return (
    <span className="mini mini-console" aria-hidden>
      <span className="mini-screen">
        <svg viewBox="0 0 10 8" shapeRendering="crispEdges">
          {[
            ["#22d3ee", 3, 0, 4, 1],
            ["#22d3ee", 6, 1, 1, 1],
            ["#c084fc", 0, 6, 3, 1],
            ["#c084fc", 1, 5, 1, 1],
            ["#facc15", 3, 6, 2, 2],
            ["#4ade80", 5, 7, 3, 1],
            ["#fb7185", 7, 5, 1, 2],
            ["#60a5fa", 8, 6, 2, 2],
            ["#fb923c", 0, 7, 3, 1],
          ].map(([fill, x, y, w, h]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={Number(w) - 0.08} height={Number(h) - 0.08} fill={String(fill)} />
          ))}
        </svg>
      </span>
      <i className="mini-cross" />
      <i className="mini-dot mini-dot-a" />
      <i className="mini-dot mini-dot-b" />
    </span>
  );
}

function MiniEgg() {
  const pet = PETS.blob;
  return (
    <span className="mini mini-egg" aria-hidden>
      <span className="mini-screen">
        <svg viewBox="-4 -2 18 12" shapeRendering="crispEdges" fill="#2f3a24">
          <Pixels art={[...pet.body, ...pet.feet[0]]} />
          {pet.eyes.map((x) => (
            <rect key={x} x={x} y={pet.eyeY} width={2} height={1} />
          ))}
          <rect x={4} y={pet.mouthY} width={2} height={1} />
        </svg>
      </span>
      <span className="mini-keys">
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}

function MiniPhone() {
  return (
    <span className="mini mini-phone" aria-hidden>
      <span className="mini-screen">
        <svg viewBox="0 0 16 14" shapeRendering="crispEdges" fill="#2b3a1f">
          <Pixels art={["..#########", "..#........", "..#........", "..######...", ".......#...", ".......##.."]} x={2} y={3} />
          <rect x={13} y={10} width={1.6} height={1.6} />
        </svg>
      </span>
      <span className="mini-pad">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
    </span>
  );
}

/** A slice of Rollick's world: hills, ledges, rings and the hero */
function MiniWorld() {
  return (
    <span className="mini mini-world" aria-hidden>
      <svg viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#8fd6ff" />
        <circle cx="80" cy="18" r="8" fill="#fff3a8" />
        <g fill="#fff">
          <ellipse cx="24" cy="20" rx="13" ry="7" />
          <ellipse cx="34" cy="17" rx="9" ry="6" />
        </g>
        <path d="M0 80 28 38 56 80Z M40 80 70 46 100 80Z" fill="#9fd3bf" />
        <ellipse cx="22" cy="88" rx="44" ry="20" fill="#7fc46e" />
        <rect y="78" width="100" height="22" fill="#9a6236" />
        <rect y="76" width="100" height="6" fill="#5fbf3f" />
        <rect x="54" y="52" width="34" height="9" rx="2" fill="#c58c50" />
        <g fill="none" stroke="#ffc21a" strokeWidth="3.2">
          <ellipse cx="60" cy="41" rx="4" ry="5.5" />
          <ellipse cx="72" cy="38" rx="4" ry="5.5" />
          <ellipse cx="84" cy="41" rx="4" ry="5.5" />
        </g>
        <ellipse cx="30" cy="76" rx="11" ry="2.5" fill="#000" opacity=".25" />
        <circle cx="30" cy="59" r="15" fill="#16b9ae" />
        <path d="M16.5 65q13.500 6 27 0l-2.500 4q-11 5-22 0z" fill="#ffd02e" />
        <rect x="15.500" y="53" width="29" height="3.500" fill="#4a2b18" />
        {[25, 37].map((x) => (
          <g key={x}>
            <circle cx={x} cy="55" r="5.500" fill="#ff8a1f" />
            <circle cx={x} cy="55" r="3.700" fill="#f4fdff" />
            <circle cx={x + 1} cy="55" r="2" fill="#123433" />
          </g>
        ))}
        <ellipse cx="24" cy="48" rx="4" ry="2.500" fill="#fff" opacity=".7" />
      </svg>
    </span>
  );
}

export default function GameCollection() {
  const go = useUi((s) => s.go);
  const petCalling = usePet((s) => needs(s.pet, s.pet.lastTick).length > 0);

  const shelves = [
    { id: "arcade", title: "GIMBOT", text: "Handheld console with Neon Stack, and five more games on the way", action: "Switch on", toy: <MiniConsole /> },
    { id: "pet", title: "Tamagotchi", text: petCalling ? "Pip is calling for you!" : "Pip, your pocket pet. Feed, play and watch it grow", action: "Visit Pip", toy: <MiniEgg /> },
    { id: "rollick", title: "ROLLICK", text: "Roll, bounce, collect rings and explore challenging worlds.", action: "Play", toy: <MiniWorld /> },
    { id: "nostalgia", title: "Nostalgia", text: "Keypad-phone classics, coming soon", action: "Take a look", toy: <MiniPhone /> },
  ] as const;

  return (
    <div className="hub">
      <h2 className="sr-only">Game Collection</h2>
      <ul className="hub-shelves">
        {shelves.map((s) => (
          <li key={s.id}>
            <button type="button" className={`shelf shelf-${s.id}`} onClick={() => go(s.id)}>
              <span className="shelf-stage">{s.toy}</span>
              <span className="shelf-words">
                <span className="shelf-title">{s.title}</span>
                <span className="shelf-text">{s.text}</span>
                <span className="shelf-action">{s.action} ›</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
