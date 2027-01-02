/** 四课下班路 / After Hours. Keep the original still available even if the
 * embedded browser disallows reading pixels from an offscreen canvas. */
import type { DayPart } from "./core";
import stillsUrl from "./chainsaw-street/stills.png?inline";
import layersUrl from "./chainsaw-street/layers.png?inline";
import { createStreetRenderer, FRAMES, LAYER_HEIGHT } from "./chainsaw-motion";

const ROW: Record<DayPart, number> = { dawn: 0, morning: 1, afternoon: 2, dusk: 3, twilight: 4, night: 5 };
const W = 160, H = 100, FRAME_MS = 50;
let stills: HTMLImageElement | undefined;
let motion: { frame: ImageData; render: ReturnType<typeof createStreetRenderer> } | undefined;
let pending: HTMLImageElement | undefined;

/** Only the home page needs the strip; the tray and task panels share the sprite loader. */
export async function preloadChainsawBackdrop(): Promise<void> {
  if (stills) return;
  const image = new Image();
  image.src = stillsUrl;
  try {
    await image.decode();
    if (image.naturalWidth === W && image.naturalHeight === 6 * H) stills = image;
  } catch {
    // Let drawBackdrop use its normal fallback if the strip is unavailable.
  }
}

export function releaseChainsawMotion(): void {
  pending = undefined;
  motion = undefined;
}

async function prepareMotion(strip: HTMLImageElement) {
  const image = new Image();
  pending = image;
  image.src = layersUrl;
  try {
    await image.decode();
    if (pending !== image || image.naturalWidth !== W || image.naturalHeight !== LAYER_HEIGHT) return;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = LAYER_HEIGHT;
    const c = canvas.getContext("2d", { willReadFrequently: true });
    if (!c) return;
    c.drawImage(strip, 0, 0);
    const plates = c.getImageData(0, 0, W, 6 * H);
    c.drawImage(image, 0, 0);
    const layers = c.getImageData(0, 0, W, LAYER_HEIGHT);
    const frame = c.createImageData(W, H);
    motion = { frame, render: createStreetRenderer(plates.data, layers.data, frame.data) };
    pending = undefined;
  } catch {
    // Keep the still, and don't retry every tick. Re-entering resets the loader.
  }
}

export function drawChainsawBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, ms: number): boolean {
  if (!stills) return false;
  ctx.imageSmoothingEnabled = false;
  if (ms <= 0) releaseChainsawMotion();
  else if (!motion && !pending) void prepareMotion(stills);
  if (motion) {
    motion.render(ROW[part], Math.floor(ms / FRAME_MS) % FRAMES);
    ctx.putImageData(motion.frame, 0, 0);
  } else {
    ctx.drawImage(stills, 0, ROW[part] * H, W, H, 0, 0, W, H);
  }
  return true;
}
