/** 四课下班路 / After Hours. Each transparent frame is relative to its own still,
 * not the previous frame, so the stage can skip frames or resume at any time. */
import type { DayPart } from "./core";
import stillsUrl from "./chainsaw-street/stills.png?inline";
import dawn from "./chainsaw-street/dawn.webp?inline";
import morning from "./chainsaw-street/morning.webp?inline";
import afternoon from "./chainsaw-street/afternoon.webp?inline";
import dusk from "./chainsaw-street/dusk.webp?inline";
import twilight from "./chainsaw-street/twilight.webp?inline";
import night from "./chainsaw-street/night.webp?inline";

const ROW: Record<DayPart, number> = { dawn: 0, morning: 1, afternoon: 2, dusk: 3, twilight: 4, night: 5 };
const FILM: Record<DayPart, string> = { dawn, morning, afternoon, dusk, twilight, night };
const W = 160, H = 100, COLUMNS = 10, FRAMES = 200, FRAME_MS = 50;
let stills: HTMLImageElement | undefined;
let motion: { part: DayPart; image: HTMLImageElement } | undefined;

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
  motion = undefined;
}

export function drawChainsawBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, ms: number): boolean {
  if (!stills) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(stills, 0, ROW[part] * H, W, H, 0, 0, W, H);
  if (ms <= 0) {
    releaseChainsawMotion();
    return true;
  }

  // Retain only the current sheet. During a change of light, draw the new still
  // immediately; a late or failed load must never paint a different day part.
  if (motion?.part !== part) {
    const image = new Image();
    image.decoding = "async";
    image.src = FILM[part];
    motion = { part, image };
  }
  const { image } = motion;
  if (image.complete && image.naturalWidth === W * COLUMNS && image.naturalHeight === H * FRAMES / COLUMNS) {
    const frame = Math.floor(ms / FRAME_MS) % FRAMES;
    ctx.drawImage(image, (frame % COLUMNS) * W, Math.floor(frame / COLUMNS) * H, W, H, 0, 0, W, H);
  }
  return true;
}
