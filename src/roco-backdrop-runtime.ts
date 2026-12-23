/**
 * Roco World's Starwhisper floating isles: six clean plates plus the ambient
 * layers that move over them. Every motion completes whole cycles in one
 * 20-second loop, so playback never sees a jump. `t` is elapsed milliseconds.
 */
import type { DayPart } from "./core";
import {
  ROCO_AMBIENT,
  ROCO_AMBIENT_PALETTES,
  ROCO_BACKDROPS,
  ROCO_CLOUD_LAYERS,
  ROCO_FRUIT_EXTRAS,
  ROCO_SLAB_RING,
  ROCO_STAGE_OVERLAYS,
  type RocoAmbientPalette,
  type RocoCloudLayer,
  type RocoStageOverlays
} from "./roco-backdrop";

export const ROCO_LOOP_MS = 20000;
const TAU = Math.PI * 2;
const CLOUD_SPEED: Record<RocoCloudLayer, number> = { far: 40, mid: 80, near: 160 };
// (18, 58) is left out: the canopy leaf texture is painted over it in the reference.
const HOLLOW_GLOW: readonly (readonly [number, number])[] = [[10, 58], [13, 76], [15, 76]];
const RUNE_GLOW: readonly (readonly (readonly [number, number])[])[] = [
  [[27, 76], [37, 78], [28, 81], [36, 82]],
  [[126, 77], [136, 79], [127, 82], [135, 83]]
];
const SLAB_VERTICES: readonly (readonly [number, number])[] = [[80, 80], [90, 84], [80, 89], [69, 84]];
const CRYSTAL_SPARKS: readonly (readonly [number, number])[] = [[126, 30], [143, 37], [116, 48], [153, 34], [135, 24], [121, 35]];
const SPLASH_SPARKS: readonly (readonly [number, number])[] = [[0, -1], [2, 1], [-1, 2], [4, -2], [1, -3], [3, 3]];
const LEAF_CYCLES = [2, 2, 1];

const plates: Partial<Record<DayPart, HTMLImageElement>> = {};
const clouds: Partial<Record<DayPart, Partial<Record<RocoCloudLayer, HTMLImageElement>>>> = {};
const overlays: Partial<Record<DayPart, Partial<Record<keyof RocoStageOverlays, HTMLImageElement>>>> = {};
let ready: Promise<void> | null = null;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

/** Loads the plates and tileable cloud banks alongside the other world art. */
export function preloadRocoBackdrop(): Promise<void> {
  if (ready) return ready;
  const jobs: Promise<void>[] = [];
  for (const part of Object.keys(ROCO_BACKDROPS) as DayPart[]) {
    jobs.push(loadImage(ROCO_BACKDROPS[part]).then((img) => {
      plates[part] = img;
    }));
    const slots: Partial<Record<RocoCloudLayer, HTMLImageElement>> = {};
    clouds[part] = slots;
    for (const layer of ["far", "mid", "near"] as const) {
      jobs.push(loadImage(ROCO_CLOUD_LAYERS[part][layer]).then((img) => {
        slots[layer] = img;
      }));
    }
    const art: Partial<Record<keyof RocoStageOverlays, HTMLImageElement>> = {};
    overlays[part] = art;
    for (const layer of ["islets", "crystals", "tree", "ground"] as const) {
      jobs.push(loadImage(ROCO_STAGE_OVERLAYS[part][layer]).then((img) => {
        art[layer] = img;
      }));
    }
  }
  ready = Promise.all(jobs).then(() => undefined);
  return ready;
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

/** Mirrors Python's round-half-to-even, which the reference renderer uses. */
function pyRound(v: number): number {
  const f = Math.floor(v);
  const d = v - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
}

function mix(a: string, b: string, f: number): string {
  const A = rgb(a);
  const B = rgb(b);
  const r = pyRound(A[0] + (B[0] - A[0]) * f);
  const g = pyRound(A[1] + (B[1] - A[1]) * f);
  const bl = pyRound(A[2] + (B[2] - A[2]) * f);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

function pixelLine(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string) {
  const dx = Math.abs(x1 - x0);
  const sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0);
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    px(ctx, x, y, color);
    if (x === x1 && y === y1) break;
    const e2 = err * 2;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}

/** Pixel-hard filled ellipse, matching the non-antialiased preview splash. */
function fillEllipse(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string) {
  const cx = (x0 + x1 + 1) / 2;
  const cy = (y0 + y1 + 1) / 2;
  const rx = (x1 - x0 + 1) / 2;
  const ry = (y1 - y0 + 1) / 2;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      if (nx * nx + ny * ny <= 1) px(ctx, x, y, color);
    }
  }
}

function drawStars(ctx: CanvasRenderingContext2D, part: DayPart, u: number, pal: RocoAmbientPalette) {
  for (const [x, y, base, flare, idx] of ROCO_AMBIENT[part].stars) {
    const k = 4 + (idx * 3) % 3;
    const tw = Math.sin(TAU * k * u + idx * 1.9);
    let c = base;
    if (tw > 0.72) c = mix(c, "#ffffff", 0.6);
    else if (tw < -0.55) c = mix(c, pal.star_dim, 0.55);
    px(ctx, x, y, c);
    if (flare) {
      const fc = tw > 0.6 ? pal.star_col : pal.star_dim;
      px(ctx, x + 1, y, fc);
      px(ctx, x - 1, y, fc);
      px(ctx, x, y + 1, fc);
      px(ctx, x, y - 1, fc);
    }
  }
}

function drawBirds(ctx: CanvasRenderingContext2D, part: DayPart, u: number, pal: RocoAmbientPalette) {
  if (part === "twilight" || part === "night") return;
  const shade = mix(pal.sky[2], "#1c2a55", 0.55);
  const birds: readonly (readonly [number, number, number])[] = [[88, 26, 2], [96, 21, 1], [104, 28, 2]];
  for (let bi = 0; bi < birds.length; bi++) {
    let [bx, by, sz] = birds[bi];
    bx += pyRound(Math.sin(TAU * u + bi * 2.1) * 4);
    by += Math.floor(u * 24 + bi * 1.4) % 2;
    pixelLine(ctx, bx - sz, by - 1, bx, by, shade);
    pixelLine(ctx, bx, by, bx + sz, by - 1, shade);
    for (let i = 1; i <= sz; i++) {
      const wy = by - 1 - (i === sz ? 1 : 0);
      px(ctx, bx - i, wy, shade);
      px(ctx, bx + i, wy, shade);
    }
  }
}

function drawCloudLayer(ctx: CanvasRenderingContext2D, part: DayPart, layer: RocoCloudLayer, u: number) {
  const img = clouds[part]?.[layer];
  if (!img || !img.complete || !img.naturalWidth) return;
  const s = Math.floor(u * CLOUD_SPEED[layer]) % 160;
  ctx.drawImage(img, s, 0);
  if (s) ctx.drawImage(img, s - 160, 0);
}

function drawOverlay(ctx: CanvasRenderingContext2D, part: DayPart, layer: keyof RocoStageOverlays) {
  const img = overlays[part]?.[layer];
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0);
}

function drawArchGlints(ctx: CanvasRenderingContext2D, u: number, pal: RocoAmbientPalette) {
  const cx = 62;
  const base = 43;
  for (let k = 0; k < 3; k++) {
    const ang = TAU * 3 * u + k * 2.094;
  px(ctx, cx + pyRound(Math.cos(ang) * 2.4), base - 6 + pyRound(Math.sin(ang) * 3), pal.rune[1]);
  px(ctx, cx + pyRound(Math.cos(ang + 2.6) * 1.5), base - 6 + pyRound(Math.sin(ang + 2.6) * 2.2), pal.rune[0]);
  }
  if (Math.floor(u * 36) % 2 === 0) px(ctx, cx, base - 12, pal.rune[1]);
}

function drawCrystalSparks(ctx: CanvasRenderingContext2D, u: number, pal: RocoAmbientPalette) {
  const glow = pal.crystal[3];
  for (let si = 0; si < CRYSTAL_SPARKS.length; si++) {
    const [sx, sy] = CRYSTAL_SPARKS[si];
    if ((Math.floor(63 * u) + si * 2) % 7 <= 1) continue;
    px(ctx, sx, sy, glow);
    if ((sx + sy) % 2 === 0) {
      px(ctx, sx + 1, sy, glow);
      px(ctx, sx - 1, sy, glow);
      px(ctx, sx, sy + 1, glow);
      px(ctx, sx, sy - 1, glow);
    }
  }
}

function drawWaterfall(ctx: CanvasRenderingContext2D, u: number, pal: RocoAmbientPalette) {
  const [dark, mid, light] = pal.water;
  const x = 152;
  const y0 = 57;
  const y1 = 85;
  const phase = Math.floor(396 * u);
  const wobT = Math.floor(156 * u);
  for (let y = y0; y < y1; y++) {
    const k = (y - y0) / (y1 - y0);
    const width = k < 0.45 ? 4 : k < 0.8 ? 3 : 2;
    const wob = Math.floor((y + wobT) / 4) % 3 === 1 ? 1 : 0;
    for (let i = 0; i < width; i++) {
      let c = i ? mid : light;
      const m = (y * 7 + i * 5 + phase) % 11;
      if (m === 0 || m === 3 || m === 4) c = light;
      if (i === width - 1 && y % 3 === 0) c = dark;
      px(ctx, x + i + wob, y, c);
    }
    if (y % 4 === 1) {
      px(ctx, x - 1 + wob, y, light);
      px(ctx, x - 2 + wob, y + 1, mid);
    }
  }
  fillEllipse(ctx, x - 5, y1 - 3, x + 6, y1 + 3, pal.cloud_near[2]);
  fillEllipse(ctx, x - 4, y1, x + 5, y1 + 4, pal.cloud_near[1]);
  const skip = Math.floor(132 * u) % 3;
  for (let si = 0; si < SPLASH_SPARKS.length; si++) {
    if (si % 3 === skip) continue;
    px(ctx, x + SPLASH_SPARKS[si][0], y1 + SPLASH_SPARKS[si][1], light);
  }
}

function drawTreeLights(ctx: CanvasRenderingContext2D, part: DayPart, u: number, pal: RocoAmbientPalette) {
  const glowMode = part === "twilight" || part === "night";
  const dimMode = part === "dusk" || glowMode;
  if (dimMode) {
    if (Math.sin(TAU * 5 * u + 0.7) > 0.45) {
      const lit = mix(pal.fruit[1], pal.hollow, 0.4);
      for (const [gx, gy] of HOLLOW_GLOW) px(ctx, gx, gy, lit);
    }
  }
  if (!glowMode) return;
  const core = mix(pal.fruit[0], pal.fruit[1], 0.5);
  for (let fi = 0; fi < ROCO_FRUIT_EXTRAS.length; fi++) {
    const ph = Math.sin(TAU * (3 + (fi * 5) % 4) * u + fi * 1.3);
    if (ph <= 0.55) continue;
    for (const [xx, yy] of ROCO_FRUIT_EXTRAS[fi]) px(ctx, xx, yy, core);
  }
}

function drawRuneStones(ctx: CanvasRenderingContext2D, part: DayPart, u: number, pal: RocoAmbientPalette) {
  if (part === "dawn" || part === "morning" || part === "afternoon") return;
  for (let variant = 0; variant < RUNE_GLOW.length; variant++) {
    const gc = (Math.floor(28 * u) + variant) % 2 === 0 ? pal.rune[1] : pal.rune[0];
    for (const [gx, gy] of RUNE_GLOW[variant]) px(ctx, gx, gy, gc);
  }
}

function drawSlabRing(ctx: CanvasRenderingContext2D, u: number, pal: RocoAmbientPalette) {
  const pulse = 0.12 * Math.sin(TAU * 4 * u);
  const inlay = mix(pal.stone[2], pal.rune[0], 0.45 + pulse);
  for (const [x, y] of ROCO_SLAB_RING) px(ctx, x, y, inlay);
  for (const [x, y] of SLAB_VERTICES) px(ctx, x, y, pal.rune[1]);
}

function drawMotes(ctx: CanvasRenderingContext2D, part: DayPart, u: number, pal: RocoAmbientPalette) {
  const base = pal.mote_col;
  const dim = mix(base, pal.sky[3], 0.45);
  const motes = ROCO_AMBIENT[part].motes;
  for (let i = 0; i < motes.length; i++) {
    const ph = i * 2.399;
    let x = motes[i][0] + pyRound(Math.sin(TAU * 3 * u + ph) * 3.2);
    let y = motes[i][1] + pyRound(Math.cos(TAU * 2 * u + ph) * 2.4);
    x = Math.min(158, Math.max(1, x));
    y = Math.min(77, Math.max(38, y));
    const blink = Math.sin(TAU * 4 * u + ph * 1.7);
    if (blink < -0.45) continue;
    const c = blink > 0.55 ? mix(base, "#ffffff", 0.55) : base;
    px(ctx, x, y, c);
    if (motes[i][2]) {
      const cross = mix(c, dim, 0.6);
      px(ctx, x + 1, y, cross);
      px(ctx, x - 1, y, cross);
      if (y + 1 < 78) px(ctx, x, y + 1, cross);
      if (y - 1 >= 0) px(ctx, x, y - 1, cross);
    }
  }
}

function drawLeaves(ctx: CanvasRenderingContext2D, u: number, pal: RocoAmbientPalette) {
  const hi = mix(pal.leaf[3], pal.fruit[0], 0.55);
  const lo = pal.leaf[2];
  for (let i = 0; i < 3; i++) {
    const prog = (u * LEAF_CYCLES[i] + i * 0.31) % 1;
    const x = 42 + i * 6 + pyRound(Math.sin(prog * Math.PI * (2 + (i % 2)) + i) * 7 + prog * 9);
    const y = 26 + pyRound(prog * 52);
    if (x >= 1 && x < 158 && y < 79) {
      px(ctx, x, y, hi);
      px(ctx, x + 1, y, lo);
    }
  }
}

function drawDaySpecks(ctx: CanvasRenderingContext2D, part: DayPart, u: number, pal: RocoAmbientPalette) {
  if (part === "dusk" || part === "twilight" || part === "night") return;
  const n = part === "afternoon" ? 8 : 5;
  const c = mix(pal.accent[0], "#ffffff", 0.5);
  for (let i = 0; i < n; i++) {
    const bx = 18 + (i * 37 + part.length * 11) % 116;
    const by = 30 + (i * 23) % 32;
    const x = bx + pyRound(Math.sin(TAU * 2 * u + i * 1.9) * 6);
    const y = by + pyRound(Math.cos(TAU * u + i * 2.3) * 3);
    if (Math.sin(TAU * 5 * u + i) < -0.2) continue;
    px(ctx, x, y, c);
  }
}

/**
 * Draws the Roco backdrop at time `t` (ms). Returns false until the art has
 * loaded so the caller can fall back to the shared meadow.
 */
export function drawRocoBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, t: number): boolean {
  const plate = plates[part];
  if (!plate || !plate.complete || !plate.naturalWidth) return false;
  const art = overlays[part];
  if (!art?.islets?.naturalWidth || !art.crystals?.naturalWidth || !art.tree?.naturalWidth || !art.ground?.naturalWidth) return false;
  const pal = ROCO_AMBIENT_PALETTES[part];
  const u = (((t % ROCO_LOOP_MS) + ROCO_LOOP_MS) % ROCO_LOOP_MS) / ROCO_LOOP_MS;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(plate, 0, 0, 160, 100);
  drawStars(ctx, part, u, pal);
  drawBirds(ctx, part, u, pal);
  // Same interleaving as the Python generator: cloud banks drift between the
  // far islets, the crystal islet and the foreground, never in front of them.
  drawCloudLayer(ctx, part, "far", u);
  drawOverlay(ctx, part, "islets");
  drawArchGlints(ctx, u, pal);
  drawCloudLayer(ctx, part, "mid", u);
  drawOverlay(ctx, part, "crystals");
  drawCrystalSparks(ctx, u, pal);
  drawCloudLayer(ctx, part, "near", u);
  drawWaterfall(ctx, u, pal);
  // Tree lights belong to the tree layer, so the foreground still covers them.
  drawOverlay(ctx, part, "tree");
  drawTreeLights(ctx, part, u, pal);
  drawOverlay(ctx, part, "ground");
  drawRuneStones(ctx, part, u, pal);
  drawSlabRing(ctx, u, pal);
  drawMotes(ctx, part, u, pal);
  drawLeaves(ctx, u, pal);
  drawDaySpecks(ctx, part, u, pal);
  return true;
}
