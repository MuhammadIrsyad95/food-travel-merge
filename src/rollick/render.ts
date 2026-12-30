/** Draws a run on a canvas. Every shape is made here; the game uses no image files. */
import { crusherAt, moverAt, popperAt, RADIUS, sawAt, type Run } from "./engine";
import { ROWS, TILE, type Theme } from "./levels";

type Scenery = "trees" | "pines" | "clouds" | "cave" | "crystals" | "gears";

interface Look {
  sky: [string, string];
  far: string;
  near: string;
  grass: string;
  soil: string;
  scenery: Scenery;
}

const LOOKS: Record<Theme, Look> = {
  meadow: { sky: ["#7fd0ff", "#e4f7ff"], far: "#a9d8c4", near: "#86c77a", grass: "#5fbf3f", soil: "#9a6236", scenery: "trees" },
  valley: { sky: ["#9ad4ff", "#fff0d8"], far: "#b9cfe0", near: "#93c56f", grass: "#6cbf3a", soil: "#a06a3a", scenery: "trees" },
  bridge: { sky: ["#8cc8f0", "#dff1f7"], far: "#9fb7c9", near: "#7fae8a", grass: "#57ae55", soil: "#8a6a4a", scenery: "pines" },
  under: { sky: ["#2a2033", "#4a3550"], far: "#3a2b45", near: "#2f2238", grass: "#8a7a5a", soil: "#5a4030", scenery: "cave" },
  forest: { sky: ["#a8e0c8", "#eaf8dc"], far: "#6fae86", near: "#4e8f5e", grass: "#4fa832", soil: "#80502c", scenery: "pines" },
  thorns: { sky: ["#ffb48a", "#ffe9c4"], far: "#d59a86", near: "#b77a5e", grass: "#97a834", soil: "#8c4f34", scenery: "trees" },
  sky: { sky: ["#5fb8ff", "#d8f2ff"], far: "#cfeaff", near: "#ffffff", grass: "#63c74a", soil: "#a2704a", scenery: "clouds" },
  watercave: { sky: ["#0f2b3d", "#1f5166"], far: "#1b4256", near: "#143546", grass: "#4f9a86", soil: "#35524f", scenery: "cave" },
  factory: { sky: ["#c9b9d6", "#f4e3d3"], far: "#a89ab5", near: "#8a7d99", grass: "#c2a24a", soil: "#6b6272", scenery: "gears" },
  crystal: { sky: ["#171541", "#3b2f6e"], far: "#2b2660", near: "#201c4c", grass: "#7fd8e8", soil: "#453a78", scenery: "crystals" },
  greatbridge: { sky: ["#ff9d7a", "#ffe0b0"], far: "#c98a92", near: "#8f6a86", grass: "#6aa64a", soil: "#7a5240", scenery: "pines" },
  danger: { sky: ["#5b2b45", "#d46a4c"], far: "#7a3548", near: "#55243a", grass: "#a58a3a", soil: "#60302c", scenery: "gears" },
  skyhigh: { sky: ["#3f7fe0", "#bfe3ff"], far: "#a9cdf5", near: "#eef7ff", grass: "#59c25e", soil: "#8f6a58", scenery: "clouds" },
  journey: { sky: ["#6fb8e8", "#ffe6c8"], far: "#9ab5b0", near: "#739c6c", grass: "#5cb042", soil: "#8d5a38", scenery: "trees" },
  gate: { sky: ["#241d52", "#c9609a"], far: "#4a3474", near: "#35255a", grass: "#57b07a", soil: "#553a5c", scenery: "pines" },
};

export interface View {
  /** canvas size in device pixels */
  width: number;
  height: number;
  /** device pixels per world unit */
  scale: number;
  /** world position of the canvas's left and top edges */
  left: number;
  top: number;
}

const path = (g: CanvasRenderingContext2D, points: number[][], fill: string) => {
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
};

const disc = (g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient, squeeze = 1) => {
  g.beginPath();
  g.ellipse(x, y, r, r * squeeze, 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
};

/** A repeating band of scenery that slides more slowly than the level. */
function layer(view: View, span: number, speed: number, draw: (x: number, k: number) => void) {
  const shift = view.left * speed;
  const width = view.width / view.scale;
  for (let k = Math.floor(shift / span) - 1; k * span - shift < width + span; k++) draw(k * span - shift, k);
}

function background(g: CanvasRenderingContext2D, look: Look, view: View, time: number) {
  const height = view.height / view.scale;
  const gradient = g.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, look.sky[0]);
  gradient.addColorStop(1, look.sky[1]);
  g.fillStyle = gradient;
  g.fillRect(0, 0, view.width / view.scale, height);
  // the horizon sits on the level's ground line, wherever that lands on screen
  const floor = 11 * TILE - view.top;
  const width = view.width / view.scale;

  if (look.scenery === "cave" || look.scenery === "crystals") {
    layer(view, 90, 0.2, (x, k) => {
      const long = 60 + ((k * 53) % 90);
      path(g, [[x, -view.top - 40], [x + 45, floor - 340 + long], [x + 90, -view.top - 40]], look.far);
      path(g, [[x + 20, floor], [x + 55, floor - 50 - ((k * 31) % 70)], [x + 95, floor]], look.near);
    });
    if (look.scenery === "crystals") {
      layer(view, 170, 0.4, (x, k) => {
        const glow = 0.45 + Math.sin(time * 2 + k) * 0.2;
        g.globalAlpha = glow;
        for (const [dx, h, w] of [[30, 54, 12], [48, 34, 9], [16, 28, 8]]) {
          path(g, [[x + dx - w, floor], [x + dx - w / 2, floor - h], [x + dx, floor - h - 12], [x + dx + w, floor]], k % 2 ? "#8ff0ff" : "#d59bff");
        }
        g.globalAlpha = 1;
      });
    }
    return;
  }

  // sun and drifting clouds
  disc(g, width * 0.8, Math.max(60, floor - 300), 26, "rgb(255 248 200 / 0.9)");
  layer({ ...view, left: view.left + time * 40 }, 230, 0.15, (x, k) => {
    const y = floor - 260 - ((k * 67) % 90);
    for (const [dx, dy, r] of [[0, 0, 18], [22, -10, 24], [48, 0, 19]]) disc(g, x + dx + 30, y + dy, r, "rgb(255 255 255 / 0.85)", 0.8);
  });

  if (look.scenery === "clouds") {
    layer(view, 200, 0.35, (x, k) => {
      const y = floor + 10 - ((k * 41) % 70);
      for (const [dx, dy, r] of [[0, 0, 40], [45, -18, 54], [100, 0, 44]]) disc(g, x + dx, y + dy, r, look.near);
    });
    return;
  }

  // mountains, then hills
  layer(view, 260, 0.2, (x, k) => {
    const peak = 150 + ((k * 61) % 90);
    path(g, [[x - 40, floor], [x + 130, floor - peak], [x + 300, floor]], look.far);
    path(g, [[x + 104, floor - peak + 24], [x + 130, floor - peak], [x + 156, floor - peak + 24], [x + 138, floor - peak + 18], [x + 126, floor - peak + 28]], "rgb(255 255 255 / 0.75)");
  });
  layer(view, 210, 0.4, (x, k) => disc(g, x + 100, floor + 30, 135, look.near, 0.55 + ((k * 7) % 3) * 0.08));

  if (look.scenery === "gears") {
    layer(view, 190, 0.6, (x, k) => {
      const cy = floor - 40 - ((k * 37) % 60);
      g.save();
      g.translate(x + 60, cy);
      g.rotate(time * (k % 2 ? 0.6 : -0.6));
      g.fillStyle = look.far;
      for (let i = 0; i < 8; i++) {
        g.rotate(Math.PI / 4);
        g.fillRect(-6, -34, 12, 14);
      }
      disc(g, 0, 0, 24, look.far);
      disc(g, 0, 0, 9, look.sky[1]);
      g.restore();
    });
    return;
  }
  layer(view, 150, 0.65, (x, k) => {
    const size = 1 + ((k * 13) % 4) * 0.12;
    g.fillStyle = "#7a5030";
    g.fillRect(x + 56, floor - 34 * size, 8, 34 * size);
    if (look.scenery === "pines") {
      for (let i = 0; i < 3; i++) {
        const y = floor - (24 + i * 22) * size;
        path(g, [[x + 60 - (30 - i * 6) * size, y], [x + 60, y - 36 * size], [x + 60 + (30 - i * 6) * size, y]], look.near);
      }
    } else {
      for (const [dx, dy, r] of [[-13, -42, 17], [13, -42, 17], [0, -58, 21]]) disc(g, x + 60 + dx, floor + dy * size, r * size, look.near);
    }
  });
}

function tile(g: CanvasRenderingContext2D, look: Look, kind: string, x: number, y: number, open: boolean, col: number, row: number, time: number) {
  const s = TILE;
  if (kind === "#") {
    g.fillStyle = look.soil;
    g.fillRect(x, y, s + 0.5, s + 0.5);
    g.fillStyle = "rgb(0 0 0 / 0.14)";
    g.fillRect(x + ((col * 11) % 20), y + 12 + ((row * 7) % 14), 6, 4);
    g.fillRect(x + ((col * 23 + 9) % 24), y + 4 + ((col * 5 + row) % 22), 4, 3);
    if (!open) return;
    g.fillStyle = look.grass;
    g.fillRect(x, y, s + 0.5, 8);
    for (let i = 0; i < 4; i++) path(g, [[x + i * 8, y + 8], [x + i * 8 + 4, y + 12 + ((col + i) % 3)], [x + i * 8 + 8, y + 8]], look.grass);
    g.fillStyle = "rgb(255 255 255 / 0.3)";
    g.fillRect(x, y, s + 0.5, 2.5);
  } else if (kind === "S" || kind === "C") {
    const stone = kind === "S";
    g.fillStyle = stone ? "#8d93a6" : "#6d5cc0";
    g.fillRect(x, y, s + 0.5, s + 0.5);
    g.fillStyle = stone ? "#a9afc0" : "#8f7ee6";
    g.fillRect(x + 2, y + 2, s - 4, 11);
    g.fillRect(x + (row % 2 ? 2 : 17), y + 17, 13, 11);
    g.strokeStyle = "rgb(20 20 50 / 0.35)";
    g.lineWidth = 1.5;
    g.strokeRect(x + 0.75, y + 0.75, s - 1.5, s - 1.5);
    if (!stone) path(g, [[x + 8, y + 24], [x + 14, y + 6], [x + 19, y + 22]], `rgb(190 250 255 / ${0.45 + Math.sin(time * 3 + col) * 0.2})`);
  } else if (kind === "W" || kind === "-") {
    const thick = kind === "W" ? s : 13;
    g.fillStyle = "#a56f3a";
    g.fillRect(x, y, s + 0.5, thick);
    g.fillStyle = "#c58c50";
    g.fillRect(x + 1, y + 1, s - 2, 5);
    g.fillStyle = "rgb(60 30 10 / 0.4)";
    g.fillRect(x, y + thick - 3, s + 0.5, 3);
    g.fillRect(x + s - 2, y, 2, thick);
    if (kind === "W") g.fillRect(x, y + 15, s, 2);
    else if (col % 3 === 0) g.fillRect(x + 12, y + thick, 6, (ROWS - row) * s - thick);
  } else if (kind === "^" || kind === "v") {
    const down = kind === "v";
    for (let i = 0; i < 3; i++) {
      const base = down ? y : y + s;
      const tip = down ? y + 17 : y + s - 17;
      path(g, [[x + i * 10.7, base], [x + i * 10.7 + 5.3, tip], [x + i * 10.7 + 10.7, base]], "#e9eef7");
      path(g, [[x + i * 10.7 + 5.3, tip], [x + i * 10.7 + 10.7, base], [x + i * 10.7 + 5.3, base]], "#9aa4bb");
    }
  } else if (kind === "~") {
    const surface = open ? y + 5 + Math.sin(time * 3 + col) * 2 : y;
    g.fillStyle = "rgb(30 130 220 / 0.85)";
    g.fillRect(x, surface, s + 0.5, y + s - surface + 0.5);
    if (open) {
      g.fillStyle = "rgb(210 245 255 / 0.8)";
      g.fillRect(x + ((time * 14 + col * 9) % 22), surface, 10, 2.5);
    }
  }
}

function ring(g: CanvasRenderingContext2D, x: number, y: number, time: number, color: [string, string], alpha = 1) {
  g.save();
  g.translate(x, y + Math.sin(time * 3 + x * 0.05) * 2.5);
  // turning on its upright axis
  g.scale(0.3 + Math.abs(Math.cos(time * 2.2 + x * 0.02)) * 0.7, 1);
  g.globalAlpha = alpha;
  disc(g, 0, 0, 14, "rgb(255 240 150 / 0.2)");
  for (const [width, stroke] of [[6, color[1]], [3, color[0]]] as const) {
    g.beginPath();
    g.arc(0, 0, 9, 0, Math.PI * 2);
    g.lineWidth = width;
    g.strokeStyle = stroke;
    g.stroke();
  }
  g.beginPath();
  g.arc(0, 0, 9, Math.PI * 1.05, Math.PI * 1.45);
  g.lineWidth = 1.8;
  g.strokeStyle = "#fffdf0";
  g.stroke();
  g.restore();
}

/** The hero: a glossy teal rubber ball with a yellow stripe and flying goggles. */
export function hero(g: CanvasRenderingContext2D, x: number, y: number, roll: number, squash: number, lean: number) {
  g.save();
  // squashing keeps its base on the floor
  g.translate(x, y + RADIUS);
  g.scale(1 + squash, 1 - squash);
  g.translate(0, -RADIUS);
  const skin = g.createRadialGradient(-4, -5, 2, 0, 0, RADIUS + 1);
  skin.addColorStop(0, "#b9fff4");
  skin.addColorStop(0.45, "#16b9ae");
  skin.addColorStop(1, "#06635f");
  disc(g, 0, 0, RADIUS + 0.5, skin);
  // the stripe turns with the ball, so it is seen to roll
  g.save();
  g.beginPath();
  g.arc(0, 0, RADIUS + 0.5, 0, Math.PI * 2);
  g.clip();
  g.rotate(roll);
  g.fillStyle = "rgb(255 208 46 / 0.95)";
  g.fillRect(-RADIUS - 2, 4, RADIUS * 2 + 4, 4.5);
  disc(g, 0, -8, 2, "rgb(255 208 46 / 0.95)");
  g.restore();
  // goggles stay level and look where the ball is going
  g.fillStyle = "#4a2b18";
  g.fillRect(-RADIUS, -3.6, RADIUS * 2, 2.6);
  for (const side of [-1, 1]) {
    disc(g, side * 4.6 + lean * 2, -2.3, 4.4, "#ff8a1f");
    disc(g, side * 4.6 + lean * 2, -2.3, 3, "#f4fdff");
    disc(g, side * 4.6 + lean * 3.2, -2, 1.6, "#123433");
  }
  g.beginPath();
  g.arc(lean * 2.5, 2.4, 2.6, 0.25, Math.PI - 0.25);
  g.strokeStyle = "#08302e";
  g.lineWidth = 1.3;
  g.stroke();
  disc(g, -4, -8.3, 2.5, "rgb(255 255 255 / 0.75)", 0.6);
  g.restore();
}

function door(g: CanvasRenderingContext2D, x: number, y: number, time: number, grand: boolean) {
  const base = y + TILE / 2;
  const s = grand ? 1.7 : 1;
  g.save();
  g.translate(x, base);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(-22, 0);
  g.lineTo(-22, -28);
  g.arc(0, -28, 22, Math.PI, 0);
  g.lineTo(22, 0);
  g.fillStyle = grand ? "#e2b54a" : "#8a5a34";
  g.fill();
  g.beginPath();
  g.moveTo(-15, 0);
  g.lineTo(-15, -28);
  g.arc(0, -28, 15, Math.PI, 0);
  g.lineTo(15, 0);
  const light = g.createLinearGradient(0, -43, 0, 0);
  light.addColorStop(0, "#fff7c4");
  light.addColorStop(1, "#ffb648");
  g.fillStyle = light;
  g.fill();
  disc(g, 0, -58, 6 + Math.sin(time * 4), "#ffe27a");
  disc(g, 0, -58, 13, "rgb(255 226 122 / 0.25)");
  g.restore();
}

export function render(g: CanvasRenderingContext2D, run: Run, view: View, time: number) {
  const { level } = run;
  const look = LOOKS[level.theme];
  g.setTransform(view.scale, 0, 0, view.scale, 0, 0);
  background(g, look, view, time);
  g.translate(-view.left, -view.top);

  const first = Math.max(0, Math.floor(view.left / TILE));
  const last = Math.min(level.cols - 1, Math.ceil((view.left + view.width / view.scale) / TILE));
  // tall screens see below the level, where the bottom row carries on downward
  const deepest = Math.max(ROWS, Math.ceil((view.top + view.height / view.scale) / TILE));
  for (let row = 0; row < deepest; row++) {
    for (let col = first; col <= last; col++) {
      const kind = level.grid[Math.min(row, ROWS - 1)][col];
      if (kind === " " || (row >= ROWS && kind !== "#" && kind !== "~" && kind !== "S" && kind !== "C")) continue;
      const open = row === 0 || (row < ROWS && level.grid[row - 1][col] !== kind);
      tile(g, look, kind, col * TILE, row * TILE, open, col, row, time);
    }
  }

  door(g, level.exit.x, level.exit.y, time, run.index === 14);

  level.flags.forEach((p, i) => {
    const on = run.flags.has(i);
    const base = p.y + TILE / 2;
    g.fillStyle = "#e9e4da";
    g.fillRect(p.x - 2, base - 42, 4, 42);
    const wave = Math.sin(time * 6 + i) * (on ? 4 : 1);
    const top = on ? base - 42 : base - 20;
    path(g, [[p.x + 2, top], [p.x + 26, top + 8 + wave], [p.x + 2, top + 17]], on ? "#3fd07f" : "#c9ced8");
    disc(g, p.x, base - 43, 3.5, "#ffd23a");
  });

  for (const p of level.springs) {
    const base = p.y + TILE / 2;
    g.strokeStyle = "#d8dee8";
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 4; i++) g.lineTo(p.x + (i % 2 ? 9 : -9), base - i * 3.5);
    g.stroke();
    g.fillStyle = "#ff6b7f";
    g.fillRect(p.x - 14, base - 18, 28, 6);
  }

  level.movers.forEach((_, i) => {
    const m = moverAt(level, i, run.time);
    g.fillStyle = "#c9912f";
    g.fillRect(m.x, m.y, m.w, 12);
    g.fillStyle = "#ffd267";
    g.fillRect(m.x + 2, m.y + 1, m.w - 4, 4);
    for (let x = m.x + 9; x < m.x + m.w; x += 22) disc(g, x, m.y + 8, 2.2, "#6b4a12");
  });
  level.fallers.forEach((f, i) => {
    const state = run.fallers[i];
    const shake = state.touched && !state.speed ? Math.sin(run.time * 70) * 2 : 0;
    g.fillStyle = "#b9885a";
    g.fillRect(f.x + shake, state.y, f.w, 11);
    g.strokeStyle = "#5c3a1e";
    g.lineWidth = 1.5;
    g.beginPath();
    for (let x = f.x + 14; x < f.x + f.w; x += 20) {
      g.moveTo(x + shake, state.y);
      g.lineTo(x - 4 + shake, state.y + 6);
      g.lineTo(x + 2 + shake, state.y + 11);
    }
    g.stroke();
  });

  level.poppers.forEach((p, i) => {
    const out = popperAt(i, run.time);
    const base = p.y + TILE / 2;
    g.fillStyle = out < 0 && Math.floor(time * 10) % 2 ? "#ff5d6c" : "#4a4f63";
    g.fillRect(p.x - 16, base - 3, 32, 4);
    if (out <= 0) return;
    for (let k = 0; k < 3; k++) path(g, [[p.x - 15 + k * 10, base - 2], [p.x - 10 + k * 10, base - 2 - 19 * out], [p.x - 5 + k * 10, base - 2]], "#e9eef7");
  });

  level.crushers.forEach((_, i) => {
    const c = crusherAt(level, i, run.time);
    const x = c.x + (c.shake ? Math.sin(run.time * 80) * 1.5 : 0);
    g.fillStyle = "#565d72";
    g.fillRect(x + 12, level.crushers[i].top - TILE * 3, 8, c.y - level.crushers[i].top + TILE * 3);
    g.fillStyle = "#737b92";
    g.fillRect(x, c.y, TILE, TILE);
    for (let k = 0; k < 4; k++) g.fillStyle = k % 2 ? "#2c2f3d" : "#ffc629", g.fillRect(x + k * 8, c.y + TILE - 8, 8, 8);
  });

  level.saws.forEach((_, i) => {
    const p = sawAt(level, i, run.time);
    g.save();
    g.translate(p.x, p.y);
    g.rotate(time * 7);
    for (let k = 0; k < 10; k++) {
      g.rotate(Math.PI / 5);
      path(g, [[-4, -9], [2, -15], [5, -9]], "#dfe5f0");
    }
    disc(g, 0, 0, 11, "#9aa4bb");
    disc(g, 0, 0, 3.5, "#3c4154");
    g.restore();
  });

  level.seeds.forEach((p, i) => !run.seeds.has(i) && ring(g, p.x, p.y, time, ["#ffd23a", "#b97a06"]));
  level.hidden.forEach((p, i) => {
    if (run.bonus.has(i)) return;
    // only a faint glimmer until the ball comes close
    const near = Math.max(0.12, Math.min(1, 1.6 - Math.hypot(p.x - run.x, p.y - run.y) / 110));
    ring(g, p.x, p.y, time, ["#dff6ff", "#5b8fc4"], near);
  });

  if (run.status !== "dying" && run.status !== "over") {
    // a shadow on whatever is below
    for (let row = Math.floor((run.y + RADIUS) / TILE); row < ROWS; row++) {
      const under = level.grid[row]?.[Math.floor(run.x / TILE)];
      if (under && "#SWC-".includes(under)) {
        const fade = Math.max(0, 1 - (row * TILE - run.y - RADIUS) / 130);
        disc(g, run.x, row * TILE + 1, RADIUS * fade, `rgb(0 0 0 / ${0.3 * fade})`, 0.28);
        break;
      }
    }
    const shrink = run.status === "exiting" ? Math.min(1, run.timer / 0.6) : run.status === "won" ? 0 : 1;
    if (shrink > 0) {
      g.save();
      g.translate(run.x, run.y);
      g.scale(shrink, shrink);
      hero(g, 0, 0, run.roll, run.squash, run.vx / 190);
      g.restore();
    }
  }

  for (const p of run.particles) {
    g.globalAlpha = Math.min(1, p.life * 2.5);
    disc(g, p.x, p.y, 3, p.color);
  }
  g.globalAlpha = 1;
}
