/** Rollick's rules and physics. No drawing and no React here. */
import { LEVELS, ROWS, TILE, type Level, type Point } from "./levels";

export const RADIUS = 12.5;
export const LIVES = 5;
/** fixed physics step: small enough that nothing passes through a tile */
export const STEP = 1 / 120;

const GRAVITY = 1500;
const RUN = 190;
const JUMP = 530;
const JUMP_CUT = 230;
const SPRING = 800;
const MAX_FALL = 720;
const COYOTE = 0.1;
const BUFFER = 0.12;
const DEATH_TIME = 1;

export interface Input {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export type GameEvent = "jump" | "land" | "seed" | "bonus" | "flag" | "die" | "spring" | "crack" | "exit";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface Run {
  index: number;
  level: Level;
  time: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
  coyote: number;
  buffer: number;
  jumpWas: boolean;
  /** rising from a spring, which letting go of jump does not cut short */
  sprung: boolean;
  /** index of the platform underfoot: movers first, then fallers */
  riding: number;
  roll: number;
  /** positive is flattened, negative is stretched */
  squash: number;
  facing: 1 | -1;
  lives: number;
  seeds: Set<number>;
  bonus: Set<number>;
  flags: Set<number>;
  checkpoint: Point;
  fallers: { touched: number; y: number; speed: number }[];
  status: "playing" | "dying" | "exiting" | "won" | "over";
  timer: number;
  particles: Particle[];
  events: GameEvent[];
}

export function newRun(index: number): Run {
  const level = LEVELS[index];
  return {
    index,
    level,
    time: 0,
    x: level.start.x,
    y: level.start.y,
    vx: 0,
    vy: 0,
    grounded: false,
    coyote: 0,
    buffer: 0,
    jumpWas: false,
    sprung: false,
    riding: -1,
    roll: 0,
    squash: 0,
    facing: 1,
    lives: LIVES,
    seeds: new Set(),
    bonus: new Set(),
    flags: new Set(),
    checkpoint: level.start,
    fallers: level.fallers.map((f) => ({ touched: 0, y: f.y, speed: 0 })),
    status: "playing",
    timer: 0,
    particles: [],
    events: [],
  };
}

const tileAt = (level: Level, col: number, row: number) => (row < 0 || row >= ROWS ? " " : (level.grid[row][col] ?? " "));

/** The sides of the level are walls; the sky and the space below are open. */
function solid(level: Level, col: number, row: number) {
  if (col < 0 || col >= level.cols) return true;
  const tile = tileAt(level, col, row);
  return tile === "#" || tile === "S" || tile === "W" || tile === "C";
}

/** where a swinging thing is along its path, 0 to 1 */
const swing = (time: number, period: number) => (1 - Math.cos((time / period) * Math.PI * 2)) / 2;

export function moverAt(level: Level, index: number, time: number) {
  const m = level.movers[index];
  const u = swing(time, m.period);
  return { x: m.x + m.dx * u, y: m.y + m.dy * u, w: m.w };
}

export function sawAt(level: Level, index: number, time: number): Point {
  const s = level.saws[index];
  const u = swing(time, s.period);
  return { x: s.x + s.dx * u, y: s.y + s.dy * u };
}

/** 0 hidden, 1 fully out; negative while warning */
export function popperAt(index: number, time: number) {
  const t = (time + index * 0.9) % 2.8;
  if (t < 1.2) return t > 0.9 ? -1 : 0;
  return Math.min(1, (t - 1.2) / 0.15, (2.8 - t) / 0.15);
}

export function crusherAt(level: Level, index: number, time: number) {
  const c = level.crushers[index];
  const t = (time + c.offset) % 2.6;
  // waits, shudders, slams, rests, and climbs back
  const down = t < 1.4 ? 0 : t < 1.6 ? (t - 1.4) / 0.2 : t < 1.9 ? 1 : 1 - (t - 1.9) / 0.7;
  return { x: c.x, y: c.top + (c.bottom - c.top) * down, shake: t > 1.05 && t < 1.4 };
}

export function burst(run: Run, x: number, y: number, color: string, count: number) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + run.time;
    const speed = 60 + ((i * 47) % 90);
    run.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 80, life: 0.5 + (i % 4) * 0.1, color });
  }
}

function die(run: Run) {
  if (run.status !== "playing") return;
  run.status = "dying";
  run.timer = DEATH_TIME;
  burst(run, run.x, run.y, "#2fd0c4", 18);
  run.events.push("die");
}

function respawn(run: Run) {
  run.x = run.checkpoint.x;
  run.y = run.checkpoint.y;
  run.vx = run.vy = run.squash = run.buffer = 0;
  run.riding = -1;
  run.sprung = false;
  run.fallers = run.level.fallers.map((f) => ({ touched: 0, y: f.y, speed: 0 }));
  run.status = "playing";
}

function moveX(run: Run, distance: number) {
  if (!distance) return;
  const { level } = run;
  run.x += distance;
  const edge = run.x + Math.sign(distance) * RADIUS;
  const col = Math.floor(edge / TILE);
  for (let row = Math.floor((run.y - RADIUS + 1) / TILE); row <= Math.floor((run.y + RADIUS - 1) / TILE); row++) {
    if (!solid(level, col, row)) continue;
    run.x = distance > 0 ? col * TILE - RADIUS : (col + 1) * TILE + RADIUS;
    // a fast knock bounces off a little
    run.vx = Math.abs(run.vx) > 150 ? -run.vx * 0.2 : 0;
    return;
  }
}

function land(run: Run, impact: number) {
  run.sprung = false;
  if (impact > 600) {
    run.vy = -impact * 0.28;
    run.squash = Math.min(0.3, impact / 2200);
    run.coyote = 0.22;
    run.events.push("land");
  } else {
    if (impact > 150) {
      run.squash = 0.14;
      run.events.push("land");
    }
    run.vy = 0;
    run.grounded = true;
  }
}

function moveY(run: Run, dt: number) {
  const { level } = run;
  const before = run.y + RADIUS;
  run.y += run.vy * dt;
  const left = Math.floor((run.x - RADIUS + 2) / TILE);
  const right = Math.floor((run.x + RADIUS - 2) / TILE);

  if (run.vy < 0) {
    const row = Math.floor((run.y - RADIUS) / TILE);
    const a = solid(level, left, row);
    const b = solid(level, right, row);
    if (!a && !b) return;
    // clipping a corner slides past it instead of stopping the jump
    if (a !== b) {
      const overlap = a ? (left + 1) * TILE - (run.x - RADIUS) : run.x + RADIUS - right * TILE;
      if (overlap < 8) {
        run.x += a ? overlap : -overlap;
        return;
      }
    }
    run.y = (row + 1) * TILE + RADIUS;
    run.vy = 0;
    return;
  }

  const row = Math.floor((run.y + RADIUS) / TILE);
  const top = row * TILE;
  for (let col = left; col <= right; col++) {
    const plank = tileAt(level, col, row) === "-" && before <= top + 4;
    if (solid(level, col, row) || plank) {
      run.y = top - RADIUS;
      return land(run, run.vy);
    }
  }
}

/** Lifts and falling ledges: solid only from above, so nothing can trap the ball inside one. */
function platforms(run: Run, before: number, dt: number) {
  const { level } = run;
  const list = [
    ...level.movers.map((_, i) => ({ ...moverAt(level, i, run.time), was: moverAt(level, i, run.time - dt).y })),
    ...level.fallers.map((f, i) => ({ x: f.x, w: f.w, y: run.fallers[i].y, was: run.fallers[i].y - run.fallers[i].speed * dt })),
  ];
  run.riding = -1;
  if (run.vy < 0) return;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    if (run.x + RADIUS - 4 < p.x || run.x - RADIUS + 4 > p.x + p.w) continue;
    if (before > p.was + 6 || run.y + RADIUS < p.y - 1) continue;
    run.y = p.y - RADIUS;
    land(run, run.vy);
    if (run.grounded) {
      run.riding = i;
      const faller = run.fallers[i - level.movers.length];
      if (faller && !faller.touched) {
        faller.touched = run.time;
        run.events.push("crack");
      }
    }
    return;
  }
}

function hazards(run: Run) {
  const { level, x, y, time } = run;
  if (y - RADIUS > ROWS * TILE) return die(run);
  const near = (p: Point, reach: number) => Math.hypot(p.x - x, p.y - y) < reach;

  // hit boxes are a little kinder than the drawings
  for (let row = Math.floor((y - RADIUS) / TILE); row <= Math.floor((y + RADIUS) / TILE); row++) {
    for (let col = Math.floor((x - RADIUS) / TILE); col <= Math.floor((x + RADIUS) / TILE); col++) {
      const tile = tileAt(level, col, row);
      const left = col * TILE;
      const top = row * TILE;
      const overlaps = (x0: number, y0: number, x1: number, y1: number) => x + RADIUS - 3 > x0 && x - RADIUS + 3 < x1 && y + RADIUS - 2 > y0 && y - RADIUS + 2 < y1;
      if (tile === "^" && overlaps(left + 6, top + 18, left + 26, top + TILE)) return die(run);
      if (tile === "v" && overlaps(left + 6, top, left + 26, top + 14)) return die(run);
      if (tile === "~" && y > top + 6 && x > left && x < left + TILE) return die(run);
    }
  }
  if (level.saws.some((_, i) => near(sawAt(level, i, time), RADIUS + 9))) return die(run);
  if (level.poppers.some((p, i) => popperAt(i, time) > 0.6 && Math.abs(p.x - x) < 18 && y + RADIUS > p.y + 4 && y < p.y + 16)) return die(run);
  const crushed = level.crushers.some((_, i) => {
    const c = crusherAt(level, i, time);
    return x + RADIUS - 4 > c.x && x - RADIUS + 4 < c.x + TILE && y - RADIUS + 4 < c.y + TILE && y + RADIUS > c.y;
  });
  if (crushed) die(run);
}

function collect(run: Run) {
  const { level, x, y } = run;
  const touching = (p: Point, reach: number) => Math.hypot(p.x - x, p.y - y) < reach;
  level.seeds.forEach((p, i) => {
    if (run.seeds.has(i) || !touching(p, RADIUS + 11)) return;
    run.seeds.add(i);
    burst(run, p.x, p.y, "#ffd23a", 8);
    run.events.push("seed");
  });
  level.hidden.forEach((p, i) => {
    if (run.bonus.has(i) || !touching(p, RADIUS + 11)) return;
    run.bonus.add(i);
    burst(run, p.x, p.y, "#7ff0ff", 14);
    run.events.push("bonus");
  });
  level.flags.forEach((p, i) => {
    if (run.flags.has(i) || !touching(p, RADIUS + 18)) return;
    run.flags.add(i);
    run.checkpoint = p;
    burst(run, p.x, p.y - 10, "#6ee7a0", 14);
    run.events.push("flag");
  });
  for (const p of level.springs) {
    if (run.vy >= 0 && Math.abs(p.x - x) < 20 && y + RADIUS > p.y + 2 && y < p.y + 14) {
      run.vy = -SPRING;
      run.sprung = true;
      run.grounded = false;
      run.coyote = 0;
      run.squash = -0.25;
      run.events.push("spring");
    }
  }
  if (touching({ x: level.exit.x, y: level.exit.y }, RADIUS + 14)) {
    run.status = "exiting";
    run.timer = run.index === LEVELS.length - 1 ? 3.5 : 1.1;
    run.events.push("exit");
  }
}

/** Advances the run by one fixed step. */
export function step(run: Run, input: Input, dt = STEP) {
  const { level } = run;
  for (let i = run.particles.length - 1; i >= 0; i--) {
    const p = run.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    if (p.life <= 0) run.particles.splice(i, 1);
  }
  if (run.status === "won" || run.status === "over") return;

  if (run.status === "dying") {
    run.time += dt;
    run.timer -= dt;
    if (run.timer > 0) return;
    run.lives--;
    if (run.lives <= 0) run.status = "over";
    else respawn(run);
    return;
  }

  if (run.status === "exiting") {
    run.timer -= dt;
    // the ball rolls into the doorway
    run.x += (level.exit.x - run.x) * Math.min(1, dt * 6);
    run.roll += dt * 9;
    if (run.index === LEVELS.length - 1 && Math.floor(run.timer * 4) !== Math.floor((run.timer + dt) * 4)) {
      const k = Math.floor(run.timer * 4);
      burst(run, level.exit.x + ((k * 73) % 200) - 100, level.exit.y - 80 - ((k * 41) % 120), ["#ffd23a", "#ff7ab0", "#7ff0ff", "#9ef07f"][k % 4], 20);
    }
    if (run.timer <= 0) run.status = "won";
    return;
  }

  const wasTime = run.time;
  run.time += dt;

  // whatever is underfoot carries the ball with it
  if (run.riding >= 0 && run.riding < level.movers.length) {
    const from = moverAt(level, run.riding, wasTime);
    const to = moverAt(level, run.riding, run.time);
    moveX(run, to.x - from.x);
    run.y += to.y - from.y;
  }
  level.fallers.forEach((f, i) => {
    const state = run.fallers[i];
    if (!state.touched) return;
    const since = run.time - state.touched;
    if (since > 2.8) {
      run.fallers[i] = { touched: 0, y: f.y, speed: 0 };
    } else if (since > 0.5) {
      state.speed = Math.min(500, state.speed + 900 * dt);
      state.y += state.speed * dt;
    }
  });

  const direction = Number(input.right) - Number(input.left);
  if (direction) {
    run.facing = direction > 0 ? 1 : -1;
    // turning round is quicker than getting going
    const push = (Math.sign(run.vx) === -direction ? 1700 : 1000) * (run.grounded ? 1 : 0.75);
    run.vx = Math.max(-RUN, Math.min(RUN, run.vx + direction * push * dt));
  } else {
    const drag = (run.grounded ? 1300 : 350) * dt;
    run.vx = Math.abs(run.vx) <= drag ? 0 : run.vx - Math.sign(run.vx) * drag;
  }

  if (input.jump && !run.jumpWas) run.buffer = BUFFER;
  run.jumpWas = input.jump;
  run.buffer -= dt;
  run.coyote = run.grounded ? COYOTE : run.coyote - dt;

  if (run.buffer > 0 && run.coyote > 0) {
    run.vy = -JUMP;
    run.buffer = run.coyote = 0;
    run.grounded = false;
    run.riding = -1;
    run.squash = -0.2;
    run.events.push("jump");
  }
  if (!input.jump && !run.sprung && run.vy < -JUMP_CUT) run.vy = -JUMP_CUT;

  run.vy = Math.min(MAX_FALL, run.vy + GRAVITY * dt);
  run.grounded = false;
  moveX(run, run.vx * dt);
  const bottom = run.y + RADIUS;
  moveY(run, dt);
  if (!run.grounded) platforms(run, bottom, dt);

  run.roll += (run.vx * dt) / RADIUS;
  run.squash *= Math.max(0, 1 - dt * 9);

  hazards(run);
  if (run.status === "playing") collect(run);
}

/** rings are worth most, then spare lives and a quick finish */
export const scoreOf = (run: Run) => run.seeds.size * 100 + run.bonus.size * 500 + run.lives * 100 + Math.max(0, Math.round(1200 - run.time * 10));
