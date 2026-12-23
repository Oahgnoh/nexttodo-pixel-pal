/**
 * The First Home's creekside cottage ("溪树小屋") as an animated stage.
 *
 * The scene is designed from scratch, not derived from the old First Home plates:
 * a cream stone cottage with a slate-blue roof and attic porthole, flower box and
 * porch lantern on the left; a blooming oak with a rope swing on the right; a creek
 * running past the tree into the lower-right corner; and an open lawn in the middle
 * for the companion. Static plates are painted once with ordered dithering; clouds,
 * birds, chimney smoke, the swing, leaves, creek glints, butterflies, fireflies and
 * the warm window/lantern glow run on top of them.
 *
 * Every motion completes a whole number of cycles in one 24-second loop, so the
 * stage wraps without a jump. `t` is elapsed milliseconds; 0 is the calm frame used
 * when the host asks for reduced motion.
 */
import type { DayPart } from "./core";

export const ORIGIN_LOOP_MS = 24000;

const W = 160;
const H = 100;
const TAU = Math.PI * 2;
const PARTS: readonly DayPart[] = ["dawn", "morning", "afternoon", "dusk", "twilight", "night"];
type RGB = readonly [number, number, number];
type Ctx = CanvasRenderingContext2D;

interface LitColors {
  readonly base: string;
  readonly core: string;
  readonly sh: string;
  readonly glow: string;
}

interface RawPalette {
  readonly sky: readonly string[];
  readonly sun: string;
  readonly sunCore: string;
  readonly sunGlow: string;
  readonly moon: string;
  readonly moonShade: string;
  readonly star: string;
  readonly starCount: number;
  readonly cloud: readonly string[];
  readonly hillFar: readonly string[];
  readonly hillMid: readonly string[];
  readonly grass: readonly string[];
  readonly roof: readonly string[];
  readonly wall: readonly string[];
  readonly wood: readonly string[];
  readonly glass: readonly string[];
  readonly lit?: LitColors;
  readonly trunk: readonly string[];
  readonly leaf: readonly string[];
  readonly water: readonly string[];
  readonly flowers: readonly string[];
  readonly stone: readonly string[];
  readonly smoke: readonly string[];
  readonly firefly: string;
  readonly fireflies: number;
  readonly butterflies: number;
  readonly leaves: number;
  readonly smokeAlpha: number;
  readonly glow: number;
}

interface Palette extends RawPalette {
  readonly farTree: string;
  readonly midTree: string;
  readonly rope: string;
  readonly bird: string;
  readonly grassCrest: string;
  readonly grassCrest2: string;
  readonly leafSpec: string;
}

interface Plates {
  readonly sky: HTMLCanvasElement;
  readonly land: HTMLCanvasElement;
}

/* ---------- colour helpers ---------- */
const RGB_CACHE = new Map<string, RGB>();

function rgbOf(hex: string): RGB {
  let v = RGB_CACHE.get(hex);
  if (!v) {
    const h = hex.replace("#", "");
    v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    RGB_CACHE.set(hex, v);
  }
  return v;
}

function toHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("");
}

function mix(a: string, b: string, t: number): string {
  const A = rgbOf(a);
  const B = rgbOf(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/* ---------- pixel helpers ---------- */
const BAYER: readonly number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function dot(g: Ctx, x: number, y: number, c: string): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  g.fillStyle = c;
  g.fillRect(x, y, 1, 1);
}

function rect(g: Ctx, x: number, y: number, w: number, h: number, c: string): void {
  if (w <= 0 || h <= 0) return;
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}

function ellipse(g: Ctx, cx: number, cy: number, rx: number, ry: number, c: string): void {
  if (rx <= 0 || ry <= 0) return;
  g.fillStyle = c;
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(H - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    const dy = (y + 0.5 - cy) / ry;
    if (dy <= -1 || dy >= 1) continue;
    const hw = rx * Math.sqrt(1 - dy * dy);
    const x0 = Math.max(0, Math.round(cx - hw));
    const x1 = Math.min(W, Math.round(cx + hw));
    if (x1 > x0) g.fillRect(x0, y, x1 - x0, 1);
  }
}

function ditherEllipse(g: Ctx, cx: number, cy: number, rx: number, ry: number, c: string, density: number): void {
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  for (let y = y0; y <= y1; y++) {
    const dy = (y + 0.5 - cy) / ry;
    if (dy <= -1 || dy >= 1) continue;
    const hw = rx * Math.sqrt(1 - dy * dy);
    for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
      if (BAYER[(x & 3) + (y & 3) * 4] < density) dot(g, x, y, c);
    }
  }
}

function pine(g: Ctx, cx: number, base: number, h: number, c: string): void {
  for (let r = 0; r < h - 1; r++) {
    const half = Math.floor((r + 1) * 0.42);
    rect(g, cx - half, base - h + 1 + r, half * 2 + 1, 1, c);
  }
  rect(g, cx, base - 2, 1, 2, c);
}

/* ---------- six light palettes ---------- */
const RAW: Record<DayPart, RawPalette> = {
  dawn: {
    sky: ["#5B66A3", "#8B7FBB", "#C48FB7", "#ECAFAB", "#FFD6A4"],
    sun: "#FFE3A6", sunCore: "#FFF7E0", sunGlow: "#FFC38C",
    moon: "#FFF0D8", moonShade: "#E2CDD6",
    star: "#FFF4DE", starCount: 9,
    cloud: ["#FFE8DE", "#F5CDD0", "#C9A9C7"],
    hillFar: ["#C3AECF", "#9C92C3"], hillMid: ["#9FB7AE", "#7E9DA5"],
    grass: ["#A5CB80", "#82B172", "#64986C", "#4E8068"],
    roof: ["#9196C8", "#6A72A8", "#50558A"],
    wall: ["#FFECDD", "#F1D3C1", "#D4B1A7"],
    wood: ["#C68C60", "#9F6847", "#774B3A"],
    glass: ["#FFE3C8", "#F2BEAD", "#C796A4"],
    trunk: ["#AA775E", "#855845", "#5F403B"],
    leaf: ["#C0DF9A", "#8CBE7E", "#659871", "#4D7F65"],
    water: ["#FFEBDA", "#B8C9D8", "#869DBC", "#697FA8"],
    flowers: ["#F58E9B", "#FFD28A", "#FFF1E6"],
    stone: ["#F5E7DB", "#CFBEB9", "#A7949F"],
    smoke: ["#FFF2E8", "#F7DED6", "#D5B9C2"],
    firefly: "#FFF0B0", fireflies: 0, butterflies: 0, leaves: 3, smokeAlpha: 0.7, glow: 0
  },
  morning: {
    sky: ["#3F8ACB", "#5DA8DF", "#8AC6EB", "#B8DDF0", "#E3F2EE"],
    sun: "#FFF3B8", sunCore: "#FFFDF0", sunGlow: "#FFE89B",
    moon: "#F4F4E8", moonShade: "#D5D6CC",
    star: "#FFFFFF", starCount: 0,
    cloud: ["#FFFFFF", "#F0F7FA", "#C6DDE9"],
    hillFar: ["#BBDAD9", "#8FBDCA"], hillMid: ["#A2D1A8", "#73B29C"],
    grass: ["#A8D86F", "#82C15F", "#63A653", "#48874A"],
    roof: ["#8F9BD0", "#6A79B1", "#4E5D95"],
    wall: ["#FFF8EA", "#F6E4C8", "#DAC1A0"],
    wood: ["#D49C61", "#AC7345", "#845433"],
    glass: ["#DDF3F8", "#AFDDEE", "#7FB8D4"],
    trunk: ["#BC895C", "#906244", "#654632"],
    leaf: ["#C6E681", "#8FCC63", "#60A457", "#457E4B"],
    water: ["#ECFBF9", "#99DAE4", "#5EADC8", "#448FB1"],
    flowers: ["#F7928E", "#FFD664", "#FFF8E8"],
    stone: ["#EEEBDD", "#CBCBBE", "#9FA49A"],
    smoke: ["#FFFFFF", "#F6F4EF", "#D9DBDE"],
    firefly: "#FFF0A8", fireflies: 0, butterflies: 2, leaves: 3, smokeAlpha: 0.85, glow: 0
  },
  afternoon: {
    sky: ["#3E8FD0", "#57ACE2", "#7AC4EC", "#A6DAF2", "#D8EEF4"],
    sun: "#FFF4C2", sunCore: "#FFFFFF", sunGlow: "#FFE39A",
    moon: "#F2F5FF", moonShade: "#D7E0F2",
    star: "#FFFFFF", starCount: 0,
    cloud: ["#FFFFFF", "#EDF6FB", "#C3DDEC"],
    hillFar: ["#B5D6DC", "#89BAD0"], hillMid: ["#9BCBA8", "#6EAE9D"],
    grass: ["#9AD168", "#77B95B", "#5C9F52", "#437F47"],
    roof: ["#8592C7", "#606FA8", "#46558C"],
    wall: ["#FFF4DB", "#F2DEBE", "#D7BC98"],
    wood: ["#D09A5F", "#A86F41", "#7F5031"],
    glass: ["#D8F1F6", "#9FD4E8", "#6DABC9"],
    trunk: ["#B8855A", "#8C5E41", "#624330"],
    leaf: ["#B7DC70", "#7FBF5C", "#559756", "#3F7648"],
    water: ["#E8FAF7", "#8FD5E0", "#56A7C2", "#3D86A8"],
    flowers: ["#F58B84", "#FFD15F", "#FFF5E0"],
    stone: ["#E9E1D0", "#C2BCAE", "#969387"],
    smoke: ["#FFFFFF", "#F2F0EB", "#D6D9DE"],
    firefly: "#FFF1A8", fireflies: 0, butterflies: 2, leaves: 3, smokeAlpha: 0.85, glow: 0
  },
  dusk: {
    sky: ["#524A87", "#82588F", "#BB6E8A", "#E98E72", "#FFC177"],
    sun: "#FFE08A", sunCore: "#FFF5CC", sunGlow: "#FFAE55",
    moon: "#FFF1CE", moonShade: "#E8C9A9",
    star: "#FFF2D8", starCount: 5,
    cloud: ["#FFD9A9", "#EFA78D", "#AE768F"],
    hillFar: ["#B98EA8", "#8C709F"], hillMid: ["#A09578", "#7F7C7E"],
    grass: ["#C8AE68", "#A29655", "#7E7E49", "#626C44"],
    roof: ["#9E80A2", "#725E8D", "#554776"],
    wall: ["#FFE7BC", "#F2CA9C", "#D39E7E"],
    wood: ["#D69354", "#A86A3C", "#7D4B2E"],
    glass: ["#FFE4A8", "#F4B061", "#C87E58"],
    lit: { base: "#FFD36A", core: "#FFF3C5", sh: "#E39B4D", glow: "#FFB24D" },
    trunk: ["#AA744F", "#81523B", "#5B382F"],
    leaf: ["#CDC86D", "#99A85B", "#6C8551", "#526B4B"],
    water: ["#FFE3A9", "#C9A0A2", "#9D7E9E", "#796893"],
    flowers: ["#EF867C", "#FFD06D", "#FFEBCC"],
    stone: ["#FFE1B8", "#D3B89E", "#A48D89"],
    smoke: ["#FFEBD3", "#F0D2BB", "#C9AA9F"],
    firefly: "#FFE99A", fireflies: 2, butterflies: 1, leaves: 2, smokeAlpha: 0.8, glow: 0.72
  },
  twilight: {
    sky: ["#121836", "#212557", "#3D396F", "#665182", "#9C6E8E"],
    sun: "#FFE08A", sunCore: "#FFF5CC", sunGlow: "#FFAE55",
    moon: "#FFF0CE", moonShade: "#DCC9B2",
    star: "#F7EDD6", starCount: 26,
    cloud: ["#8B7CA9", "#5F558A", "#3C396C"],
    hillFar: ["#675C94", "#4B4A82"], hillMid: ["#45617F", "#34506E"],
    grass: ["#5C7A7C", "#415F6B", "#304B5D", "#263F52"],
    roof: ["#605D9A", "#45437C", "#30305F"],
    wall: ["#9690AF", "#7B7499", "#5E5783"],
    wood: ["#806A89", "#63506F", "#46395A"],
    glass: ["#A6A3C4", "#7C79A8", "#5C5B8A"],
    lit: { base: "#FFD36A", core: "#FFF0BC", sh: "#DD9550", glow: "#FFAE55" },
    trunk: ["#6B5677", "#524262", "#3C304C"],
    leaf: ["#748F8C", "#51757B", "#385865", "#2B4456"],
    water: ["#CDB5DC", "#6072AA", "#42528B", "#313E70"],
    flowers: ["#D08FB1", "#E9CE8B", "#D9C4DA"],
    stone: ["#A09FC6", "#7779A2", "#575A8D"],
    smoke: ["#AEA9C9", "#837EA3", "#5D5980"],
    firefly: "#FFE991", fireflies: 7, butterflies: 0, leaves: 1, smokeAlpha: 0.66, glow: 1
  },
  night: {
    sky: ["#0A1025", "#111B3C", "#18274D", "#223863", "#32517B"],
    sun: "#FFE08A", sunCore: "#FFF5CC", sunGlow: "#FFAE55",
    moon: "#F7F2D5", moonShade: "#CBD3D8",
    star: "#EAF1FF", starCount: 34,
    cloud: ["#4B6395", "#324771", "#223458"],
    hillFar: ["#3B5580", "#293F67"], hillMid: ["#2E4F65", "#203C53"],
    grass: ["#3C6B69", "#2C555A", "#20424B", "#183541"],
    roof: ["#4F6394", "#3A4E7B", "#2B3C64"],
    wall: ["#A7B7C8", "#8398AE", "#61768F"],
    wood: ["#7F7996", "#5F5F7F", "#444761"],
    glass: ["#7D8FB6", "#5A6C97", "#455582"],
    lit: { base: "#FFD36A", core: "#FFF3C0", sh: "#E39B4D", glow: "#FFA94D" },
    trunk: ["#5B637F", "#444C69", "#2F3751"],
    leaf: ["#54898C", "#3A6971", "#285160", "#1E4252"],
    water: ["#D5F0F5", "#4E8BAC", "#316388", "#254D6E"],
    flowers: ["#BE90B8", "#EAD693", "#C9D6E8"],
    stone: ["#91A8BB", "#688199", "#4D667F"],
    smoke: ["#9AACC5", "#7386A2", "#51647F"],
    firefly: "#FFF0A0", fireflies: 9, butterflies: 0, leaves: 1, smokeAlpha: 0.56, glow: 1.05
  }
};

const P: Record<DayPart, Palette> = {} as Record<DayPart, Palette>;
for (const part of PARTS) {
  const r = RAW[part];
  P[part] = Object.assign({}, r, {
    farTree: mix(r.hillFar[1], r.sky[0], 0.45),
    midTree: mix(r.hillMid[1], r.sky[0], 0.35),
    rope: mix(r.wall[0], r.wood[1], 0.55),
    bird: mix("#1A1F2E", r.sky[2], 0.35),
    grassCrest: mix(r.grass[1], r.grass[0], 0.7),
    grassCrest2: mix(r.grass[1], r.grass[0], 0.38),
    leafSpec: mix(r.leaf[1], r.leaf[0], 0.55)
  });
}

/* ---------- static plates ---------- */
function buildSky(p: Palette): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return c;
  const H0 = 72;
  const n = p.sky.length;
  for (let y = 0; y < H0; y++) {
    const pos = (y / (H0 - 1)) * (n - 1);
    const i = Math.min(n - 1, Math.floor(pos));
    const f = pos - i;
    for (let x = 0; x < W; x++) {
      const col = i >= n - 1 ? p.sky[n - 1] : f > BAYER[(x & 3) + (y & 3) * 4] ? p.sky[i + 1] : p.sky[i];
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

const farY = (x: number): number => 57.4 + Math.sin(x * 0.048 + 0.4) * 2.7 + Math.sin(x * 0.113 + 1.2) * 1.2;
const midY = (x: number): number => 63.2 + Math.sin(x * 0.035 + 2.1) * 2.2 + Math.sin(x * 0.09 + 0.3) * 1.1;
const meadowY = (x: number): number => 71.8 + Math.sin(x * 0.05 + 0.8) * 1.2 + Math.sin(x * 0.11 + 0.4) * 0.6;
const streamCx = (y: number): number => 141 + (y - 80) * 0.62;
const streamHw = (y: number): number => 1.5 + (y - 80) * 0.34;

function drawHills(g: Ctx, p: Palette): void {
  for (let x = 0; x < W; x++) {
    const y0 = Math.round(farY(x));
    rect(g, x, y0, 1, H - y0, p.hillFar[1]);
  }
  for (let x = 0; x < W; x++) {
    const y0 = Math.round(farY(x));
    if (((x + y0) & 1) === 0) dot(g, x, y0, p.hillFar[0]);
    if (((x + y0) & 3) === 1) dot(g, x, y0 + 1, p.hillFar[0]);
  }
  for (const [x, h] of [[62, 5], [69, 4], [88, 6], [95, 4], [103, 5], [120, 4], [139, 6], [146, 4], [153, 5]]) {
    pine(g, x, Math.round(farY(x)) + 1, h, p.farTree);
  }

  for (let x = 0; x < W; x++) {
    const y0 = Math.round(midY(x));
    rect(g, x, y0, 1, H - y0, p.hillMid[1]);
  }
  for (let x = 0; x < W; x++) {
    const y0 = Math.round(midY(x));
    if (((x + y0) & 1) === 0) dot(g, x, y0, p.hillMid[0]);
    if (((x + y0) & 3) === 2) dot(g, x, y0 + 1, p.hillMid[0]);
  }
  for (const [cx, cy, rx, ry, d] of [[72, 68.6, 15, 2.2, 0.24], [110, 66.6, 10, 2, 0.22], [28, 67.5, 13, 2, 0.22]]) {
    ditherEllipse(g, cx, cy, rx, ry, p.hillMid[0], d);
  }
  for (const [x, h] of [[80, 6], [86, 8], [94, 5], [101, 6], [152, 7]]) {
    pine(g, x, Math.round(midY(x)) + 1, h, p.midTree);
  }
}

function drawMeadow(g: Ctx, p: Palette): void {
  const gr = p.grass;
  const tones = [gr[1], mix(gr[1], gr[2], 0.45), gr[2], mix(gr[2], gr[3], 0.5), gr[3]];
  for (let x = 0; x < W; x++) {
    const top = Math.ceil(meadowY(x));
    const span = 99 - top;
    for (let y = top; y < H; y++) {
      const t = (y - top) / span;
      const pos = t * (tones.length - 1) * 0.92;
      const i = Math.min(tones.length - 1, Math.floor(pos));
      const f = pos - i;
      const col = i >= tones.length - 1 ? tones[i] : f > BAYER[(x & 3) + (y & 3) * 4] ? tones[i + 1] : tones[i];
      dot(g, x, y, col);
    }
    dot(g, x, top, p.grassCrest);
    if (((x + top) & 1) === 0) dot(g, x, top + 1, p.grassCrest2);
  }
  ditherEllipse(g, 70, 81.5, 30, 3.6, mix(gr[1], gr[0], 0.55), 0.28);
  ditherEllipse(g, 118, 87, 22, 3.2, p.midTree, 0.14);
  const rnd = mulberry32(77);
  for (let i = 0; i < 240; i++) {
    const x = Math.floor(rnd() * W);
    const y = Math.floor(74 + rnd() * 25);
    if (x > 58 && x < 102 && y < 91) continue;
    if (x > 128 && y > 80) continue;
    const cc = rnd() < 0.5 ? mix(gr[1], gr[2], 0.3) : mix(gr[1], gr[0], 0.35);
    dot(g, x, y, cc);
  }
}

function roundWindow(g: Ctx, cx: number, cy: number, rO: number, rI: number, wd: readonly string[], G: readonly string[]): void {
  for (let y = Math.floor(cy - rO); y <= Math.ceil(cy + rO); y++) {
    for (let x = Math.floor(cx - rO); x <= Math.ceil(cx + rO); x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const d = dx * dx + dy * dy;
      if (d > rO * rO) continue;
      if (d > rI * rI) {
        let c = wd[1];
        if (dx + dy < -rI * 0.55) c = wd[0];
        else if (dx + dy > rI * 0.5) c = wd[2];
        dot(g, x, y, c);
      } else {
        let c = G[1];
        if (dx + dy < -rI * 0.5) c = G[0];
        else if (dx + dy > rI * 0.55) c = G[2];
        if (Math.abs(dx) < 0.55 || Math.abs(dy) < 0.55) c = wd[1];
        dot(g, x, y, c);
      }
    }
  }
}

function drawHouse(g: Ctx, p: Palette): void {
  const w = p.wall;
  const r = p.roof;
  const wd = p.wood;
  const st = p.stone;
  const gr = p.grass;
  const G = p.lit ? [p.lit.core, p.lit.base, p.lit.sh] : p.glass;

  ellipse(g, 37, 82.4, 30, 3, gr[2]);

  /* walls */
  rect(g, 17, 57, 40, 24, w[1]);
  for (let x = 18; x <= 56; x += 2) dot(g, x, 61, w[2]);
  for (let y = 62; y <= 77; y++) {
    dot(g, 56, y, w[2]);
    if ((y & 1) === 0) dot(g, 55, y, w[2]);
  }
  for (const [x, y] of [[21, 63], [23, 73], [38, 61], [52, 63], [52, 75], [40, 74]]) dot(g, x, y, w[0]);
  for (const [x, y] of [[22, 68], [37, 76], [50, 62], [53, 72]]) dot(g, x, y, w[2]);

  rect(g, 17, 78, 40, 4, st[1]);
  rect(g, 17, 78, 40, 1, st[0]);
  rect(g, 17, 81, 40, 1, st[2]);
  for (let x = 19; x < 55; x += 7) {
    dot(g, x, 79, st[2]);
    dot(g, x + 2, 80, st[2]);
  }

  /* corner posts */
  rect(g, 17, 62, 2, 16, wd[1]);
  for (let y = 62; y <= 77; y++) {
    dot(g, 17, y, wd[0]);
    if ((y & 1) === 0) dot(g, 18, y, wd[2]);
  }
  rect(g, 55, 62, 2, 16, wd[1]);
  for (let y = 62; y <= 77; y++) {
    dot(g, 55, y, wd[0]);
    dot(g, 56, y, wd[2]);
  }

  /* roof */
  const ridgeY = 38;
  const eaveY = 58;
  const rcx = 37;
  for (let y = ridgeY; y <= eaveY; y++) {
    const k = (y - ridgeY) / (eaveY - ridgeY);
    const hw = Math.round(7 + k * 20);
    const x0 = rcx - hw;
    const x1 = rcx + hw;
    rect(g, x0, y, x1 - x0 + 1, 1, r[1]);
    dot(g, x0, y, r[0]);
    if ((y & 1) === 0) dot(g, x0 + 1, y, r[0]);
    dot(g, x1, y, r[2]);
    if ((y & 1) === 0) dot(g, x1 - 1, y, r[2]);
  }
  for (let y = ridgeY + 3; y < eaveY; y += 3) {
    const k = (y - ridgeY) / (eaveY - ridgeY);
    const hw = Math.round(7 + k * 20);
    const off = ((y - ridgeY) / 3 | 0) % 2 ? 3 : 0;
    for (let x = rcx - hw + 2; x <= rcx + hw - 2; x++) {
      const m = (x + off) % 7;
      if (m < 3) dot(g, x, y, r[2]);
      else if (m === 5) dot(g, x, y, r[0]);
    }
  }
  rect(g, 30, 36, 15, 1, r[0]);
  rect(g, 29, 37, 17, 1, r[1]);
  dot(g, 29, 37, r[2]);
  dot(g, 45, 37, r[2]);
  rect(g, 8, 59, 59, 1, wd[2]);
  rect(g, 9, 60, 57, 1, wd[1]);
  dot(g, 8, 59, wd[0]);
  dot(g, 66, 59, wd[0]);
  dot(g, 8, 58, wd[0]);
  dot(g, 66, 58, wd[0]);
  for (let x = 17; x <= 56; x++) dot(g, x, 61, w[2]);

  /* chimney */
  const brickHi = mix(wd[0], w[0], 0.45);
  const brick = mix(wd[1], st[1], 0.45);
  const brickSh = wd[2];
  rect(g, 44, 31, 8, 17, brick);
  for (let y = 31; y <= 47; y++) {
    dot(g, 44, y, brickHi);
    if ((y & 1) === 0) dot(g, 45, y, brickHi);
  }
  rect(g, 50, 31, 2, 17, brickSh);
  for (const yy of [34, 38, 42, 46]) for (let x = 45; x < 50; x++) if (((x + yy) & 1) === 0) dot(g, x, yy, brickSh);
  rect(g, 42, 29, 12, 1, st[0]);
  rect(g, 42, 30, 12, 1, st[1]);
  dot(g, 42, 30, st[0]);
  dot(g, 53, 30, st[2]);
  rect(g, 46, 28, 5, 1, mix(wd[2], "#0c0d14", 0.4));

  /* attic porthole */
  roundWindow(g, 37, 49, 5.6, 3.6, wd, G);

  /* door */
  for (let y = 64; y <= 81; y++) {
    let halfF: number;
    if (y < 72) {
      const dy = (72 - (y + 0.5)) / 7.4;
      halfF = dy < 1 ? 7.4 * Math.sqrt(1 - dy * dy) : -1;
    } else halfF = 7.4;
    if (halfF <= 0.4) continue;
    const x0 = Math.round(30 - halfF);
    const x1 = Math.round(30 + halfF);
    rect(g, x0, y, x1 - x0, 1, wd[2]);
    if (y < 65) continue;
    let halfI: number;
    if (y < 72) {
      const dy = (72 - (y + 0.5)) / 6.0;
      halfI = dy < 1 ? 6.0 * Math.sqrt(1 - dy * dy) : -1;
    } else halfI = 6.0;
    if (halfI <= 0.5) continue;
    const ix0 = Math.round(30 - halfI);
    const ix1 = Math.round(30 + halfI);
    rect(g, ix0, y, ix1 - ix0, 1, wd[1]);
    dot(g, ix0, y, wd[0]);
    if (y > 68 && (y & 1) === 0) dot(g, ix0 + 1, y, mix(wd[0], wd[1], 0.5));
    dot(g, ix1 - 1, y, wd[2]);
  }
  for (const px of [27, 33]) for (let y = 72; y <= 81; y++) if ((y & 1) === 0) dot(g, px, y, wd[2]);
  for (let y = 73; y <= 80; y += 2) dot(g, 25, y, mix(wd[0], wd[1], 0.4));
  roundWindow(g, 30, 70.5, 3.3, 2.1, wd, G);
  dot(g, 34, 76, "#F4D27C");
  dot(g, 34, 77, wd[2]);
  dot(g, 33, 76, wd[2]);
  rect(g, 22, 82, 17, 1, st[0]);
  rect(g, 21, 83, 19, 1, st[1]);
  rect(g, 21, 84, 19, 1, st[2]);

  /* main window */
  rect(g, 40, 63, 16, 13, wd[2]);
  rect(g, 41, 64, 14, 11, wd[1]);
  for (let y = 65; y <= 73; y++) {
    for (let x = 42; x <= 53; x++) {
      let c = G[1];
      if (x <= 45 && y <= 67) c = G[0];
      else if (x >= 50 && y >= 70) c = G[2];
      if (x === 47 || x === 48 || y === 68 || y === 69) c = wd[2];
      dot(g, x, y, c);
    }
  }
  for (let x = 41; x <= 54; x++) dot(g, x, 63, wd[0]);
  for (let y = 64; y <= 74; y++) dot(g, 40, y, wd[0]);
  rect(g, 38, 75, 20, 1, st[0]);
  rect(g, 39, 76, 18, 1, st[1]);
  dot(g, 57, 76, st[2]);
  rect(g, 40, 77, 16, 3, wd[1]);
  rect(g, 40, 77, 16, 1, wd[0]);
  rect(g, 40, 79, 16, 1, wd[2]);
  for (const [bx, by, ci] of [[42, 74, 0], [45, 75, 1], [49, 74, 2], [52, 75, 0], [54, 73, 1]]) {
    dot(g, bx - 1, by, p.leaf[1]);
    dot(g, bx + 1, by + 1, p.leaf[2]);
    dot(g, bx, by + 1, p.leaf[1]);
    dot(g, bx, by - 1, mix(p.flowers[ci], p.flowers[2], 0.35));
    dot(g, bx, by, p.flowers[ci]);
    dot(g, bx + 1, by, p.flowers[ci]);
    dot(g, bx, by, mix(p.flowers[ci], p.flowers[2], 0.45));
  }

  /* wall lantern */
  rect(g, 19, 62, 3, 1, wd[2]);
  dot(g, 20, 61, wd[2]);
  rect(g, 20, 63, 3, 1, wd[0]);
  rect(g, 20, 64, 3, 3, p.lit ? p.lit.base : G[1]);
  dot(g, 20, 64, p.lit ? p.lit.core : G[0]);
  dot(g, 22, 66, p.lit ? p.lit.sh : G[2]);
  rect(g, 20, 67, 3, 1, wd[2]);

  /* ivy on the right corner */
  const ivy = [[57, 60], [56, 61], [58, 62], [57, 63], [55, 64], [56, 65], [58, 66], [57, 67], [56, 68], [58, 69], [57, 70], [56, 71], [58, 72], [57, 73], [55, 74]];
  ivy.forEach(([x, y], i) => {
    dot(g, x, y, [p.leaf[1], p.leaf[2], p.leaf[0]][i % 3]);
    if (i % 4 === 0) dot(g, x + 1, y, p.leaf[0]);
  });

  /* flower bush and picket fence (far left) */
  ellipse(g, 8, 79, 7, 5.5, p.leaf[2]);
  ellipse(g, 6, 77, 5, 3.8, p.leaf[1]);
  ellipse(g, 5, 75.5, 3.2, 2.2, p.leaf[0]);
  for (const [fx, fy, ci] of [[4, 76, 0], [9, 75, 1], [11, 78, 2], [7, 80, 0], [2, 80, 1]]) {
    dot(g, fx, fy, p.flowers[ci]);
    dot(g, fx + 1, fy, mix(p.flowers[ci], p.flowers[2], 0.3));
  }
  rect(g, 0, 78, 15, 1, wd[2]);
  rect(g, 0, 81, 15, 1, wd[2]);
  for (const fx of [1, 6, 11]) {
    rect(g, fx, 74, 2, 11, wd[1]);
    dot(g, fx, 73, wd[1]);
    dot(g, fx + 1, 73, wd[1]);
    dot(g, fx, 74, wd[0]);
    dot(g, fx, 75, wd[0]);
    dot(g, fx + 1, 84, wd[2]);
    dot(g, fx, 84, wd[2]);
  }
}

function drawStones(g: Ctx, p: Palette): void {
  for (const [cx, cy, rx, ry] of [[43, 86.2, 4.6, 1.7], [51, 88.4, 4.4, 1.6], [59, 90.8, 4.8, 1.8], [68, 93.2, 5, 1.8], [78, 95.2, 4.5, 1.6]]) {
    ellipse(g, cx, cy + 1.2, rx + 0.6, ry, p.grass[2]);
    ellipse(g, cx, cy, rx, ry, p.stone[1]);
    ellipse(g, cx - 0.6, cy - 0.5, rx - 1.4, ry - 0.7, p.stone[0]);
    if (rx > 4.6) dot(g, cx + 1, cy + ry - 1, p.stone[2]);
  }
}

function drawTree(g: Ctx, p: Palette): void {
  const tr = p.trunk;
  const lf = p.leaf;
  ditherEllipse(g, 131, 84, 25, 4.2, p.grass[3], 0.55);
  ellipse(g, 131, 83.5, 13, 2.6, p.grass[3]);

  const branch = (x0: number, y0: number, x1: number, y1: number, t0: number, t1: number): void => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = Math.round(x0 + (x1 - x0) * t);
      const by = Math.round(y0 + (y1 - y0) * t);
      const th = Math.max(1, Math.round(t0 + (t1 - t0) * t));
      const top = by - Math.floor(th / 2);
      rect(g, bx, top, 1, th, tr[1]);
      dot(g, bx, top, tr[0]);
      dot(g, bx, top + th - 1, tr[2]);
    }
  };
  branch(128, 64, 108, 55, 4, 2);
  branch(127, 60, 116, 48, 4, 2);
  branch(133, 60, 149, 51, 4, 2);

  for (let y = 58; y <= 82; y++) {
    const k = (82 - y) / 24;
    const cxT = 131 + Math.sin((1 - k) * 2.2) * 1.3;
    const hw = 3.0 + 2.6 * (1 - k) * (1 - k);
    const x0 = Math.round(cxT - hw);
    const x1 = Math.round(cxT + hw);
    rect(g, x0, y, x1 - x0, 1, tr[1]);
    dot(g, x0, y, tr[0]);
    if (((y + x0) & 1) === 0) dot(g, x0 + 1, y, tr[0]);
    dot(g, x1 - 1, y, tr[2]);
    if ((y & 1) === 0) dot(g, x1 - 2, y, tr[2]);
  }
  for (const [x, y] of [[130, 70], [132, 76], [129, 62], [132, 66]]) {
    dot(g, x, y, tr[2]);
    dot(g, x, y + 1, tr[2]);
  }

  /* canopy */
  const blobs = [[131, 41, 24, 13], [111, 46, 10, 8], [148, 45, 11, 9], [132, 29, 13, 8], [121, 52, 8, 5], [143, 52, 9, 6], [138, 35, 10, 6]];
  for (const [cx, cy, rx, ry] of blobs) ellipse(g, cx + 2, cy + 3, rx, ry, lf[3]);
  for (const [cx, cy, rx, ry] of blobs) ellipse(g, cx, cy, rx, ry, lf[1]);
  ellipse(g, 142, 49, 8, 4, lf[2]);
  ellipse(g, 122, 52, 7, 3.5, lf[2]);
  ellipse(g, 134, 50, 10, 3, lf[2]);
  for (const [cx, cy, rx, ry] of [[128, 33, 10, 5], [111, 42, 6, 4], [147, 41, 6, 4], [138, 36, 7, 3.5], [119, 47, 5, 3], [143, 47, 5, 3], [152, 44, 4, 3], [126, 43, 8, 4]]) {
    ellipse(g, cx, cy, rx, ry, lf[0]);
  }
  for (const [x, y] of [[106, 46], [113, 39], [121, 34], [130, 28], [136, 26], [143, 32], [150, 39], [117, 50], [126, 45], [138, 42], [146, 46], [128, 38], [134, 35], [122, 42]]) {
    dot(g, x, y, p.leafSpec);
    dot(g, x + 1, y, p.leafSpec);
  }
  for (const [x, y] of [[112, 53], [124, 53], [133, 54], [141, 55], [149, 51], [128, 50], [136, 48], [117, 56]]) {
    dot(g, x, y, lf[2]);
    dot(g, x + 1, y, lf[2]);
  }
  for (const [x, y, ci] of [[109, 48, 0], [116, 44, 2], [121, 37, 0], [129, 30, 2], [136, 27, 1], [142, 36, 0], [147, 43, 2], [137, 40, 0], [127, 47, 2], [143, 50, 0], [114, 51, 1], [104, 44, 2], [151, 47, 1]]) {
    dot(g, x, y, p.flowers[ci]);
    dot(g, x + 1, y, mix(p.flowers[ci], p.flowers[2], 0.3));
  }

  /* tiny mushrooms at the foot */
  rect(g, 103, 81, 1, 2, p.stone[0]);
  ellipse(g, 103, 80.4, 2.2, 1.2, p.flowers[0]);
  rect(g, 107, 82, 1, 2, p.stone[0]);
  ellipse(g, 107, 81.4, 1.8, 1, p.flowers[1]);
}

function drawStream(g: Ctx, p: Palette): void {
  for (let y = 80; y < H; y++) {
    const cx = streamCx(y);
    const hw = streamHw(y);
    const x0 = Math.round(cx - hw);
    const x1 = Math.round(cx + hw);
    rect(g, x0 - 2, y, x1 - x0 + 4, 1, mix(p.grass[2], p.stone[1], 0.45));
    rect(g, x0, y, x1 - x0, 1, p.water[1]);
    dot(g, x0, y, p.water[0]);
    if (hw > 4) dot(g, x0 + 1, y, p.water[0]);
    rect(g, x1 - 2, y, 2, 1, p.water[2]);
    if (hw > 5) dot(g, x1 - 3, y, p.water[2]);
  }
  ellipse(g, 142, 80.4, 4, 2, p.stone[1]);
  ellipse(g, 141.5, 79.8, 2.6, 1.2, p.stone[0]);
  ellipse(g, 149.5, 88, 2.8, 1.7, p.stone[1]);
  ellipse(g, 149, 87.3, 1.9, 1, p.stone[0]);
  ellipse(g, 152, 94, 3, 1.6, p.stone[1]);
  ellipse(g, 151.5, 93.4, 2, 0.9, p.stone[0]);
  for (const [x, y, hgt] of [[144, 85, 4], [145, 86, 5], [146, 87, 3], [154, 90, 4], [155, 91, 3]]) {
    for (let i = 0; i < hgt; i++) dot(g, x + (i >> 1), y - i, i % 2 ? p.leaf[1] : p.leaf[2]);
  }
}

const FLOWER_SPOTS: readonly (readonly [number, number, number])[] = [[6, 86, 0], [11, 89, 1], [18, 90, 2], [26, 92, 0], [9, 95, 2], [15, 97, 1], [33, 96, 0], [42, 95, 2], [49, 97, 1], [58, 96, 0], [72, 96, 1], [86, 95, 0], [96, 96, 1], [105, 90, 2], [112, 94, 0], [121, 91, 1], [135, 90, 2], [148, 95, 0], [101, 98, 1], [141, 98, 2]];
const TUFTS: readonly (readonly [number, number])[] = [[3, 91], [9, 93], [20, 93], [28, 90], [30, 99], [38, 97], [46, 94], [53, 99], [62, 88], [66, 95], [76, 98], [86, 97], [94, 92], [103, 87], [108, 90], [111, 97], [118, 94], [124, 88], [128, 98], [136, 92], [140, 95], [147, 92], [152, 97]];

function drawGreens(g: Ctx, p: Palette): void {
  for (const [x, y] of TUFTS) {
    dot(g, x - 1, y - 1, mix(p.grass[1], p.grass[0], 0.5));
    dot(g, x, y - 1, mix(p.grass[1], p.grass[0], 0.2));
    dot(g, x + 1, y - 1, mix(p.grass[1], p.grass[0], 0.35));
    dot(g, x, y, p.grass[2]);
  }
  for (const [x, y, ci] of FLOWER_SPOTS) {
    dot(g, x, y + 2, p.grass[2]);
    dot(g, x, y - 1, p.flowers[ci]);
    dot(g, x - 1, y, p.flowers[ci]);
    dot(g, x + 1, y, p.flowers[ci]);
    dot(g, x, y + 1, p.flowers[ci]);
    dot(g, x, y, p.flowers[1]);
  }
}

function buildLand(p: Palette): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return c;
  drawHills(g, p);
  drawMeadow(g, p);
  drawHouse(g, p);
  drawStones(g, p);
  drawTree(g, p);
  drawStream(g, p);
  drawGreens(g, p);
  return c;
}

const PLATES: Partial<Record<DayPart, Plates>> = {};

function platesFor(part: DayPart): Plates {
  let art = PLATES[part];
  if (!art) {
    art = { sky: buildSky(P[part]), land: buildLand(P[part]) };
    PLATES[part] = art;
  }
  return art;
}

/* ---------- deterministic scatter ---------- */
const rnd = mulberry32(20261224);
interface Star {
  readonly x: number;
  readonly y: number;
  readonly phase: number;
  readonly cycles: number;
  readonly big: boolean;
}
const STARS: Star[] = [];
for (let i = 0; i < 38; i++) {
  STARS.push({ x: Math.floor(rnd() * W), y: Math.floor(2 + rnd() * rnd() * 44), phase: rnd() * TAU, cycles: 2 + (i % 5), big: rnd() > 0.82 });
}

/* ---------- dynamic layers ---------- */
const SUN_AT: Partial<Record<DayPart, readonly [number, number, number]>> = { dawn: [112, 54, 5.2], morning: [111, 21, 6.2], afternoon: [113, 15, 6.2], dusk: [110, 53, 7] };
const MOON_AT: Partial<Record<DayPart, readonly [number, number, number]>> = { twilight: [127, 20, 5.4], night: [124, 18, 6.4] };

function drawCelestial(g: Ctx, p: Palette, part: DayPart): void {
  const prev = g.globalAlpha;
  const sun = SUN_AT[part];
  if (sun) {
    const [cx, cy, r] = sun;
    for (let k = 4; k >= 1; k--) {
      g.globalAlpha = 0.035 + (4 - k) * 0.028;
      ellipse(g, cx, cy, r + k * 2.6, r + k * 2.6, p.sunGlow);
    }
    g.globalAlpha = 1;
    ellipse(g, cx, cy, r, r, p.sun);
    ellipse(g, cx - r * 0.18, cy - r * 0.18, r * 0.56, r * 0.56, p.sunCore);
  }
  const moon = MOON_AT[part];
  if (moon) {
    const [cx, cy, r] = moon;
    for (let k = 3; k >= 1; k--) {
      g.globalAlpha = 0.03 + (3 - k) * 0.03;
      ellipse(g, cx, cy, r + k * 2.4, r + k * 2.4, p.moon);
    }
    g.globalAlpha = 1;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        if (dx * dx + dy * dy > r * r) continue;
        if (part === "twilight") {
          const ex = dx - 2.2;
          const ey = dy + 1.2;
          if (ex * ex + ey * ey < r * 0.93 * (r * 0.93)) continue;
        }
        dot(g, x, y, p.moon);
      }
    }
    if (part === "night") {
      for (const [dx, dy, c] of [[-2.4, -1.6, 1.4], [2.2, 1.8, 1.8], [-1, 2.6, 1], [3, -2.5, 0.9]]) {
        ellipse(g, cx + dx, cy + dy, c, c, p.moonShade);
      }
    }
  }
  g.globalAlpha = prev;
}

function drawStars(g: Ctx, p: Palette, u: number): void {
  if (!p.starCount) return;
  const prev = g.globalAlpha;
  for (let i = 0; i < p.starCount; i++) {
    const s = STARS[i % STARS.length];
    const a = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(TAU * u * s.cycles + s.phase));
    g.globalAlpha = a;
    dot(g, s.x, s.y, p.star);
    if (s.big) {
      g.globalAlpha = a * 0.45;
      dot(g, s.x - 1, s.y, p.star);
      dot(g, s.x + 1, s.y, p.star);
      dot(g, s.x, s.y - 1, p.star);
      dot(g, s.x, s.y + 1, p.star);
    }
  }
  g.globalAlpha = prev;
}

interface CloudShape {
  readonly c: readonly (readonly [number, number, number])[];
  readonly x: number;
  readonly y: number;
}
const CLOUDS: readonly CloudShape[] = [
  { c: [[4, 7, 3.5], [9, 5, 4.5], [16, 6, 4.5], [22, 8, 3.5], [13, 8, 3.5]], x: 4, y: 8 },
  { c: [[4, 5, 3], [9, 4, 3.5], [15, 5, 3], [11, 6, 3]], x: 58, y: 19 },
  { c: [[3, 5, 3], [8, 4, 4], [14, 5, 3.5], [19, 6, 3], [11, 6, 3]], x: 104, y: 11 },
  { c: [[4, 5, 3], [10, 4, 4], [16, 5, 3], [8, 6, 3]], x: 129, y: 30 }
];
const CLOUD_COLUMNS: readonly (readonly (readonly [number, number])[])[] = CLOUDS.map((cl) => {
  const bw = Math.ceil(Math.max(...cl.c.map(([x, r]) => x + r))) + 1;
  const cols: [number, number][] = [];
  for (let x = 0; x < bw; x++) {
    let top = -1;
    let bot = -1;
    for (let y = 0; y < 16; y++) {
      let inside = false;
      for (const [cx, cy, r] of cl.c) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) { inside = true; break; }
      if (inside) { if (top < 0) top = y; bot = y; }
    }
    cols.push([top, bot]);
  }
  return cols;
});
const CLOUD_RANGE = W + 50;

function drawClouds(g: Ctx, p: Palette, u: number): void {
  CLOUDS.forEach((cl, ci) => {
    const cols = CLOUD_COLUMNS[ci];
    const x = Math.round(mod(cl.x + u * CLOUD_RANGE, CLOUD_RANGE)) - 25;
    for (let dx = 0; dx < cols.length; dx++) {
      const [top, bot] = cols[dx];
      if (top < 0) continue;
      for (let dy = top; dy <= bot; dy++) {
        const c = dy - top < 1.2 ? p.cloud[0] : bot - dy < 1.5 ? p.cloud[2] : p.cloud[1];
        dot(g, x + dx, cl.y + dy, c);
      }
    }
  });
}

function drawBirds(g: Ctx, p: Palette, u: number): void {
  if (!p.butterflies) return;
  const prev = g.globalAlpha;
  g.globalAlpha = 0.62;
  for (let i = 0; i < 2; i++) {
    const xx = Math.round(mod(u * CLOUD_RANGE + i * 63 + 30, CLOUD_RANGE)) - 25;
    const yy = Math.round(20 + i * 7 + Math.sin(TAU * u * 2 + i * 1.3) * 2.4 - Math.sin(i) * 3);
    const flap = Math.floor(u * 96 + i) % 2;
    g.fillStyle = p.bird;
    if (flap === 0) {
      g.fillRect(xx - 2, yy + 1, 2, 1);
      g.fillRect(xx, yy - 1, 1, 1);
      g.fillRect(xx + 2, yy + 1, 2, 1);
    } else {
      g.fillRect(xx - 2, yy - 1, 2, 1);
      g.fillRect(xx, yy + 1, 1, 1);
      g.fillRect(xx + 2, yy - 1, 2, 1);
    }
  }
  g.globalAlpha = prev;
}

function drawGlow(g: Ctx, cx: number, cy: number, rx: number, ry: number, color: string, maxA: number): void {
  const prev = g.globalAlpha;
  const sizes = [1, 0.72, 0.45];
  const alphas = [0.16, 0.3, 0.55];
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = Math.min(1, maxA * alphas[i]);
    ellipse(g, cx, cy, rx * sizes[i], ry * sizes[i], color);
  }
  g.globalAlpha = prev;
}

function drawGlows(g: Ctx, p: Palette, u: number): void {
  if (!p.lit || !p.glow) return;
  const fl = 1 + 0.045 * Math.sin(TAU * u * 20) + 0.02 * Math.sin(TAU * u * 50);
  const k = p.glow * fl;
  drawGlow(g, 48, 69, 17, 14, p.lit.glow, 0.28 * k);
  drawGlow(g, 37, 49, 9, 8, p.lit.glow, 0.22 * k);
  drawGlow(g, 21, 65.5, 8, 8, p.lit.glow, 0.42 * k);
  drawGlow(g, 30, 70.5, 6, 6, p.lit.glow, 0.2 * k);
  drawGlow(g, 46, 84, 13, 3.4, p.lit.glow, 0.16 * k);
  drawGlow(g, 44, 79, 10, 4, p.lit.glow, 0.12 * k);
}

function drawWaterFx(g: Ctx, p: Palette, u: number): void {
  const prev = g.globalAlpha;
  for (let k = 0; k < 7; k++) {
    const y = 80 + mod(k * 4.2 + u * 19.5 * 8, 19.5);
    if (y >= 99) continue;
    const cx = streamCx(y);
    const hw = streamHw(y);
    if (hw < 1.6) continue;
    const off = Math.sin(k * 2.1 + TAU * u * 3) * hw * 0.45;
    const len = 1 + Math.round((hw / 8) * 2);
    g.globalAlpha = 0.7;
    rect(g, Math.round(cx + off - 1), Math.round(y), len, 1, p.water[0]);
  }
  for (let k = 0; k < 3; k++) {
    const ph = mod(u * 3 + k * 0.37, 1);
    const y = Math.round(81 + ph * 17);
    const cx = streamCx(y);
    const hw = streamHw(y);
    g.globalAlpha = 0.8 * Math.sin(ph * Math.PI);
    dot(g, Math.round(cx + Math.sin(k * 1.9) * hw * 0.4), y, p.water[0]);
  }
  g.globalAlpha = prev;
}

function drawSmoke(g: Ctx, p: Palette, u: number): void {
  const prev = g.globalAlpha;
  for (let i = 0; i < 7; i++) {
    const phase = mod(u * 4 + i / 7, 1);
    const env = Math.min(1, phase / 0.12) * Math.pow(1 - phase, 1.15);
    if (env <= 0.02) continue;
    const cy = 28.5 - phase * 27;
    const cx = 48 + Math.sin(phase * 5.2 + i * 1.7) * 2.6 + phase * phase * 8;
    const r = 0.9 + phase * 2.7;
    g.globalAlpha = p.smokeAlpha * env;
    ellipse(g, cx + 0.5, cy + 0.8, r, r * 0.82, p.smoke[2]);
    ellipse(g, cx, cy, r, r * 0.84, p.smoke[1]);
    ellipse(g, cx - 0.6, cy - 0.7, r * 0.55, r * 0.45, p.smoke[0]);
  }
  g.globalAlpha = prev;
}

function drawSwing(g: Ctx, p: Palette, u: number): void {
  const dx = Math.round(Math.sin(TAU * u * 2) * 1.8);
  const seatY = 79;
  const line = (x0: number, y0: number, x1: number, y1: number, c: string): void => {
    const n = Math.max(1, Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      dot(g, Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k), c);
    }
  };
  line(113, 56, 113 + dx, seatY - 0.5, p.rope);
  line(120, 60, 120 + dx, seatY - 0.5, p.rope);
  rect(g, 110 + dx, seatY, 12, 1, p.wood[0]);
  rect(g, 110 + dx, seatY + 1, 12, 1, p.wood[1]);
  dot(g, 110 + dx, seatY + 1, p.wood[2]);
  dot(g, 121 + dx, seatY + 1, p.wood[2]);
  dot(g, 113, 56, p.wood[2]);
  dot(g, 120, 60, p.wood[2]);
}

const LEAF_SPOTS: readonly (readonly [number, number])[] = [[111, 48], [124, 42], [137, 46], [146, 40]];

function drawLeaves(g: Ctx, p: Palette, u: number): void {
  const prev = g.globalAlpha;
  for (let i = 0; i < p.leaves; i++) {
    const s = LEAF_SPOTS[i];
    const cycles = i + 2;
    const ph = mod(u * cycles + i * 0.37, 1);
    const y = s[1] + ph * 34;
    if (y > 88) continue;
    const x = s[0] + Math.sin(ph * 7 + i * 1.3) * 5 + ph * 6;
    g.globalAlpha = Math.min(1, (1 - ph) * 1.8) * (ph < 0.08 ? ph / 0.08 : 1);
    dot(g, Math.round(x), Math.round(y), i % 2 ? p.leaf[0] : mix(p.leaf[0], p.flowers[1], 0.35));
    dot(g, Math.round(x) + 1, Math.round(y), p.leaf[1]);
  }
  g.globalAlpha = prev;
}

const BUTTERFLIES: readonly (readonly [number, number])[] = [[26, 69], [72, 78], [90, 66]];

function drawButterflies(g: Ctx, p: Palette, u: number): void {
  for (let i = 0; i < p.butterflies; i++) {
    const b = BUTTERFLIES[i];
    const x = b[0] + Math.sin(TAU * u * 3 + i * 1.9) * 11 + Math.sin(TAU * u * 7 + i) * 2;
    const y = b[1] + Math.sin(TAU * u * 4 + i * 2.3) * 4.5 + Math.cos(TAU * u * 3 + i) * 1.5;
    const flap = Math.floor(u * 192 + i * 2) % 2;
    const c = i === 0 ? p.flowers[1] : i === 1 ? p.flowers[0] : p.flowers[2];
    const X = Math.round(x);
    const Y = Math.round(y);
    dot(g, X, Y, p.wood[2]);
    if (flap === 0) {
      dot(g, X - 1, Y - 1, c);
      dot(g, X + 1, Y - 1, c);
      dot(g, X - 1, Y, mix(c, p.flowers[2], 0.4));
      dot(g, X + 1, Y, mix(c, p.flowers[2], 0.4));
    } else {
      dot(g, X - 1, Y + 1, c);
      dot(g, X + 1, Y + 1, c);
      dot(g, X - 1, Y, c);
      dot(g, X + 1, Y, c);
    }
  }
}

const FIREFLY_HOMES: readonly (readonly [number, number])[] = [[13, 82], [30, 76], [62, 92], [92, 90], [106, 76], [116, 68], [134, 86], [146, 74], [152, 70]];

function drawFireflies(g: Ctx, p: Palette, u: number): void {
  const prev = g.globalAlpha;
  for (let i = 0; i < p.fireflies; i++) {
    const h = FIREFLY_HOMES[i];
    const x = h[0] + Math.sin(TAU * u * 2 + i * 1.7) * 8 + Math.sin(TAU * u * 5 + i) * 2;
    const y = h[1] + Math.cos(TAU * u * 3 + i * 2.1) * 4;
    const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(TAU * u * 8 + i * 1.4));
    const a = pulse * (0.55 + 0.45 * Math.sin(TAU * u * 4 + i * 2));
    if (a < 0.05) continue;
    g.globalAlpha = Math.min(1, a * 0.35);
    ellipse(g, x, y, 2.2, 2.2, p.firefly);
    g.globalAlpha = Math.min(1, a * 0.95);
    dot(g, Math.round(x), Math.round(y), p.firefly);
  }
  g.globalAlpha = prev;
}

function renderFrame(g: Ctx, part: DayPart, u: number): void {
  const p = P[part];
  const art = platesFor(part);
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, W, H);
  g.drawImage(art.sky, 0, 0);
  drawStars(g, p, u);
  drawCelestial(g, p, part);
  drawClouds(g, p, u);
  drawBirds(g, p, u);
  g.drawImage(art.land, 0, 0);
  drawGlows(g, p, u);
  drawWaterFx(g, p, u);
  drawSmoke(g, p, u);
  drawSwing(g, p, u);
  drawLeaves(g, p, u);
  drawButterflies(g, p, u);
  drawFireflies(g, p, u);
}

/** Paints the six creekside plates alongside the other world art. */
export function preloadOriginBackdrop(): Promise<void> {
  for (const part of PARTS) platesFor(part);
  return Promise.resolve();
}

/** Draws one First Home frame onto the 160×100 stage; returns false if no 2D canvas is available. */
export function drawOriginBackdrop(ctx: Ctx, part: DayPart, t: number): boolean {
  if (!ctx) return false;
  const u = mod(t, ORIGIN_LOOP_MS) / ORIGIN_LOOP_MS;
  renderFrame(ctx, part, u);
  return true;
}
