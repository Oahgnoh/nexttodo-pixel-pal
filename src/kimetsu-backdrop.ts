/**
 * Kimetsu World · a still-water courtyard behind the Water Hashira.
 * Hand-placed 160×100 pixel scene: a fading sky, layered hills, a wisteria trellis
 * and a stone lantern over a quiet pond. Six palettes follow the local day part.
 */
import type { DayPart } from "./core";

type Ctx = CanvasRenderingContext2D;

interface KimetsuPalette {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  far: string;
  near: string;
  water: string;
  waterDeep: string;
  ripple: string;
  deck: string;
  deckShade: string;
  deckEdge: string;
  wisteria: string;
  wisteriaLight: string;
  leaf: string;
  branch: string;
  orb: string;
  halo: string;
  lantern: string;
  star: string;
}

const PALETTES: Record<DayPart, KimetsuPalette> = {
  dawn: {
    skyTop: "#2C3763", skyMid: "#6A5D89", skyLow: "#E9A486",
    far: "#5A557C", near: "#3D4164",
    water: "#7A6D9A", waterDeep: "#4D4D78", ripple: "#F0B89F",
    deck: "#7B5F5A", deckShade: "#58464D", deckEdge: "#B48B79",
    wisteria: "#B690DA", wisteriaLight: "#E4C6F5", leaf: "#56756C", branch: "#2D2B42",
    orb: "#FFE4B5", halo: "#F5B495", lantern: "#FFD58B", star: "#DCD7F5"
  },
  morning: {
    skyTop: "#7CBBD9", skyMid: "#AFD7E6", skyLow: "#E3ECCD",
    far: "#7FA7B0", near: "#598596",
    water: "#63ADBE", waterDeep: "#3B869D", ripple: "#C9EEF0",
    deck: "#C69C6E", deckShade: "#977450", deckEdge: "#E5C38F",
    wisteria: "#A781D4", wisteriaLight: "#DCC5F3", leaf: "#4F8363", branch: "#4A3A32",
    orb: "#FFF3BF", halo: "#F7E3A4", lantern: "#F3C368", star: "#E9F6FF"
  },
  afternoon: {
    skyTop: "#4E9FD2", skyMid: "#8DCBE8", skyLow: "#D9EDD9",
    far: "#75A5A8", near: "#4B8084",
    water: "#3F9FB7", waterDeep: "#25728A", ripple: "#C5F0EE",
    deck: "#C19261", deckShade: "#956B45", deckEdge: "#E3BB86",
    wisteria: "#9A70CF", wisteriaLight: "#D5B7F0", leaf: "#467A58", branch: "#493529",
    orb: "#FFE68D", halo: "#F3D984", lantern: "#F2B850", star: "#E8FBFF"
  },
  dusk: {
    skyTop: "#3C3C6F", skyMid: "#A6577A", skyLow: "#F1A15D",
    far: "#684C6F", near: "#3E3459",
    water: "#7F537C", waterDeep: "#3F3F70", ripple: "#FFD3A2",
    deck: "#76504F", deckShade: "#523942", deckEdge: "#AA7D6A",
    wisteria: "#C98DD9", wisteriaLight: "#EFC0EC", leaf: "#4D6253", branch: "#342330",
    orb: "#FFD28C", halo: "#F6B476", lantern: "#FFC868", star: "#F7D7E5"
  },
  twilight: {
    skyTop: "#1A2147", skyMid: "#34305E", skyLow: "#6A4B79",
    far: "#39365F", near: "#272A4D",
    water: "#35456D", waterDeep: "#222C53", ripple: "#9CA8D8",
    deck: "#473D4F", deckShade: "#2D293A", deckEdge: "#74627A",
    wisteria: "#A683CD", wisteriaLight: "#D2B3F0", leaf: "#344A55", branch: "#231F31",
    orb: "#F4ECDC", halo: "#786A9D", lantern: "#FFD17A", star: "#E8E3FF"
  },
  night: {
    skyTop: "#0C1630", skyMid: "#162546", skyLow: "#253A5E",
    far: "#213557", near: "#172845",
    water: "#1B3354", waterDeep: "#11233F", ripple: "#88A6D2",
    deck: "#2C3143", deckShade: "#1C2233", deckEdge: "#4E556C",
    wisteria: "#8B76C2", wisteriaLight: "#BBA6E8", leaf: "#284650", branch: "#131827",
    orb: "#F4EFD9", halo: "#394A6C", lantern: "#FFD17A", star: "#D8E4FF"
  }
};

function peak(ctx: Ctx, cx: number, base: number, half: number, height: number, color: string) {
  ctx.fillStyle = color;
  for (let row = 0; row < height; row++) {
    const w = Math.max(1, Math.round(((row + 1) / height) * half));
    ctx.fillRect(cx - w, base - height + row, w * 2 + 1, 1);
  }
}

function disc(ctx: Ctx, cx: number, cy: number, radius: number, color: string) {
  ctx.fillStyle = color;
  for (let dy = -radius; dy <= radius; dy++)
    for (let dx = -radius; dx <= radius; dx++)
      if (dx * dx + dy * dy <= radius * radius) ctx.fillRect(cx + dx, cy + dy, 1, 1);
}

const STARS: readonly (readonly [number, number, boolean])[] = [
  [14, 6, false], [24, 19, true], [36, 5, false], [46, 25, false], [58, 31, true],
  [78, 6, false], [90, 13, true], [104, 5, false], [118, 22, false], [146, 7, true],
  [151, 29, false], [97, 32, false]
];

const CLOUDS: readonly (readonly [number, number, number])[] = [
  [9, 28, 20], [16, 27, 12], [24, 26, 6],
  [69, 31, 18], [76, 30, 11], [83, 29, 6],
  [111, 24, 12], [116, 23, 8]
];

const RIPPLES: readonly (readonly [number, number, number])[] = [
  [8, 62, 12], [128, 61, 10], [20, 67, 7], [146, 68, 10], [7, 73, 13],
  [37, 65, 5], [107, 71, 11], [121, 76, 7], [49, 76, 9], [92, 64, 5],
  [16, 77, 5], [137, 73, 5], [65, 61, 4]
];

function drawWisteria(ctx: Ctx, cx: number, top: number, length: number, p: KimetsuPalette) {
  for (let i = 0; i < length; i++) {
    const width = i < 2 ? 3 : i < Math.floor(length * 0.62) ? 5 : i < Math.floor(length * 0.86) ? 3 : 1;
    const left = cx - Math.floor(width / 2);
    ctx.fillStyle = i % 6 === 5 && width > 1 ? p.wisteriaLight : p.wisteria;
    ctx.fillRect(left, top + i, width, 1);
    if (width >= 3) {
      ctx.fillStyle = p.wisteriaLight;
      ctx.fillRect(left + 1, top + i, 1, 1);
    }
  }
}

function drawTrellis(ctx: Ctx, p: KimetsuPalette) {
  ctx.fillStyle = p.branch;
  ctx.fillRect(0, 13, 19, 3);
  ctx.fillRect(14, 10, 24, 3);
  ctx.fillRect(31, 8, 24, 2);
  ctx.fillRect(49, 6, 18, 2);
  ctx.fillRect(15, 15, 2, 3);
  ctx.fillRect(35, 11, 2, 3);
  ctx.fillRect(57, 9, 2, 3);
  const leaves: readonly (readonly [number, number])[] = [
    [4, 10], [11, 8], [19, 7], [26, 6], [33, 5], [42, 4], [50, 4], [59, 4],
    [12, 17], [33, 16], [48, 13], [61, 13]
  ];
  ctx.fillStyle = p.leaf;
  for (const [x, y] of leaves) {
    ctx.fillRect(x, y, 3, 1);
    ctx.fillRect(x + 1, y - 1, 1, 3);
  }
  drawWisteria(ctx, 8, 15, 16, p);
  drawWisteria(ctx, 18, 13, 11, p);
  drawWisteria(ctx, 28, 11, 20, p);
  drawWisteria(ctx, 39, 10, 13, p);
  drawWisteria(ctx, 51, 8, 17, p);
  drawWisteria(ctx, 61, 8, 10, p);
}

function drawLantern(ctx: Ctx, p: KimetsuPalette) {
  ctx.fillStyle = p.deckShade;
  ctx.fillRect(127, 89, 22, 2);
  ctx.fillRect(134, 87, 12, 2);
  ctx.fillRect(138, 76, 4, 11);
  ctx.fillRect(134, 66, 12, 11);
  ctx.fillRect(132, 63, 16, 2);
  ctx.fillRect(130, 65, 20, 1);
  ctx.fillRect(136, 61, 8, 2);
  ctx.fillRect(139, 59, 2, 2);
  ctx.fillStyle = p.deckEdge;
  ctx.fillRect(136, 87, 8, 1);
  ctx.fillRect(139, 77, 1, 10);
  ctx.fillRect(133, 63, 13, 1);
  ctx.fillRect(136, 61, 7, 1);
  ctx.fillRect(134, 66, 1, 10);
  ctx.fillStyle = p.lantern;
  ctx.fillRect(137, 68, 6, 7);
  ctx.fillStyle = p.deckShade;
  ctx.fillRect(139, 68, 2, 7);
  ctx.fillRect(137, 71, 6, 1);
  ctx.fillStyle = p.orb;
  ctx.fillRect(138, 69, 1, 1);
}

/** Paints the whole 160×100 courtyard; the companion and its shadow are drawn on top by sprites.ts. */
export function drawKimetsuBackdrop(ctx: Ctx, part: DayPart) {
  const p = PALETTES[part];
  const horizon = 59;
  const deckY = 80;

  ctx.fillStyle = p.skyTop;
  ctx.fillRect(0, 0, 160, 27);
  ctx.fillStyle = p.skyMid;
  ctx.fillRect(0, 27, 160, 19);
  ctx.fillStyle = p.skyLow;
  ctx.fillRect(0, 46, 160, 13);

  if (part === "dawn" || part === "twilight" || part === "night") {
    for (const [x, y, big] of STARS) {
      ctx.fillStyle = p.star;
      ctx.fillRect(x, y, 1, 1);
      if (big) {
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
  }
  if (part !== "twilight" && part !== "night") {
    ctx.fillStyle = part === "dusk" ? p.halo : p.skyLow;
    for (const [x, y, w] of CLOUDS) {
      ctx.fillRect(x, y, w, 1);
      ctx.fillRect(x + 3, y - 1, w - 6, 1);
      ctx.fillRect(x + 5, y + 1, w - 10, 1);
    }
  }

  const orbX = 129;
  const orbY = part === "dusk" ? 36 : part === "dawn" ? 34 : 17;
  const orbR = part === "dusk" || part === "dawn" ? 7 : 6;
  disc(ctx, orbX, orbY, orbR + 3, p.halo);
  disc(ctx, orbX, orbY, orbR, p.orb);

  peak(ctx, 22, horizon, 24, 15, p.far);
  peak(ctx, 72, horizon, 34, 22, p.far);
  peak(ctx, 126, horizon, 25, 15, p.far);
  peak(ctx, 155, horizon, 20, 10, p.far);
  peak(ctx, 7, horizon, 18, 8, p.near);
  peak(ctx, 49, horizon, 20, 8, p.near);
  peak(ctx, 103, horizon, 23, 10, p.near);
  peak(ctx, 147, horizon, 21, 11, p.near);

  ctx.fillStyle = p.water;
  ctx.fillRect(0, horizon, 160, deckY - horizon);
  ctx.fillStyle = p.waterDeep;
  ctx.fillRect(0, 70, 160, deckY - 70);
  ctx.fillStyle = p.water;
  ctx.fillRect(0, 69, 160, 1);
  ctx.fillStyle = p.ripple;
  for (const [x, y, w] of RIPPLES) ctx.fillRect(x, y, w, 1);
  if (part !== "dusk" && part !== "dawn") {
    for (let i = 0; i < 4; i++) {
      const w = 12 - i * 2;
      ctx.fillRect(orbX - Math.floor(w / 2), 62 + i * 4, w, 1);
    }
  } else {
    ctx.fillRect(orbX - 9, 61, 6, 1);
    ctx.fillRect(orbX - 3, 61, 8, 1);
    ctx.fillRect(orbX + 7, 61, 5, 1);
  }
  ctx.fillStyle = p.wisteriaLight;
  for (const [x, y] of [[30, 68], [44, 73], [117, 66], [96, 77], [13, 64], [150, 62]]) ctx.fillRect(x, y, 2, 1);

  drawTrellis(ctx, p);

  ctx.fillStyle = p.deck;
  ctx.fillRect(0, deckY, 160, 100 - deckY);
  ctx.fillStyle = p.deckEdge;
  ctx.fillRect(0, deckY, 160, 2);
  ctx.fillRect(0, 86, 160, 1);
  ctx.fillStyle = p.deckShade;
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(14 + i * 31, 83, 1, 8);
    ctx.fillRect(29 + i * 31, 91, 1, 9);
  }
  ctx.fillRect(0, 83, 160, 1);
  ctx.fillRect(0, 91, 160, 1);
  ctx.fillStyle = p.wisteriaLight;
  for (const [x, y] of [[26, 88], [27, 89], [70, 95], [73, 95], [149, 86]]) ctx.fillRect(x, y, 2, 1);

  drawLantern(ctx, p);
}
