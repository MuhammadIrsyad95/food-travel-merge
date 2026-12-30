/**
 * The fifteen Rollick levels. ("seeds" in the data are the golden rings.)
 *
 * Positions are in tiles: x counts columns from the left, h counts tiles above the ground
 * surface. The ball clears a rise of 2 tiles or a flat gap of 3 with room to spare; the
 * layouts stay inside those limits except where a spring or a lift is provided.
 */

export const TILE = 32;
export const ROWS = 14;
/** the row the ground surface is on */
const GROUND = 11;

export type Theme =
  | "meadow" | "valley" | "bridge" | "under" | "forest" | "thorns" | "sky" | "watercave"
  | "factory" | "crystal" | "greatbridge" | "danger" | "skyhigh" | "journey" | "gate";

export interface Point {
  x: number;
  y: number;
}
export interface Mover {
  x: number;
  y: number;
  w: number;
  dx: number;
  dy: number;
  period: number;
}
export interface Saw {
  x: number;
  y: number;
  dx: number;
  dy: number;
  period: number;
}

export interface Level {
  name: string;
  theme: Theme;
  cols: number;
  /** "#" soil, "S" stone, "W" wood, "C" crystal, "-" plank, "^" spikes, "v" hanging spikes, "~" water */
  grid: string[][];
  start: Point;
  exit: Point;
  seeds: Point[];
  hidden: Point[];
  flags: Point[];
  movers: Mover[];
  fallers: { x: number; y: number; w: number }[];
  saws: Saw[];
  poppers: Point[];
  springs: Point[];
  crushers: { x: number; top: number; bottom: number; offset: number }[];
}

type Material = "S" | "W" | "C" | "-";

/** centre of the tile that sits on a surface h tiles above the ground */
const at = (x: number, h: number): Point => ({ x: (x + 0.5) * TILE, y: (GROUND - h - 0.5) * TILE });

function builder(level: Level) {
  const set = (x: number, row: number, tile: string) => {
    if (x >= 0 && x < level.cols && row >= 0 && row < ROWS) level.grid[row][x] = tile;
  };
  const b = {
    /** solid ground over the columns from..to, inclusive */
    ground(from: number, to: number) {
      for (let x = from; x <= to; x++) for (let row = GROUND; row < ROWS; row++) set(x, row, "#");
    },
    water(from: number, to: number) {
      for (let x = from; x <= to; x++) for (let row = GROUND + 1; row < ROWS; row++) set(x, row, "~");
    },
    /** a one-tile-thick platform whose top is h tiles above the ground */
    block(x: number, h: number, w: number, material: Material = "S") {
      for (let i = 0; i < w; i++) set(x + i, GROUND - h, material);
    },
    /** a solid column h tiles taller than the ground */
    wall(x: number, h: number, w: number, material: Material = "S") {
      for (let i = 0; i < w; i++) for (let row = GROUND - h; row < ROWS; row++) set(x + i, row, material);
    },
    /** rock overhead, leaving `clear` tiles of air above the ground */
    ceiling(x: number, w: number, clear: number, material: Material = "S") {
      for (let i = 0; i < w; i++) for (let row = 0; row < GROUND - clear; row++) set(x + i, row, material);
    },
    spikes(x: number, n: number, h = 0) {
      for (let i = 0; i < n; i++) set(x + i, GROUND - h - 1, "^");
    },
    hanging(x: number, n: number, clear: number) {
      for (let i = 0; i < n; i++) set(x + i, GROUND - clear, "v");
    },
    seeds(x: number, n: number, h: number, step = 1) {
      for (let i = 0; i < n; i++) level.seeds.push(at(x + i * step, h));
    },
    hidden(x: number, h: number) {
      level.hidden.push(at(x, h));
    },
    flag(x: number, h = 0) {
      level.flags.push(at(x, h));
    },
    start(x: number, h = 0) {
      level.start = at(x, h);
    },
    exit(x: number, h = 0) {
      level.exit = at(x, h);
    },
    /** a lift or ferry: travels dx tiles right and dy tiles up and back again */
    mover(x: number, h: number, w: number, move: { dx?: number; dy?: number; period: number }) {
      level.movers.push({ x: x * TILE, y: (GROUND - h) * TILE, w: w * TILE, dx: (move.dx ?? 0) * TILE, dy: -(move.dy ?? 0) * TILE, period: move.period });
    },
    faller(x: number, h: number, w: number) {
      level.fallers.push({ x: x * TILE, y: (GROUND - h) * TILE, w: w * TILE });
    },
    saw(x: number, h: number, move: { dx?: number; dy?: number; period: number }) {
      level.saws.push({ ...at(x, h), dx: (move.dx ?? 0) * TILE, dy: -(move.dy ?? 0) * TILE, period: move.period });
    },
    popper(x: number, h = 0) {
      level.poppers.push(at(x, h));
    },
    spring(x: number, h = 0) {
      level.springs.push(at(x, h));
    },
    /** a stamp that slams from `clear` tiles up down to the ground */
    crusher(x: number, clear: number, offset = 0) {
      level.crushers.push({ x: x * TILE, top: (GROUND - clear) * TILE, bottom: (GROUND - 1) * TILE, offset });
    },
  };
  return b;
}

type Build = ReturnType<typeof builder>;

function level(name: string, theme: Theme, cols: number, build: (b: Build) => void): Level {
  const result: Level = {
    name,
    theme,
    cols,
    grid: Array.from({ length: ROWS }, () => Array<string>(cols).fill(" ")),
    start: at(2, 0),
    exit: at(cols - 3, 0),
    seeds: [],
    hidden: [],
    flags: [],
    movers: [],
    fallers: [],
    saws: [],
    poppers: [],
    springs: [],
    crushers: [],
  };
  build(builder(result));
  return result;
}

export const LEVELS: Level[] = [
  level("Green Hills", "meadow", 46, (b) => {
    b.ground(0, 45);
    b.seeds(6, 3, 0);
    b.block(11, 1, 3);
    b.seeds(11, 3, 1);
    b.block(17, 1, 2);
    b.block(19, 2, 3);
    b.seeds(19, 3, 2);
    b.seeds(26, 3, 1);
    b.block(31, 2, 4, "W");
    b.seeds(31, 4, 2);
    b.hidden(33, 5);
    b.seeds(38, 3, 0);
    b.exit(43);
  }),

  level("Little Valley", "valley", 58, (b) => {
    b.ground(0, 11);
    b.ground(14, 23);
    b.ground(27, 36);
    b.ground(39, 44);
    b.ground(49, 57);
    b.seeds(5, 3, 0);
    b.seeds(12, 2, 2);
    b.block(17, 2, 3, "W");
    b.seeds(17, 3, 2);
    b.seeds(24, 3, 2);
    b.flag(28);
    b.block(31, 1, 3);
    b.seeds(31, 3, 1);
    b.hidden(32, 4);
    b.seeds(37, 2, 2);
    b.block(46, 1, 2, "W");
    b.seeds(46, 2, 1);
    b.seeds(51, 3, 0);
    b.exit(55);
  }),

  level("Stone Bridge", "bridge", 62, (b) => {
    b.ground(0, 9);
    b.water(10, 12);
    b.ground(13, 18);
    b.water(19, 32);
    b.block(21, 0, 2);
    b.block(25, 1, 2);
    b.block(29, 0, 2);
    b.ground(33, 45);
    b.water(46, 53);
    b.block(46, 0, 3, "-");
    b.block(51, 0, 2, "-");
    b.ground(54, 61);
    b.seeds(5, 3, 0);
    b.seeds(10, 3, 2);
    b.seeds(21, 2, 1);
    b.seeds(25, 2, 2);
    b.hidden(25, 4);
    b.seeds(29, 2, 1);
    b.flag(34);
    b.saw(37, 0, { dx: 5, period: 3.4 });
    b.seeds(39, 3, 2);
    b.seeds(46, 3, 0);
    b.seeds(51, 2, 1);
    b.exit(59);
  }),

  level("The Underground", "under", 64, (b) => {
    b.ground(0, 31);
    b.ground(35, 63);
    b.ceiling(8, 16, 3);
    b.spikes(13, 1);
    b.spikes(20, 1);
    b.ceiling(24, 6, 2);
    b.ceiling(30, 8, 4);
    b.ceiling(38, 12, 3);
    b.spikes(42, 1);
    b.spikes(46, 1);
    b.ceiling(50, 6, 2);
    b.hanging(16, 1, 3);
    b.seeds(4, 3, 0);
    b.seeds(13, 1, 2);
    b.seeds(20, 1, 2);
    b.seeds(25, 4, 0);
    b.seeds(32, 3, 2);
    b.flag(36);
    b.seeds(42, 1, 2);
    b.seeds(46, 1, 2);
    b.hidden(55, 1);
    b.spikes(58, 2);
    b.seeds(58, 2, 2);
    b.exit(61);
  }),

  level("Forest Path", "forest", 70, (b) => {
    b.ground(0, 12);
    b.block(8, 2, 3, "W");
    b.seeds(8, 3, 2);
    b.water(13, 20);
    b.mover(13, 0, 3, { dx: 5, period: 4.4 });
    b.seeds(15, 4, 1);
    b.ground(21, 30);
    b.block(24, 1, 2, "W");
    b.block(27, 2, 3, "W");
    b.block(32, 3, 3, "W");
    b.seeds(27, 3, 2);
    b.seeds(32, 3, 3);
    b.hidden(33, 6);
    b.ground(37, 46);
    b.flag(39);
    b.seeds(42, 3, 0);
    b.water(47, 54);
    b.mover(47, 0, 3, { dx: 5, period: 3.8 });
    b.seeds(49, 4, 2);
    b.ground(55, 69);
    b.saw(58, 0, { dx: 4, period: 2.8 });
    b.seeds(59, 3, 2);
    b.exit(67);
  }),

  level("Spike Valley", "thorns", 72, (b) => {
    b.ground(0, 34);
    b.spikes(8, 2);
    b.seeds(8, 2, 2);
    b.spikes(14, 2);
    b.seeds(15, 1, 2);
    b.block(19, 1, 2);
    b.spikes(21, 3);
    b.block(24, 2, 2);
    b.spikes(26, 3);
    b.seeds(19, 2, 2);
    b.seeds(24, 2, 3);
    b.flag(31);
    b.block(37, 0, 1);
    b.block(40, 1, 1);
    b.block(43, 0, 1);
    b.seeds(37, 3, 2, 3);
    b.hidden(40, 4);
    b.ground(46, 71);
    b.flag(48);
    b.popper(52);
    b.popper(56);
    b.seeds(52, 2, 2, 4);
    b.spikes(61, 2);
    b.seeds(62, 1, 2);
    b.exit(68);
  }),

  level("Floating Islands", "sky", 74, (b) => {
    b.ground(0, 7);
    b.seeds(4, 3, 0);
    b.block(10, 1, 3, "#" as Material);
    b.block(15, 2, 3, "#" as Material);
    b.block(20, 2, 2, "#" as Material);
    b.block(24, 1, 3, "#" as Material);
    b.block(29, 3, 3, "#" as Material);
    b.block(35, 2, 3, "#" as Material);
    b.block(40, 2, 4, "#" as Material);
    b.seeds(11, 2, 1);
    b.seeds(16, 2, 2);
    b.seeds(24, 3, 1);
    b.seeds(29, 3, 3);
    b.hidden(30, 6);
    b.seeds(35, 3, 2);
    b.flag(41, 2);
    b.mover(46, 2, 3, { dx: 5, period: 4.2 });
    b.seeds(48, 4, 4);
    b.block(56, 2, 3, "#" as Material);
    b.block(61, 3, 2, "#" as Material);
    b.block(66, 2, 2, "#" as Material);
    b.seeds(56, 3, 2);
    b.seeds(61, 2, 3);
    b.ground(69, 73);
    b.exit(72);
  }),

  level("Water Cave", "watercave", 74, (b) => {
    b.ground(0, 9);
    b.ceiling(6, 68, 4);
    b.water(10, 20);
    b.block(12, 0, 2);
    b.block(16, 1, 2);
    b.seeds(12, 2, 1);
    b.seeds(16, 2, 2);
    b.ground(21, 30);
    b.flag(23);
    b.seeds(26, 3, 0);
    b.water(31, 38);
    b.mover(31, 0, 3, { dx: 5, period: 4 });
    b.seeds(34, 3, 1);
    b.ground(39, 48);
    b.spikes(43, 1);
    b.seeds(43, 1, 2);
    b.flag(46);
    b.water(49, 60);
    b.block(51, 0, 2, "-");
    b.block(55, 1, 2, "-");
    b.block(59, 0, 2, "-");
    b.seeds(51, 2, 1);
    b.seeds(55, 2, 2);
    b.hidden(60, 2);
    b.ground(61, 73);
    b.saw(66, 0, { dy: 2, period: 2.8 });
    b.seeds(65, 3, 0);
    b.exit(71);
  }),

  level("Moving Factory", "factory", 76, (b) => {
    b.ground(0, 10);
    b.seeds(5, 3, 0);
    b.water(11, 18);
    b.mover(11, 0, 3, { dx: 5, period: 3.8 });
    b.seeds(14, 3, 2);
    b.ground(19, 27);
    b.crusher(23, 3);
    b.seeds(22, 3, 0);
    b.mover(28, 0, 3, { dy: 4, period: 4.4 });
    b.wall(31, 4, 4);
    b.seeds(29, 1, 3);
    b.seeds(31, 3, 4);
    b.hidden(34, 7);
    b.ground(35, 49);
    b.flag(37);
    b.crusher(41, 3);
    b.crusher(46, 3, 1.1);
    b.seeds(41, 1, 0);
    b.seeds(46, 1, 0);
    b.water(50, 59);
    b.mover(50, 0, 2, { dx: 3, period: 3.2 });
    b.mover(55, 0, 2, { dx: 3, period: 3.2 });
    b.seeds(52, 4, 2, 2);
    b.ground(60, 75);
    b.flag(61);
    b.saw(64, 0, { dx: 4, period: 2.6 });
    b.popper(71);
    b.seeds(66, 2, 2);
    b.exit(73);
  }),

  level("Crystal Cave", "crystal", 78, (b) => {
    b.ground(0, 8);
    b.ceiling(5, 48, 4, "C");
    b.seeds(9, 3, 2);
    b.ground(12, 18);
    b.spikes(15, 1);
    b.seeds(15, 1, 2);
    b.block(20, 1, 2, "C");
    b.block(23, 2, 2, "C");
    b.seeds(20, 2, 1);
    b.seeds(23, 2, 2);
    b.ground(27, 45);
    b.ceiling(29, 5, 2, "C");
    b.seeds(29, 5, 0);
    b.flag(35);
    b.ceiling(38, 9, 3, "C");
    b.spikes(40, 1);
    b.spikes(44, 1);
    b.seeds(40, 1, 2);
    b.seeds(44, 1, 2);
    b.water(46, 53);
    b.mover(46, 0, 3, { dx: 5, period: 3.6 });
    b.seeds(49, 3, 1);
    b.ground(54, 60);
    b.flag(55);
    b.block(62, 1, 2, "C");
    b.block(66, 2, 2, "C");
    b.seeds(62, 2, 1);
    b.seeds(66, 2, 2);
    b.hidden(66, 5);
    b.ground(70, 77);
    b.exit(75);
  }),

  level("The Great Bridge", "greatbridge", 90, (b) => {
    b.ground(0, 6);
    b.water(7, 83);
    b.block(7, 0, 8, "-");
    b.saw(10, 0, { dx: 3, period: 2.6 });
    b.seeds(9, 4, 2);
    b.block(17, 0, 6, "-");
    b.popper(20);
    b.seeds(20, 1, 2);
    b.faller(26, 0, 2);
    b.faller(30, 0, 2);
    b.seeds(26, 2, 1);
    b.seeds(30, 2, 1);
    b.block(34, 0, 8, "-");
    b.flag(35);
    b.saw(39, 0, { dy: 2, period: 2.6 });
    b.block(45, 0, 3, "-");
    b.seeds(45, 3, 1);
    b.mover(50, 0, 3, { dx: 6, period: 4.4 });
    b.seeds(53, 4, 2);
    b.block(61, 0, 6, "-");
    b.flag(61);
    b.spikes(64, 2);
    b.seeds(64, 2, 2);
    b.faller(70, 0, 2);
    b.faller(74, 1, 2);
    b.seeds(70, 2, 1);
    b.seeds(74, 2, 2);
    b.hidden(75, 4);
    b.block(78, 0, 5, "-");
    b.ground(84, 89);
    b.exit(87);
  }),

  level("Danger Zone", "danger", 84, (b) => {
    b.ground(0, 9);
    b.spikes(6, 2);
    b.seeds(6, 2, 2);
    b.water(10, 17);
    b.mover(10, 0, 2, { dx: 6, period: 3.6 });
    b.ground(18, 27);
    b.crusher(21, 3);
    b.popper(25);
    b.seeds(21, 1, 0);
    b.seeds(25, 1, 2);
    b.faller(29, 0, 2);
    b.faller(33, 1, 2);
    b.seeds(29, 2, 1);
    b.seeds(33, 2, 2);
    b.ground(38, 50);
    b.flag(39);
    b.saw(42, 0, { dx: 2, period: 2 });
    b.spikes(46, 2);
    b.seeds(46, 2, 2);
    b.water(51, 62);
    b.mover(51, 0, 3, { dx: 3, period: 3 });
    b.mover(57, 0, 3, { dx: 3, period: 3 });
    b.seeds(53, 3, 2, 3);
    b.hidden(55, 3);
    b.ground(63, 83);
    b.flag(64);
    b.crusher(68, 3);
    b.popper(72);
    b.saw(76, 0, { dy: 2, period: 2.4 });
    b.seeds(70, 1, 1);
    b.seeds(78, 2, 0);
    b.exit(81);
  }),

  level("Sky Adventure", "skyhigh", 86, (b) => {
    const island = (x: number, h: number, w: number) => b.block(x, h, w, "#" as Material);
    b.ground(0, 6);
    island(9, 1, 2);
    island(13, 3, 2);
    island(18, 3, 2);
    b.seeds(9, 2, 2);
    b.seeds(13, 2, 4);
    b.seeds(18, 2, 4);
    b.mover(22, 1, 2, { dy: 3, period: 3.6 });
    island(27, 5, 3);
    b.flag(28, 5);
    b.seeds(27, 3, 7);
    island(33, 4, 2);
    b.seeds(33, 2, 5);
    island(38, 2, 3);
    b.spring(39, 2);
    b.seeds(39, 1, 5);
    b.seeds(39, 1, 7);
    island(43, 6, 3);
    b.flag(44, 6);
    island(49, 5, 2);
    island(54, 4, 2);
    b.seeds(49, 2, 6);
    b.seeds(54, 2, 5);
    b.mover(59, 4, 2, { dx: 6, period: 4.4 });
    b.seeds(62, 3, 6);
    b.hidden(62, 7);
    island(69, 3, 3);
    island(74, 3, 2);
    b.seeds(69, 3, 4);
    b.seeds(74, 1, 4);
    b.ground(79, 85);
    b.exit(83);
  }),

  level("Final Journey", "journey", 96, (b) => {
    b.ground(0, 10);
    b.spikes(7, 2);
    b.seeds(7, 2, 2);
    b.water(11, 13);
    b.ground(14, 20);
    b.popper(17);
    b.seeds(17, 1, 2);
    b.water(21, 28);
    b.mover(21, 0, 3, { dx: 5, period: 3.6 });
    b.ground(29, 38);
    b.flag(29);
    b.ceiling(31, 6, 3);
    b.spikes(34, 1);
    b.seeds(32, 2, 0);
    b.seeds(34, 1, 2);
    b.ground(42, 47);
    b.seeds(39, 3, 2);
    b.spring(44);
    b.wall(48, 5, 4);
    b.seeds(46, 1, 5);
    b.seeds(49, 3, 5);
    b.hidden(44, 6);
    b.ground(52, 60);
    b.flag(53);
    b.seeds(55, 3, 0);
    b.faller(62, 0, 2);
    b.faller(66, 1, 2);
    b.seeds(62, 2, 1);
    b.seeds(66, 2, 2);
    b.ground(70, 80);
    b.flag(71);
    b.crusher(74, 3);
    b.saw(78, 0, { dy: 2, period: 2.4 });
    b.water(81, 88);
    b.mover(81, 0, 3, { dx: 5, period: 3.4 });
    b.seeds(84, 3, 2);
    b.ground(89, 95);
    b.exit(93);
  }),

  level("The Last Gate", "gate", 110, (b) => {
    b.ground(0, 8);
    b.water(9, 11);
    b.seeds(9, 3, 2);
    b.ground(12, 16);
    b.spikes(14, 1);
    b.water(17, 24);
    b.mover(17, 0, 3, { dx: 5, period: 3.4 });
    b.ground(25, 33);
    b.flag(26);
    b.ceiling(28, 5, 3);
    b.spikes(30, 1);
    b.seeds(30, 1, 2);
    b.block(36, 1, 2);
    b.block(40, 2, 2);
    b.block(44, 3, 2);
    b.seeds(36, 2, 2);
    b.seeds(40, 2, 3);
    b.seeds(44, 2, 4);
    b.hidden(44, 6);
    b.ground(48, 58);
    b.flag(49);
    b.crusher(52, 3);
    b.spring(56);
    b.wall(59, 5, 3);
    b.seeds(59, 3, 5);
    b.faller(64, 2, 3);
    b.faller(68, 1, 2);
    b.seeds(64, 2, 3);
    b.seeds(68, 2, 2);
    b.ground(72, 80);
    b.flag(73);
    b.saw(76, 0, { dx: 3, period: 2.4 });
    b.seeds(77, 2, 2);
    b.water(81, 92);
    b.mover(81, 0, 3, { dx: 3, period: 2.8 });
    b.mover(87, 0, 3, { dx: 3, period: 2.8 });
    b.seeds(83, 3, 2, 3);
    b.hidden(85, 3);
    b.ground(93, 109);
    b.flag(94);
    b.popper(97);
    b.spikes(101, 3);
    b.seeds(102, 1, 2);
    b.exit(107);
  }),
];
