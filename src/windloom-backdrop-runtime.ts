/**
 * Windloom's hand-dyed cloth terrace as an animated stage: clean scene plates plus the
 * layers the wind drives (clouds, windmill sails, hanging cloth, bunting, ribbons,
 * lanterns, gust curls, drifting dye flecks, birds, twinkles and fireflies).
 *
 * Every motion completes a whole number of cycles in one 48-second loop, so the stage
 * wraps without a jump. `t` is elapsed milliseconds; 0 is the calm frame used when the
 * host asks for reduced motion.
 */
import type { DayPart } from "./core";
import {
  WINDLOOM_CLOUD_STRIPS,
  WINDLOOM_PALETTES,
  WINDLOOM_PLATES,
  WINDLOOM_SAIL_SPRITES,
  WINDLOOM_TWINKLES,
  type WindloomPalette
} from "./windloom-backdrop";

export const WINDLOOM_LOOP_MS = 48000;

const TAU = Math.PI * 2;
const STAGE_W = 160;
const HUB_X = 70;
const HUB_Y = 45;
const SAIL_PIVOT = 12;
const SAIL_TURNS = 2;
const WARM = "#FFD685";
const LANTERN_LIGHT = "#FFF7D8";
const WARM_DOT = "#E99749";

type ClothColor = "indigo" | "coral" | "gold" | "cream";

interface ClothStrip {
  x: number;
  y: number;
  w: number;
  len: number;
  key: ClothColor;
  motif: "band" | "diamond" | "dots";
  phase: number;
  amp: number;
  sway: number;
  ripple: number;
}

const CLOTHS: readonly ClothStrip[] = [
  { x: 14, y: 33, w: 10, len: 36, key: "indigo", motif: "band", phase: 0, amp: 1.8, sway: 6, ripple: 12 },
  { x: 25, y: 33, w: 7, len: 24, key: "coral", motif: "diamond", phase: 1.4, amp: 1.7, sway: 7, ripple: 14 },
  { x: 34, y: 33, w: 7, len: 18, key: "gold", motif: "dots", phase: 2.7, amp: 1.4, sway: 5, ripple: 11 }
];
const PEG_X = [17, 28, 37] as const;

interface Ribbon {
  y: number;
  len: number;
  amp: number;
  key: ClothColor;
}
const RIBBONS: readonly Ribbon[] = [
  { y: 31, len: 30, amp: 3.0, key: "indigo" },
  { y: 35, len: 24, amp: 2.4, key: "coral" },
  { y: 39, len: 18, amp: 1.8, key: "gold" }
];

const FLAG_X = [85, 94, 103, 118, 126, 134] as const;
const FLAG_COLORS: readonly ClothColor[] = ["coral", "gold", "cream", "indigo"];
const LANTERN_X = [51, 110] as const;

interface Gust {
  x: number;
  y: number;
  len: number;
  arch: number;
  offset: number;
  cycles: number;
}
const GUSTS: readonly Gust[] = [
  { x: 4, y: 17, len: 26, arch: 3.0, offset: 0, cycles: 2 },
  { x: 55, y: 13, len: 27, arch: 2.4, offset: 0.37, cycles: 2 },
  { x: 88, y: 23, len: 22, arch: 2.0, offset: 0.71, cycles: 1 },
  { x: 21, y: 39, len: 20, arch: 2.6, offset: 0.55, cycles: 2 },
  { x: 104, y: 49, len: 18, arch: 1.6, offset: 0.2, cycles: 1 }
];

const FLECK_STARTS: readonly (readonly [number, number])[] = [
  [52, 19], [84, 12], [113, 25], [31, 30], [139, 38], [75, 41],
  [47, 52], [100, 36], [151, 46], [11, 56], [128, 60], [117, 44]
];

const FIREFLIES: readonly (readonly [number, number])[] = [[17, 75], [58, 68], [120, 77], [148, 69], [38, 92]];

interface StageArt {
  plate: HTMLImageElement;
  clouds: HTMLImageElement;
  sails: HTMLImageElement;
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

function loadPart(part: DayPart): Promise<StageArt> {
  return Promise.all([
    loadImage(WINDLOOM_PLATES[part]),
    loadImage(WINDLOOM_CLOUD_STRIPS[part]),
    loadImage(WINDLOOM_SAIL_SPRITES[part])
  ]).then(([plate, clouds, sails]) => {
    const art: StageArt = { plate, clouds, sails };
    STAGE[part] = art;
    return art;
  });
}

/** Loads the terrace plates and FX layers alongside the other world art. */
export function preloadWindloomBackdrop(): Promise<void> {
  const jobs: Promise<StageArt>[] = [];
  for (const part of Object.keys(WINDLOOM_PLATES) as DayPart[]) {
    let job = STAGE_LOADING[part];
    if (!job) {
      job = loadPart(part);
      STAGE_LOADING[part] = job;
    }
    jobs.push(job);
  }
  return Promise.all(jobs).then(() => undefined);
}

const RGB = new Map<string, readonly [number, number, number]>();

function rgb(hex: string): readonly [number, number, number] {
  let v = RGB.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    RGB.set(hex, v);
  }
  return v;
}

function pyRound(n: number): number {
  return Math.round(n);
}

function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = rgb(a);
  const [br, bg, bb] = rgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return "#" + c(ar, br) + c(ag, bg) + c(ab, bb);
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

function fillEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, rx: number, ry: number, color: string
): void {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y++) {
    const frac = 1 - (y * y) / ((ry + 0.5) * (ry + 0.5));
    if (frac <= 0) continue;
    const half = Math.round(rx * Math.sqrt(frac));
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}

/** Soft additive-looking light: stacked translucent ellipses, no compositing-mode change. */
function addGlow(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, rx: number, ry: number, color: string, strength: number, rings: number
): void {
  if (strength <= 0) return;
  const previous = ctx.globalAlpha;
  for (let ring = 0; ring < rings; ring++) {
    const k = rings <= 1 ? 1 : ring / (rings - 1);
    const fx = rx * (1 - 0.55 * k);
    const fy = ry * (1 - 0.55 * k);
    ctx.globalAlpha = pyRound(strength * (0.22 + 0.78 * k)) / 255;
    fillEllipse(ctx, Math.round(cx), Math.round(cy), Math.floor(fx), Math.floor(fy), color);
  }
  ctx.globalAlpha = previous;
}

function fract(n: number): number {
  return n - Math.floor(n);
}

/** Y of the bunting cord at column x (the pole sits at x=146, the rack end at 46). */
function cordY(x: number): number {
  const t = (x - 46) / 100;
  return 29 - 2 * t + 4.6 * Math.sin(Math.PI * t);
}

function drawTwinkles(ctx: CanvasRenderingContext2D, part: DayPart, u: number): void {
  for (const star of WINDLOOM_TWINKLES[part]) {
    const pulse = Math.sin(TAU * star.cycles * u + star.phase);
    if (pulse > 0.55) {
      px(ctx, star.x, star.y, star.lit);
      if (star.flare) {
        px(ctx, star.x - 1, star.y, star.halo);
        px(ctx, star.x + 1, star.y, star.halo);
        px(ctx, star.x, star.y - 1, star.halo);
        px(ctx, star.x, star.y + 1, star.halo);
      }
    } else if (pulse < -0.45) {
      px(ctx, star.x, star.y, star.dim);
    }
  }
}

function drawClouds(ctx: CanvasRenderingContext2D, art: StageArt, u: number): void {
  if (!art.clouds.complete || art.clouds.naturalWidth === 0) return;
  const shift = ((STAGE_W - Math.floor(u * STAGE_W)) % STAGE_W + STAGE_W) % STAGE_W;
  ctx.drawImage(art.clouds, shift, 0);
  if (shift > 0) ctx.drawImage(art.clouds, shift - STAGE_W, 0);
}

function drawTowerGlow(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  if (!pal.lantern) return;
  const flicker = 0.86 + 0.14 * Math.sin(TAU * (2 * u + 0.15));
  addGlow(ctx, 70, 50, 8, 8, WARM, pyRound(74 * flicker), 3);
  ctx.fillStyle = WARM;
  ctx.fillRect(69, 49, 3, 3);
  ctx.fillStyle = LANTERN_LIGHT;
  ctx.fillRect(69, 49, 1, 1);
  ctx.fillStyle = pal.woodDark;
  ctx.fillRect(68, 48, 5, 1);
  ctx.fillRect(68, 52, 5, 1);
  ctx.fillRect(68, 48, 1, 5);
  ctx.fillRect(72, 48, 1, 5);
}

function drawSails(ctx: CanvasRenderingContext2D, art: StageArt, u: number): void {
  if (!art.sails.complete || art.sails.naturalWidth === 0) return;
  const angle = TAU * SAIL_TURNS * u + 0.6 + 0.28 * Math.sin(TAU * u);
  ctx.save();
  ctx.translate(HUB_X, HUB_Y);
  ctx.rotate(angle);
  ctx.drawImage(art.sails, -SAIL_PIVOT, -SAIL_PIVOT);
  ctx.restore();
}

function drawGusts(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  for (const g of GUSTS) {
    const p = fract(u * g.cycles + g.offset) * (g.len + 10);
    const from = Math.max(0, Math.ceil(p - 16));
    const to = Math.min(g.len - 1, Math.floor(p));
    for (let i = from; i <= to; i++) {
      if (i % 3 === 2) continue;
      const t = i / (g.len - 1);
      const x = g.x + i;
      const y = g.y + pyRound(-Math.sin(t * Math.PI * 1.8) * g.arch * (0.25 + 0.8 * t));
      px(ctx, x, y, i % 7 === 0 ? pal.windBright : pal.wind);
    }
    const tail = p - g.len;
    if (tail >= 0 && tail < 5) {
      const ex = g.x + g.len - 1;
      const ey = g.y + pyRound(-Math.sin(Math.PI * 1.8) * g.arch);
      px(ctx, ex + 1, ey - 1, pal.wind);
      px(ctx, ex + 2, ey - 2, pal.wind);
      px(ctx, ex + 2, ey - 3, pal.wind);
      px(ctx, ex + 1, ey - 4, pal.wind);
    }
  }
}

function drawCloth(ctx: CanvasRenderingContext2D, pal: WindloomPalette, s: ClothStrip, u: number): void {
  const [base, light, shade] = pal.cloth[s.key];
  const shine = mix(light, "#ffffff", 0.35);
  const gust = 0.82 + 0.18 * Math.sin(TAU * (2 * u + s.phase * 0.19));
  const shift: number[] = [];
  for (let row = 0; row < s.len; row++) {
    const pin = Math.min(1, (row + 1) / 5);
    shift[row] = pyRound(pin * gust * (
      s.amp * Math.sin(row / 6.4 + s.phase - TAU * s.sway * u) +
      0.9 * Math.sin(row / 2.8 + s.phase * 1.7 - TAU * s.ripple * u)
    ));
  }
  const w = s.w;

  for (let row = 0; row < s.len; row++) {
    const x0 = s.x + shift[row];
    const y = s.y + row;
    ctx.fillStyle = base;
    ctx.fillRect(x0, y, w, 1);
    ctx.fillStyle = shade;
    ctx.fillRect(x0 + w - 2, y, 2, 1);
    ctx.fillStyle = light;
    ctx.fillRect(x0, y, 2, 1);
    if (row % 17 !== 0 && row !== 1) px(ctx, x0, y, shine);
    if (row % 15 === 0) px(ctx, x0 + 2, y, shade);
    if (row % 9 === 4) px(ctx, x0 + Math.max(2, Math.floor(w / 3)), y, mix(light, base, 0.25));
  }

  if (s.motif === "band") {
    for (const [dy, color, inset] of [[11, light, 1], [12, light, 1], [13, light, 1], [15, shade, 2], [16, shade, 2]] as const) {
      ctx.fillStyle = color;
      ctx.fillRect(s.x + shift[dy]! + inset, s.y + dy, Math.max(1, w - inset * 2 - 1), 1);
    }
  } else if (s.motif === "diamond") {
    const cy = s.y + 18;
    const cxm = s.x + shift[18]! + Math.floor(w / 2);
    for (const [dx, dy] of [[0, -3], [-1, -2], [0, -2], [1, -2], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1],
      [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [0, 2], [0, 3]] as const) {
      px(ctx, cxm + dx, cy + dy, dx <= 0 && dy <= 0 ? light : base);
    }
  } else {
    for (const dy of [9, 16]) {
      const ox = s.x + shift[dy]! + Math.floor(w / 2);
      ctx.fillStyle = light;
      ctx.fillRect(ox - 2, s.y + dy, 2, 1);
      ctx.fillRect(ox + 1, s.y + dy, 2, 1);
      ctx.fillRect(ox - 1, s.y + dy, 2, 2);
      ctx.fillStyle = shade;
      ctx.fillRect(ox - 2, s.y + dy + 1, 1, 1);
      ctx.fillRect(ox + 2, s.y + dy + 1, 1, 1);
    }
  }

  const endRow = s.len - 1;
  const bloom = s.x + shift[endRow]!;
  ctx.fillStyle = shade;
  px(ctx, bloom + 1, s.y + s.len, shade);
  px(ctx, bloom + 1, s.y + s.len + 1, shade);
  px(ctx, bloom + Math.floor(w / 2), s.y + s.len, shade);
  px(ctx, bloom + Math.floor(w / 2), s.y + s.len + 2, light);
  px(ctx, bloom + w - 2, s.y + s.len, shade);
  px(ctx, bloom + w - 2, s.y + s.len + 1, shade);
}

function drawPegs(ctx: CanvasRenderingContext2D, pal: WindloomPalette): void {
  for (const x of PEG_X) {
    ctx.fillStyle = pal.woodLight;
    ctx.fillRect(x, 31, 2, 3);
    px(ctx, x + 1, 32, pal.wood);
  }
}

function drawRibbons(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  RIBBONS.forEach((ribbon, ri) => {
    const [base, light, shade] = pal.cloth[ribbon.key];
    for (let i = 0; i < ribbon.len; i++) {
      const t = i / ribbon.len;
      const x = 145 - i;
      const y = pyRound(ribbon.y + Math.sin(t * TAU * 2 + ri * 1.2 + TAU * 4 * u) * ribbon.amp * (0.3 + 0.7 * t) - t * 4);
      if (i > ribbon.len - 5) {
        ctx.fillStyle = i % 2 === 0 ? light : shade;
        ctx.fillRect(x, y, 2, 2);
      } else {
        ctx.fillStyle = base;
        ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = i % 5 === 0 ? light : i % 7 === 0 ? shade : base;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}

function drawFlags(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  const half = [3, 2, 2, 1, 0] as const;
  FLAG_X.forEach((x, i) => {
    const [base, light, shade] = pal.cloth[FLAG_COLORS[i % FLAG_COLORS.length]!];
    const top = pyRound(cordY(x)) + 1;
    const dx = pyRound(
      1.5 * Math.sin(TAU * (6 * u + i * 0.13)) + 0.35 * Math.sin(TAU * (13 * u + i * 0.41))
    );
    for (let r = 0; r < half.length; r++) {
      const xoff = pyRound((dx * r) / 4);
      ctx.fillStyle = base;
      ctx.fillRect(x - half[r]! + xoff, top + r, half[r]! * 2 + 1, 1);
    }
    px(ctx, x - 2 + Math.floor(dx * 0.25), top + 1, light);
    px(ctx, x - 1 + Math.floor(dx * 0.5), top + 2, light);
    px(ctx, x + 2 + Math.floor(dx * 0.5), top + 1, shade);
    px(ctx, x + 1 + Math.floor(dx * 0.75), top + 2, shade);
    px(ctx, x + dx, top + 4, shade);
  });
}

function drawLanterns(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  LANTERN_X.forEach((x, i) => {
    const y = pyRound(cordY(x));
    if (!pal.lantern) {
      px(ctx, x - 1, y + 1, pal.cloth.cream[1]);
      px(ctx, x, y + 1, pal.cloth.cream[0]);
      px(ctx, x + 1, y + 2, pal.cloth.gold[0]);
      return;
    }
    const breathe = 0.82 + 0.18 * Math.sin(TAU * (3 * u + i * 0.27));
    addGlow(ctx, x, y + 4, 8, 7, WARM, pyRound(96 * breathe), 3);
    ctx.fillStyle = pal.woodDark;
    ctx.fillRect(x, y, 1, 2);
    ctx.fillRect(x - 2, y + 2, 5, 1);
    ctx.fillRect(x - 1, y + 6, 3, 1);
    ctx.fillStyle = WARM;
    ctx.fillRect(x - 1, y + 3, 3, 3);
    ctx.fillStyle = LANTERN_LIGHT;
    ctx.fillRect(x - 1, y + 3, 1, 1);
    ctx.fillStyle = pal.wood;
    px(ctx, x - 2, y + 4, pal.wood);
    px(ctx, x + 2, y + 4, pal.wood);
    px(ctx, x, y + 7, WARM_DOT);
  });
}

function drawFlecks(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  FLECK_STARTS.forEach(([x0, y0], i) => {
    const x = Math.round(((x0 + 4 - u * 168) % 168 + 168) % 168 - 4);
    if (x < 0 || x > STAGE_W - 1) return;
    const y = y0 + pyRound(Math.sin(TAU * (2 * u + i * 0.23)) * 1.8);
    const raw = [pal.cloth.coral[1], pal.cloth.gold[1], pal.cloth.cream[1], pal.cloth.indigo[1]][i % 4]!;
    const col = pal.lantern ? mix(raw, pal.wind, 0.35) : raw;
    px(ctx, x, y, col);
    px(ctx, x + 1, y, col);
    px(ctx, x + 2, y - 1, mix(col, pal.wind, 0.4));
    if (i % 2 === 0) px(ctx, x + 3, y - 1, mix(col, pal.wind, 0.62));
  });
}

function drawBirds(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  if (pal.birds <= 0) return;
  const color = mix(pal.wind, "#25334B", 0.55);
  for (let i = 0; i < pal.birds; i++) {
    const bx = 38 + i * 11 + (i % 2) * 4 + pyRound(Math.sin(TAU * u + i * 2.1) * 3);
    const by = 16 + i * 2 - (i % 3) * 3;
    const wing = Math.sin(TAU * (6 * u + i * 0.31)) > 0 ? -1 : 1;
    px(ctx, bx - 2, by + wing, color);
    px(ctx, bx - 1, by, color);
    px(ctx, bx, by, color);
    px(ctx, bx + 1, by, color);
    px(ctx, bx + 2, by + wing, color);
  }
}

function drawFireflies(ctx: CanvasRenderingContext2D, pal: WindloomPalette, u: number): void {
  if (!pal.lantern) return;
  FIREFLIES.forEach(([fx, fy], i) => {
    const blink = Math.sin(TAU * (4 * u + i * 0.31));
    if (blink < -0.25) return;
    const x = fx + pyRound(Math.sin(TAU * (2 * u + i * 0.21)) * 4);
    const y = fy + pyRound(Math.cos(TAU * (3 * u + i * 0.17)) * 2);
    const col = blink > 0.55 ? "#FFF8D2" : "#FFD98A";
    px(ctx, x, y, col);
    if (blink > 0.3) {
      const halo = mix(col, WARM, 0.5);
      px(ctx, x - 1, y, halo);
      px(ctx, x + 1, y, halo);
      px(ctx, x, y - 1, halo);
      px(ctx, x, y + 1, halo);
    }
  });
}

/** Draws one Windloom frame onto the 160×100 stage; returns false until its layers are ready. */
export function drawWindloomBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, t: number): boolean {
  const art = STAGE[part];
  if (!art || !art.plate.complete || art.plate.naturalWidth === 0) return false;
  const pal = WINDLOOM_PALETTES[part];
  const u = (((t % WINDLOOM_LOOP_MS) + WINDLOOM_LOOP_MS) % WINDLOOM_LOOP_MS) / WINDLOOM_LOOP_MS;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art.plate, 0, 0);
  drawTwinkles(ctx, part, u);
  drawClouds(ctx, art, u);
  drawTowerGlow(ctx, pal, u);
  drawSails(ctx, art, u);
  drawGusts(ctx, pal, u);
  for (const cloth of CLOTHS) drawCloth(ctx, pal, cloth, u);
  drawPegs(ctx, pal);
  drawRibbons(ctx, pal, u);
  drawFlags(ctx, pal, u);
  drawLanterns(ctx, pal, u);
  drawFlecks(ctx, pal, u);
  drawBirds(ctx, pal, u);
  drawFireflies(ctx, pal, u);
  return true;
}
