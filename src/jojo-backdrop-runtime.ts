import type { DayPart } from "./core";
import { JOJO_AMBIENT, JOJO_LAYERS, type JojoAmbient } from "./jojo-backdrop";

export const JOJO_LOOP_MS = 6000;
const TAU = Math.PI * 2;
const CLOUD_DRIFT = [3.0, 1.6, 1.4];

interface LoadedJojo {
  sky: HTMLImageElement;
  celestial: HTMLImageElement;
  clouds: [HTMLImageElement, HTMLImageElement, HTMLImageElement];
  water: HTMLImageElement;
  mid: HTMLImageElement;
  gondola: HTMLImageElement;
  front: HTMLImageElement;
}

const loaded: Partial<Record<DayPart, LoadedJojo>> = {};
const loading: Partial<Record<DayPart, Promise<LoadedJojo>>> = {};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

function loadPart(part: DayPart): Promise<LoadedJojo> {
  const src = JOJO_LAYERS[part];
  return Promise.all([
    loadImage(src.sky),
    loadImage(src.celestial),
    loadImage(src.clouds[0]),
    loadImage(src.clouds[1]),
    loadImage(src.clouds[2]),
    loadImage(src.water),
    loadImage(src.mid),
    loadImage(src.gondola),
    loadImage(src.front)
  ]).then(([sky, celestial, c0, c1, c2, water, mid, gondola, front]) => {
    const art = { sky, celestial, clouds: [c0, c1, c2] as LoadedJojo["clouds"], water, mid, gondola, front };
    loaded[part] = art;
    return art;
  });
}

/** Loads the canal plates and FX layers alongside the other world art. */
export function preloadJojoBackdrop(): Promise<void> {
  const jobs: Promise<LoadedJojo>[] = [];
  for (const part of Object.keys(JOJO_LAYERS) as DayPart[]) {
    let job = loading[part];
    if (!job) {
      job = loadPart(part);
      loading[part] = job;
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

/** Pixel-hard filled ellipse, matching the non-antialiased preview glow rings. */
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

function drawStars(ctx: CanvasRenderingContext2D, amb: JojoAmbient, u: number) {
  for (let i = 0; i < amb.stars.length; i++) {
    const [x, y, baseKind] = amb.stars[i];
    const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u + i * 1.7);
    const color = mix(amb.starBase, "#FFFFFF", 0.10 + 0.45 * pulse);
    let kind = baseKind;
    if (kind === 1 && pulse < 0.15) kind = 0;
    else if (kind === 2 && pulse < 0.25) kind = 1;
    if (kind === 0) px(ctx, x, y, color);
    else if (kind === 1) {
      pixelLine(ctx, x - 1, y, x + 1, y, color);
      px(ctx, x, y, color);
    } else {
      pixelLine(ctx, x - 1, y, x + 1, y, color);
      pixelLine(ctx, x, y - 1, x, y + 1, color);
    }
  }
}

function drawGulls(ctx: CanvasRenderingContext2D, amb: JojoAmbient, u: number) {
  for (let gi = 0; gi < 2; gi++) {
    const gx = (gi === 0 ? 86 : 94) + pyRound(Math.sin(TAU * 2 * u + gi * 2.1) * 2);
    const gy = (gi === 0 ? 8 : 20) + pyRound(Math.sin(TAU * (2 * u + 0.5) + gi * 1.4) * 1);
    pixelLine(ctx, gx - 1, gy, gx, gy + 1, amb.gull);
    pixelLine(ctx, gx + 1, gy, gx, gy + 1, amb.gull);
  }
}

function drawWaterLight(ctx: CanvasRenderingContext2D, amb: JojoAmbient, u: number) {
  for (const [y, x0, x1, color] of amb.reflection) {
    const shift = pyRound(Math.sin(TAU * 2 * u + y * 0.55) * 1.7);
    pixelLine(ctx, x0 + shift, y, x1 + shift, y, color);
  }
  for (const [y, ln, speed, x0, color] of amb.glints) {
    const moved = pyRound(x0 - 10 + speed * u) % 126;
    const xa = 10 + (moved < 0 ? moved + 126 : moved);
    pixelLine(ctx, xa, y, xa + ln, y, color);
  }
}

function addGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  maxAlpha: number,
  rings: number
) {
  const previous = ctx.globalAlpha;
  for (let i = 0; i < rings; i++) {
    const k = i / (rings - 1);
    const fx = rx * (1.0 - 0.55 * k);
    const fy = ry * (1.0 - 0.55 * k);
    ctx.globalAlpha = pyRound(maxAlpha * (0.22 + 0.78 * k)) / 255;
    // Pillow truncates the float ellipse box to whole pixels.
    fillEllipse(ctx, Math.floor(cx - fx), Math.floor(cy - fy), Math.floor(cx + fx), Math.floor(cy + fy), color);
  }
  ctx.globalAlpha = previous;
}

function drawGlows(ctx: CanvasRenderingContext2D, amb: JojoAmbient, u: number) {
  if (amb.glowStrength <= 0) return;
  for (const [cx, cy, originalIndex] of amb.litWindows) {
    const flick = 0.88 + 0.12 * Math.sin(TAU * 3 * u + originalIndex * 1.7);
    addGlow(ctx, cx, cy, 12, 13, amb.lamp, pyRound(34 * amb.glowStrength * flick), 3);
  }
  const lampFlick = 0.88 + 0.12 * Math.sin(TAU * 4 * u);
  addGlow(ctx, 107, 66, 13, 12, amb.lamp, pyRound(54 * amb.glowStrength * lampFlick), 4);
}

function drawFrame(ctx: CanvasRenderingContext2D, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 160, 1);
  ctx.fillRect(0, 99, 160, 1);
  ctx.fillRect(0, 0, 1, 100);
  ctx.fillRect(159, 0, 1, 100);
}

function artworkReady(art: LoadedJojo | undefined): art is LoadedJojo {
  if (!art) return false;
  const images = [art.sky, art.celestial, art.clouds[0], art.clouds[1], art.clouds[2], art.water, art.mid, art.gondola, art.front];
  return images.every((img) => img.complete && img.naturalWidth > 0);
}

export function drawJojoBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, t: number): boolean {
  const art = loaded[part];
  if (!artworkReady(art)) return false;
  const amb = JOJO_AMBIENT[part];
  const u = (((t % JOJO_LOOP_MS) + JOJO_LOOP_MS) % JOJO_LOOP_MS) / JOJO_LOOP_MS;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art.sky, 0, 0, 160, 100);
  drawStars(ctx, amb, u);
  ctx.drawImage(art.celestial, 0, 0, 160, 100);
  for (let i = 0; i < 3; i++) {
    const dx = pyRound(Math.sin(TAU * u + i * 1.3) * CLOUD_DRIFT[i]);
    ctx.drawImage(art.clouds[i], dx, 0, 160, 100);
  }
  drawGulls(ctx, amb, u);
  ctx.drawImage(art.water, 0, 0, 160, 100);
  drawWaterLight(ctx, amb, u);
  ctx.drawImage(art.mid, 0, 0, 160, 100);
  const bob = pyRound(Math.sin(TAU * u) * 1.1);
  const sway = pyRound(Math.sin(TAU * u + 0.7) * 0.9);
  ctx.drawImage(art.gondola, sway, bob, 160, 100);
  ctx.drawImage(art.front, 0, 0, 160, 100);
  drawGlows(ctx, amb, u);
  drawFrame(ctx, amb.ink);
  return true;
}
