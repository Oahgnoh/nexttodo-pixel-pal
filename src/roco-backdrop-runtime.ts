/**
 * Roco World's Lakeside Academy of Magic: a fully procedural 160x100 pixel
 * stage. Six day parts share one 20-second loop, so every motion closes on
 * itself without a seam. `t` is elapsed milliseconds.
 */
import type { DayPart } from "./core";

export const ROCO_LOOP_MS = 20000;
const W = 160;
const H = 100;
const WATER_Y = 63;
const FLOOR_Y = 80;
const SKY_H = 63;
const TAU = Math.PI * 2;
const PARTS: readonly DayPart[] = ["dawn", "morning", "afternoon", "dusk", "twilight", "night"];

/* ------------------------------------------------------------- colour + pixels */

type Color = number;
const h = (hex: string): Color => parseInt(hex.slice(1), 16);
const cs = (...hex: string[]): Color[] => hex.map(h);

function mix(a: Color, b: Color, t: number): Color {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * t) << 16) |
    (Math.round(ag + (bg - ag) * t) << 8) |
    Math.round(ab + (bb - ab) * t)
  );
}

const pmod = (a: number, b: number): number => ((a % b) + b) % b;

/** A small RGBA frame with out-of-bounds reads/writes ignored, like a clipped canvas. */
class Frame {
  readonly data: Uint8ClampedArray<ArrayBuffer>;
  readonly alpha: boolean;

  constructor(alpha: boolean, fill?: Color) {
    this.alpha = alpha;
    this.data = new Uint8ClampedArray(W * H * 4);
    if (fill !== undefined) {
      for (let i = 0; i < W * H; i++) {
        const o = i * 4;
        this.data[o] = (fill >> 16) & 255;
        this.data[o + 1] = (fill >> 8) & 255;
        this.data[o + 2] = fill & 255;
        this.data[o + 3] = 255;
      }
    }
  }

  get(x: number, y: number): Color {
    if (x < 0 || x >= W || y < 0 || y >= H) return 0;
    const i = (y * W + x) * 4;
    const d = this.data;
    return (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
  }

  set(x: number, y: number, c: Color): void {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const i = (y * W + x) * 4;
    const d = this.data;
    d[i] = (c >> 16) & 255;
    d[i + 1] = (c >> 8) & 255;
    d[i + 2] = c & 255;
    if (this.alpha) d[i + 3] = 255;
  }

  opacity(x: number, y: number): number {
    if (x < 0 || x >= W || y < 0 || y >= H) return 0;
    return this.data[(y * W + x) * 4 + 3];
  }
}

/** Alpha-composites a layer onto a frame, honouring the layer's transparency. */
function paste(dst: Frame, src: Frame): void {
  const d = dst.data;
  const s = src.data;
  for (let p = 0; p < W * H; p++) {
    const a = s[p * 4 + 3];
    if (a === 0) continue;
    const c = (s[p * 4] << 16) | (s[p * 4 + 1] << 8) | s[p * 4 + 2];
    const i = p * 4;
    if (a === 255) {
      d[i] = (c >> 16) & 255;
      d[i + 1] = (c >> 8) & 255;
      d[i + 2] = c & 255;
    } else {
      const out = mix((d[i] << 16) | (d[i + 1] << 8) | d[i + 2], c, a / 255);
      d[i] = (out >> 16) & 255;
      d[i + 1] = (out >> 8) & 255;
      d[i + 2] = out & 255;
    }
  }
}

/* ---------------------------------------------------------------------- palettes */

interface OrbArt {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly kind: "sun" | "crescent" | "moon";
  readonly core: Color;
  readonly edge: Color;
  readonly halo: readonly [number, Color, number];
  readonly craters: readonly (readonly [number, number, number])[];
}

interface Palette {
  readonly sky: readonly Color[];
  readonly orb: OrbArt;
  readonly cf: readonly Color[];
  readonly cm: readonly Color[];
  readonly cn: readonly Color[];
  readonly mfar: readonly Color[];
  readonly mnear: readonly Color[];
  readonly snow: Color;
  readonly stone: readonly Color[];
  readonly roof: readonly Color[];
  readonly dome: readonly Color[];
  readonly gold: readonly Color[];
  readonly glit: readonly Color[];
  readonly gday: readonly Color[];
  readonly water: readonly Color[];
  readonly veg: readonly Color[];
  readonly ink: Color;
  readonly motes: number;
  readonly stars: number;
  readonly starCol: Color;
  readonly starDim: Color;
  readonly book: readonly Color[];
  readonly iron: readonly Color[];
}

const PALETTES: Record<DayPart, Palette> = {
  dawn: {
    sky: cs("#3a3f86", "#56509f", "#7d60b4", "#a66fb8", "#cf86b2", "#f0a9a4", "#ffd0a6"),
    orb: { x: 128, y: 43, r: 7, kind: "sun", core: h("#fff3c8"), edge: h("#ffd09a"), halo: [16, h("#ffca9f"), 0.42], craters: [] },
    cf: cs("#e0a8c4", "#f3c6d6", "#ffe8df"), cm: cs("#c795bb", "#e8b9d0", "#fff0e3"),
    cn: cs("#b185ae", "#d4a9c8", "#ffe8d6"),
    mfar: cs("#8f7fbb", "#7767a6"), mnear: cs("#62609a", "#4a4a84"), snow: h("#d9bcd8"),
    stone: cs("#f6dccb", "#e0c2b8", "#bfa1ae", "#9a7f97", "#726183"),
    roof: cs("#a69be6", "#6f66c8", "#4b479b", "#35316f", "#262350"),
    dome: cs("#b4e0e0", "#6fb8c2", "#4a8fa6", "#35657f", "#25485e"),
    gold: cs("#ffe8a8", "#f5c67c", "#cf9a5e", "#8e6446"),
    glit: cs("#fff4c6", "#ffd98a", "#f0aa5e"), gday: cs("#d6d4f2", "#a8a8dc", "#7478b8"),
    water: cs("#5a4f96", "#8273b8", "#b8a8dd", "#ffe9dc"),
    veg: cs("#5c7f8e", "#3f626f", "#2b4757"), ink: h("#2a2350"), motes: 6, stars: 7,
    starCol: h("#ffe6d0"), starDim: h("#b49ac8"), book: cs("#fbead8", "#e2c8b8", "#8a5560"),
    iron: cs("#8a7fa6", "#5f567a", "#3d3759")
  },
  morning: {
    sky: cs("#2f7fd6", "#3f95e0", "#58abe8", "#77c1ee", "#9bd4f2", "#c4e6f5", "#e8f5f1"),
    orb: { x: 132, y: 16, r: 6, kind: "sun", core: h("#fff9cc"), edge: h("#ffe89a"), halo: [15, h("#fff0a8"), 0.36], craters: [] },
    cf: cs("#d4ebf7", "#eef8fd", "#ffffff"), cm: cs("#b9deef", "#d9eef8", "#f7fcff"),
    cn: cs("#a4d0e6", "#c8e6f4", "#effaff"),
    mfar: cs("#8fb8dc", "#7fa9d3"), mnear: cs("#6b9cc0", "#5884b0"), snow: h("#e8f5fb"),
    stone: cs("#fbf4e2", "#e7dcc3", "#c7b99f", "#9e8f92", "#7c6f8c"),
    roof: cs("#8ab6f4", "#5686dd", "#3e62b8", "#2c4489", "#1e2c5d"),
    dome: cs("#a2ece0", "#5cc4bd", "#37949b", "#256b75", "#194a55"),
    gold: cs("#fff3b0", "#f8d06a", "#d9a441", "#9b6b2e"),
    glit: cs("#fff8c9", "#ffe08a", "#f6b04c"), gday: cs("#d6f0ff", "#9fcdf0", "#6a9cd2"),
    water: cs("#2f7fb8", "#4d9fd0", "#7dc4e2", "#e6f8ff"),
    veg: cs("#4fa877", "#2f8060", "#1c5a4a"), ink: h("#1c2a52"), motes: 0, stars: 0,
    starCol: h("#ffffff"), starDim: h("#d8f0ff"), book: cs("#fdf3d8", "#e3cfa6", "#8c5148"),
    iron: cs("#6d7f9e", "#495a7e", "#2f3d5c")
  },
  afternoon: {
    sky: cs("#1e70cf", "#2a86dd", "#3f9de7", "#5eb9f0", "#82d0f5", "#a9e2f7", "#d2f0f3"),
    orb: { x: 132, y: 15, r: 7, kind: "sun", core: h("#fffbe0"), edge: h("#fff0a0"), halo: [17, h("#fff3b4"), 0.34], craters: [] },
    cf: cs("#c7e5f2", "#e6f4fb", "#fbfdff"), cm: cs("#b0d9ee", "#d2ecf8", "#ffffff"),
    cn: cs("#9fcde7", "#c5e6f5", "#ffffff"),
    mfar: cs("#7fa9d2", "#6e98c6"), mnear: cs("#5f8db8", "#4d789f"), snow: h("#e6f3f8"),
    stone: cs("#fbf0d8", "#e8d8b6", "#c9b48d", "#a0896e", "#78677a"),
    roof: cs("#84b0f2", "#527fe0", "#395bb8", "#294187", "#1d2c5b"),
    dome: cs("#a6e8dc", "#5cc4bd", "#37949b", "#256b75", "#194a55"),
    gold: cs("#fff3b0", "#f8d06a", "#d9a441", "#9b6b2e"),
    glit: cs("#fff8c9", "#ffe08a", "#f6b04c"), gday: cs("#d6f0ff", "#9fcdf0", "#6a9cd2"),
    water: cs("#2b7fb5", "#4a9dcf", "#7cc6e2", "#e9fbff"),
    veg: cs("#4fa877", "#2f8060", "#1c5a4a"), ink: h("#1c2a52"), motes: 0, stars: 0,
    starCol: h("#ffffff"), starDim: h("#d8f0ff"), book: cs("#fdf0d2", "#e6ce9e", "#8a4e44"),
    iron: cs("#6d7f9e", "#495a7e", "#2f3d5c")
  },
  dusk: {
    sky: cs("#332a6e", "#54307f", "#7c3689", "#a54084", "#cf5477", "#ec7a58", "#ffb066"),
    orb: { x: 130, y: 43, r: 8, kind: "sun", core: h("#fff2c0"), edge: h("#ffb273"), halo: [18, h("#ffab6e"), 0.42], craters: [] },
    cf: cs("#e08a7c", "#f3b18c", "#ffd9a8"), cm: cs("#b56c8d", "#dc8f8e", "#ffc79a"),
    cn: cs("#94568a", "#c07a95", "#f6b490"),
    mfar: cs("#7b4f88", "#643c72"), mnear: cs("#523964", "#3c2c54"), snow: h("#d98a8a"),
    stone: cs("#f2c6a8", "#d8a898", "#b08191", "#86647e", "#5f4a70"),
    roof: cs("#9c7bd0", "#6d4fa6", "#4c377f", "#34275f", "#251c48"),
    dome: cs("#9fd0cc", "#5fa0a6", "#437888", "#315366", "#24394d"),
    gold: cs("#ffeaa0", "#ffc06a", "#d08a4a", "#8c5a3c"),
    glit: cs("#fff6c2", "#ffd27a", "#ff9e48"), gday: cs("#f0c2b0", "#c59a9a", "#9a6a80"),
    water: cs("#4a3a7a", "#6e5594", "#a674a0", "#ffc38a"),
    veg: cs("#6a7a7a", "#455665", "#2c394f"), ink: h("#2a1e4a"), motes: 9, stars: 3,
    starCol: h("#ffe8de"), starDim: h("#b18fb8"), book: cs("#ffe7ba", "#e0b68e", "#7e4548"),
    iron: cs("#8c6f8a", "#5f4a6c", "#3c2e4d")
  },
  twilight: {
    sky: cs("#121438", "#1c2050", "#2b2a6b", "#42347f", "#643c8c", "#8c4a8a", "#c4667e"),
    orb: { x: 130, y: 22, r: 7, kind: "crescent", core: h("#fff6d8"), edge: h("#e6d6b8"), halo: [16, h("#9a8cc8"), 0.30], craters: [] },
    cf: cs("#4a4a86", "#5a5a9a", "#8a7ab8"), cm: cs("#3f3f78", "#50508c", "#7868a8"),
    cn: cs("#33346a", "#42427c", "#62569a"),
    mfar: cs("#3a3a78", "#2e2e66"), mnear: cs("#26285a", "#1b1d46"), snow: h("#7c78b0"),
    stone: cs("#c7c7ec", "#a0a0d2", "#7777b0", "#555590", "#3c3c72"),
    roof: cs("#8f9ae8", "#5c68c0", "#404a98", "#2d3576", "#202651"),
    dome: cs("#9ed8da", "#5e9fb0", "#3f728c", "#2e546d", "#223d55"),
    gold: cs("#f2e3b0", "#d8bc7c", "#aa8c5c", "#76604a"),
    glit: cs("#fff4c0", "#ffd57a", "#ff9e4a"), gday: cs("#9fa6d8", "#7b82b8", "#565c96"),
    water: cs("#1d2760", "#2c3a7a", "#47569a", "#9fb2e6"),
    veg: cs("#34627a", "#224a64", "#17354e"), ink: h("#141a3e"), motes: 13, stars: 26,
    starCol: h("#fff6dc"), starDim: h("#8f92cc"), book: cs("#f2ead6", "#cdbfae", "#5c4a62"),
    iron: cs("#7c84b8", "#4e5688", "#2c3360")
  },
  night: {
    sky: cs("#070b26", "#0d1436", "#141d48", "#1c2a5c", "#253672", "#2f4585", "#3a538f"),
    orb: { x: 130, y: 16, r: 7, kind: "moon", core: h("#fffbe6"), edge: h("#e8dcb4"), halo: [17, h("#8fa7e8"), 0.34], craters: [[129, 14, 1.6], [133, 19, 1.2], [126, 19, 1.0]] },
    cf: cs("#2c3c70", "#3c5088", "#576ea6"), cm: cs("#263460", "#34467a", "#4a5f96"),
    cn: cs("#202c54", "#2c3c6a", "#3e5284"),
    mfar: cs("#243468", "#1c2a58"), mnear: cs("#18234c", "#101a3c"), snow: h("#5f74ae"),
    stone: cs("#d6e2f8", "#aebce0", "#8493c2", "#5d6ca0", "#405080"),
    roof: cs("#9fb2f2", "#6778cc", "#4655a4", "#2f3b7e", "#1f2959"),
    dome: cs("#b0e6e6", "#6fb5c2", "#4a879c", "#356379", "#274858"),
    gold: cs("#f4e7b8", "#dbc188", "#ad9060", "#78624c"),
    glit: cs("#fff8cc", "#ffe08a", "#ffb252"), gday: cs("#8a9cd0", "#6778b0", "#4a5a90"),
    water: cs("#0e1c48", "#172b60", "#26407c", "#6f8fd0"),
    veg: cs("#2a5572", "#1c3f5c", "#132c46"), ink: h("#0a102c"), motes: 15, stars: 38,
    starCol: h("#fffbe8"), starDim: h("#8f9ed2"), book: cs("#eef0e4", "#c2c6c0", "#41465c"),
    iron: cs("#8594c4", "#556496", "#303d6e")
  }
};

type StarSpot = readonly [number, number, number, number];
// Seeded Python tables, kept literal so the runtime matches the design renders.
const STARS: Record<DayPart, readonly StarSpot[]> = {
  dawn: [[157, 40, 0.5670105395957115, 1], [85, 1, 0.45883249537249515, 1], [7, 33, 0.9765156490365514, 1], [97, 37, 0.480144556860549, 1], [143, 24, 0.6947192869050248, 1], [65, 41, 0.41352275965771723, 2], [127, 12, 0.6240121838508549, 1]],
  morning: [],
  afternoon: [],
  dusk: [[95, 28, 0.17120415885529716, 1], [104, 0, 0.7375530327317636, 1], [113, 16, 0.7156487692204144, 1]],
  twilight: [[119, 35, 0.5207697759720291, 1], [14, 38, 0.8833689686314098, 1], [85, 31, 0.8199039810310035, 1], [149, 15, 0.13139245534203225, 1], [51, 24, 0.24763240414432475, 1], [0, 2, 0.06728278715428282, 1], [116, 40, 0.4024516797168859, 1], [146, 31, 0.541519302321548, 1], [31, 42, 0.23895117793952603, 1], [62, 4, 0.7882223080244957, 1], [152, 37, 0.32568969203391085, 2], [52, 23, 0.11207886978964221, 1], [68, 21, 0.4923376929936698, 1], [130, 5, 0.06468670600659332, 1], [101, 0, 0.05470643777365625, 1], [149, 13, 0.2761436776600448, 1], [109, 14, 0.4310761765462291, 1], [105, 30, 0.6567185662724097, 1], [128, 41, 0.4649464888068896, 1], [102, 39, 0.44663247839076015, 1], [13, 41, 0.7259956172140053, 1], [90, 29, 0.7798119790891845, 1], [113, 36, 0.8873539981785689, 1], [71, 7, 0.9928520931306515, 1], [82, 5, 0.7102227900931491, 1], [133, 38, 0.5924530097518834, 1]],
  night: [[62, 34, 0.14307231380600682, 2], [105, 18, 0.9720242864162767, 1], [104, 45, 0.5031831530983051, 2], [143, 35, 0.8507329132814361, 1], [121, 33, 0.980065968488832, 1], [56, 10, 0.5539448566902202, 1], [144, 46, 0.46646908749774874, 1], [30, 40, 0.7285885337679844, 1], [93, 39, 0.6249385841113476, 1], [106, 16, 0.4896612583770589, 1], [104, 9, 0.14433039017727234, 1], [96, 17, 0.3225356925933761, 1], [7, 22, 0.6921117737151525, 1], [8, 10, 0.8489624556019367, 1], [41, 34, 0.5355129700157075, 1], [147, 40, 0.04251452260460975, 1], [20, 17, 0.8158855587870377, 2], [48, 8, 0.358925733400722, 1], [41, 1, 0.6103003925283463, 1], [96, 14, 0.8119034555602515, 1], [29, 40, 0.4293587989563358, 1], [31, 12, 0.9276377741057004, 1], [59, 31, 0.11299359180932733, 2], [86, 14, 0.34780133106751154, 1], [22, 5, 0.1959184714802048, 1], [23, 5, 0.9217317456082498, 2], [68, 12, 0.08003830142126722, 2], [144, 5, 0.26996055974847, 1], [44, 32, 0.6549019561797237, 1], [37, 43, 0.2084413415450792, 1], [11, 33, 0.5264066929409829, 1], [69, 5, 0.6190150664195286, 1], [113, 23, 0.6964921185300897, 1], [5, 3, 0.28741342245576096, 1], [28, 31, 0.5151973594110002, 2], [9, 25, 0.7198734661797124, 1], [43, 20, 0.4085016804572055, 1], [157, 37, 0.7738609317032046, 1]],
};
type MoteSpot = readonly [number, number, number, number];
const MOTES: Record<DayPart, readonly MoteSpot[]> = {
  dawn: [[37, 65, 0.9784193162671468, 3], [20, 69, 0.14149495631842968, 1], [50, 56, 0.7610709546391334, 2], [50, 68, 0.34847130836430507, 2], [14, 46, 0.9418481938485954, 3], [120, 65, 0.5766722336432627, 2]],
  morning: [],
  afternoon: [],
  dusk: [[27, 75, 0.5068656711988724, 1], [45, 70, 0.3757601660405039, 1], [115, 76, 0.23457498990403458, 1], [101, 58, 0.9964581898287418, 1], [37, 56, 0.15451887293739797, 3], [36, 54, 0.04241872314051687, 3], [82, 61, 0.5609499485041015, 3], [55, 52, 0.3481278311016065, 2], [71, 66, 0.34945068944419266, 2]],
  twilight: [[73, 67, 0.6441197210056777, 1], [124, 53, 0.6213920449699851, 1], [45, 47, 0.7604773288491262, 2], [65, 75, 0.9058750932475418, 2], [138, 56, 0.18831623386778162, 1], [89, 72, 0.03116206174875724, 3], [107, 46, 0.7035458199496676, 1], [9, 75, 0.7010915240095918, 1], [122, 61, 0.09245003782915495, 1], [98, 64, 0.605851124598626, 1], [24, 52, 0.11371383585183792, 2], [118, 66, 0.23949081520738014, 3], [88, 71, 0.6206992518387529, 3]],
  night: [[125, 57, 0.7570938269140143, 2], [52, 70, 0.19958619304033376, 2], [139, 61, 0.4081813015338942, 1], [123, 67, 0.5460103569804944, 2], [118, 78, 0.2080289861832254, 3], [77, 77, 0.5444082411992559, 3], [71, 78, 0.5690942461238594, 2], [6, 66, 0.49189795825712745, 1], [65, 63, 0.6202804905282661, 2], [128, 51, 0.7049277601454303, 1], [19, 52, 0.09609773614382244, 3], [141, 63, 0.2085858302512833, 2], [49, 51, 0.7670108341387931, 1], [109, 58, 0.4861106099112237, 1], [91, 75, 0.11449219549346545, 1]],
};
type Ripple = readonly [number, number, number, number, number];
const RIPPLES: readonly Ripple[] = [[67, 114, 5, 0.9918883991882074, 2], [68, 86, 2, 0.9226950812763804, 2], [73, 140, 5, 0.601492809422064, 1], [78, 29, 2, 0.8881824637439067, 1], [77, 0, 4, 0.2871657057438832, 1], [65, 53, 4, 0.5011468762577181, 1], [73, 8, 4, 0.6096305932686482, 2], [72, 19, 4, 0.8688575832167089, 2], [71, 24, 5, 0.16805076607252578, 1], [68, 55, 5, 0.08845545632130014, 1], [76, 122, 2, 0.5361973374607542, 2], [78, 81, 4, 0.18775515993205683, 1], [66, 31, 2, 0.006235033096985698, 1], [73, 67, 4, 0.8262495846353061, 1], [75, 30, 5, 0.38564053270825027, 2], [74, 127, 5, 0.4223024874850331, 1], [69, 150, 4, 0.6760443861894491, 2], [72, 13, 2, 0.8853747384364492, 1], [68, 148, 5, 0.15063190220658418, 1], [75, 125, 5, 0.012703969053108444, 1], [71, 91, 5, 0.15833426369714776, 1], [65, 72, 4, 0.3012659581482412, 1], [78, 142, 5, 0.5684883159990057, 1], [71, 18, 4, 0.09740782817126514, 2], [73, 51, 3, 0.6428001215108019, 1], [73, 75, 5, 0.6623131227799698, 1]];

/* ------------------------------------------------------------ sky and horizon */

function skyAt(pal: Palette, y: number): Color {
  const cols = pal.sky;
  const n = cols.length;
  return cols[Math.min(n - 1, Math.max(0, Math.floor((y * n) / SKY_H)))];
}

function drawSky(img: Frame, pal: Palette): void {
  const cols = pal.sky;
  const n = cols.length;
  const bounds: number[] = [];
  for (let i = 0; i <= n; i++) bounds.push(Math.round((i * SKY_H) / n));
  for (let i = 0; i < n; i++) {
    for (let y = bounds[i]; y <= bounds[i + 1] - 1; y++) {
      for (let x = 0; x < W; x++) img.set(x, y, cols[i]);
    }
  }
  // One dithered pixel row at each band edge keeps the gradient from looking ruled.
  for (let i = 1; i < n; i++) {
    const y = bounds[i];
    const b = cols[i];
    for (let x = 0; x < W; x++) if ((x * 5 + y * 3) % 11 === 0) img.set(x, y - 1, b);
  }
}

function drawOrb(img: Frame, pal: Palette): void {
  const o = pal.orb;
  const ox = o.x;
  const oy = o.y;
  const r = o.r;
  const [hr, hc, dens] = o.halo;
  for (let y = Math.max(0, oy - hr); y < Math.min(SKY_H, oy + hr + 1); y++) {
    for (let x = Math.max(0, ox - hr); x < Math.min(W, ox + hr + 1); x++) {
      const dd = Math.hypot(x - ox, y - oy);
      if (dd <= hr && dd >= r - 1) {
        const f = dens * Math.pow(1 - (dd - r) / (hr - r + 1e-6), 1.5);
        if ((x * 7 + y * 13) % 19 / 19 < f) img.set(x, y, mix(img.get(x, y), hc, 0.75));
      }
    }
  }
  for (let y = oy - r - 1; y <= oy + r + 1; y++) {
    for (let x = ox - r - 1; x <= ox + r + 1; x++) {
      if (!(x >= 0 && x < W && y >= 0 && y < SKY_H)) continue;
      const dd = Math.hypot(x - ox, y - oy);
      if (dd > r + 0.35) continue;
      if (o.kind === "crescent" && Math.hypot(x - (ox + 3.2), y - (oy - 1.4)) <= r * 0.92) continue;
      let c = o.core;
      if (dd > r - 1.2) c = o.edge;
      else if (x - ox + (y - oy) > r * 0.85) c = mix(o.core, o.edge, 0.5);
      for (const [ccx, ccy, cr] of o.craters) {
        if (Math.hypot(x - ccx, y - ccy) <= cr) c = mix(o.core, o.edge, 0.85);
      }
      img.set(x, y, c);
    }
  }
  if (o.kind === "sun") {
    const ray = mix(o.core, h("#ffffff"), 0.5);
    const arms: readonly (readonly [number, number])[] = [
      [r + 3, 0], [-r - 3, 0], [0, r + 3], [0, -r - 3]
    ];
    for (const [dx, dy] of arms) {
      if (oy + dy >= 0 && oy + dy < SKY_H) {
        img.set(ox + dx, oy + dy, ray);
        if (dx === 0) img.set(ox, oy + dy + (dy > 0 ? 1 : -1), ray);
        else img.set(ox + dx + (dx > 0 ? 1 : -1), oy, ray);
      }
    }
  }
}

function drawStars(img: Frame, part: DayPart, u: number, pal: Palette): void {
  const stars = STARS[part];
  if (stars.length === 0) return;
  for (let i = 0; i < stars.length; i++) {
    const [x, y, ph, sz] = stars[i];
    const k = 2 + (i % 3);
    const s = Math.sin(TAU * k * u + ph * TAU);
    let c: Color;
    if (s > 0.25) c = pal.starCol;
    else if (s < -0.45) c = pal.starDim;
    else c = mix(pal.starDim, pal.starCol, 0.55);
    img.set(x, y, c);
    if (sz === 2 && s > 0.55) {
      const arms: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dx, dy] of arms) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx >= 0 && xx < W && yy >= 0 && yy < 48) img.set(xx, yy, mix(img.get(xx, yy), pal.starDim, 0.7));
      }
    }
  }
}

function drawShootingStar(img: Frame, part: DayPart, u: number, pal: Palette): void {
  if (part !== "night") return;
  if (!(u >= 0.4 && u <= 0.52)) return;
  const p = (u - 0.4) / 0.12;
  const hx = 100 + p * 36;
  const hy = 5 + p * 14;
  for (let i = 0; i < 9; i++) {
    const x = Math.round(hx - i * 1.15);
    const y = Math.round(hy - i * 0.42);
    if (x >= 0 && x < W && y >= 0 && y < SKY_H) {
      const c = i < 2 ? pal.starCol : mix(pal.starDim, pal.starCol, Math.max(0, 1 - i / 9));
      img.set(x, y, c);
    }
  }
}

function ridgeFar(x: number): number {
  const base = 51;
  let y = base;
  for (const [cx, amp, wid] of [[118, 13, 12], [146, 11, 15], [92, 7, 9], [163, 9, 11], [30, 5, 22]] as const) {
    y = Math.min(y, base - amp * Math.exp(-Math.pow((x - cx) / wid, 2)));
  }
  return y;
}

function ridgeNear(x: number): number {
  const base = 58;
  let y = base;
  for (const [cx, amp, wid] of [[140, 8, 10], [158, 9, 13], [112, 5, 8], [96, 3, 7], [20, 4, 20]] as const) {
    y = Math.min(y, base - amp * Math.exp(-Math.pow((x - cx) / wid, 2)));
  }
  return y;
}

function drawRidge(
  img: Frame, pal: Palette, fn: (x: number) => number, cols: readonly Color[], snowCol: Color, snowLine: number
): void {
  const [top, body] = cols;
  for (let x = 0; x < W; x++) {
    const ry = Math.round(fn(x));
    for (let y = Math.max(0, ry); y < SKY_H; y++) {
      let c = body;
      if (y === ry || y === ry + 1) c = top;
      if (y <= snowLine && ry <= snowLine - 2 && y <= ry + 2) c = snowCol;
      if (y >= 58 && (x + y) % 2 === 0) c = mix(c, skyAt(pal, y), 0.35);
      img.set(x, y, c);
    }
  }
}

/* ------------------------------------------------------------------- clouds */

type CloudName = "big" | "med" | "small" | "wisp";
type CloudLayer = "far" | "mid" | "near";

const CLOUD_TEMPLATES: Record<CloudName, { w: number; h: number; puffs: readonly (readonly [number, number, number, number])[] }> = {
  big: { w: 40, h: 11, puffs: [[10, 9, 8, 6], [19, 6, 10, 7], [29, 8, 7, 5], [36, 10, 4, 4]] },
  med: { w: 25, h: 9, puffs: [[6, 8, 5, 4], [13, 6, 6, 5], [19, 8, 4, 4]] },
  small: { w: 15, h: 5, puffs: [[4, 4, 4, 3], [8, 3, 5, 3], [12, 4, 3, 3]] },
  wisp: { w: 21, h: 4, puffs: [[5, 3, 6, 2], [12, 2, 5, 2], [16, 3, 3, 2]] }
};
const CLOUD_MASK: Partial<Record<CloudName, boolean[][]>> = {};

function cloudMask(name: CloudName): boolean[][] {
  const cached = CLOUD_MASK[name];
  if (cached) return cached;
  const { w, h, puffs } = CLOUD_TEMPLATES[name];
  const m: boolean[][] = Array.from({ length: h }, () => new Array<boolean>(w).fill(false));
  for (const [cx, cy, rx, ry] of puffs) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) <= 1) m[y][x] = true;
      }
    }
  }
  // Flat bottoms: fill down from the first covered pixel in each column.
  for (let x = 0; x < w; x++) {
    const top = m.findIndex((row) => row[x]);
    if (top >= 0) for (let y = top; y < h; y++) m[y][x] = true;
  }
  CLOUD_MASK[name] = m;
  return m;
}

function drawCloud(
  img: Frame, x: number, y: number, name: CloudName, flip: boolean, cols: readonly Color[]
): void {
  const m = cloudMask(name);
  const w = m[0].length;
  const h = m.length;
  const light = cols[0];
  const body = cols[1];
  const shade = cols[2];
  const tops: number[] = [];
  for (let dx = 0; dx < w; dx++) {
    const top = m.findIndex((row) => row[dx]);
    tops.push(top < 0 ? h : top);
  }
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      if (!m[dy][dx]) continue;
      const sx = flip ? w - 1 - dx : dx;
      const xx = x + sx;
      const yy = y + dy;
      if (!(xx >= 0 && xx < W && yy >= 0 && yy < H)) continue;
      const off = dy - tops[dx];
      let c: Color;
      if (off <= 0) c = light;
      else if (off === 1) c = mix(light, body, 0.6);
      else if (dy >= h - 2) c = shade;
      else if (dy === h - 3) c = mix(body, shade, 0.45);
      else c = body;
      img.set(xx, yy, c);
    }
  }
}

// (template, y, phase, flip). Every cloud crosses the whole span exactly once per
// loop, which keeps the wrap seamlessly off-screen.
const CLOUD_LAYOUT: Record<CloudLayer, readonly (readonly [CloudName, number, number, boolean])[]> = {
  far: [["wisp", 10, 0.9962, false], ["small", 17, 0.2581, true], ["wisp", 6, 0.4459, false]],
  mid: [["med", 30, 0.4338, false], ["big", 25, 0.0105, true], ["small", 37, 0.539, false]],
  near: [["big", 47, 0.4667, false], ["med", 51, 0.9831, true]]
};

function drawCloudLayer(img: Frame, layer: CloudLayer, u: number, pal: Palette): void {
  const cols = layer === "far" ? pal.cf : layer === "mid" ? pal.cm : pal.cn;
  for (const [name, y, phase, flip] of CLOUD_LAYOUT[layer]) {
    const w = CLOUD_TEMPLATES[name].w;
    const span = W + w + 28;
    const x = Math.round(-w - 14 + ((u + phase) % 1) * span);
    drawCloud(img, x, y, name, flip, cols);
  }
}

function drawCypress(img: Frame, pal: Palette, x: number, base: number, hgt: number, wid: number): void {
  const veg = pal.veg;
  for (let i = 0; i < hgt; i++) {
    const t = i / Math.max(1, hgt - 1);
    const hw = Math.max(0, Math.round(wid * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.86)), 0.8)));
    const yy = base - hgt + 1 + i;
    for (let dx = -hw; dx <= hw; dx++) {
      let c = veg[2];
      if (dx <= -hw + 1 || (dx <= -hw + 2 && i < hgt * 0.72)) c = veg[1];
      if (dx === -hw && i < hgt * 0.6 && (i + x) % 3 === 0) c = veg[0];
      if (dx === hw) c = mix(veg[2], pal.ink, 0.35);
      img.set(x + dx, yy, c);
    }
  }
  for (let i = 0; i < 3; i++) img.set(x, base + i, veg[2]);
}

function drawBirds(img: Frame, part: DayPart, u: number, pal: Palette): void {
  if (part === "twilight" || part === "night") return;
  const dark = mix(pal.sky[0], pal.ink, 0.55);
  for (let i = 0; i < 3; i++) {
    const bx = Math.round(((i * 17 + 22 + u * 86) % (W + 24)) - 12);
    const by = 24 + i * 4 + Math.round(Math.sin(TAU * (2 * u + i * 0.31)) * 3);
    const flap = Math.trunc(u * 50 + i * 3) % 2;
    const wing: readonly (readonly [number, number])[] = flap === 0
      ? [[bx - 3, by - 1], [bx - 2, by], [bx - 1, by - 1], [bx, by], [bx + 1, by - 1], [bx + 2, by], [bx + 3, by - 1]]
      : [[bx - 3, by + 1], [bx - 2, by], [bx - 1, by - 1], [bx, by], [bx + 1, by - 1], [bx + 2, by], [bx + 3, by + 1]];
    for (const [wx, wy] of wing) {
      if (wx >= 0 && wx < W && wy >= 0 && wy < 50) img.set(wx, wy, dark);
    }
  }
}

/* ---------------------------------------- the academy (drawn on its own layer so the lake can mirror it) */

// x, y, w, h, kind, lit-at-dawn
const WINDOWS: readonly (readonly [number, number, number, number, string, boolean])[] = [
  [11, 51, 5, 7, "wing", true],
  [19, 51, 5, 7, "wing", false],
  [27, 51, 5, 7, "wing", true],
  [35, 51, 5, 7, "wing", false],
  [44, 42, 9, 10, "grand", true],
  [60, 52, 4, 6, "wing", true],
  [66, 52, 4, 6, "wing", false],
  [74, 49, 4, 7, "obs", false]
];
const GRAND_GLASS = cs("#67d4ee", "#8f7be8", "#f38ab0", "#ffd27a", "#f38ab0", "#8f7be8", "#67d4ee");

/** Row offsets and widths for a pointed arch (1px tip broadening to w). */
function archShape(w: number, h: number): [number, number][] {
  const out: [number, number][] = [];
  const peak = Math.max(1, Math.floor((w + 1) / 2));
  for (let dy = 0; dy < h; dy++) {
    const ww = dy >= peak - 1 ? w : 1 + 2 * dy;
    out.push([Math.floor((w - ww) / 2), ww]);
  }
  return out;
}

function windowLit(part: DayPart, idx: number): boolean {
  if (part === "dusk" || part === "twilight" || part === "night") return true;
  if (part === "dawn") return WINDOWS[idx][5];
  return false;
}

function drawWindow(layer: Frame, pal: Palette, part: DayPart, idx: number, u: number): void {
  const [x, y, w, h, kind] = WINDOWS[idx];
  const st = pal.stone;
  const glit = pal.glit;
  const gday = pal.gday;
  const ink = pal.ink;
  const lit = windowLit(part, idx);
  // stone frame arch (1px larger, clipped at the wall base)
  for (let dy = 0; dy < h + 2; dy++) {
    const [ox, ww] = archShape(w + 2, h + 2)[dy];
    const yy = y - 1 + dy;
    if (yy >= 60) continue;
    for (let i = 0; i < ww; i++) layer.set(x - 1 + ox + i, yy, dy >= Math.floor((h + 1) / 2) ? st[3] : st[2]);
  }
  // glass
  for (let dy = 0; dy < h; dy++) {
    const [ox, ww] = archShape(w, h)[dy];
    const yy = y + dy;
    for (let i = 0; i < ww; i++) {
      const xx = x + ox + i;
      let c: Color;
      if (kind === "grand") {
        const ci = Math.min(GRAND_GLASS.length - 1, Math.floor((i * GRAND_GLASS.length) / w));
        c = GRAND_GLASS[ci];
        c = lit ? mix(c, glit[0], 0.28) : mix(c, ink, 0.22);
        if (dy < 2) c = mix(c, glit[0], 0.35);
        if (i === Math.floor(w / 2) || dy === Math.floor(h / 2)) c = mix(c, ink, 0.55);
      } else if (lit) {
        const pulse = 0.18 * Math.sin(TAU * (2 * u + idx * 0.17));
        let base = (i + dy) % 3 ? glit[1] : glit[0];
        if (dy >= h - 2 || i === ww - 1) base = glit[2];
        if ((xx * 7 + yy * 5 + idx) % 11 === 0) base = glit[0];
        c = mix(base, glit[0], Math.max(0, pulse));
      } else {
        c = gday[1];
        if (dy < 2 || i < 2) c = gday[0];
        if ((i + dy) % 7 === 0) c = gday[0];
        if (dy >= h - 2 || i === ww - 1) c = gday[2];
      }
      layer.set(xx, yy, c);
    }
  }
  // mullions for wide lit windows
  if (kind !== "grand" && w >= 5 && lit) {
    for (let dy = 0; dy < h - 2; dy++) layer.set(x + Math.floor(w / 2), y + 2 + dy, mix(st[3], ink, 0.3));
    layer.set(x + 1, y + Math.floor(h / 2), st[3]);
    layer.set(x + w - 2, y + Math.floor(h / 2), st[3]);
  }
  // sill
  if (y + h + 1 < 60) {
    for (let i = -1; i <= w; i++) layer.set(x + i, y + h + 1, i % 2 ? st[3] : st[2]);
  }
}

const CLOCK_X = 48;
const CLOCK_Y = 31;
const CLOCK_R = 7.4;

function drawClock(layer: Frame, pal: Palette, part: DayPart, u: number): void {
  const cx = CLOCK_X;
  const cy = CLOCK_Y;
  const r = CLOCK_R;
  const g = pal.gold;
  const ink = pal.ink;
  const warm = part === "dusk" || part === "twilight" || part === "night";
  const dial = mix(h("#fff9e8"), pal.glit[0], warm ? 0.3 : 0.06);
  for (let y = Math.trunc(cy - r - 1); y < Math.trunc(cy + r + 2); y++) {
    for (let x = Math.trunc(cx - r - 1); x < Math.trunc(cx + r + 2); x++) {
      const dd = Math.hypot(x - cx, y - cy);
      if (dd > r + 0.35) continue;
      let c: Color;
      if (dd > r - 1.25) {
        c = g[1];
        if (x - cx + (y - cy) < -4) c = g[0];
        else if (x - cx + (y - cy) > 4) c = g[3];
      } else {
        c = dial;
        if (dd > r - 1.9 && (x + y) % 2 === 0) c = mix(dial, g[2], 0.35);
      }
      layer.set(x, y, c);
    }
  }
  // hour ticks
  for (let i = 0; i < 12; i++) {
    const ang = (i * TAU) / 12;
    const rr = i % 3 === 0 ? r - 2.6 : r - 2.1;
    const xx = Math.round(cx + Math.cos(ang) * rr);
    const yy = Math.round(cy + Math.sin(ang) * rr);
    layer.set(xx, yy, i % 3 === 0 ? ink : mix(ink, g[2], 0.4));
  }
  // daylight glints on the clock glass: two soft arcs + one small star
  if (part === "dawn" || part === "morning" || part === "afternoon") {
    const glintA = 0.55 + 0.25 * Math.sin(TAU * u + 0.6);
    for (let s = 0; s < 11; s++) {
      const ang = ((200 + s * 5.2) * Math.PI) / 180;
      const rr = r - 3.3;
      const xx = Math.round(cx + Math.cos(ang) * rr);
      const yy = Math.round(cy + Math.sin(ang) * rr);
      layer.set(xx, yy, mix(layer.get(xx, yy), h("#ffffff"), glintA));
    }
    for (let s = 0; s < 6; s++) {
      const ang = ((212 + s * 4.4) * Math.PI) / 180;
      const rr = r - 4.5;
      const xx = Math.round(cx + Math.cos(ang) * rr);
      const yy = Math.round(cy + Math.sin(ang) * rr);
      layer.set(xx, yy, mix(layer.get(xx, yy), h("#ffffff"), glintA * 0.7));
    }
    const gx = cx + 2;
    const gy = cy - 4;
    for (const [ddx, ddy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
      layer.set(gx + ddx, gy + ddy, mix(layer.get(gx + ddx, gy + ddy), h("#ffffff"), ddx === 0 && ddy === 0 ? 0.85 : 0.5));
    }
  }
  // hands: the hour hand rests at ten, the minute hand makes one turn per loop
  const hand = (angle: number, length: number, color: Color, thick = false): void => {
    const steps = Math.max(3, Math.trunc(length * 3));
    for (let s = 0; s <= steps; s++) {
      const rr = (length * s) / steps;
      const xx = Math.round(cx + Math.cos(angle) * rr);
      const yy = Math.round(cy + Math.sin(angle) * rr);
      layer.set(xx, yy, color);
      if (thick && rr < length * 0.6) layer.set(xx + 1, yy, color);
    }
  };
  hand((TAU * 10) / 12 - TAU / 4, 3, ink, true);
  hand(TAU * u - TAU / 4, 4.8, mix(ink, pal.roof[1], 0.35));
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      layer.set(cx + dx, cy + dy, Math.abs(dx) + Math.abs(dy) === 1 ? g[2] : g[0]);
    }
  }
}

/** Gentle daylight bloom around the clock glass, drawn on the composited scene. */
function drawClockHalo(img: Frame, pal: Palette, part: DayPart, u: number): void {
  if (!(part === "dawn" || part === "morning" || part === "afternoon")) return;
  const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u + 0.9);
  for (let y = 21; y < 42; y++) {
    for (let x = 38; x < 59; x++) {
      const dd = Math.hypot(x - CLOCK_X, y - CLOCK_Y);
      if (dd > CLOCK_R + 0.35 && dd <= CLOCK_R + 1.5) {
        img.set(x, y, mix(img.get(x, y), pal.glit[0], 0.2 + 0.1 * pulse));
      } else if (dd > CLOCK_R + 1.5 && dd <= CLOCK_R + 3.1 && (x + y) % 2 === 0) {
        img.set(x, y, mix(img.get(x, y), pal.glit[0], 0.09 + 0.05 * pulse));
      }
    }
  }
}

function drawBanner(
  layer: Frame, pal: Palette, x: number, y: number, w: number, length: number, u: number, phase: number
): void {
  let hi = pal.ink > 0x555555 ? h("#e2606a") : h("#b63a52");
  let body = h("#b83c55");
  let shade = h("#7e2947");
  const g = pal.gold;
  // damp colours towards the night palette so banners do not glow in the dark
  if (pal.stone[1] < 0xb0b0b0) {
    hi = mix(hi, pal.ink, 0.25);
    body = mix(body, pal.ink, 0.3);
    shade = mix(shade, pal.ink, 0.3);
  }
  for (let row = 0; row < length; row++) {
    const t = row / Math.max(1, length - 1);
    const shift = Math.round(Math.sin(TAU * 2 * u + t * 3.4 + phase) * 1.7 * t);
    for (let i = 0; i < w; i++) {
      const yy = y + row;
      const xx = x + i + shift;
      let c: Color;
      if (row < 2 || row >= length - 1) c = row < 2 ? g[1] : g[2];
      else if (i === 0) c = hi;
      else if (i === w - 1) c = shade;
      else if ((row + i) % 4 === 0) c = hi;
      else c = body;
      // swallow-tail notch at the foot
      if (row >= length - 2 && (i === Math.floor((w - 1) / 2) || i === Math.floor(w / 2))) continue;
      layer.set(xx, yy, c);
    }
  }
}

function drawFlag(layer: Frame, pal: Palette, x: number, y: number, u: number, length = 9): void {
  let c1 = h("#e2606a");
  let c2 = h("#b83c55");
  const stone = pal.stone[1];
  const sum = ((stone >> 16) & 255) + ((stone >> 8) & 255) + (stone & 255);
  if (sum < 520) {
    c1 = mix(c1, pal.ink, 0.25);
    c2 = mix(c2, pal.ink, 0.25);
  }
  for (let i = 0; i < length; i++) {
    const hh = 5 - Math.round((i * 3.6) / length);
    const dy = Math.round(Math.sin(TAU * 2 * u - i * 0.75) * 1.3 * (i / length));
    for (let j = 0; j < hh; j++) {
      const yy = y + j + dy;
      if (yy >= 0 && yy < H) layer.set(x + i, yy, j < hh - 1 ? c1 : c2);
    }
  }
}

function drawAcademy(pal: Palette, part: DayPart, u: number): Frame {
  const layer = new Frame(true);
  const st = pal.stone;
  const roof = pal.roof;
  const dome = pal.dome;
  const g = pal.gold;

  // ---- left wing: plaster wall, pitched roof with a small chimney ----
  for (let x = 6; x < 43; x++) {
    let top: number;
    if (x < 16) top = 42 + Math.round((16 - x) * 0.55);
    else if (x > 30) top = 42 + Math.round((x - 30) * 0.55);
    else top = 42;
    top = Math.min(top, 48);
    for (let y = top; y < 49; y++) {
      let c: Color;
      if (y === top) c = roof[0];
      else if (y >= 47) c = roof[3];
      else if ((x * 3 + y) % 7 === 0) c = roof[2];
      else c = roof[1];
      layer.set(x, y, c);
    }
  }
  // ridge cap
  for (let x = 15; x < 32; x++) layer.set(x, 42, roof[0]);
  // chimney
  for (let y = 35; y < 45; y++) {
    layer.set(13, y, st[2]);
    layer.set(14, y, st[1]);
    layer.set(15, y, st[1]);
    layer.set(16, y, st[3]);
  }
  for (let x = 12; x < 18; x++) {
    layer.set(x, 34, st[0]);
    layer.set(x, 35, st[3]);
  }
  // wall
  for (let y = 49; y < 61; y++) {
    for (let x = 8; x < 41; x++) {
      let c = st[1];
      if (y === 49) c = st[3];
      else if (x >= 38) c = st[2];
      else if ((y + 2) % 4 === 0 && (x + y) % 5 === 0) c = st[2];
      else if ((x + y * 2) % 17 === 0) c = st[0];
      layer.set(x, y, c);
    }
  }
  // stone corner quoins
  for (let y = 50; y < 61; y += 2) {
    layer.set(8, y, st[0]);
    layer.set(40, y, st[3]);
  }

  // ---- right wing ----
  for (let x = 57; x < 71; x++) {
    let top = 45 + Math.round(Math.abs(x - 64) * 0.45);
    top = Math.min(top, 50);
    for (let y = top; y < 51; y++) {
      let c: Color;
      if (y === top) c = roof[0];
      else if (y >= 49) c = roof[3];
      else if ((x + y) % 5 === 0) c = roof[2];
      else c = roof[1];
      layer.set(x, y, c);
    }
  }
  for (let y = 50; y < 61; y++) {
    for (let x = 57; x < 71; x++) {
      let c = st[1];
      if (y === 50) c = st[3];
      else if (x >= 68) c = st[2];
      layer.set(x, y, c);
    }
  }

  // ---- clock tower shaft ----
  for (let y = 22; y < 61; y++) {
    for (let x = 39; x < 58; x++) {
      let c = st[1];
      if (x === 39 || x === 40) c = st[0];
      else if (x >= 55) c = st[2];
      else if (x === 57) c = st[3];
      else if ((x * 5 + y * 3) % 23 === 0) c = st[2];
      if (y === 60) c = st[3];
      layer.set(x, y, c);
    }
  }
  // stone courses
  for (const yy of [36, 45, 55]) {
    for (let x = 42; x < 56; x++) if ((x + yy) % 3) layer.set(x, yy, st[2]);
  }
  // corner buttresses
  for (let y = 46; y < 61; y++) {
    layer.set(41, y, st[0]);
    layer.set(56, y, st[3]);
  }
  // cornice under the spire
  for (let x = 36; x < 61; x++) {
    layer.set(x, 21, x % 4 ? g[1] : g[0]);
    layer.set(x, 22, st[0]);
    layer.set(x, 23, st[2]);
  }
  for (let x = 37; x < 60; x++) layer.set(x, 24, st[3]);

  // ---- spire ----
  const tipY = 3;
  for (let y = tipY; y < 21; y++) {
    const hw = Math.round(((y - tipY) / (20 - tipY)) * 13);
    for (let x = 48 - hw; x <= 48 + hw; x++) {
      const dx = x - 48;
      let c = roof[1];
      if (dx < -hw * 0.35) c = roof[0];
      else if (dx > hw * 0.45) c = roof[2];
      if (dx > hw * 0.8) c = roof[3];
      // tile rows
      if ((y + Math.floor(dx / 3)) % 4 === 0 && dx % 3 === 0) c = mix(c, roof[3], 0.5);
      layer.set(x, y, c);
    }
  }
  // gold finial + pole + flag
  for (let y = 1; y < 4; y++) layer.set(48, y, g[1]);
  layer.set(48, 0, g[0]);
  layer.set(47, 3, g[2]);
  layer.set(49, 3, g[2]);
  drawFlag(layer, pal, 49, 1, u, 9);

  // ---- observatory tower ----
  for (let y = 45; y < 61; y++) {
    for (let x = 70; x < 83; x++) {
      let c = st[1];
      if (x <= 71) c = st[0];
      else if (x >= 80) c = st[2];
      if (x === 82) c = st[3];
      if (y === 45) c = st[0];
      if (y === 60) c = st[3];
      layer.set(x, y, c);
    }
  }
  // cornice band above the shaft
  for (let x = 69; x < 84; x++) {
    layer.set(x, 45, x % 3 ? g[2] : g[1]);
    layer.set(x, 46, st[3]);
  }
  // dome (half ellipse)
  for (let y = 36; y < 46; y++) {
    for (let x = 67; x < 86; x++) {
      const dd = Math.pow((x - 76) / 9, 2) + Math.pow((y - 46) / 10, 2);
      if (dd <= 1 && y <= 46) {
        let c = dome[1];
        if (dd > 0.82) c = dome[2];
        if (x < 72 && y < 45) c = (x + y) % 2 ? dome[0] : dome[1];
        if ((x - 76) % 3 === 0) c = dome[2];
        if (y >= 44) c = dome[3];
        layer.set(x, y, c);
      }
    }
  }
  // finial
  layer.set(76, 35, g[1]);
  layer.set(76, 34, g[0]);
  // small round window on the dome
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) {
        const cnt = Math.abs(dx) + Math.abs(dy);
        const c = cnt === 2
          ? mix(st[3], g[2], 0.3)
          : windowLit(part, 7) ? pal.glit[1] : pal.gday[1];
        layer.set(76 + dx, 42 + dy, c);
      }
    }
  }
  // telescope poking out of the dome
  for (let s = 0; s < 13; s++) {
    const xx = 79 + s;
    const yy = 41 - Math.round(s * 0.62);
    layer.set(xx, yy, s % 4 ? g[1] : g[0]);
    layer.set(xx, yy + 1, g[2]);
    if (s === 12) {
      layer.set(xx + 1, yy, g[0]);
      layer.set(xx + 1, yy + 1, g[3]);
    }
  }
  // gold band under the dome
  for (let x = 68; x < 85; x++) layer.set(x, 46, x % 4 ? g[2] : g[1]);

  // ---- windows ----
  for (let idx = 0; idx < WINDOWS.length; idx++) drawWindow(layer, pal, part, idx, u);

  // ---- clock face ----
  drawClock(layer, pal, part, u);

  // ---- grand door at the tower base ----
  archShape(9, 9).forEach(([ox, ww], dy) => {
    const yy = 52 + dy;
    if (yy > 60) return;
    for (let i = 0; i < ww; i++) layer.set(44 + ox + i, yy, dy < 3 ? st[2] : st[3]);
  });
  archShape(7, 7).forEach(([ox, ww], dy) => {
    const yy = 54 + dy;
    if (yy > 60) return;
    for (let i = 0; i < ww; i++) {
      const xx = 45 + ox + i;
      let c: Color;
      if (windowLit(part, 4)) c = mix(pal.ink, h("#ffcc78"), 0.15 + 0.22 * (dy / 6));
      else c = mix(st[3], pal.ink, 0.55);
      if (i === 3) c = mix(st[3], pal.ink, 0.4);
      if (dy === 4 && i === 4) c = g[1];
      layer.set(xx, yy, c);
    }
  });

  // ---- banners on the tower flanks ----
  drawBanner(layer, pal, 40, 38, 4, 13, u, 0);
  drawBanner(layer, pal, 53, 38, 4, 13, u, 2.1);

  return layer;
}

/* ------------------------------------------------------------- quay, lake and sky mirror */

function drawEmbankment(img: Frame, pal: Palette): void {
  const st = pal.stone;
  // far-shore quay wall
  for (let y = 60; y < 63; y++) {
    for (let x = 0; x < 119; x++) {
      const c = y === 60 ? st[2] : y === 61 ? st[3] : mix(st[3], pal.water[0], 0.4);
      img.set(x, y, c);
    }
  }
  for (let x = 0; x < 119; x += 13) {
    for (let i = 0; i < 3; i++) {
      img.set(x + i, 61, st[4]);
      if (i < 2) img.set(x + i, 62, mix(st[4], pal.water[0], 0.3));
    }
  }
  // top balustrade dots along the quay
  for (let x = 2; x < 118; x += 4) {
    img.set(x, 59, st[1]);
    img.set(x, 60, st[2]);
  }
  // reeds / bushes at the far right end of the quay
  for (const [i, x, top] of [[0, 119, 56], [1, 124, 58], [2, 114, 59]] as const) {
    for (let y = top; y < 62; y++) {
      const hw = Math.max(0, Math.round((y - top) / 3));
      for (let dx = -hw; dx <= hw; dx++) {
        let c = (dx + y + i) % 3 ? pal.veg[1] : pal.veg[2];
        if (dx <= -hw) c = pal.veg[1];
        img.set(x + dx, y, c);
      }
    }
  }
  for (let x = 119; x < 130; x++) {
    if (x % 3 === 0) {
      img.set(x, 59 - (x % 2), pal.veg[1]);
      img.set(x, 60 - (x % 2), pal.veg[2]);
    }
  }
}

/** Mirrors the whole academy layer into the lake, row by row, with a gentle sway. */
function drawReflection(img: Frame, u: number, layer: Frame): void {
  for (let k = 0; k < 17; k++) {
    const yy = WATER_Y + k;
    if (yy >= FLOOR_Y) break;
    const srcY = 60 - k;
    if (srcY < 0) break;
    const xoff = Math.round(Math.sin(TAU * 2 * u + k * 0.85) * (0.8 + k * 0.08));
    const fade = Math.max(0, 0.44 - k * 0.024);
    for (let x = 0; x < W; x++) {
      const a = Math.trunc(layer.opacity(x, srcY) * fade);
      if (a <= 0) continue;
      const dx = x + xoff;
      if (dx < 0 || dx >= W) continue;
      img.set(dx, yy, mix(img.get(dx, yy), layer.get(x, srcY), a / 255));
    }
  }
}

function drawWater(img: Frame, pal: Palette, part: DayPart, u: number, layer: Frame): void {
  const wc = pal.water; // deep, mid, light, glint
  const n = FLOOR_Y - WATER_Y;
  const rows: Color[] = [wc[2], mix(wc[2], wc[1], 0.5)];
  for (let i = 0; i < 4; i++) rows.push(wc[1]);
  for (let i = 0; i < 4; i++) rows.push(mix(wc[1], wc[0], 0.5));
  for (let i = 0; i < n - 10; i++) rows.push(wc[0]);
  for (let i = 0; i < rows.length; i++) {
    for (let x = 0; x < W; x++) img.set(x, WATER_Y + i, rows[i]);
  }
  // dither the band seams
  for (const i of [2, 6, 10]) {
    if (i < n) {
      const yy = WATER_Y + i;
      for (let x = 0; x < W; x++) if ((x + yy) % 2 === 0) img.set(x, yy, rows[i - 1]);
    }
  }
  drawReflection(img, u, layer);

  // light streak reflections of lit windows
  if (part === "dusk" || part === "twilight" || part === "night" || part === "dawn") {
    for (let idx = 0; idx < WINDOWS.length; idx++) {
      if (!windowLit(part, idx)) continue;
      const [wx, , ww] = WINDOWS[idx];
      const cx = wx + ww / 2;
      for (let k = 0; k < 7; k++) {
        const yy = WATER_Y + 1 + k;
        if (yy >= FLOOR_Y) break;
        const xx = Math.round(cx + Math.sin(TAU * 2 * u + k * 0.8 + cx * 0.3) * (1 + k * 0.18));
        const c = pal.glit[k < 2 ? 0 : 1];
        const a = 0.62 * (1 - k / 7.5);
        for (let dx = 0; dx <= (k < 3 ? 1 : 0); dx++) {
          if (xx + dx >= 0 && xx + dx < W) img.set(xx + dx, yy, mix(img.get(xx + dx, yy), c, a));
        }
      }
    }
  }

  // the orb's glitter path on the water
  const o = pal.orb;
  for (let k = 0; k < n; k++) {
    const yy = WATER_Y + k;
    const half = 1 + Math.trunc(k * 0.42);
    const centre = o.x + Math.round(Math.sin(TAU * (2 * u + k * 0.09)) * (1 + k * 0.14));
    for (let i = -half; i <= half; i++) {
      const xx = centre + i;
      if (xx < 0 || xx >= W || Math.abs(i) > half) continue;
      const on = pmod(i * 5 + k * 7 + Math.trunc(u * 48) * 3, 9) < 3;
      if (on && (i + k) % 2 === 0) img.set(xx, yy, mix(img.get(xx, yy), wc[3], 0.55 - k * 0.012));
      else if (on && i === 0) img.set(xx, yy, mix(img.get(xx, yy), wc[3], 0.42));
    }
  }

  // drifting ripple dashes
  for (const [ry, rx, rl, rph, rk] of RIPPLES) {
    if (ry >= FLOOR_Y) continue;
    const xx = rx + Math.round(Math.sin(TAU * (u * rk + rph)) * 2.5);
    const a = 0.5 + 0.5 * Math.sin(TAU * (2 * u + rph * 1.7));
    if (a < 0.35) continue;
    const c = mix(img.get(xx, ry), wc[2], 0.55 * a + 0.1);
    for (let j = 0; j < rl; j++) {
      if (xx + j >= 0 && xx + j < W) {
        img.set(xx + j, ry, (j + Math.trunc(u * 20)) % 3 ? c : mix(c, wc[3], 0.4));
      }
    }
  }

  // little rowing boat crossing the lake once per loop
  const bx = -22 + ((u + 0.06) % 1) * 204;
  if (bx >= -18 && bx <= W + 2) {
    const ix = Math.round(bx);
    const bob = Math.round(Math.sin(TAU * 4 * u + bx * 0.07) * 1.2);
    const hullTop = 70 + bob;
    const woodD = mix(pal.ink, pal.book[2], 0.45);
    const woodL = mix(woodD, pal.stone[1], 0.4);
    for (let i = 0; i < 12; i++) {
      img.set(ix + i, hullTop, i >= 2 && i <= 4 ? woodL : woodD);
      img.set(ix + 1 + i, hullTop + 1, woodD);
      if (i >= 1 && i <= 10) img.set(ix + 1 + i, hullTop + 2, mix(woodD, wc[0], 0.4));
    }
    img.set(ix + 9, hullTop - 2, woodD);
    img.set(ix + 10, hullTop - 2, woodD);
    img.set(ix + 10, hullTop - 3, part === "dusk" || part === "twilight" || part === "night" ? pal.glit[0] : woodL);
    // wake
    for (let i = 0; i < 8; i++) {
      if ((i + Math.trunc(u * 50)) % 3) img.set(ix - 1 - i, hullTop + 1, mix(wc[1], wc[2], 0.6));
    }
    // lantern reflection
    if (part === "dusk" || part === "twilight" || part === "night") {
      for (let k = 0; k < 3; k++) {
        img.set(ix + 10, hullTop + 3 + k, mix(img.get(ix + 10, hullTop + 3 + k), pal.glit[1], 0.45 - k * 0.12));
      }
    }
  }

  // dawn mist over the lake
  if (part === "dawn" || part === "morning") {
    const mc = mix(skyAt(pal, 60), h("#ffffff"), 0.45);
    for (let i = 0; i < 34; i++) {
      const xx = Math.trunc((i * 37 + u * (part === "dawn" ? 26 : 34)) % (W + 20)) - 10;
      const yy = 61 + ((i * 7) % 7);
      if ((i + Math.trunc(u * 12)) % 3 === 0) continue;
      if (xx >= 0 && xx < W) {
        img.set(xx, yy, mix(img.get(xx, yy), mc, part === "dawn" ? 0.38 : 0.22));
        if (i % 5 === 0 && xx + 1 >= 0 && xx + 1 < W) {
          img.set(xx + 1, yy, mix(img.get(xx + 1, yy), mc, part === "dawn" ? 0.24 : 0.14));
        }
      }
    }
  }
}

/* ------------------------------------------------------- foreground terrace: flagstones, inlaid circle, balustrade, book, lamp */

const FLOOR_DIM: Record<DayPart, number> = {
  dawn: 0.08, morning: 0.085, afternoon: 0.085, dusk: 0.075, twilight: 0.06, night: 0.05
};

function drawFloor(img: Frame, pal: Palette, part: DayPart, u: number): void {
  const st = pal.stone;
  const g = pal.gold;
  const day = part === "dawn" || part === "morning" || part === "afternoon";
  const lit = part === "dusk" || part === "twilight" || part === "night";
  const dim = FLOOR_DIM[part];
  for (let y = FLOOR_Y; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let c = st[1];
      if (y === FLOOR_Y || y === FLOOR_Y + 1) c = st[0];
      if (y >= 92) c = mix(st[1], st[2], Math.min(1, (y - 90) / 12));
      img.set(x, y, mix(c, pal.ink, dim));
    }
  }
  // flagstone seams
  for (const yy of [85, 91, 97]) {
    for (let x = 0; x < W; x++) if ((x * 3 + yy) % 5 !== 0) img.set(x, yy, mix(img.get(x, yy), st[3], 0.55));
  }
  for (const [i, yy] of [[0, 81], [1, 86], [2, 92]] as const) {
    for (let x = (i * 21 + 7) % 49; x < W; x += 49) {
      for (let y = yy; y < yy + 5; y++) {
        if (y < H) img.set(x, y, mix(img.get(x, y), st[3], 0.45));
      }
    }
  }
  // warm/cool sheen streak across the stones
  const hi = mix(st[0], pal.glit[0], 0.25);
  for (let x = 56; x < 104; x++) {
    img.set(x, FLOOR_Y, mix(mix(st[0], hi, 0.5), pal.ink, dim * 0.8));
    img.set(x, FLOOR_Y + 1, mix(mix(st[0], hi, 0.3), pal.ink, dim * 0.8));
  }

  // soft drifting cloud shadows + cypress shade pooling in the lower-left corner
  const shadeAt = (xx: number, yy: number, ccx: number, ccy: number, rx: number, ry: number, strength: number): void => {
    const dd = Math.pow((xx - ccx) / rx, 2) + Math.pow((yy - ccy) / ry, 2);
    if (dd <= 0.72) img.set(xx, yy, mix(img.get(xx, yy), pal.ink, strength));
    else if (dd <= 1 && (xx + yy) % 2 === 0) img.set(xx, yy, mix(img.get(xx, yy), pal.ink, strength * 0.55));
  };
  const shadowK = day ? 0.11 : 0.09;
  const drifters: readonly (readonly [number, number, number, number])[] = [
    [52 + 15 * Math.sin(TAU * (u + 0.02)), 87.5, 25, 6.6],
    [118 + 13 * Math.sin(TAU * (u + 0.53)), 93, 21, 5.6]
  ];
  for (const [cxs, cys, rx, ry] of drifters) {
    for (let y = FLOOR_Y; y < H; y++) for (let x = 0; x < W; x++) shadeAt(x, y, cxs, cys, rx, ry, shadowK);
  }
  for (const [cxs, cys, rx, ry] of [[2, 93, 15, 8.5], [12, 99, 13, 5.5], [20, 101, 10, 4.5]] as const) {
    for (let y = FLOOR_Y; y < H; y++) for (let x = 0; x < W; x++) shadeAt(x, y, cxs, cys, rx, ry, day ? 0.13 : 0.1);
  }

  // inlaid magic circle in the middle of the terrace
  const cx = 80;
  const cy = 90;
  const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u);
  const ringMix = 0.4 + (lit ? 0.45 * pulse : day ? 0.12 + 0.1 + 0.1 * pulse : 0.12);
  const innerMix = 0.5 + (lit ? 0.3 * pulse : day ? 0.1 * pulse : 0);
  for (let y = cy - 13; y < cy + 13; y++) {
    for (let x = cx - 13; x < cx + 13; x++) {
      if (!(x >= 0 && x < W && y >= FLOOR_Y && y < H)) continue;
      const dd = Math.hypot(x - cx, y - cy);
      if (dd > 11.2 && dd <= 12.2) img.set(x, y, mix(st[3], g[2], ringMix));
      else if (dd > 8.5 && dd <= 9.6) img.set(x, y, mix(st[2], pal.roof[1], innerMix));
    }
  }
  if (day) {
    // a faint halo so the inlay catches the daylight
    for (let y = cy - 13; y < cy + 13; y++) {
      for (let x = cx - 13; x < cx + 13; x++) {
        if (!(x >= 0 && x < W && y >= FLOOR_Y && y < H)) continue;
        const dd = Math.hypot(x - cx, y - cy);
        if (dd > 12.2 && dd <= 13.2 && (x + y) % 2 === 0) {
          img.set(x, y, mix(img.get(x, y), pal.glit[0], 0.16 + 0.1 * pulse));
        }
      }
    }
  }
  // four-point compass star + diagonals
  for (let i = -7; i <= 7; i++) {
    img.set(cx + i, cy, mix(img.get(cx + i, cy), g[2], 0.62 + (day ? 0.1 * pulse : 0)));
    img.set(cx, cy + i, mix(img.get(cx, cy + i), g[2], 0.62 + (day ? 0.1 * pulse : 0)));
    if (Math.abs(i) <= 4) {
      for (const sx of [-1, 1]) {
        const px0 = cx + i;
        const py0 = cy + i * sx;
        img.set(px0, py0, mix(img.get(px0, py0), pal.roof[1], 0.5 + (day ? 0.08 * pulse : 0)));
      }
    }
  }
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      img.set(cx + dx, cy + dy, Math.abs(dx) + Math.abs(dy) < 2 ? g[1] : st[3]);
    }
  }
  // orbiting rune ticks (brighter at night)
  for (let i = 0; i < 8; i++) {
    const ang = TAU * u + (i * TAU) / 8;
    const xx = Math.round(cx + Math.cos(ang) * 13.4);
    const yy = Math.round(cy + Math.sin(ang) * 13.4 * 0.92);
    if (yy >= FLOOR_Y && yy < H && xx >= 0 && xx < W) {
      if (lit) img.set(xx, yy, mix(st[0], pal.glit[0], 0.55 + 0.4 * pulse));
      else img.set(xx, yy, mix(img.get(xx, yy), pal.glit[0], 0.5 + 0.3 * pulse));
    }
  }
}

function drawBalustrade(img: Frame, pal: Palette): void {
  const st = pal.stone;
  const pier = (x0: number, top = 69): void => {
    for (let y = top; y < FLOOR_Y; y++) {
      for (let x = x0; x < x0 + 5; x++) {
        let c = st[1];
        if (x === x0 || x === x0 + 1) c = st[0];
        else if (x >= x0 + 4) c = st[2];
        if (y === top || y === top + 1) c = st[0];
        if (y === top + 2) c = st[3];
        img.set(x, y, c);
      }
    }
    // ball finial
    for (const [yy, xa, xb] of [[top - 3, x0 + 1, x0 + 3], [top - 2, x0, x0 + 4], [top - 1, x0 + 1, x0 + 3]] as const) {
      for (let x = xa; x <= xb; x++) img.set(x, yy, x < x0 + 3 ? st[0] : st[2]);
    }
  };
  const rail = (x0: number, x1: number, top = 73): void => {
    for (let x = x0; x <= x1; x++) {
      img.set(x, top, st[0]);
      img.set(x, top + 1, st[1]);
      img.set(x, top + 2, st[2]);
      img.set(x, top + 3, x % 2 ? st[3] : mix(st[2], st[3], 0.5));
    }
    // balusters
    for (let x = x0 + 2; x < x1 - 1; x += 5) {
      for (let y = top + 4; y < FLOOR_Y; y++) {
        img.set(x, y, y === top + 4 ? st[0] : st[1]);
        img.set(x + 1, y, st[2]);
      }
      img.set(x - 1, top + 4, st[1]);
      img.set(x + 2, top + 4, st[1]);
    }
  };
  // left stretch
  rail(-2, 47);
  pier(-1, 69);
  pier(22, 69);
  pier(45, 68);
  // right stretch
  rail(113, 162);
  pier(111, 68);
  pier(134, 69);
  pier(157, 69);
}

function drawFlowers(img: Frame, pal: Palette, u: number): void {
  const veg = pal.veg;
  const acc = [pal.glit[1], pal.glit[0], pal.roof[1]];
  const spots: readonly (readonly [number, number, number])[] = [
    [3, 84, 0], [7, 86, 1], [156, 83, 2], [153, 87, 0], [159, 88, 1], [1, 92, 2]
  ];
  for (let i = 0; i < spots.length; i++) {
    const [x, y, cidx] = spots[i];
    const sway = Math.round(Math.sin(TAU * 2 * u + i * 1.3) * 0.8);
    const hgt = 4 + (i % 2);
    for (let k = 0; k < hgt; k++) img.set(x + (k > Math.floor(hgt / 2) ? sway : 0), y - k, k < hgt - 1 ? veg[2] : veg[1]);
    const hx = x + sway;
    const hy = y - hgt;
    const c = acc[cidx % acc.length];
    img.set(hx, hy, c);
    img.set(hx - 1, hy, mix(c, veg[1], 0.35));
    img.set(hx + 1, hy, mix(c, veg[1], 0.35));
    img.set(hx, hy - 1, mix(c, h("#ffffff"), 0.4));
    img.set(hx - 2, y - 1, veg[1]);
    img.set(hx + 2, y - 2, veg[2]);
  }
  // a few grass blades poking between the stones
  for (const [x, y] of [[16, 88], [20, 89], [116, 87], [142, 95], [50, 96], [108, 96]] as const) {
    for (let k = 0; k < 2; k++) {
      img.set(x, y - k, k === 0 ? veg[1] : veg[0]);
      img.set(x + 1, y - (k ? 1 : 0), veg[2]);
    }
  }
}

function drawLectern(img: Frame, pal: Palette): void {
  const st = pal.stone;
  const bk = pal.book;
  const g = pal.gold;
  // muted paper + leather so the lectern sits back and lets the pet lead
  const paper = mix(bk[0], bk[1], 0.42);
  const paperHi = mix(paper, h("#ffffff"), 0.22);
  const paperD = mix(bk[1], pal.ink, 0.08);
  const pageEdge = mix(bk[1], pal.ink, 0.18);
  const leather = mix(bk[2], pal.ink, 0.1);
  const leatherHi = mix(bk[2], bk[1], 0.4);
  const ribbon = mix(h("#c94f63"), pal.ink, 0.15);
  const ribbonD = mix(h("#a63a50"), pal.ink, 0.15);

  // stone pedestal with a wide cap
  for (let x = 17; x < 39; x++) {
    img.set(x, 72, st[0]);
    img.set(x, 73, st[1]);
    img.set(x, 74, st[2]);
    img.set(x, 75, st[3]);
  }
  for (let y = 75; y < FLOOR_Y; y++) {
    for (let x = 23; x < 33; x++) {
      let c = st[1];
      if (x <= 24) c = st[0];
      else if (x >= 31) c = st[2];
      if (y === FLOOR_Y - 1) c = st[3];
      img.set(x, y, c);
    }
  }
  for (let x = 21; x < 35; x++) img.set(x, 79, st[2]);
  for (let x = 24; x < 32; x++) img.set(x, 77, x % 2 ? st[2] : st[3]);

  // leather cover sticking out under the pages
  for (let y = 63; y < 72; y++) {
    for (let x = 11; x < 40; x++) {
      if ((x === 11 || x === 39) && (y === 63 || y === 71)) continue;
      img.set(x, y, leather);
    }
  }
  for (let x = 12; x < 39; x++) {
    if (x % 3) img.set(x, 64, leatherHi);
    img.set(x, 71, mix(leather, pal.ink, 0.35));
  }
  for (const cx of [12, 38]) {
    img.set(cx, 67, g[2]);
    img.set(cx, 68, g[1]);
  }

  // page block: two arcs meeting at the spine (x = 26)
  for (let x = 14; x < 39; x++) {
    const d = Math.abs(x - 26);
    const top = 60 + Math.floor(Math.max(0, d - 1) / 5);
    const bottom = 70 - Math.floor(Math.max(0, d - 8) / 7);
    for (let y = top; y <= bottom; y++) {
      let c = paper;
      if (y === top) c = paperHi;
      else if (y >= bottom - 1) c = paperD;
      img.set(x, y, c);
    }
    img.set(x, bottom, pageEdge);
  }
  for (let y = 60; y < 71; y++) {
    img.set(26, y, mix(paperD, pal.ink, 0.28));
    img.set(25, y, mix(paper, paperD, 0.65));
    img.set(27, y, mix(paper, paperD, 0.65));
  }

  // handwritten lines
  const inkc = mix(pal.ink, bk[1], 0.45);
  for (const [i, y] of [[0, 63], [1, 65], [2, 67], [3, 69]] as const) {
    for (let x = 16; x < 24; x++) if ((x + i) % 3 !== 0) img.set(x, y, inkc);
    for (let x = 29; x < 37; x++) {
      if (i < 3 && x < 36 - (i % 2) * 3 && (x + i) % 3 !== 0) img.set(x, y, inkc);
    }
  }
  // a little constellation sketch on the right page
  for (const [dx, dy] of [[-2, 0], [0, -1], [1, 1], [2, -1]] as const) {
    img.set(33 + dx, 66 + dy, mix(pal.roof[1], pal.ink, 0.25));
  }
  img.set(31, 67, mix(pal.roof[1], pal.ink, 0.25));

  // ribbon bookmark hanging from the spine
  for (let y = 70; y < 78; y++) {
    img.set(27, y, ribbon);
    img.set(28, y, ribbonD);
  }
  img.set(27, 78, ribbon);
  img.set(29, 78, ribbonD);
  img.set(28, 77, mix(pal.ink, ribbon, 0.4));

  // inkwell and quill on the right
  for (let y = 69; y < 76; y++) {
    for (let x = 42; x < 47; x++) {
      let c = mix(pal.ink, pal.roof[1], 0.3);
      if (x === 42) c = mix(pal.roof[2], pal.ink, 0.15);
      if ((x + y) % 4 === 0) c = mix(pal.roof[2], pal.ink, 0.2);
      img.set(x, y, c);
    }
  }
  img.set(43, 68, st[0]);
  img.set(44, 68, st[2]);
  img.set(45, 68, st[1]);
  img.set(44, 69, pal.ink);
  // quill feather curving up-right
  const feather = mix(paper, h("#ffffff"), 0.3);
  for (let s = 0; s < 14; s++) {
    const xx = 45 + Math.round(s * 0.42);
    const yy = 67 - s;
    img.set(xx, yy, mix(feather, pal.ink, s < 9 ? 0.12 : 0.4));
    if (s >= 3 && s <= 11) {
      img.set(xx + 1, yy, feather);
      if (s % 3 === 0) img.set(xx + 1, yy - 1, mix(feather, pal.sky[2], 0.45));
    }
  }
}

function drawLamp(img: Frame, pal: Palette, part: DayPart, u: number): void {
  const iron = pal.iron;
  const g = pal.gold;
  const lit = part === "dusk" || part === "twilight" || part === "night" || part === "dawn";
  const flick = 0.85 + 0.15 * Math.sin(TAU * 8 * u) * Math.sin(TAU * 3 * u + 0.7);
  if (lit) {
    // dithered glow around the lantern
    const glowCol = pal.glit[1];
    for (let y = 30; y < 66; y++) {
      for (let x = 124; x < 160; x++) {
        const dd = Math.hypot(x - 143, y - 48);
        if (dd > 16 || dd < 3) continue;
        const f = 0.42 * Math.pow(1 - dd / 16, 1.4) * flick;
        if ((x * 5 + y * 11) % 17 / 17 < f) img.set(x, y, mix(img.get(x, y), glowCol, 0.66));
      }
    }
    for (let y = 38; y < 60; y++) {
      for (let x = 133; x < 154; x++) {
        const dd = Math.hypot(x - 143, y - 48);
        if (dd <= 7 && (x + y) % 2 === 0) img.set(x, y, mix(img.get(x, y), pal.glit[0], 0.25 * flick));
      }
    }
  }
  // base
  for (let y = 78; y < FLOOR_Y; y++) {
    for (let x = 138; x < 149; x++) img.set(x, y, y === 78 ? iron[1] : iron[2]);
  }
  for (let x = 140; x < 147; x++) img.set(x, 77, iron[0]);
  // post
  for (let y = 54; y < 78; y++) {
    img.set(142, y, iron[0]);
    img.set(143, y, iron[1]);
    img.set(144, y, iron[1]);
    img.set(145, y, iron[2]);
  }
  for (const y of [60, 61, 68]) {
    for (let x = 141; x < 147; x++) img.set(x, y, y === 68 ? iron[1] : iron[0]);
  }
  // lantern cap
  for (let y = 40; y < 44; y++) {
    const hw = (y - 39) * 2;
    for (let x = 143 - hw; x < 144 + hw; x++) img.set(x, y, y === 43 ? iron[2] : iron[1]);
  }
  img.set(143, 39, iron[1]);
  img.set(144, 39, iron[1]);
  img.set(143, 38, g[2]);
  // lantern body
  for (let y = 44; y < 54; y++) {
    for (let x = 138; x < 149; x++) {
      if (x === 138 || x === 139 || x === 147 || x === 148 || y === 44 || y === 53) {
        img.set(x, y, x < 144 ? iron[0] : iron[1]);
      } else {
        let c: Color;
        if (lit) {
          const dd = Math.hypot(x - 143.5, y - 48);
          c = mix(pal.glit[0], pal.glit[2], Math.min(1, dd / 4.2));
          if (dd < 1.6) c = mix(pal.glit[0], h("#ffffff"), 0.6);
        } else {
          c = pal.gday[1];
          if (x < 142 && y < 48) c = pal.gday[0];
          if (x > 146 || y > 50) c = pal.gday[2];
        }
        img.set(x, y, c);
      }
    }
  }
  // cross bars
  img.set(143, 47, iron[2]);
  img.set(143, 48, iron[2]);
  img.set(142, 48, iron[2]);
  img.set(144, 48, iron[2]);
  // a tiny brass ring under the lantern
  img.set(143, 54, g[2]);
  img.set(144, 54, g[1]);
}

/* ------------------------------------------- ambient layers: floating pages and fireflies */

const PAGE_COUNT = 5;

function drawPages(img: Frame, pal: Palette, part: DayPart, u: number): void {
  const paper = mix(pal.book[0], h("#ffffff"), 0.35);
  const paperD = pal.book[1];
  const edge = mix(pal.book[2], pal.ink, 0.3);
  const glow = part === "dusk" || part === "twilight" || part === "night";
  for (let i = 0; i < PAGE_COUNT; i++) {
    const p = (u + i / PAGE_COUNT + 0.12) % 1;
    const fade = Math.max(0, Math.min(1, p / 0.1, (0.9 - p) / 0.1));
    if (fade <= 0.03) continue;
    const ease = p / 0.9;
    const x = 30 + ease * 96 + 9 * Math.sin(TAU * (1.3 * p) + i * 1.7);
    const y = 64 - 46 * Math.pow(Math.sin(Math.PI * Math.min(1, ease * 1.05)), 0.85) - i * 1.4;
    const wdt = Math.max(1, Math.min(5, 3 + Math.round(2 * Math.sin(TAU * (2.5 * p) + i * 0.9))));
    const xx = Math.round(x);
    const yy = Math.round(y);
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < wdt; dx++) {
        if (!(xx + dx >= 0 && xx + dx < W && yy + dy >= 0 && yy + dy < H)) continue;
        let c = dy === 0 && dx < wdt - 1 ? paper : paperD;
        if (dx === wdt - 1) c = edge;
        if (dy === 3) c = dx % 2 ? paperD : paper;
        img.set(xx + dx, yy + dy, mix(img.get(xx + dx, yy + dy), c, fade));
      }
    }
    if (glow && wdt >= 3) img.set(xx, yy, mix(img.get(xx, yy), pal.glit[0], 0.5 * fade));
  }
  // small trailing sparkles behind a couple of pages
  for (const i of [1, 3]) {
    const p = (u + i / PAGE_COUNT + 0.12 + 0.03) % 1;
    const fade = Math.max(0, Math.min(1, p / 0.1, (0.9 - p) / 0.1));
    if (fade > 0.1) {
      const ease = p / 0.9;
      const x = Math.round(30 + ease * 96 + 9 * Math.sin(TAU * (1.3 * p) + i * 1.7) - 3);
      const y = Math.round(64 - 46 * Math.pow(Math.sin(Math.PI * Math.min(1, ease * 1.05)), 0.85) - i * 1.4 + 3);
      if (x >= 0 && x < W && y >= 0 && y < H) {
        img.set(x, y, mix(img.get(x, y), mix(pal.glit[1], h("#ffffff"), 0.5), fade));
      }
    }
  }
}

function drawMotes(img: Frame, part: DayPart, u: number, pal: Palette): void {
  const motes = MOTES[part];
  if (motes.length === 0) return;
  const base = pal.glit[0];
  const glow = part === "dusk" || part === "twilight" || part === "night";
  for (let i = 0; i < motes.length; i++) {
    const [bx, by, ph, kind] = motes[i];
    const x = bx + Math.round(Math.sin(TAU * (1 + (i % 2)) * u + ph * TAU) * 3.4);
    const y = by + Math.round(Math.cos(TAU * (1 + (i % 3)) * u + ph * TAU) * 2.6);
    if (!(x >= 0 && x < W && y >= 0 && y < H)) continue;
    const b = Math.sin(TAU * (2 + (i % 3)) * u + ph * TAU * 1.7);
    if (b < -0.35) continue;
    const c = b < 0.55 ? base : mix(base, h("#ffffff"), 0.55);
    if (!glow && b < 0.1) continue;
    img.set(x, y, c);
    if (kind >= 2 && b > 0.35 && x + 1 < W && y + 1 < H) {
      const cross = mix(c, base, 0.5);
      img.set(x + 1, y, cross);
      img.set(x - 1, y, cross);
      if (kind === 3) {
        img.set(x, y + 1, cross);
        img.set(x, y - 1, cross);
      }
    }
  }
}

/* ------------------------------------------------------------------- frame */

function render(part: DayPart, u: number): Frame {
  const phase = pmod(u, 1);
  const pal = PALETTES[part];
  const img = new Frame(false, pal.sky[0]);
  drawSky(img, pal);
  drawStars(img, part, phase, pal);
  drawShootingStar(img, part, phase, pal);
  drawOrb(img, pal);
  drawCloudLayer(img, "far", phase, pal);
  drawRidge(img, pal, ridgeFar, pal.mfar, pal.snow, 41.5);
  drawCloudLayer(img, "mid", phase, pal);
  drawCloudLayer(img, "near", phase, pal);
  drawRidge(img, pal, ridgeNear, pal.mnear, pal.snow, 53);
  drawBirds(img, part, phase, pal);
  drawCypress(img, pal, 4, 60, 28, 7);
  drawCypress(img, pal, 10, 60, 19, 5);
  drawCypress(img, pal, 107, 62, 17, 5);
  drawCypress(img, pal, 113, 62, 12, 4);
  const layer = drawAcademy(pal, part, phase);
  paste(img, layer);
  drawClockHalo(img, pal, part, phase);
  drawEmbankment(img, pal);
  drawWater(img, pal, part, phase, layer);
  drawPages(img, pal, part, phase);
  drawFloor(img, pal, part, phase);
  drawBalustrade(img, pal);
  drawFlowers(img, pal, phase);
  drawLectern(img, pal);
  drawLamp(img, pal, part, phase);
  drawMotes(img, part, phase, pal);
  return img;
}

/** Nothing to fetch: every academy frame is painted from code. */
export function preloadRocoBackdrop(): Promise<void> {
  return Promise.resolve();
}

/** Draws one Lakeside Academy frame onto the 160x100 stage; returns false without a 2D context. */
export function drawRocoBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, t: number): boolean {
  if (!ctx) return false;
  if (!PARTS.includes(part)) return false;
  const frame = render(part, pmod(t, ROCO_LOOP_MS) / ROCO_LOOP_MS);
  ctx.putImageData(new ImageData(frame.data, W, H), 0, 0);
  return true;
}
