/** Neon Stack rules: a falling-block puzzle. No React, no DOM and no clock of its own. */

export const COLS = 10;
export const ROWS = 20;
/** rows above the visible field where pieces appear */
export const HIDDEN = 2;

export type Kind = "I" | "O" | "T" | "S" | "Z" | "J" | "L";
export type Status = "ready" | "playing" | "paused" | "over";
export type GameEvent = "move" | "rotate" | "hold" | "drop" | "lock" | "line" | "quad" | "level" | "over";

export const COLORS: Record<Kind, string> = {
  I: "#ff5d8f",
  O: "#7cf5c3",
  T: "#ffb347",
  S: "#6ea8ff",
  Z: "#c98bff",
  J: "#ffe45e",
  L: "#4de8ff",
};

const SHAPES: Record<Kind, string[]> = {
  I: ["....", "####", "....", "...."],
  O: ["##", "##"],
  T: [".#.", "###", "..."],
  S: [".##", "##.", "..."],
  Z: ["##.", ".##", "..."],
  J: ["#..", "###", "..."],
  L: ["..#", "###", "..."],
};

type Matrix = boolean[][];

export const matrixOf = (kind: Kind): Matrix => SHAPES[kind].map((row) => [...row].map((c) => c === "#"));

const turn = (m: Matrix, direction: 1 | -1): Matrix =>
  m.map((row, y) => row.map((_, x) => (direction === 1 ? m[m.length - 1 - x][y] : m[x][m.length - 1 - y])));

/** Offsets tried in turn when a rotation is blocked. */
const KICKS = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0], [0, -2]];

const LINE_SCORE = [0, 100, 300, 500, 800];
const LOCK_DELAY = 500;
/** moving a resting piece restarts its lock delay, but not for ever */
const LOCK_RESETS = 15;
export const CLEAR_TIME = 280;

export interface Piece {
  kind: Kind;
  shape: Matrix;
  x: number;
  y: number;
}

export interface Game {
  status: Status;
  board: (Kind | null)[][];
  piece: Piece;
  queue: Kind[];
  held: Kind | null;
  canHold: boolean;
  score: number;
  lines: number;
  level: number;
  /** consecutive locks that each cleared something */
  combo: number;
  /** the last clear was four lines, so another one earns extra */
  backToBack: boolean;
  fall: number;
  lockTimer: number;
  lockResets: number;
  /** full rows that are flashing before they collapse */
  clearing: { rows: number[]; left: number } | null;
  /** short celebration text */
  callout: { text: string; id: number } | null;
  events: GameEvent[];
}

export const fallInterval = (level: number) => Math.max(45, 850 * 0.82 ** (level - 1));

/** All seven pieces in random order, so no shape stays away for long. */
function bag(): Kind[] {
  const kinds = Object.keys(SHAPES) as Kind[];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  return kinds;
}

const spawn = (kind: Kind): Piece => {
  const shape = matrixOf(kind);
  return { kind, shape, x: Math.floor((COLS - shape.length) / 2), y: kind === "I" ? HIDDEN - 1 : HIDDEN };
};

export function newGame(): Game {
  const [first, ...queue] = [...bag(), ...bag()];
  return {
    status: "ready",
    board: Array.from({ length: ROWS + HIDDEN }, () => Array<Kind | null>(COLS).fill(null)),
    piece: spawn(first),
    queue,
    held: null,
    canHold: true,
    score: 0,
    lines: 0,
    level: 1,
    combo: -1,
    backToBack: false,
    fall: 0,
    lockTimer: 0,
    lockResets: 0,
    clearing: null,
    callout: null,
    events: [],
  };
}

function fits(game: Game, shape: Matrix, x: number, y: number) {
  return shape.every((row, r) =>
    row.every((filled, c) => {
      if (!filled) return true;
      const bx = x + c;
      const by = y + r;
      return bx >= 0 && bx < COLS && by < ROWS + HIDDEN && (by < 0 || !game.board[by][bx]);
    }),
  );
}

const grounded = (game: Game) => !fits(game, game.piece.shape, game.piece.x, game.piece.y + 1);

export function ghostY(game: Game) {
  let y = game.piece.y;
  while (fits(game, game.piece.shape, game.piece.x, y + 1)) y++;
  return y;
}

const active = (game: Game) => game.status === "playing" && !game.clearing;

function nudged(game: Game) {
  if (game.lockTimer > 0 && game.lockResets < LOCK_RESETS) {
    game.lockTimer = 0;
    game.lockResets++;
  }
}

export function move(game: Game, dx: -1 | 1) {
  if (!active(game) || !fits(game, game.piece.shape, game.piece.x + dx, game.piece.y)) return;
  game.piece.x += dx;
  nudged(game);
  game.events.push("move");
}

export function rotate(game: Game, direction: 1 | -1) {
  if (!active(game)) return;
  const shape = turn(game.piece.shape, direction);
  const kick = KICKS.find(([dx, dy]) => fits(game, shape, game.piece.x + dx, game.piece.y + dy));
  if (!kick) return;
  game.piece = { ...game.piece, shape, x: game.piece.x + kick[0], y: game.piece.y + kick[1] };
  nudged(game);
  game.events.push("rotate");
}

export function softDrop(game: Game) {
  if (!active(game) || grounded(game)) return;
  game.piece.y++;
  game.score++;
  game.fall = 0;
}

export function hardDrop(game: Game) {
  if (!active(game)) return;
  const y = ghostY(game);
  game.score += (y - game.piece.y) * 2;
  game.piece.y = y;
  game.events.push("drop");
  lock(game);
}

function next(game: Game, kind: Kind) {
  game.piece = spawn(kind);
  game.fall = 0;
  game.lockTimer = 0;
  game.lockResets = 0;
  if (!fits(game, game.piece.shape, game.piece.x, game.piece.y)) over(game);
}

function fromQueue(game: Game) {
  const kind = game.queue.shift()!;
  if (game.queue.length < 7) game.queue.push(...bag());
  next(game, kind);
}

function over(game: Game) {
  game.status = "over";
  game.events.push("over");
}

export function hold(game: Game) {
  if (!active(game) || !game.canHold) return;
  const current = game.piece.kind;
  const waiting = game.held;
  game.held = current;
  game.canHold = false;
  game.events.push("hold");
  if (waiting) next(game, waiting);
  else fromQueue(game);
}

function lock(game: Game) {
  const { shape, x, y, kind } = game.piece;
  let visible = false;
  shape.forEach((row, r) =>
    row.forEach((filled, c) => {
      if (!filled) return;
      game.board[y + r][x + c] = kind;
      if (y + r >= HIDDEN) visible = true;
    }),
  );
  game.canHold = true;
  if (!visible) return over(game);

  const rows = game.board.flatMap((row, i) => (row.every(Boolean) ? [i] : []));
  if (!rows.length) {
    game.combo = -1;
    game.events.push("lock");
    return fromQueue(game);
  }

  const quad = rows.length === 4;
  game.combo++;
  const chain = quad && game.backToBack;
  let points = LINE_SCORE[rows.length] * game.level;
  if (chain) points = Math.round(points * 1.5);
  points += 50 * game.combo * game.level;
  game.score += points;
  game.backToBack = quad;
  game.lines += rows.length;
  game.events.push(quad ? "quad" : "line");
  const level = 1 + Math.floor(game.lines / 10);
  const words = [chain ? "BACK TO BACK" : quad ? "QUAD!" : ["", "SINGLE", "DOUBLE", "TRIPLE"][rows.length]];
  if (game.combo > 0) words.push(`COMBO ${game.combo}`);
  if (level > game.level) {
    game.level = level;
    game.events.push("level");
    words.push(`LEVEL ${level}`);
  }
  game.callout = { text: `${words.join(" · ")} +${points}`, id: (game.callout?.id ?? 0) + 1 };
  game.clearing = { rows, left: CLEAR_TIME };
}

/** Advance by `dt` milliseconds. */
export function update(game: Game, dt: number) {
  if (game.status !== "playing") return;
  if (game.clearing) {
    game.clearing.left -= dt;
    if (game.clearing.left > 0) return;
    const rows = new Set(game.clearing.rows);
    const kept = game.board.filter((_, i) => !rows.has(i));
    game.board = [...Array.from({ length: rows.size }, () => Array<Kind | null>(COLS).fill(null)), ...kept];
    game.clearing = null;
    fromQueue(game);
    return;
  }
  if (grounded(game)) {
    game.lockTimer += dt;
    if (game.lockTimer >= LOCK_DELAY) lock(game);
    return;
  }
  game.fall += dt;
  const interval = fallInterval(game.level);
  while (game.fall >= interval && !grounded(game)) {
    game.fall -= interval;
    game.piece.y++;
  }
}
