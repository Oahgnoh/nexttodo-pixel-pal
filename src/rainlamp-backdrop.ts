// The Rainlamp world's 160×100 rainy-town yard. Everything is drawn with integer
// fillRects so the pixels stay as crisp as the embedded companion frames.
import type { DayPart } from "./core";
import type { Species } from "./species";

type Ctx = CanvasRenderingContext2D;

interface TownPalette {
  skyTop: string;
  skyBot: string;
  haze: string;
  cloud: string;
  cloudLight: string;
  cloudDark: string;
  far: string;
  farLight: string;
  wall: string;
  wallShade: string;
  roof: string;
  roofShade: string;
  roofLight: string;
  ridge: string;
  windowFrame: string;
  window: string;
  windowLight: string;
  windowDeep: string;
  curtainA: string;
  curtainB: string;
  ground: string;
  groundLight: string;
  groundDark: string;
  puddle: string;
  puddleLight: string;
  puddleRim: string;
  leaf: string;
  leafLight: string;
  glow: string;
  glowFactor: number;
  reflectionAlpha: number;
  rain: string;
  rainCount: number;
  rainAlpha: number;
  star: string;
  starAlpha: number;
  rainbowAlpha: number;
}

const TOWN: Record<DayPart, TownPalette> = {
  dawn: {
    skyTop: "#2B4659",
    skyBot: "#939391",
    haze: "#C9A98D",
    cloud: "#516774",
    cloudLight: "#75858D",
    cloudDark: "#384F60",
    far: "#435F6B",
    farLight: "#71878A",
    wall: "#294652",
    wallShade: "#1E3744",
    roof: "#1C3343",
    roofShade: "#152B39",
    roofLight: "#3B5C69",
    ridge: "#66858A",
    windowFrame: "#0E2331",
    window: "#FAD684",
    windowLight: "#FFF0BE",
    windowDeep: "#E3A35A",
    curtainA: "#BD7A76",
    curtainB: "#9B6674",
    ground: "#36535D",
    groundLight: "#4B6C71",
    groundDark: "#233E4B",
    puddle: "#4D6C78",
    puddleLight: "#63828A",
    puddleRim: "#94ABA6",
    leaf: "#3F7D70",
    leafLight: "#72AD90",
    glow: "#FFD28A",
    glowFactor: 0.72,
    reflectionAlpha: 0.5,
    rain: "#E9DDD1",
    rainCount: 21,
    rainAlpha: 0.34,
    star: "#C4D4DE",
    starAlpha: 0.25,
    rainbowAlpha: 0.72
  },
  morning: {
    skyTop: "#648594",
    skyBot: "#B4C4BD",
    haze: "#D7C8A8",
    cloud: "#91A7AA",
    cloudLight: "#BCCBC8",
    cloudDark: "#6F898F",
    far: "#607E82",
    farLight: "#8CA4A0",
    wall: "#2F4E57",
    wallShade: "#25414B",
    roof: "#213F4C",
    roofShade: "#193441",
    roofLight: "#496B73",
    ridge: "#7C9C9C",
    windowFrame: "#0E2632",
    window: "#F6D285",
    windowLight: "#FFF0BE",
    windowDeep: "#DEA05C",
    curtainA: "#B47478",
    curtainB: "#965E72",
    ground: "#3D5F63",
    groundLight: "#587D7A",
    groundDark: "#2B4A53",
    puddle: "#577A80",
    puddleLight: "#739698",
    puddleRim: "#A2B9B3",
    leaf: "#3F7E6D",
    leafLight: "#7CB28F",
    glow: "#FFD68B",
    glowFactor: 0.55,
    reflectionAlpha: 0.42,
    rain: "#EAF2EA",
    rainCount: 23,
    rainAlpha: 0.32,
    star: "#D6E2DD",
    starAlpha: 0,
    rainbowAlpha: 0.58
  },
  afternoon: {
    skyTop: "#7FA2AB",
    skyBot: "#CCD3BF",
    haze: "#DDCEAE",
    cloud: "#B1C3BE",
    cloudLight: "#D7E1D7",
    cloudDark: "#8DA5A6",
    far: "#6F8F8B",
    farLight: "#9BB2A8",
    wall: "#36575D",
    wallShade: "#2A4850",
    roof: "#274650",
    roofShade: "#1E3944",
    roofLight: "#537479",
    ridge: "#8AA7A5",
    windowFrame: "#102A33",
    window: "#FFE098",
    windowLight: "#FFF3C2",
    windowDeep: "#E8AC5A",
    curtainA: "#B8797C",
    curtainB: "#9A6274",
    ground: "#44645F",
    groundLight: "#61827A",
    groundDark: "#304D52",
    puddle: "#648488",
    puddleLight: "#809D9B",
    puddleRim: "#B0C4B9",
    leaf: "#4A8772",
    leafLight: "#83B994",
    glow: "#FFDD96",
    glowFactor: 0.5,
    reflectionAlpha: 0.35,
    rain: "#F1F4E9",
    rainCount: 19,
    rainAlpha: 0.26,
    star: "#E1E9DF",
    starAlpha: 0,
    rainbowAlpha: 0.54
  },
  dusk: {
    skyTop: "#634F65",
    skyBot: "#D69A7E",
    haze: "#F4BC83",
    cloud: "#8D6D7C",
    cloudLight: "#B58A8D",
    cloudDark: "#685569",
    far: "#5B5867",
    farLight: "#8D7B81",
    wall: "#343D4E",
    wallShade: "#262F41",
    roof: "#202F41",
    roofShade: "#182637",
    roofLight: "#4B5264",
    ridge: "#8A7880",
    windowFrame: "#0E2130",
    window: "#FFD378",
    windowLight: "#FFF0B5",
    windowDeep: "#EE9A51",
    curtainA: "#C4766F",
    curtainB: "#A35F73",
    ground: "#414E5B",
    groundLight: "#5D646D",
    groundDark: "#2B3B4B",
    puddle: "#796E83",
    puddleLight: "#968699",
    puddleRim: "#D7A696",
    leaf: "#527768",
    leafLight: "#88A78B",
    glow: "#FFC978",
    glowFactor: 0.9,
    reflectionAlpha: 0.62,
    rain: "#FFD9BD",
    rainCount: 23,
    rainAlpha: 0.32,
    star: "#F3C7B5",
    starAlpha: 0.15,
    rainbowAlpha: 0.66
  },
  twilight: {
    skyTop: "#293956",
    skyBot: "#716D8C",
    haze: "#AF8A96",
    cloud: "#4B5370",
    cloudLight: "#6D7191",
    cloudDark: "#333E59",
    far: "#34465F",
    farLight: "#5A6783",
    wall: "#22354A",
    wallShade: "#192B3F",
    roof: "#172B3F",
    roofShade: "#112335",
    roofLight: "#3A5068",
    ridge: "#6C7E99",
    windowFrame: "#0A1D2C",
    window: "#FFD375",
    windowLight: "#FFF0B0",
    windowDeep: "#E89A50",
    curtainA: "#AD6B79",
    curtainB: "#8C5B77",
    ground: "#2F4558",
    groundLight: "#466073",
    groundDark: "#203444",
    puddle: "#4B5F7B",
    puddleLight: "#657594",
    puddleRim: "#9AA6BE",
    leaf: "#3E6B64",
    leafLight: "#6C9B88",
    glow: "#FFD27C",
    glowFactor: 1,
    reflectionAlpha: 0.7,
    rain: "#BCC9E8",
    rainCount: 31,
    rainAlpha: 0.4,
    star: "#D9D9F3",
    starAlpha: 0.55,
    rainbowAlpha: 0.64
  },
  night: {
    skyTop: "#081A2B",
    skyBot: "#1A3B4B",
    haze: "#3C6970",
    cloud: "#153342",
    cloudLight: "#254B58",
    cloudDark: "#0E2838",
    far: "#1B4350",
    farLight: "#32616C",
    wall: "#143440",
    wallShade: "#0E2835",
    roof: "#0D2532",
    roofShade: "#091D29",
    roofLight: "#284E5A",
    ridge: "#4E7C83",
    windowFrame: "#061924",
    window: "#FFD36B",
    windowLight: "#FFF2B4",
    windowDeep: "#E79C4A",
    curtainA: "#AD6676",
    curtainB: "#8A4F6E",
    ground: "#163A46",
    groundLight: "#29545D",
    groundDark: "#0D2A37",
    puddle: "#1F4C5C",
    puddleLight: "#2B5E6C",
    puddleRim: "#568B91",
    leaf: "#347066",
    leafLight: "#6AA38D",
    glow: "#FFD070",
    glowFactor: 1.15,
    reflectionAlpha: 0.85,
    rain: "#B4DEDA",
    rainCount: 42,
    rainAlpha: 0.5,
    star: "#D9E5EC",
    starAlpha: 0.5,
    rainbowAlpha: 0.68
  }
};

const GOLD = "#FFD36B";
const CORAL = "#FF9B83";
const LANTERN_LIGHT = "#FFF3B8";
const LANTERN_DEEP = "#D98345";
const MAT_EDGE = "#60403A";
const MAT = "#DFAD67";
const MAT_LIGHT = "#F9D999";
const MAT_DEEP = "#B77C4F";
const MAT_TEAL = "#58B8A9";
const RAINBOW = ["#7CD3C4", "#FFF0C8", "#F8C954", "#F08D86"]; // inner → outer

const STARS: [number, number][] = [
  [67, 5],
  [76, 10],
  [88, 8],
  [96, 18],
  [59, 15],
  [103, 22]
];

const CLOUDS: [number, number, number][] = [
  [2, 2, 36],
  [58, 4, 30],
  [118, 1, 34]
];

const FAR_ROOFS: [number, number][] = [
  [46, 65],
  [51, 59],
  [55, 62],
  [59, 62],
  [63, 57],
  [68, 62],
  [73, 62],
  [78, 57],
  [85, 63],
  [89, 59],
  [93, 63],
  [97, 63],
  [100, 58],
  [105, 62],
  [109, 58],
  [113, 63]
];

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  phase: number;
}

const DROPS: Drop[] = Array.from({ length: 44 }, (_, i) => ({
  x: (i * 47 + 13) % 184,
  y: (i * 29 + 7) % 112,
  len: 2 + (i % 4),
  speed: 0.75 + (i % 4) * 0.24,
  phase: (i * 11) % 112
}));

function rgb(hex: string): [number, number, number] {
  const s = hex.startsWith("#") ? hex.slice(1) : hex;
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

function mix(a: string, b: string, t: number): string {
  const ca = rgb(a);
  const cb = rgb(b);
  return "#" + ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Soft, stepped lantern/window halo built from three translucent rectangles. */
function glow(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, color: string, strength: number) {
  const steps: [number, number][] = [
    [1, 0.05],
    [0.66, 0.075],
    [0.34, 0.11]
  ];
  for (const [f, a] of steps) {
    ctx.fillStyle = rgba(color, a * Math.max(0, strength));
    const w = Math.max(2, Math.round(rx * 2 * f));
    const h = Math.max(2, Math.round(ry * 2 * f));
    ctx.fillRect(Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
  }
}

function sky(ctx: Ctx, p: TownPalette) {
  rect(ctx, 0, 0, 160, 23, p.skyTop);
  for (let i = 0; i < 4; i++) rect(ctx, 0, 23 + i, 160, 1, mix(p.skyTop, p.skyBot, (i + 1) / 5));
  rect(ctx, 0, 27, 160, 60, p.skyBot);
  // Town haze behind the middle roofs.
  for (let y = 27; y <= 55; y++) {
    const k = (y - 42) / 14;
    if (Math.abs(k) >= 1) continue;
    const half = Math.round(33 * Math.sqrt(1 - k * k));
    rect(ctx, 80 - half, y, half * 2, 1, rgba(p.haze, 0.06 + 0.07 * (1 - k * k)));
  }
}

function stars(ctx: Ctx, p: TownPalette, t: number) {
  if (p.starAlpha <= 0) return;
  for (let i = 0; i < STARS.length; i++) {
    const tw = 0.5 + 0.5 * Math.sin(t / 720 + i * 2.1);
    const a = p.starAlpha * (0.35 + 0.65 * tw);
    if (a > 0.08) rect(ctx, STARS[i][0], STARS[i][1], 1, 1, rgba(p.star, a));
  }
}

function drawCloud(ctx: Ctx, x: number, y: number, w: number, p: TownPalette) {
  rect(ctx, x + Math.round(w * 0.22), y, Math.round(w * 0.38), 2, p.cloud);
  rect(ctx, x + Math.round(w * 0.1), y + 2, Math.round(w * 0.68), 2, p.cloud);
  rect(ctx, x + Math.round(w * 0.03), y + 4, Math.round(w * 0.82), 2, p.cloud);
  rect(ctx, x, y + 6, w, 2, p.cloud);
  rect(ctx, x + Math.round(w * 0.12), y + 8, Math.round(w * 0.72), 2, p.cloudDark);
  rect(ctx, x + Math.round(w * 0.25), y + 10, Math.round(w * 0.45), 1, p.cloudDark);
  rect(ctx, x + Math.round(w * 0.18), y + 1, Math.round(w * 0.15), 1, p.cloudLight);
  rect(ctx, x + Math.round(w * 0.34), y + 3, Math.round(w * 0.17), 1, p.cloudLight);
}

function clouds(ctx: Ctx, p: TownPalette, t: number) {
  const drift = (t * 0.0022) % 200;
  for (const [x0, y0, w] of CLOUDS) {
    const x = Math.round(((x0 + drift) % 200) - 16);
    drawCloud(ctx, x, y0, w, p);
  }
}

/** Fully-grown Rainlet: a small rainbow forms over the roof gap behind the lantern string. */
function unlockRainbow(ctx: Ctx, p: TownPalette) {
  for (let y = 32; y <= 43; y++) {
    for (let x = 52; x <= 108; x++) {
      const d = Math.hypot(x - 80, y - 58);
      if (d < 19 || d >= 23.4) continue;
      const band = Math.min(3, Math.floor((d - 19) / 1.1));
      rect(ctx, x, y, 1, 1, rgba(RAINBOW[band], p.rainbowAlpha));
    }
  }
}

function farTown(ctx: Ctx, p: TownPalette) {
  // One-pixel roofscape silhouette in the gap between the two foreground houses.
  const heights: number[] = [];
  let seg = 0;
  for (let x = 46; x <= 113; x++) {
    while (seg < FAR_ROOFS.length - 2 && x > FAR_ROOFS[seg + 1][0]) seg++;
    const [x0, y0] = FAR_ROOFS[seg];
    const [x1, y1] = FAR_ROOFS[seg + 1];
    const top = Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
    heights.push(top);
    rect(ctx, x, top, 1, 80 - top, p.far);
  }
  for (let i = 0; i < heights.length; i++) {
    const a = heights[i - 1] ?? heights[i];
    const b = heights[i + 1] ?? heights[i];
    if (heights[i] < a || heights[i] < b) rect(ctx, 46 + i, heights[i], 1, 1, p.farLight);
    if ((i + 3) % 7 === 0) rect(ctx, 46 + i, heights[i] + 2, 1, 1, rgba(p.farLight, 0.55));
  }
  // Tiny warm windows and their very faint halos.
  const windows: [number, number, number, number, boolean][] = [
    [53, 70, 2, 2, true],
    [58, 73, 1, 2, false],
    [75, 72, 2, 2, false],
    [84, 72, 1, 2, false],
    [99, 69, 2, 2, true],
    [104, 72, 1, 2, false],
    [108, 69, 2, 2, false]
  ];
  for (const [x, y, w, h, bright] of windows) {
    rect(ctx, x, y, w, h, bright ? p.window : p.windowDeep);
    if (bright) glow(ctx, x + w / 2, y + h / 2, 7, 6, p.glow, p.glowFactor * 0.34);
  }
  rect(ctx, 50, 72, 1, 1, p.windowDeep);
  rect(ctx, 101, 66, 1, 1, p.windowLight);
}

function wall(ctx: Ctx, x: number, top: number, w: number, bottom: number, p: TownPalette) {
  rect(ctx, x, top, w, bottom - top, p.wall);
  rect(ctx, x + w - 2, top, 2, bottom - top, p.wallShade);
  rect(ctx, x, top, 1, bottom - top, p.wallShade);
  for (let y = top + 7; y < bottom - 1; y += 8) {
    const shift = ((y - top) / 8) % 2 === 0 ? 0 : 8;
    for (let xx = x + 5 + shift; xx < x + w - 7; xx += 17) rect(ctx, xx, y, 8, 1, p.wallShade);
  }
  for (let y = top + 9; y < bottom - 2; y += 8) {
    for (let xx = x + 12 + ((y - top) / 8) % 2 * 7; xx < x + w - 4; xx += 17) rect(ctx, xx, y, 1, 2, p.wallShade);
  }
  rect(ctx, x + 2, bottom - 2, w - 4, 2, p.wallShade);
}

function roof(
  ctx: Ctx,
  p: TownPalette,
  ridgeL: number,
  ridgeR: number,
  ridgeY: number,
  eaveL: number,
  eaveR: number,
  eaveY: number
) {
  for (let y = ridgeY; y <= eaveY; y++) {
    const k = (y - ridgeY) / (eaveY - ridgeY);
    const xl = Math.round(ridgeL + (eaveL - ridgeL) * k);
    const xr = Math.round(ridgeR + (eaveR - ridgeR) * k);
    rect(ctx, xl, y, xr - xl + 1, 1, p.roof);
  }
  // Rows of small tile glints and seams keep the big roof from reading as a flat block.
  for (let y = ridgeY + 5; y <= eaveY - 3; y += 5) {
    const k = (y - ridgeY) / (eaveY - ridgeY);
    const xl = Math.round(ridgeL + (eaveL - ridgeL) * k);
    const xr = Math.round(ridgeR + (eaveR - ridgeR) * k);
    const shift = ((y - ridgeY) / 5) % 2 === 0 ? 0 : 3;
    for (let x = xl + 4 + shift; x < xr - 3; x += 7) {
      rect(ctx, x, y, 2, 1, p.roofLight);
      rect(ctx, x + 3, y + 1, 1, 1, p.roofShade);
    }
  }
  // Ridge cap, its lighter top edge and end ornaments.
  rect(ctx, ridgeL - 3, ridgeY - 3, ridgeR - ridgeL + 7, 3, p.roofLight);
  rect(ctx, ridgeL - 1, ridgeY - 3, ridgeR - ridgeL + 3, 1, p.ridge);
  rect(ctx, ridgeL - 4, ridgeY - 4, 2, 3, p.ridge);
  rect(ctx, ridgeR + 3, ridgeY - 4, 2, 3, p.ridge);
  // Upturned eave tips, overlapped a little into the roof so they never float apart.
  rect(ctx, eaveL - 4, eaveY - 2, 6, 1, p.roof);
  rect(ctx, eaveL - 2, eaveY - 1, 5, 1, p.roof);
  rect(ctx, eaveL - 4, eaveY - 2, 2, 1, p.roofLight);
  rect(ctx, eaveR - 1, eaveY - 2, 6, 1, p.roof);
  rect(ctx, eaveR - 2, eaveY - 1, 5, 1, p.roof);
  rect(ctx, eaveR + 3, eaveY - 2, 2, 1, p.roofLight);
  // Rounded eave lip.
  rect(ctx, eaveL, eaveY, eaveR - eaveL + 1, 1, p.roofLight);
  rect(ctx, eaveL + 3, eaveY + 1, eaveR - eaveL - 5, 1, p.roofShade);
}

function drawWindow(ctx: Ctx, p: TownPalette, x: number, y: number, w: number, h: number, big: boolean) {
  glow(ctx, x + w / 2, y + h / 2, w + 9, h + 8, p.glow, p.glowFactor * (big ? 0.88 : 0.68));
  // dark frame with a thin ridge-light catch on top.
  rect(ctx, x - 2, y - 2, w + 4, h + 4, p.windowFrame);
  rect(ctx, x - 2, y - 2, w + 4, 1, p.roofLight);
  // Paper panes, lit from the upper-left.
  rect(ctx, x, y, w, h, p.window);
  rect(ctx, x + 1, y, w - 2, 2, p.windowLight);
  rect(ctx, x + 1, y + h - 2, w - 2, 1, p.windowDeep);
  if (big) {
    rect(ctx, x + w - 5, y + 2, 2, 2, p.windowLight);
    rect(ctx, x, y, 2, h, p.curtainA);
    rect(ctx, x + w - 2, y, 2, h, p.curtainB);
    rect(ctx, x + 1, y + 2, 1, 3, rgba(p.windowLight, 0.38));
    rect(ctx, x + w - 2, y + 3, 1, 3, rgba(p.windowLight, 0.24));
    rect(ctx, x + Math.floor(w / 2) - 1, y, 2, h, p.windowFrame);
    rect(ctx, x, y + Math.floor(h / 2) - 1, w, 2, p.windowFrame);
    rect(ctx, x + Math.floor(w / 2) - 1, y, 1, h, p.wallShade);
    rect(ctx, x, y + Math.floor(h / 2) - 1, w, 1, p.wallShade);
  } else {
    rect(ctx, x + Math.floor(w / 2), y, 1, h, p.windowFrame);
    rect(ctx, x, y + Math.floor(h / 2), w, 1, p.windowFrame);
  }
  // Sill.
  rect(ctx, x - 3, y + h + 2, w + 6, 2, p.roofLight);
  rect(ctx, x - 2, y + h + 3, w + 4, 1, p.roof);
}

function drawDoor(ctx: Ctx, p: TownPalette, x: number, y: number, w: number, h: number) {
  rect(ctx, x - 1, y - 1, w + 2, h + 1, p.windowFrame);
  rect(ctx, x, y, w, h, p.roofShade);
  // Lit transom.
  rect(ctx, x + 2, y + 2, w - 4, 3, p.windowDeep);
  rect(ctx, x + 3, y + 2, w - 6, 1, p.windowLight);
  // Planks and handle.
  for (let xx = x + 3; xx < x + w - 1; xx += 3) rect(ctx, xx, y + 6, 1, h - 7, p.roof);
  rect(ctx, x, y + 6, w, 1, p.windowFrame);
  rect(ctx, x + w - 3, y + 9, 2, 2, p.windowDeep);
  rect(ctx, x + w - 3, y + 9, 1, 1, p.windowLight);
  rect(ctx, x - 1, y + h, w + 2, 1, p.windowFrame);
}

function drawPot(ctx: Ctx, p: TownPalette, cx: number, baseY: number) {
  rect(ctx, cx - 4, baseY - 2, 9, 2, p.windowFrame);
  rect(ctx, cx - 3, baseY - 6, 7, 4, p.curtainA);
  rect(ctx, cx - 3, baseY - 4, 7, 2, p.curtainB);
  rect(ctx, cx - 2, baseY - 6, 2, 1, p.windowLight);
  rect(ctx, cx - 3, baseY - 7, 7, 1, p.roofLight);
  // A little leafy plant that catches the lantern light.
  rect(ctx, cx, baseY - 12, 1, 6, p.leaf);
  rect(ctx, cx - 2, baseY - 11, 2, 2, p.leafLight);
  rect(ctx, cx + 1, baseY - 13, 2, 2, p.leafLight);
  rect(ctx, cx - 3, baseY - 9, 2, 2, p.leaf);
  rect(ctx, cx + 1, baseY - 10, 2, 2, p.leaf);
  rect(ctx, cx - 1, baseY - 14, 1, 2, p.leaf);
}

function lantern(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, p: TownPalette, color: string) {
  glow(ctx, cx, cy, rx * 4.6, ry * 3.8, p.glow, p.glowFactor * (color === GOLD ? 0.82 : 0.66));
  // Rim and paper body, row by row.
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    const k = dy / (ry + 0.35);
    if (Math.abs(k) >= 1) continue;
    const half = Math.max(1, Math.round(rx * Math.sqrt(1 - k * k)));
    rect(ctx, cx - half, cy + dy, half * 2 + 1, 1, color);
    if (dy <= 1 && half >= 2) rect(ctx, cx - half, cy + dy, Math.max(1, half - 1), 1, rgba(LANTERN_LIGHT, 0.34));
    if (dy >= 0 && half >= 2) rect(ctx, cx + half - 1, cy + dy, 1, 1, rgba(LANTERN_DEEP, 0.7));
  }
  rect(ctx, cx - 1, cy - 1, 2, 2, LANTERN_LIGHT);
  rect(ctx, cx - rx + 1, cy - ry - 2, Math.max(2, rx * 2 - 1), 2, p.windowFrame);
  rect(ctx, cx - rx + 2, cy + ry + 1, Math.max(2, rx * 2 - 3), 1, p.windowFrame);
  rect(ctx, cx, cy + ry + 3, 1, 2, color === GOLD ? CORAL : GOLD);
}

function lanternString(ctx: Ctx, p: TownPalette, t: number) {
  const ax = 53;
  const ay = 39;
  const bx = 107;
  const by = 38;
  const sag = 27;
  function point(k: number): [number, number] {
    return [ax + (bx - ax) * k, (1 - k) * (1 - k) * ay + 2 * k * (1 - k) * (ay + sag) + k * k * by];
  }
  for (let i = 0; i <= 46; i++) {
    const [x, y] = point(i / 46);
    rect(ctx, x, y, 1, 1, rgba(p.windowFrame, 0.9));
  }
  // Lanterns sit on the outer quarters, leaving the middle clear for the companion.
  const spots = [0.07, 0.16, 0.84, 0.93];
  for (let i = 0; i < spots.length; i++) {
    const [x, y] = point(spots[i]);
    const sway = Math.round(Math.sin(t / 900 + i * 1.7) * 0.55);
    const cx = Math.round(x) + sway;
    const cy = Math.round(y) + 4;
    rect(ctx, cx, Math.round(y), 1, 2, rgba(p.windowFrame, 0.9));
    lantern(ctx, cx, cy, 2, 3, p, i === 1 || i === 2 ? CORAL : GOLD);
  }
}

function eaveLantern(ctx: Ctx, cx: number, top: number, p: TownPalette, color: string) {
  rect(ctx, cx, top, 1, 4, rgba(p.windowFrame, 0.92));
  lantern(ctx, cx, top + 8, 3, 4, p, color);
}

function houseLeft(ctx: Ctx, p: TownPalette, t: number) {
  wall(ctx, 0, 43, 48, 80, p);
  roof(ctx, p, 21, 36, 20, -8, 58, 42);
  rect(ctx, 0, 43, 48, 3, p.roofShade);
  drawWindow(ctx, p, 11, 51, 11, 11, true);
  drawWindow(ctx, p, 30, 50, 7, 6, false);
  drawDoor(ctx, p, 29, 66, 9, 13);
  drawPot(ctx, p, 4, 79);
  eaveLantern(ctx, 42, 45, p, GOLD);
  // A tiny swaying wind chime under the eave.
  const chime = Math.round(Math.sin(t / 620) * 0.6);
  rect(ctx, 46 + chime, 47, 1, 2, p.ridge);
  rect(ctx, 46 + chime, 49, 2, 1, GOLD);
}

function houseRight(ctx: Ctx, p: TownPalette, t: number) {
  wall(ctx, 112, 43, 48, 80, p);
  roof(ctx, p, 124, 139, 18, 102, 168, 42);
  rect(ctx, 112, 43, 48, 3, p.roofShade);
  drawWindow(ctx, p, 138, 50, 11, 11, true);
  drawWindow(ctx, p, 123, 49, 7, 6, false);
  drawDoor(ctx, p, 122, 65, 9, 14);
  drawPot(ctx, p, 156, 79);
  eaveLantern(ctx, 119, 44, p, CORAL);
  const chime = Math.round(Math.sin(t / 680 + 2) * 0.6);
  rect(ctx, 114 + chime, 46, 1, 2, p.ridge);
  rect(ctx, 114 + chime, 48, 2, 1, GOLD);
}

function puddleAt(y: number): number {
  const k = (y - 92) / 8;
  if (Math.abs(k) >= 1) return 0;
  return Math.round(62 * Math.sqrt(1 - k * k));
}

function reflection(ctx: Ctx, p: TownPalette, cx: number, y0: number, half: number, height: number, color: string, seed: number, t: number) {
  for (let i = 0; i < height; i++) {
    const y = y0 + i;
    const bound = puddleAt(y) - 2;
    if (bound <= 0) break;
    const fade = Math.pow(1 - i / height, 0.82);
    const wob = Math.sin(i * 0.85 + seed + t / 900) * 1.6;
    const left = Math.max(80 - bound, Math.round(cx - half + wob));
    const right = Math.min(80 + bound, Math.round(cx + half + wob));
    if (right - left < 2) continue;
    const total = right - left + 1;
    ctx.fillStyle = rgba(color, p.reflectionAlpha * fade * 0.6);
    const gap = Math.max(1, Math.round(total * 0.13));
    ctx.fillRect(left, y, Math.max(2, Math.round(total * 0.46)), 1);
    ctx.fillRect(right - Math.max(2, Math.round(total * 0.34)) + 1, y, Math.max(2, Math.round(total * 0.34)), 1);
    if (total > 12) ctx.fillRect(left + gap, y + 1, Math.max(2, total - gap * 2), 1);
  }
}

function ground(ctx: Ctx, p: TownPalette, t: number) {
  rect(ctx, 0, 80, 160, 20, p.ground);
  rect(ctx, 0, 80, 160, 1, p.groundLight);
  rect(ctx, 0, 88, 160, 1, p.groundDark);
  rect(ctx, 0, 96, 160, 1, p.groundDark);
  // Wet flagstones either side of the puddle.
  for (const [x, y, w] of [[2, 84, 10], [7, 91, 6], [145, 86, 12], [150, 94, 7], [4, 98, 8]]) {
    rect(ctx, x, y, w, 1, p.groundLight);
    rect(ctx, x + 1, y + 1, Math.max(1, w - 3), 1, rgba(p.groundDark, 0.6));
  }
  // The rain puddle: outer rim, water, inner reflection tone.
  for (let y = 84; y < 100; y++) {
    const half = puddleAt(y);
    if (half > 0) rect(ctx, 80 - half, y, half * 2, 1, p.puddle);
  }
  for (let x = 22; x <= 138; x++) {
    const k = (x - 80) / 62;
    if (Math.abs(k) >= 1) continue;
    const top = Math.round(92 - 8 * Math.sqrt(1 - k * k));
    if ((x + 2) % 5 !== 0) rect(ctx, x, top, 2, 1, rgba(p.puddleRim, 0.68));
  }
  for (let y = 85; y < 99; y++) {
    const k = (y - 92) / 6.6;
    if (Math.abs(k) >= 1) continue;
    const half = Math.round(56 * Math.sqrt(1 - k * k));
    rect(ctx, 80 - half, y, half * 2, 1, p.puddleLight);
  }
  // Broken warm reflections.
  reflection(ctx, p, 16, 86, 5.2, 12, p.window, 0.8, t);
  reflection(ctx, p, 33, 86, 3.2, 11, p.window, 2.1, t);
  reflection(ctx, p, 143, 86, 5.2, 12, p.window, 1.2, t);
  reflection(ctx, p, 126, 86, 3.2, 11, p.window, 2.7, t);
  reflection(ctx, p, 42, 87, 2.2, 10, GOLD, 1.8, t);
  reflection(ctx, p, 118, 87, 2.2, 10, CORAL, 2.3, t);
  for (let i = 0; i < 4; i++) {
    const k = [0.07, 0.16, 0.84, 0.93][i];
    const x = Math.round(53 + 54 * k);
    reflection(ctx, p, x, 88 + (i % 2), 1.5, 8 + (i % 3), i === 1 || i === 2 ? CORAL : GOLD, 1.3 + i, t);
  }
  // Cool glints and little expanding rain rings.
  const glints: [number, number, number][] = [
    [42, 89, 5],
    [34, 94, 4],
    [122, 93, 5],
    [67, 91, 6],
    [98, 96, 4],
    [132, 97, 3]
  ];
  for (const [x, y, w] of glints) rect(ctx, x, y, w, 1, rgba(p.puddleRim, 0.46));
  for (let i = 0; i < 5; i++) {
    const x = [60, 100, 35, 127, 82][i];
    const y = [91, 93, 96, 89, 97][i];
    const phase = Math.floor(t / 520 + i * 1.3) % 3;
    const half = 2 + phase;
    rect(ctx, x - half, y, half * 2 + 1, 1, rgba(p.puddleRim, 0.45 - phase * 0.09));
    rect(ctx, x - half + 2, y - 1, Math.max(1, half * 2 - 3), 1, rgba(p.puddleRim, 0.26));
  }
}

function mat(ctx: Ctx) {
  rect(ctx, 49, 86, 63, 2, rgba("#061620", 0.34));
  rect(ctx, 48, 76, 64, 10, MAT_EDGE);
  rect(ctx, 49, 77, 62, 8, MAT);
  rect(ctx, 50, 77, 60, 1, MAT_LIGHT);
  rect(ctx, 50, 78, 1, 6, MAT_LIGHT);
  rect(ctx, 51, 84, 58, 1, MAT_DEEP);
  rect(ctx, 55, 80, 11, 1, MAT_EDGE);
  rect(ctx, 94, 80, 11, 1, MAT_EDGE);
  rect(ctx, 57, 81, 2, 2, MAT_TEAL);
  rect(ctx, 101, 81, 2, 2, MAT_TEAL);
  rect(ctx, 51, 77, 2, 8, MAT_DEEP);
  rect(ctx, 107, 77, 2, 8, MAT_DEEP);
  rect(ctx, 61, 82, 1, 1, MAT_LIGHT);
  rect(ctx, 98, 82, 1, 1, MAT_LIGHT);
  rect(ctx, 51, 77, 1, 1, rgba(MAT_LIGHT, 0.8));
}

function unlockMotes(ctx: Ctx, p: TownPalette, t: number) {
  const motes: [number, number][] = [
    [57, 54],
    [102, 50],
    [62, 67],
    [98, 64],
    [68, 39],
    [92, 38]
  ];
  for (let i = 0; i < motes.length; i++) {
    const x = motes[i][0] + Math.round(Math.sin(t / 800 + i * 1.6) * 1.6);
    const y = motes[i][1] + Math.round(Math.sin(t / 610 + i * 2.2) * 2);
    const tw = 0.55 + 0.45 * Math.sin(t / 430 + i * 1.7);
    if (tw < 0.12) continue;
    glow(ctx, x, y, 7, 7, p.glow, p.glowFactor * 0.72 * tw);
    rect(ctx, x, y, 2, 2, rgba(LANTERN_LIGHT, 0.58 + 0.34 * tw));
    rect(ctx, x, y, 1, 1, LANTERN_LIGHT);
  }
}

function twinkle(ctx: Ctx, x: number, y: number, size: number, color: string, alpha: number) {
  if (alpha <= 0.05) return;
  rect(ctx, x - size, y, size * 2 + 1, 1, rgba(color, alpha));
  rect(ctx, x, y - size, 1, size * 2 + 1, rgba(color, alpha));
  rect(ctx, x - 1, y - 1, 3, 3, rgba(color, Math.min(1, alpha + 0.16)));
  rect(ctx, x, y, 1, 1, "rgba(255,252,231,.95)");
}

function unlockWishes(ctx: Ctx, p: TownPalette, t: number) {
  const sparks: [number, number][] = [
    [58, 54],
    [102, 51],
    [101, 68],
    [56, 68]
  ];
  for (let i = 0; i < sparks.length; i++) {
    const tw = 0.5 + 0.5 * Math.sin(t / 500 + i * 1.8);
    const [x, y] = sparks[i];
    const drift = Math.round(Math.sin(t / 900 + i) * 1.2);
    glow(ctx, x + drift, y, 9, 9, p.glow, p.glowFactor * 0.4 * (0.4 + tw * 0.6));
    twinkle(ctx, x + drift, y, i % 2 === 0 ? 3 : 2, LANTERN_LIGHT, 0.3 + 0.62 * tw);
  }
}

function rain(ctx: Ctx, p: TownPalette, t: number) {
  for (let i = 0; i < p.rainCount; i++) {
    const d = DROPS[i];
    const y0 = ((d.y + d.phase + t * 0.015 * d.speed) % 112) - 6;
    const x0 = ((d.x - y0 * 0.26) % 184 + 184) % 184 - 8;
    const a = p.rainAlpha * (0.62 + (i % 5) * 0.095);
    ctx.fillStyle = rgba(p.rain, a);
    for (let j = 0; j < d.len; j++) {
      ctx.fillRect(Math.round(x0 - j * 0.26), Math.round(y0 + j), 1, 1);
    }
  }
  // A couple of closer, longer streaks crossing the lower corners.
  for (let i = 0; i < 3; i++) {
    const phase = ((t * 0.045 + i * 37) % 125) - 10;
    const x = i === 0 ? 12 : i === 1 ? 148 : 31;
    const y = phase + i * 8;
    ctx.fillStyle = rgba(p.rain, p.rainAlpha * 0.7);
    for (let j = 0; j < 6; j++) ctx.fillRect(x - Math.round(j * 0.26), Math.round(y) + j, 1, 1);
  }
}

/**
 * Rainy-town backdrop for the Rainlamp world. Follows the same six local day parts and
 * time value `t` as the meadow; `unlock` adds a subtle full-grown species detail.
 */
export function drawRainlampBackdrop(ctx: Ctx, part: DayPart, t: number, unlock: Species | null) {
  const p = TOWN[part];
  sky(ctx, p);
  stars(ctx, p, t);
  clouds(ctx, p, t);
  if (unlock === "dew") unlockRainbow(ctx, p);
  farTown(ctx, p);
  houseLeft(ctx, p, t);
  houseRight(ctx, p, t);
  lanternString(ctx, p, t);
  if (unlock === "lamp") unlockMotes(ctx, p, t);
  if (unlock === "parasol") unlockWishes(ctx, p, t);
  ground(ctx, p, t);
  mat(ctx);
  rain(ctx, p, t);
}
