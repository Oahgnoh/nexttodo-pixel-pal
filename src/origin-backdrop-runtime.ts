/**
 * The First Home: sky, travelling clouds and an opaque kettle house on the creek.
 * The house and banks occlude the birds; insects stay on the edges of the landing.
 * Every motion completes a whole number of cycles in one 48-second loop, so the scene
 * wraps without a jump. `t` is elapsed milliseconds; 0 is the calm frame used for
 * reduced motion.
 */
import type { DayPart } from "./core";
import { ORIGIN_CLOUD_STRIPS, ORIGIN_PLATES, ORIGIN_SKIES, ORIGIN_STARS } from "./origin-backdrop";

export const ORIGIN_LOOP_MS = 48000;

const TAU = Math.PI * 2;
const STAGE_W = 160;

interface StageArt {
  sky: HTMLImageElement;
  plate: HTMLImageElement;
  clouds: HTMLImageElement;
}

const STAGE: Partial<Record<DayPart, StageArt>> = {};
const STAGE_LOADING: Partial<Record<DayPart, Promise<StageArt>>> = {};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

function ready(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return !!img && img.complete && img.naturalWidth > 0;
}

function loadPart(part: DayPart): Promise<StageArt> {
  return Promise.all([
    loadImage(ORIGIN_SKIES[part]),
    loadImage(ORIGIN_PLATES[part]),
    loadImage(ORIGIN_CLOUD_STRIPS[part])
  ]).then(([sky, plate, clouds]) => {
    const art: StageArt = { sky, plate, clouds };
    STAGE[part] = art;
    return art;
  });
}

/** Decode all six creek scenes alongside the other world art. */
export function preloadOriginBackdrop(): Promise<void> {
  const jobs: Promise<StageArt>[] = [];
  for (const part of Object.keys(ORIGIN_PLATES) as DayPart[]) {
    let job = STAGE_LOADING[part];
    if (!job) {
      job = loadPart(part);
      STAGE_LOADING[part] = job;
    }
    jobs.push(job);
  }
  return Promise.all(jobs).then(() => undefined);
}

// ---------------------------------------------------------------------------
// Stars (twilight / night)

const STAR_COLORS = {
  twilight: { arm: "#D9C8E6", center: "#FFF0D4", dots: ["#C0B2DC", "#9388BF"] },
  night: { arm: "#D9D9F2", center: "#FFF7DE", dots: ["#B4C2E8", "#7F94C2"] }
} as const;

function drawStars(ctx: CanvasRenderingContext2D, part: DayPart, u: number) {
  if (part !== "twilight" && part !== "night") return;
  const colors = STAR_COLORS[part];
  ctx.save();
  for (const star of ORIGIN_STARS) {
    if (star.part !== part) continue;
    const cycles = 3 + ((star.x * 3 + star.y * 5) % 5) * 2;
    const phase = ((star.x * 7 + star.y * 11) % 24) / 24;
    const alpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(TAU * (u * cycles + phase)));
    ctx.globalAlpha = alpha;
    if (star.cross) {
      ctx.fillStyle = colors.arm;
      ctx.fillRect(star.x - 1, star.y, 1, 1);
      ctx.fillRect(star.x + 1, star.y, 1, 1);
      ctx.fillRect(star.x, star.y - 1, 1, 1);
      ctx.fillRect(star.x, star.y + 1, 1, 1);
      ctx.fillStyle = colors.center;
      ctx.fillRect(star.x, star.y, 1, 1);
    } else {
      ctx.fillStyle = colors.dots[(star.x + star.y) & 1];
      ctx.fillRect(star.x, star.y, 1, 1);
    }
  }
  ctx.restore();
}

/** A single slow meteor crosses the upper sky once per loop on starry parts. */
function drawMeteor(ctx: CanvasRenderingContext2D, u: number) {
  const start = 0.52;
  const span = 0.07;
  if (u <= start || u >= start + span) return;
  const p = (u - start) / span;
  const hx = 26 + p * 46;
  const hy = 3 + p * 15;
  ctx.save();
  for (let i = 0; i < 7; i++) {
    ctx.globalAlpha = (1 - i / 7) * 0.9;
    ctx.fillStyle = i === 0 ? "#FFFDF0" : "#E7E2FF";
    ctx.fillRect(Math.round(hx - i * 1.35), Math.round(hy - i * 0.55), 1, 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Birds (dawn to dusk)

const BIRD_COLORS: Partial<Record<DayPart, string>> = {
  dawn: "#526E8A",
  morning: "#456D7E",
  afternoon: "#3D6F6F",
  dusk: "#5D4A6F"
};

// All frames share the body pixel at (x, y); only the wings move.
const BIRD_UP = ["x...x", ".x.x.", "..x.."];
const BIRD_LEVEL = ["xxxxx"];
const BIRD_DOWN = ["..x..", ".x.x.", "x...x"];

interface BirdSpec {
  shift: number;
  y: number;
  phase: number;
  bob: number;
}

const BIRDS: readonly BirdSpec[] = [
  { shift: 0.28, y: 22, phase: 0.08, bob: 1.5 },
  { shift: 0.305, y: 26, phase: 0.45, bob: 1.1 }
];

function drawBird(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
  const rows = frame === 0 ? BIRD_UP : frame === 1 ? BIRD_LEVEL : BIRD_DOWN;
  const top = frame === 0 ? y - 2 : y;
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      if (rows[j][i] === "x") ctx.fillRect(x - 2 + i, top + j, 1, 1);
    }
  }
}

function drawBirds(ctx: CanvasRenderingContext2D, part: DayPart, u: number) {
  const color = BIRD_COLORS[part];
  if (!color) return;
  ctx.save();
  ctx.fillStyle = color;
  for (const bird of BIRDS) {
    const w = (u + bird.shift) % 1;
    const x = Math.round(-10 + w * (STAGE_W + 20));
    if (x < -4 || x > STAGE_W + 4) continue;
    const y = Math.round(bird.y + Math.sin(TAU * (u * 6 + bird.phase)) * bird.bob);
    const flap = ((u * 48 + bird.phase) % 1) * 4;
    const index = Math.floor(flap) % 4;
    drawBird(ctx, x, y, index === 0 ? 0 : index === 2 ? 2 : 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Butterflies (daylight)

interface ButterflySpec {
  x: number;
  y: number;
  rx: number;
  ry: number;
  cycles: number;
  phase: number;
  color: string;
  dark: string;
}

const BUTTERFLIES: Partial<Record<DayPart, readonly ButterflySpec[]>> = {
  dawn: [
    { x: 30, y: 80, rx: 13, ry: 4, cycles: 2, phase: 0.12, color: "#FFD9D0", dark: "#C98F86" },
    { x: 123, y: 88, rx: 11, ry: 3, cycles: 3, phase: 0.56, color: "#FFF0C8", dark: "#CDAA6A" }
  ],
  morning: [
    { x: 30, y: 80, rx: 14, ry: 4, cycles: 2, phase: 0.2, color: "#FFF5C8", dark: "#CDA95A" },
    { x: 126, y: 87, rx: 11, ry: 3, cycles: 3, phase: 0.62, color: "#FFDCE7", dark: "#C58C9F" }
  ],
  afternoon: [
    { x: 33, y: 80, rx: 13, ry: 5, cycles: 2, phase: 0.35, color: "#FFF7D6", dark: "#CFAE61" },
    { x: 124, y: 87, rx: 12, ry: 4, cycles: 2, phase: 0.8, color: "#FFE0D5", dark: "#CB9582" }
  ],
  dusk: [
    { x: 35, y: 82, rx: 11, ry: 3, cycles: 2, phase: 0.42, color: "#FFE5B8", dark: "#B7835A" }
  ]
};

function drawButterfly(ctx: CanvasRenderingContext2D, x: number, y: number, open: boolean, spec: ButterflySpec) {
  ctx.fillStyle = spec.color;
  if (open) {
    ctx.fillRect(x - 2, y - 1, 2, 2);
    ctx.fillRect(x + 1, y - 1, 2, 2);
    ctx.fillRect(x - 1, y + 1, 1, 1);
    ctx.fillRect(x + 1, y + 1, 1, 1);
  } else {
    ctx.fillRect(x - 1, y - 1, 1, 2);
    ctx.fillRect(x + 1, y - 1, 1, 2);
  }
  ctx.fillStyle = spec.dark;
  ctx.fillRect(x, y - 1, 1, 2);
}

function drawButterflies(ctx: CanvasRenderingContext2D, part: DayPart, u: number) {
  const specs = BUTTERFLIES[part];
  if (!specs) return;
  ctx.save();
  ctx.globalAlpha = 0.95;
  for (const spec of specs) {
    const a = TAU * (u * spec.cycles + spec.phase);
    const x = Math.round(spec.x + Math.cos(a) * spec.rx);
    const y = Math.round(spec.y + Math.sin(a * 2) * spec.ry);
    const open = Math.sin(TAU * (u * 60 + spec.phase * 3)) > 0;
    drawButterfly(ctx, x, y, open, spec);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Wind-blown petals and warm dust (dawn to dusk)

const MOTE_PALETTES: Partial<Record<DayPart, readonly string[]>> = {
  dawn: ["#FFE6DA", "#FFD2D9", "#FFF1D6"],
  morning: ["#FFFDF0", "#FFE7F0", "#FFF1B8"],
  afternoon: ["#FFFDF0", "#FFE3E8", "#FFEFAF"],
  dusk: ["#FFD68A", "#FFC9A8", "#FFF0C4"]
};

interface Mote {
  x: number;
  y: number;
  amp: number;
  rate: number;
  phase: number;
  size: number;
  tone: number;
}

const MOTES: readonly Mote[] = [
  { x: 10, y: 73, amp: 2.6, rate: 1, phase: 0.08, size: 2, tone: 1 },
  { x: 28, y: 92, amp: 1.8, rate: 2, phase: 0.31, size: 1, tone: 0 },
  { x: 47, y: 64, amp: 3.0, rate: 1, phase: 0.55, size: 1, tone: 2 },
  { x: 63, y: 86, amp: 2.2, rate: 2, phase: 0.72, size: 2, tone: 1 },
  { x: 98, y: 94, amp: 1.5, rate: 2, phase: 0.44, size: 1, tone: 2 },
  { x: 117, y: 78, amp: 2.4, rate: 1, phase: 0.63, size: 2, tone: 1 },
  { x: 135, y: 90, amp: 2.0, rate: 2, phase: 0.87, size: 1, tone: 0 },
  { x: 150, y: 68, amp: 2.6, rate: 1, phase: 0.36, size: 1, tone: 2 }
];

function drawMotes(ctx: CanvasRenderingContext2D, part: DayPart, u: number) {
  const palette = MOTE_PALETTES[part];
  if (!palette) return;
  const span = STAGE_W + 8;
  ctx.save();
  for (const mote of MOTES) {
    const x = Math.round(((mote.x + 4 + u * span * mote.rate) % span) - 4);
    if (x >= 60 && x <= 99 && mote.y < 83) continue;
    const y = Math.round(mote.y + Math.sin(TAU * (u * (mote.rate + 1) + mote.phase)) * mote.amp);
    ctx.globalAlpha = 0.6 + 0.3 * Math.sin(TAU * (u * 3 + mote.phase));
    ctx.fillStyle = palette[mote.tone % palette.length];
    ctx.fillRect(x, y, mote.size, 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Fireflies (dusk onward)

interface Firefly {
  x: number;
  y: number;
  ax: number;
  ay: number;
  phase: number;
  blink: number;
}

const FIREFLIES: readonly Firefly[] = [
  { x: 14, y: 82, ax: 4, ay: 2, phase: 0.05, blink: 7 },
  { x: 37, y: 92, ax: 5, ay: 2, phase: 0.31, blink: 9 },
  { x: 55, y: 70, ax: 4, ay: 3, phase: 0.58, blink: 6 },
  { x: 83, y: 88, ax: 5, ay: 2, phase: 0.83, blink: 10 },
  { x: 104, y: 74, ax: 4, ay: 3, phase: 0.19, blink: 8 },
  { x: 127, y: 90, ax: 5, ay: 2, phase: 0.46, blink: 11 },
  { x: 146, y: 80, ax: 3, ay: 3, phase: 0.68, blink: 7 },
  { x: 28, y: 60, ax: 3, ay: 2, phase: 0.92, blink: 9 }
];

const FIREFLY_COUNT: Partial<Record<DayPart, number>> = {
  dusk: 4,
  twilight: 7,
  night: 8
};

function drawFireflies(ctx: CanvasRenderingContext2D, part: DayPart, u: number) {
  const count = FIREFLY_COUNT[part];
  if (!count) return;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const fly = FIREFLIES[i];
    const x = Math.round(fly.x + Math.sin(TAU * (u * 3 + fly.phase)) * fly.ax);
    const y = Math.round(fly.y + Math.sin(TAU * (u * 2 + fly.phase * 1.7)) * fly.ay);
    const glow = Math.pow(0.5 + 0.5 * Math.sin(TAU * (u * fly.blink + fly.phase)), 2);
    const alpha = 0.15 + 0.85 * glow;
    ctx.globalAlpha = alpha * 0.28;
    ctx.fillStyle = "#E8E68F";
    ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = glow > 0.7 ? "#FFFAD1" : "#FFEB96";
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.restore();
}

/**
 * Draws The First Home for one day part. Returns false until its plate has loaded so
 * the caller can fall back to the generic procedural meadow.
 */
export function drawOriginBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, t: number): boolean {
  const art = STAGE[part];
  if (!art || !ready(art.sky) || !ready(art.plate) || !ready(art.clouds)) return false;
  const wrapped = ((t % ORIGIN_LOOP_MS) + ORIGIN_LOOP_MS) % ORIGIN_LOOP_MS;
  const u = wrapped / ORIGIN_LOOP_MS;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art.sky, 0, 0);
  if (part === "twilight" || part === "night") drawMeteor(ctx, u);
  const shift = (STAGE_W - Math.floor(u * STAGE_W)) % STAGE_W;
  ctx.drawImage(art.clouds, shift, 0);
  if (shift > 0) ctx.drawImage(art.clouds, shift - STAGE_W, 0);
  if (u !== 0) drawBirds(ctx, part, u);
  ctx.drawImage(art.plate, 0, 0);
  // Reduced motion is the approved painting, without live effects.
  if (u === 0) return true;
  drawStars(ctx, part, u);
  drawButterflies(ctx, part, u);
  drawMotes(ctx, part, u);
  drawFireflies(ctx, part, u);
  return true;
}
