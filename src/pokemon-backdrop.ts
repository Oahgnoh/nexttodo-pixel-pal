/**
 * Poke World's home meadow (160×100), drawn procedurally for all six day parts.
 * Keeps the original composition — banded sky, sun/moon, drifting clouds, one rolling ridge,
 * flowers and the central straw mat — and adds depth, craft and small signs of life.
 * `t` is elapsed milliseconds from the shared stage clock; 0 freezes the ambient motion.
 */
import type { DayPart } from "./core";

type Ctx = CanvasRenderingContext2D;

interface Pal {
  sky: [string, string, string, string, string, string];
  sun: string;
  sunHi: string;
  glow: string;
  cloud: string;
  cloudShade: string;
  farHill: string;
  hill: string;
  hillHi: string;
  hillShade: string;
  ground: string;
  groundHi: string;
  groundLo: string;
  gdark: string;
  tuft: string;
  tuftHi: string;
  blade: string;
  bladeHi: string;
  mat: string;
  matEdge: string;
  matHi: string;
  matTassel: string;
  f1: string;
  f2: string;
  daisy: string;
  stem: string;
  stone: string;
  stoneHi: string;
  moon: string;
}

const PAL: Record<DayPart, Pal> = {
  dawn: {
    sky: ["#8FB2D8", "#A8C8E3", "#C5DCEA", "#E4E4DB", "#F4E1C7", "#F9D8B0"],
    sun: "#FFD98A", sunHi: "#FFF1C4", glow: "#FFE3A6",
    cloud: "#FFF6EA", cloudShade: "#F0D5CE",
    farHill: "#C2D9CB", hill: "#A8D0AC", hillHi: "#DBEECB", hillShade: "#8FBF98",
    ground: "#97CB8A", groundHi: "#A7D696", groundLo: "#86BD7C", gdark: "#79AE72",
    tuft: "#6FA468", tuftHi: "#A6D390", blade: "#5E9860", bladeHi: "#8FC37F",
    mat: "#F4E0B6", matEdge: "#D7B780", matHi: "#FFF2D2", matTassel: "#C39A62",
    f1: "#F3A0B2", f2: "#F9D96C", daisy: "#FFF8EA", stem: "#6FA468",
    stone: "#AEB5A6", stoneHi: "#D6D7C6", moon: "#F4E9B8"
  },
  morning: {
    sky: ["#6FBCE8", "#8BCDEF", "#A9DDF4", "#C5E9F6", "#DEF1EF", "#EEF4E2"],
    sun: "#FFD95E", sunHi: "#FFF1B0", glow: "#FFE9A0",
    cloud: "#FFFFFF", cloudShade: "#D3E7F3",
    farHill: "#C3E3C9", hill: "#A7D8AB", hillHi: "#DBEFC4", hillShade: "#8DC497",
    ground: "#8FCD80", groundHi: "#A0D88F", groundLo: "#7FBE73", gdark: "#73B269",
    tuft: "#67A35F", tuftHi: "#9CD08A", blade: "#55945A", bladeHi: "#84BD76",
    mat: "#F3DEAE", matEdge: "#D4B276", matHi: "#FFF0CC", matTassel: "#C59A5E",
    f1: "#F593AC", f2: "#FAD35A", daisy: "#FFF9EA", stem: "#67A35F",
    stone: "#AFB5A2", stoneHi: "#D9DAC6", moon: "#F4E9B8"
  },
  afternoon: {
    sky: ["#54A6DC", "#74BCE7", "#9AD3EF", "#C0E5F3", "#E1F1EA", "#F2F5DC"],
    sun: "#FFE07A", sunHi: "#FFF4B8", glow: "#FFEFA6",
    cloud: "#FFFFFF", cloudShade: "#CBE4F2",
    farHill: "#BADFBE", hill: "#9CD39F", hillHi: "#D9F0BC", hillShade: "#85BF8F",
    ground: "#8CCB77", groundHi: "#9FD989", groundLo: "#7BBB68", gdark: "#6EAD61",
    tuft: "#62A258", tuftHi: "#99CF82", blade: "#50904F", bladeHi: "#80BC6D",
    mat: "#F5DFA6", matEdge: "#D6B26E", matHi: "#FFF3C8", matTassel: "#C79750",
    f1: "#F58CA6", f2: "#FFD24E", daisy: "#FFF9E6", stem: "#62A258",
    stone: "#B6B49E", stoneHi: "#E0DCC2", moon: "#F4E9B8"
  },
  dusk: {
    sky: ["#7D79B3", "#A489BA", "#C99DAE", "#E3AF96", "#F2C88E", "#FADFA2"],
    sun: "#FF9A4F", sunHi: "#FFD090", glow: "#FFC070",
    cloud: "#FBE3C9", cloudShade: "#DDAE9E",
    farHill: "#C9B394", hill: "#B3A271", hillHi: "#F1D08A", hillShade: "#9A8C60",
    ground: "#9BB172", groundHi: "#A9BE7C", groundLo: "#8DA366", gdark: "#81965D",
    tuft: "#77894F", tuftHi: "#B6C27F", blade: "#667A47", bladeHi: "#9DAA64",
    mat: "#EECB97", matEdge: "#C9A06A", matHi: "#FFE4B5", matTassel: "#B8895A",
    f1: "#EB8C86", f2: "#F7BD57", daisy: "#FBE7C6", stem: "#77894F",
    stone: "#A99A82", stoneHi: "#D8C7A4", moon: "#F4E9B8"
  },
  twilight: {
    sky: ["#3C4A78", "#55608E", "#75719B", "#9B80A5", "#BE98A8", "#DDAD9E"],
    sun: "#FF8D48", sunHi: "#FFC080", glow: "#FFAA68",
    cloud: "#9AA2C0", cloudShade: "#6B7396",
    farHill: "#7B82A2", hill: "#61758D", hillHi: "#C99A8A", hillShade: "#4F6379",
    ground: "#5E7C72", groundHi: "#6B897C", groundLo: "#527064", gdark: "#48655D",
    tuft: "#42605A", tuftHi: "#7E9C8F", blade: "#39544F", bladeHi: "#6E8C7E",
    mat: "#A58E79", matEdge: "#7E6958", matHi: "#C4AC94", matTassel: "#6F5A4A",
    f1: "#B47F90", f2: "#C9A76D", daisy: "#C7C9D6", stem: "#42605A",
    stone: "#7B7C80", stoneHi: "#A9A7AA", moon: "#F4E9B8"
  },
  night: {
    sky: ["#0F1935", "#172542", "#203253", "#2A4265", "#345176", "#3E5E7E"],
    sun: "#F4E9B8", sunHi: "#FFF8DC", glow: "#F4E9B8",
    cloud: "#40567C", cloudShade: "#2C3E5E",
    farHill: "#223A52", hill: "#2C4B5F", hillHi: "#4A7080", hillShade: "#233E50",
    ground: "#35574F", groundHi: "#3F6358", groundLo: "#2E4F47", gdark: "#28453E",
    tuft: "#2B5147", tuftHi: "#547B6A", blade: "#25453F", bladeHi: "#4A6E61",
    mat: "#6E5B48", matEdge: "#544434", matHi: "#857057", matTassel: "#483A2C",
    f1: "#8A5A78", f2: "#B59B52", daisy: "#B9C7DA", stem: "#2B5147",
    stone: "#4D5B5E", stoneHi: "#7A8A88", moon: "#FFF3C4"
  }
};

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

function hexToRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
function mix(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return "#" + ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function hash(x: number, y: number): number {
  const v = Math.imul(x + 17, 374761393) + Math.imul(y + 31, 668265263);
  return ((v ^ (v >>> 13)) >>> 0) % 1000 / 1000;
}

function disc(ctx: Ctx, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  const rr = r + 0.35;
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    const w = Math.floor(Math.sqrt(Math.max(0, rr * rr - dy * dy)));
    ctx.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

/* ------------------------------------------------------------------ sky */

function drawSky(ctx: Ctx, pal: Pal): void {
  const bands = pal.sky;
  const N = bands.length;
  for (let y = 0; y <= 62; y++) {
    const p = (y / 52) * (N - 1);
    const i = Math.max(0, Math.min(N - 2, Math.floor(p)));
    const frac = Math.max(0, Math.min(1, p - i));
    const cut = Math.max(0, Math.min(1, (frac - 0.58) / 0.42));
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, y, 160, 1);
    if (cut > 0) {
      ctx.fillStyle = bands[i + 1];
      for (let x = 0; x < 160; x++) {
        if ((BAYER4[y & 3][x & 3] + 0.5) / 16 < cut) ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

const STARS: [number, number][] = [
  [9, 6], [23, 15], [36, 5], [47, 21], [61, 9], [73, 25], [84, 13], [96, 5],
  [107, 21], [119, 11], [8, 27], [21, 37], [43, 32], [57, 39], [70, 34], [88, 36],
  [101, 31], [113, 38], [147, 21], [153, 32], [141, 44], [32, 25], [64, 28], [135, 30],
  [5, 42], [29, 8], [79, 46], [125, 46]
];

function drawStars(ctx: Ctx, part: DayPart, t: number): void {
  const bright = part === "twilight" ? "#F4EED8" : "#FFF6D0";
  const mid = part === "twilight" ? "#CDD6EA" : "#C6D3EA";
  const dim = part === "twilight" ? "#98A6C6" : "#8FA3C7";
  for (let i = 0; i < STARS.length; i++) {
    if (part === "twilight" && i % 2 === 1) continue;
    const [x, y] = STARS[i];
    const tw = (Math.floor(t / 950) + i * 3) % 7;
    ctx.fillStyle = tw === 0 ? bright : tw < 3 ? mid : dim;
    ctx.fillRect(x, y, 1, 1);
    if (tw === 0 && i % 6 === 0) {
      // A little cross glint on the brightest stars.
      ctx.fillStyle = rgba(bright, 0.55);
      ctx.fillRect(x - 1, y, 1, 1);
      ctx.fillRect(x + 1, y, 1, 1);
      ctx.fillRect(x, y - 1, 1, 1);
      ctx.fillRect(x, y + 1, 1, 1);
    }
  }
}

const SUN_AT: Record<Exclude<DayPart, "night">, [number, number]> = {
  dawn: [118, 20],
  morning: [128, 4],
  afternoon: [132, 4],
  dusk: [126, 26],
  twilight: [126, 47]
};

function drawSun(ctx: Ctx, cx: number, cy: number, pal: Pal, low: boolean): void {
  disc(ctx, cx + 5, cy + 5, 11, rgba(pal.glow, low ? 0.12 : 0.1));
  disc(ctx, cx + 5, cy + 5, 9, rgba(pal.glow, low ? 0.16 : 0.14));
  disc(ctx, cx + 5, cy + 5, 7, rgba(pal.glow, 0.2));
  disc(ctx, cx + 5, cy + 5, 5, pal.sun);
  ctx.fillStyle = pal.sunHi;
  ctx.fillRect(cx + 2, cy + 2, 3, 1);
  ctx.fillRect(cx + 1, cy + 3, 2, 1);
  if (!low) {
    ctx.fillStyle = pal.sun;
    ctx.fillRect(cx + 5, cy - 2, 1, 2);
    ctx.fillRect(cx + 5, cy + 11, 1, 2);
    ctx.fillRect(cx - 2, cy + 5, 2, 1);
    ctx.fillRect(cx + 11, cy + 5, 2, 1);
    ctx.fillStyle = pal.sunHi;
    ctx.fillRect(cx - 1, cy - 1, 1, 1);
    ctx.fillRect(cx + 10, cy - 1, 1, 1);
  }
}

function drawMoon(ctx: Ctx, col: string): void {
  const lx = 128;
  const ty = 4;
  disc(ctx, lx + 6, ty + 6, 11, rgba(col, 0.07));
  disc(ctx, lx + 6, ty + 6, 9, rgba(col, 0.1));
  ctx.fillStyle = col;
  for (let y = 0; y < 13; y++) {
    for (let x = 0; x < 13; x++) {
      const dx = x - 6;
      const dy = y - 6;
      const dx2 = x - 4;
      const dy2 = y - 5;
      if (dx * dx + dy * dy <= 36 && dx2 * dx2 + dy2 * dy2 > 22) ctx.fillRect(lx + x, ty + y, 1, 1);
    }
  }
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.fillRect(lx + 2, ty + 6, 1, 2);
  ctx.fillRect(lx + 4, ty + 3, 1, 1);
}

interface CloudGrid {
  w: number;
  h: number;
  cells: Uint8Array;
}
const CLOUD_SMALL: CloudGrid = makeCloud(20, 10, [[5, 6, 3.2], [9.5, 5, 4.2], [14, 6, 3.2]], [3, 17, 6, 2]);
const CLOUD_BIG: CloudGrid = makeCloud(32, 12, [[7, 7, 4.2], [13.5, 5.5, 5.6], [20.5, 6.5, 4.6], [25.5, 7.5, 2.8]], [4, 27, 8, 3]);

function makeCloud(w: number, h: number, circles: [number, number, number][], base: [number, number, number, number]): CloudGrid {
  const cells = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let on = x >= base[0] && x <= base[1] && y >= base[2] && y <= base[2] + base[3] - 1;
      for (const [cx, cy, r] of circles) {
        if (!on && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) on = true;
      }
      if (on) cells[y * w + x] = 1;
    }
  }
  return { w, h, cells };
}

function drawCloud(ctx: Ctx, x: number, y: number, big: boolean, pal: Pal, night: boolean): void {
  const g = big ? CLOUD_BIG : CLOUD_SMALL;
  const bx = Math.round(x);
  const by = Math.round(y);
  for (let dy = 0; dy < g.h; dy++) {
    for (let dx = 0; dx < g.w; dx++) {
      if (!g.cells[dy * g.w + dx]) continue;
      // Underside shading: the bottom two rows plus a dithered seam above them.
      let shade = dy >= g.h - 2;
      if (!shade && dy === g.h - 3 && ((dx + dy) & 1) === 0) shade = true;
      ctx.fillStyle = shade ? pal.cloudShade : pal.cloud;
      ctx.fillRect(bx + dx, by + dy, 1, 1);
    }
  }
  if (night) {
    // Moonlit rim on the top puffs.
    ctx.fillStyle = rgba(pal.moon, 0.22);
    for (let dx = 1; dx < g.w - 1; dx++) {
      for (let dy = 0; dy < g.h; dy++) {
        if (g.cells[dy * g.w + dx] && !g.cells[Math.max(0, dy - 1) * g.w + dx]) {
          ctx.fillRect(bx + dx, by + dy, 1, 1);
          break;
        }
      }
    }
  }
}

const CLOUDS: Record<DayPart, [number, number, number][]> = {
  dawn: [[10, 15, 0], [96, 27, 1], [148, 6, 0]],
  morning: [[8, 14, 0], [86, 25, 1], [141, 9, 0]],
  afternoon: [[10, 12, 0], [82, 24, 1], [144, 7, 0]],
  dusk: [[6, 14, 0], [70, 23, 1], [140, 10, 0]],
  twilight: [[14, 12, 0], [92, 25, 0], [146, 8, 0]],
  night: [[16, 14, 0], [88, 27, 1], [146, 8, 0]]
};

function drawClouds(ctx: Ctx, part: DayPart, t: number, pal: Pal): void {
  const drift = (t * 0.002) % 200;
  for (const [x0, y0, big] of CLOUDS[part]) {
    drawCloud(ctx, ((x0 + drift) % 200) - 30, y0, !!big, pal, part === "night");
  }
  // Thin warm/cool streaks near the horizon, like the original dusk streaks.
  if (part === "dawn" || part === "dusk") {
    ctx.fillStyle = part === "dawn" ? "rgba(255,196,168,.32)" : "rgba(255,188,128,.35)";
    ctx.fillRect(18, 38, 28, 1);
    ctx.fillRect(34, 40, 22, 1);
    ctx.fillRect(60, 37, 16, 1);
    ctx.fillRect(112, 39, 30, 1);
    ctx.fillRect(132, 41, 16, 1);
  } else if (part === "morning") {
    ctx.fillStyle = "rgba(255,255,255,.42)";
    ctx.fillRect(30, 10, 24, 1);
    ctx.fillRect(40, 12, 12, 1);
    ctx.fillRect(104, 20, 26, 1);
    ctx.fillRect(114, 22, 12, 1);
  } else if (part === "twilight") {
    ctx.fillStyle = "rgba(255,190,150,.28)";
    ctx.fillRect(14, 40, 30, 1);
    ctx.fillRect(70, 42, 24, 1);
    ctx.fillRect(108, 43, 26, 1);
  }
}

function drawBird(ctx: Ctx, x: number, y: number, phase: number, col: string): void {
  ctx.fillStyle = col;
  if (phase === 0) {
    ctx.fillRect(x, y + 1, 1, 1);
    ctx.fillRect(x + 1, y, 1, 1);
    ctx.fillRect(x + 2, y + 1, 1, 1);
    ctx.fillRect(x + 3, y, 1, 1);
    ctx.fillRect(x + 4, y + 1, 1, 1);
  } else {
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x + 1, y + 1, 1, 1);
    ctx.fillRect(x + 2, y, 1, 1);
    ctx.fillRect(x + 3, y + 1, 1, 1);
    ctx.fillRect(x + 4, y, 1, 1);
  }
}

function drawSkyLife(ctx: Ctx, part: DayPart, t: number): void {
  const flap = Math.floor(t / 360) % 2;
  if (part === "morning" || part === "afternoon") {
    const col = part === "morning" ? "rgba(70,100,120,.62)" : "rgba(54,92,112,.55)";
    const bx = part === "morning" ? 60 + Math.round((t * 0.004) % 60) : 104 - Math.round((t * 0.003) % 40);
    drawBird(ctx, bx, part === "morning" ? 15 : 18, flap, col);
    drawBird(ctx, bx + 9, part === "morning" ? 19 : 22, 1 - flap, col);
    if (part === "morning") drawBird(ctx, bx - 13, 22, flap, rgba("#46707A", 0.4));
  } else if (part === "dawn") {
    drawBird(ctx, 70, 10, flap, "rgba(110,120,150,.45)");
  }
}

/* ---------------------------------------------------------------- hills */

function hillNear(x: number): number {
  // Same gentle ridge as the original meadow.
  return Math.round(52 + 4 * Math.sin(x / 17) + 2 * Math.sin(x / 6 + 1));
}
function hillFar(x: number): number {
  return Math.round(44.5 + 3.2 * Math.sin(x / 22 + 2.1) + 1.4 * Math.sin(x / 8.3 + 0.4));
}

function drawHills(ctx: Ctx, part: DayPart, pal: Pal): void {
  // Distant hazy ridge, a first step of depth behind the familiar one.
  ctx.fillStyle = pal.farHill;
  for (let x = 0; x < 160; x++) {
    const h = hillFar(x);
    ctx.fillRect(x, h, 1, 63 - h);
  }
  // Tiny far tree line dotted along parts of the distant ridge.
  ctx.fillStyle = mix(pal.farHill, pal.hill, 0.55);
  for (const cx of [30, 33, 37, 102, 106, 110, 114, 148]) {
    const h = hillFar(cx);
    ctx.fillRect(cx, h - 2, 1, 2);
    ctx.fillRect(cx - 1, h - 1, 3, 1);
  }

  // The original rolling ridge, kept exactly.
  ctx.fillStyle = pal.hill;
  for (let x = 0; x < 160; x++) {
    const h = hillNear(x);
    ctx.fillRect(x, h, 1, 63 - h);
  }
  // Lower shade towards the foot of the hill.
  ctx.fillStyle = pal.hillShade;
  for (let x = 0; x < 160; x++) {
    const h = hillNear(x);
    for (let y = 58; y <= 62; y++) {
      if ((BAYER4[y & 3][x & 3] + 0.5) / 16 < (y - 57) / 6) ctx.fillRect(x, y, 1, 1);
    }
    ctx.fillRect(x, Math.max(h, 60), 1, 63 - Math.max(h, 60));
  }
  // Sun / moon rim along the crest.
  for (let x = 0; x < 160; x++) {
    if (part === "twilight" && x < 96) continue;
    ctx.fillStyle = part === "dusk" || part === "twilight" ? pal.hillHi : part === "night" ? pal.hillHi : pal.hillHi;
    ctx.fillRect(x, hillNear(x), 1, 1);
  }
  // Faint contour dapples on the sunlit slopes.
  ctx.fillStyle = rgba(pal.hillHi, part === "night" ? 0.35 : 0.55);
  for (let x = 12; x < 160; x += 1) {
    if (x % 5 > 1) continue;
    const y = hillNear(x) + 3 + ((x * 7) % 3);
    if (y < 58) ctx.fillRect(x, y, 1, 1);
  }

  // Trees and bushes rooted on the ridge.
  drawTree(ctx, 17, 59, 7, pal);
  drawTree(ctx, 144, 58, 5, pal);
  drawBush(ctx, 37, 59, 4, pal);
  drawBush(ctx, 123, 58, 3, pal);
  if (part === "dusk" || part === "twilight") {
    // Late light catches the sun-side of the left tree.
    ctx.fillStyle = rgba("#FFD08A", part === "dusk" ? 0.35 : 0.2);
    ctx.fillRect(21, 42, 1, 3);
    ctx.fillRect(22, 45, 1, 2);
  }
}

function leafColors(pal: Pal): { leaf: string; dark: string; light: string; trunk: string; trunkDark: string } {
  const leaf = mix(pal.tuft, pal.gdark, 0.45);
  return {
    leaf,
    dark: mix(leaf, "#1D3A2E", 0.36),
    light: mix(leaf, pal.cloud, 0.42),
    trunk: mix(pal.matEdge, pal.gdark, 0.4),
    trunkDark: mix(pal.matEdge, "#33261C", 0.46)
  };
}

function drawTree(ctx: Ctx, x: number, baseY: number, s: number, pal: Pal): void {
  const c = leafColors(pal);
  const th = s + 1;
  ctx.fillStyle = c.trunk;
  ctx.fillRect(x - 1, baseY - th, 2, th);
  ctx.fillStyle = c.trunkDark;
  ctx.fillRect(x, baseY - th, 1, th);
  const cy = baseY - th - s + 2;
  disc(ctx, x, cy, s, c.dark);
  disc(ctx, x - 1, cy - 1, s - 1, c.leaf);
  disc(ctx, x - Math.round(s * 0.35), cy - Math.round(s * 0.35), Math.max(1, Math.round(s * 0.42)), c.light);
  // A small side clump keeps the silhouette from reading as a perfect ball.
  disc(ctx, x + Math.round(s * 0.72), cy + Math.round(s * 0.42), Math.round(s * 0.58), c.dark);
  disc(ctx, x + Math.round(s * 0.66), cy + Math.round(s * 0.34), Math.round(s * 0.42), c.leaf);
  ctx.fillStyle = c.light;
  ctx.fillRect(x + Math.round(s * 0.5), cy + Math.round(s * 0.05), Math.max(1, Math.round(s * 0.22)), 1);
}

function drawBush(ctx: Ctx, x: number, baseY: number, s: number, pal: Pal): void {
  const c = leafColors(pal);
  disc(ctx, x, baseY - s + 1, s, c.dark);
  disc(ctx, x - 1, baseY - s, s - 1, c.leaf);
  ctx.fillStyle = c.light;
  ctx.fillRect(x - 2, baseY - s - 1, 2, 1);
  ctx.fillRect(x + 1, baseY - s + 1, 1, 1);
}

/* --------------------------------------------------------------- ground */

const FLOWERS: [number, number, number][] = [
  [26, 66, 0], [140, 68, 1], [17, 86, 1], [141, 90, 0], [118, 62, 0],
  [34, 92, 2], [52, 92, 0], [120, 94, 1], [4, 76, 2], [156, 68, 1],
  [96, 95, 2], [42, 70, 2], [128, 80, 1], [70, 93, 1]
];

const TUFTS: [number, number, number][] = [
  [8, 64, 0], [20, 70, 0], [132, 65, 0], [146, 72, 0], [30, 88, 2], [126, 86, 0],
  [10, 80, 0], [152, 62, 1], [24, 78, 1], [40, 66, 0], [118, 74, 0], [124, 94, 2],
  [156, 84, 0], [46, 90, 0], [58, 95, 1], [70, 96, 2], [90, 96, 1], [102, 94, 0],
  [148, 96, 1], [150, 60, 1], [64, 65, 1], [110, 68, 1], [4, 90, 0], [136, 96, 1]
];

function drawPatch(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, color: string): void {
  ctx.fillStyle = color;
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      if (x < 0 || x > 159 || y < 63 || y > 99) continue;
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 0.62 || (d <= 1 && (BAYER4[y & 3][x & 3] + 0.5) / 16 < (1 - d) * 1.7)) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

function drawGround(ctx: Ctx, part: DayPart, pal: Pal): void {
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, 63, 160, 37);

  // Soft mottling gives the lawn terrain without breaking the flat stage.
  drawPatch(ctx, 20, 72, 22, 5, pal.groundHi);
  drawPatch(ctx, 139, 92, 20, 4, pal.groundHi);
  drawPatch(ctx, 134, 68, 22, 4, pal.groundLo);
  drawPatch(ctx, 9, 94, 18, 5, pal.groundLo);
  drawPatch(ctx, 82, 94, 30, 4, pal.groundHi);

  if (part === "afternoon") {
    ctx.fillStyle = "rgba(255,244,180,.18)";
    drawPatch(ctx, 64, 82, 42, 7, "rgba(255,244,180,.18)");
  } else if (part === "night") {
    drawPatch(ctx, 70, 84, 36, 6, "rgba(170,200,235,.10)");
  } else if (part === "dawn") {
    drawPatch(ctx, 76, 66, 60, 3, "rgba(255,246,230,.12)");
  }

  // Irregular dark grass fringe along the horizon (replaces the straight band).
  for (let x = 0; x < 160; x++) {
    const fh = 1 + Math.floor(hash(x, 7) * 3.4);
    ctx.fillStyle = pal.gdark;
    ctx.fillRect(x, 63 - fh, 1, fh + 1);
    if (x % 5 === 2) {
      ctx.fillStyle = pal.tuft;
      ctx.fillRect(x, 62 - fh, 1, 2);
    }
  }
  // A thin light catch on the top of the fringe.
  ctx.fillStyle = rgba(pal.tuftHi, part === "night" ? 0.28 : 0.5);
  for (let x = 1; x < 160; x += 4) {
    const fh = 1 + Math.floor(hash(x, 7) * 3.4);
    ctx.fillRect(x, 63 - fh, 1, 1);
  }
}

function swayAt(t: number, x: number): number {
  return Math.round(Math.sin(t / 900 + x * 0.31) * 0.7);
}

function drawTufts(ctx: Ctx, t: number, pal: Pal): void {
  for (const [tx, ty, kind] of TUFTS) {
    const s = swayAt(t, tx);
    if (kind === 0) {
      ctx.fillStyle = pal.tuft;
      ctx.fillRect(tx, ty, 1, 1);
      ctx.fillRect(tx + 1, ty - 1, 1, 2);
      ctx.fillRect(tx + 2, ty, 1, 2);
      ctx.fillStyle = pal.tuftHi;
      ctx.fillRect(tx + 1 + s, ty - 1, 1, 1);
    } else if (kind === 1) {
      ctx.fillStyle = pal.tuft;
      ctx.fillRect(tx, ty, 1, 1);
      ctx.fillRect(tx + 1, ty - 1, 1, 2);
      ctx.fillStyle = pal.tuftHi;
      ctx.fillRect(tx + 1 + s, ty - 1, 1, 1);
    } else {
      ctx.fillStyle = pal.gdark;
      ctx.fillRect(tx - 2, ty - 2, 1, 4);
      ctx.fillRect(tx + 2, ty - 2, 1, 4);
      ctx.fillStyle = pal.tuft;
      ctx.fillRect(tx - 1, ty - 2, 1, 3);
      ctx.fillRect(tx + 1, ty - 2, 1, 3);
      ctx.fillRect(tx, ty - 4, 1, 5);
      ctx.fillStyle = pal.tuftHi;
      ctx.fillRect(tx + s, ty - 4, 1, 2);
      ctx.fillStyle = pal.tuft;
      ctx.fillRect(tx - 2 + s, ty - 2, 1, 1);
      ctx.fillRect(tx + 2 + s, ty - 2, 1, 1);
    }
  }
}

function drawFlowers(ctx: Ctx, t: number, pal: Pal, night: boolean): void {
  for (const [fx, fy, ci] of FLOWERS) {
    const s = swayAt(t, fx);
    const petal = ci === 0 ? pal.f1 : ci === 1 ? pal.f2 : pal.daisy;
    ctx.fillStyle = pal.stem;
    ctx.fillRect(fx + 1 + s, fy + 1, 1, 4);
    ctx.fillRect(fx + (s >= 0 ? 0 : 2), fy + 3, 1, 1);
    ctx.fillRect(fx + 2, fy + 2, 1, 1);
    ctx.fillStyle = petal;
    ctx.fillRect(fx + s, fy, 3, 1);
    ctx.fillRect(fx + 1 + s, fy - 1, 1, 3);
    if (ci === 2) {
      // Daisies get two tiny side petals so they read at 160px.
      ctx.fillRect(fx - 1 + s, fy - 1, 1, 1);
      ctx.fillRect(fx + 3 + s, fy - 1, 1, 1);
    }
    ctx.fillStyle = "#FFF3D0";
    ctx.fillRect(fx + 1 + s, fy, 1, 1);
    if (night) {
      ctx.fillStyle = rgba(petal, 0.25);
      ctx.fillRect(fx + s, fy - 2, 3, 1);
    }
  }
}

function drawStone(ctx: Ctx, x: number, y: number, w: number, pal: Pal): void {
  ctx.fillStyle = rgba("#1E3226", 0.18);
  ctx.fillRect(x, y + 2, w + 1, 1);
  ctx.fillStyle = pal.stone;
  ctx.fillRect(x + 1, y, w - 2, 1);
  ctx.fillRect(x, y + 1, w, 2);
  ctx.fillStyle = pal.stoneHi;
  ctx.fillRect(x + 1, y, Math.max(1, w - 3), 1);
  ctx.fillStyle = rgba("#1E3226", 0.24);
  ctx.fillRect(x + w - 1, y + 1, 1, 2);
}

function drawMushroom(ctx: Ctx, x: number, y: number, night: boolean): void {
  const cap = night ? "#8E4E55" : "#D8695C";
  ctx.fillStyle = rgba("#1E3226", 0.2);
  ctx.fillRect(x - 2, y + 4, 7, 1);
  ctx.fillStyle = night ? "#B6B3A0" : "#F7EBD2";
  ctx.fillRect(x, y + 1, 2, 4);
  ctx.fillStyle = cap;
  ctx.fillRect(x - 3, y, 7, 1);
  ctx.fillRect(x - 4, y + 1, 9, 1);
  ctx.fillRect(x - 3, y + 2, 7, 1);
  ctx.fillStyle = "#FBE9CF";
  ctx.fillRect(x - 2, y, 1, 1);
  ctx.fillRect(x + 1, y + 1, 1, 1);
  ctx.fillRect(x + 3, y + 2, 1, 1);
  ctx.fillRect(x - 3, y + 2, 1, 1);
}

function drawBlade(ctx: Ctx, bx: number, by: number, h: number, lean: number, color: string): void {
  ctx.fillStyle = color;
  for (let i = 0; i < h; i++) {
    const k = i / Math.max(1, h - 1);
    const x = Math.round(bx + lean * k * k * 2.2);
    ctx.fillRect(x, by - i, i < h * 0.55 ? 2 : 1, 1);
  }
}

function drawTallGrass(ctx: Ctx, part: DayPart, t: number, pal: Pal): void {
  const s1 = swayAt(t, 7);
  const s2 = swayAt(t, 153);
  // Back row (dark), then front highlights.
  drawBlade(ctx, 4, 99, 10, -1, pal.blade);
  drawBlade(ctx, 9, 99, 12, 0, pal.blade);
  drawBlade(ctx, 13, 99, 8, 1, pal.blade);
  drawBlade(ctx, 151, 99, 12, 0, pal.blade);
  drawBlade(ctx, 156, 99, 9, 1, pal.blade);
  drawBlade(ctx, 147, 99, 7, -1, pal.blade);

  drawBlade(ctx, 1 + s1, 99, 7, -1, pal.bladeHi);
  drawBlade(ctx, 7 + s1, 99, 11, 0, pal.bladeHi);
  drawBlade(ctx, 11 + s1, 99, 6, 1, pal.bladeHi);
  drawBlade(ctx, 154 + s2, 99, 10, 1, pal.bladeHi);
  drawBlade(ctx, 158 + s2, 99, 7, 1, pal.bladeHi);
  drawBlade(ctx, 149 + s2, 99, 8, -1, pal.bladeHi);

  // A couple of tiny seed heads catch the light.
  ctx.fillStyle = part === "night" ? rgba("#B9C7DA", 0.5) : pal.daisy;
  ctx.fillRect(7 + s1, 88, 1, 1);
  ctx.fillRect(154 + s2, 89, 1, 1);
  if (part === "dusk" || part === "twilight") {
    ctx.fillStyle = rgba("#FFD08A", 0.4);
    ctx.fillRect(7 + s1, 88, 1, 1);
    ctx.fillRect(4, 89, 1, 1);
  }
}

function drawMat(ctx: Ctx, part: DayPart, pal: Pal): void {
  // Ground shadow under the mat.
  ctx.fillStyle = rgba("#1E3226", part === "night" ? 0.26 : 0.16);
  ctx.fillRect(46, 86, 69, 2);
  ctx.fillRect(50, 88, 61, 1);
  ctx.fillRect(56, 89, 48, 1);

  // Side tassels.
  ctx.fillStyle = pal.matTassel;
  for (const y of [78, 80, 82, 84]) {
    ctx.fillRect(45, y, 2, 1);
    ctx.fillRect(113, y, 2, 1);
  }
  ctx.fillRect(46, 77, 1, 1);
  ctx.fillRect(46, 85, 1, 1);
  ctx.fillRect(113, 77, 1, 1);
  ctx.fillRect(113, 85, 1, 1);

  // Mat body.
  ctx.fillStyle = pal.matEdge;
  ctx.fillRect(48, 76, 64, 10);
  ctx.fillRect(49, 75, 62, 1);
  ctx.fillStyle = pal.mat;
  ctx.fillRect(49, 77, 62, 8);

  // Top light and woven braided border.
  ctx.fillStyle = pal.matHi;
  ctx.fillRect(51, 77, 58, 1);
  ctx.fillStyle = pal.matEdge;
  for (let x = 52; x < 108; x += 4) ctx.fillRect(x, 77, 2, 1);
  ctx.fillStyle = pal.matHi;
  for (let x = 54; x < 110; x += 4) ctx.fillRect(x, 84, 2, 1);

  // Weave ticks across the mat surface.
  ctx.fillStyle = pal.matEdge;
  for (let x = 53; x < 108; x += 7) ctx.fillRect(x, 79, 2, 1);
  for (let x = 57; x < 108; x += 7) ctx.fillRect(x, 82, 2, 1);
  ctx.fillStyle = pal.matHi;
  ctx.fillRect(52, 80, 4, 1);
  ctx.fillRect(104, 80, 4, 1);
  ctx.fillRect(52, 83, 3, 1);
  ctx.fillRect(105, 83, 3, 1);

  if (part === "night") {
    ctx.fillStyle = "rgba(200,220,240,.14)";
    ctx.fillRect(49, 77, 62, 1);
  } else if (part === "afternoon") {
    ctx.fillStyle = "rgba(255,244,190,.28)";
    ctx.fillRect(52, 78, 22, 2);
  } else if (part === "morning") {
    ctx.fillStyle = "rgba(255,248,214,.22)";
    ctx.fillRect(56, 79, 20, 2);
  } else if (part === "twilight") {
    ctx.fillStyle = "rgba(255,214,138,.22)";
    ctx.fillRect(54, 79, 22, 2);
  }
}

/* ------------------------------------------------------------- ambience */

function glow(ctx: Ctx, x: number, y: number, core: string, halo: string, a: number): void {
  ctx.fillStyle = rgba(halo, a * 0.5);
  ctx.fillRect(x - 1, y, 1, 1);
  ctx.fillRect(x + 1, y, 1, 1);
  ctx.fillRect(x, y - 1, 1, 1);
  ctx.fillRect(x, y + 1, 1, 1);
  ctx.fillStyle = rgba(halo, a);
  ctx.fillRect(x - 2, y, 1, 1);
  ctx.fillRect(x + 2, y, 1, 1);
  ctx.fillRect(x, y - 2, 1, 1);
  ctx.fillRect(x, y + 2, 1, 1);
  ctx.fillStyle = core;
  ctx.fillRect(x, y, 1, 1);
}

function drawButterfly(ctx: Ctx, x: number, y: number, t: number, col: string, col2: string): void {
  const open = Math.floor(t / 230) % 2 === 0;
  ctx.fillStyle = col;
  if (open) {
    ctx.fillRect(x - 2, y - 1, 2, 2);
    ctx.fillRect(x + 1, y - 1, 2, 2);
    ctx.fillStyle = col2;
    ctx.fillRect(x - 2, y, 1, 1);
    ctx.fillRect(x + 2, y, 1, 1);
  } else {
    ctx.fillRect(x - 2, y - 2, 1, 2);
    ctx.fillRect(x + 2, y - 2, 1, 2);
    ctx.fillRect(x - 1, y - 1, 1, 1);
    ctx.fillRect(x + 1, y - 1, 1, 1);
  }
  ctx.fillStyle = "#5B4636";
  ctx.fillRect(x, y - 1, 1, 3);
}

function drawAmbient(ctx: Ctx, part: DayPart, t: number): void {
  if (part === "dawn") {
    // Thin mist drifting along the foot of the hill.
    ctx.fillStyle = "rgba(255,246,232,.22)";
    ctx.fillRect(16 + Math.round(Math.sin(t / 2600) * 4), 56, 30, 1);
    ctx.fillRect(66 + Math.round(Math.cos(t / 3000) * 3), 55, 22, 1);
    ctx.fillRect(104 + Math.round(Math.sin(t / 2800) * 4), 57, 32, 1);
    ctx.fillStyle = "rgba(255,246,232,.12)";
    ctx.fillRect(24, 58, 22, 1);
    ctx.fillRect(70, 57, 18, 1);
    ctx.fillRect(110, 59, 22, 1);

    // Dew glints on grass tips and flower petals.
    const tw = (Math.floor(t / 800) % 2) === 0;
    const dew: [number, number][] = [[21, 69], [27, 65], [133, 64], [147, 71], [119, 61], [31, 86], [141, 67], [91, 95]];
    for (let i = 0; i < dew.length; i++) {
      if (i % 2 === 1 && !tw) continue;
      ctx.fillStyle = "#FFFDF2";
      ctx.fillRect(dew[i][0], dew[i][1] - 1, 1, 1);
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(dew[i][0] + 1, dew[i][1] - 2, 1, 1);
    }
    // Warm glints where the low sun touches the near ridge.
    ctx.fillStyle = "rgba(255,226,170,.5)";
    for (let x = 104; x <= 128; x += 2) ctx.fillRect(x, hillNear(x), 1, 1);
  } else if (part === "morning") {
    // Drifting petals and floating seed fluff.
    const petals: [number, number, number][] = [[44, 46, 0], [104, 52, 2], [134, 60, 4], [22, 56, 1]];
    for (const [x0, y0, ph] of petals) {
      const x = Math.round(x0 + Math.sin(t / 1500 + ph) * 10);
      const y = Math.round(y0 + Math.sin(t / 1100 + ph * 2) * 4);
      ctx.fillStyle = ph % 2 === 0 ? "rgba(255,236,240,.9)" : "rgba(255,250,226,.85)";
      ctx.fillRect(x, y, 2, 1);
    }
    const fl = Math.round(52 + Math.sin(t / 1300) * 14);
    ctx.fillStyle = "rgba(255,252,236,.65)";
    ctx.fillRect(fl, 42 + Math.round(Math.cos(t / 1700) * 4), 1, 1);
    ctx.fillRect(fl + 1, 43 + Math.round(Math.cos(t / 1700) * 4), 1, 1);
    // Dew glint.
    ctx.fillStyle = "#FFFDF2";
    ctx.fillRect(21, 68, 1, 1);
    ctx.fillRect(141, 67, 1, 1);
  } else if (part === "afternoon") {
    // Two butterflies fluttering around the flowers.
    const bx = 34 + Math.round(Math.sin(t / 1300) * 7);
    const by = 72 + Math.round(Math.sin(t / 800) * 3);
    drawButterfly(ctx, bx, by, t, "#FFF8E4", "#F7C95A");
    const bx2 = 128 + Math.round(Math.cos(t / 1500) * 6);
    const by2 = 77 + Math.round(Math.sin(t / 950) * 3);
    drawButterfly(ctx, bx2, by2, t + 230, "#FFF4CC", "#F39BAE");

    // Warm dust motes.
    const d1 = Math.round(34 + Math.sin(t / 900) * 8);
    const d2 = Math.round(112 + Math.cos(t / 1100) * 8);
    ctx.fillStyle = "#FFF6D8";
    ctx.fillRect(d1, 38 + Math.round(Math.sin(t / 700) * 2), 1, 1);
    ctx.fillRect(d2, 46 + Math.round(Math.cos(t / 850) * 2), 1, 1);
    ctx.fillStyle = "rgba(255,246,216,.55)";
    ctx.fillRect(d1 + 1, 39 + Math.round(Math.sin(t / 700) * 2), 1, 1);
    ctx.fillRect(d2 - 1, 47 + Math.round(Math.cos(t / 850) * 2), 1, 1);

    // A couple of petals drifting past the mat.
    for (const [x0, y0, ph] of [[62, 70, 0], [112, 64, 2], [18, 72, 4]] as [number, number, number][]) {
      const x = Math.round(x0 + Math.sin(t / 1400 + ph) * 6);
      const y = Math.round(y0 + Math.sin(t / 1000 + ph) * 3);
      ctx.fillStyle = "rgba(255,246,248,.85)";
      ctx.fillRect(x, y, 2, 1);
    }
  } else if (part === "dusk") {
    // Long warm light on the mat and a first early firefly.
    ctx.fillStyle = "rgba(255,205,130,.24)";
    ctx.fillRect(100, 77, 12, 2);
    ctx.fillStyle = "rgba(255,205,130,.16)";
    ctx.fillRect(96, 80, 14, 1);
    glow(ctx, 36 + Math.round(Math.sin(t / 1200) * 5), 70 + Math.round(Math.sin(t / 800) * 3), "#FFE6A0", "#FFC46A", 0.55);
    glow(ctx, 132 + Math.round(Math.cos(t / 1100) * 4), 80 + Math.round(Math.cos(t / 900) * 3), "#FFE6A0", "#FFC46A", 0.35);
    // Warm rim along the far ridge under the setting sun.
    ctx.fillStyle = "rgba(255,196,130,.35)";
    for (let x = 96; x <= 146; x += 1) ctx.fillRect(x, hillNear(x), 1, 1);
  } else if (part === "twilight") {
    // Fireflies blink in and out.
    const flies: [number, number, number][] = [[32, 80, 0], [134, 70, 1.7], [146, 88, 3.1], [18, 65, 4.4], [120, 88, 5.5]];
    for (const [x0, y0, ph] of flies) {
      const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t / 700 + ph));
      const x = Math.round(x0 + Math.sin(t / 1400 + ph) * 4);
      const y = Math.round(y0 + Math.cos(t / 1100 + ph) * 2);
      glow(ctx, x, y, "#FFEAA8", "#FFC86E", a);
    }
  } else if (part === "night") {
    const flies: [number, number, number][] = [[30, 80, 0.6], [132, 72, 2.4], [148, 88, 4.1], [58, 66, 3.2]];
    for (const [x0, y0, ph] of flies) {
      const a = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(t / 800 + ph));
      const x = Math.round(x0 + Math.sin(t / 1500 + ph) * 4);
      const y = Math.round(y0 + Math.cos(t / 1200 + ph) * 2);
      glow(ctx, x, y, "#FFEAA8", "#FFD27A", a);
    }
    // Cool moonlit tips on a few grass blades.
    ctx.fillStyle = "rgba(200,224,244,.55)";
    for (const [x, y] of [[21, 69], [119, 61], [147, 71], [26, 76], [126, 85]] as [number, number][]) {
      ctx.fillRect(x, y - 1, 1, 1);
    }
    // A small glint where moonlight touches the ridge.
    ctx.fillStyle = "rgba(210,232,250,.4)";
    for (let x = 150; x <= 158; x++) ctx.fillRect(x, hillNear(x), 1, 1);
  }
}

/* ------------------------------------------------------------- assemble */

export function drawPokemonMeadow(ctx: Ctx, part: DayPart, t: number): void {
  const pal = PAL[part];
  ctx.imageSmoothingEnabled = false;
  drawSky(ctx, pal);

  if (part === "night" || part === "twilight") drawStars(ctx, part, t);

  if (part === "night") {
    drawMoon(ctx, pal.moon);
  } else {
    const [sx, sy] = SUN_AT[part];
    drawSun(ctx, sx, sy, pal, part === "dusk" || part === "twilight");
  }

  drawClouds(ctx, part, t, pal);
  drawSkyLife(ctx, part, t);

  drawHills(ctx, part, pal);
  drawGround(ctx, part, pal);

  // Ground decoration, back to front.
  drawTufts(ctx, t, pal);
  drawFlowers(ctx, t, pal, part === "night");

  drawStone(ctx, 43, 94, 6, pal);
  drawStone(ctx, 153, 72, 5, pal);
  drawStone(ctx, 3, 83, 4, pal);
  drawMushroom(ctx, 33, 94, part === "night");

  drawMat(ctx, part, pal);
  drawTallGrass(ctx, part, t, pal);

  drawAmbient(ctx, part, t);
}
