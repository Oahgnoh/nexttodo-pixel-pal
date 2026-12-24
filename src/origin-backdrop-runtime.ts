/**
 * The First Home's hearthstead: a small cottage garden that breathes with the local day.
 * One 160x100 pixel plate is tinted through six palettes, while sky, clouds, smoke, window
 * light, well glints, butterflies, birds, leaves and fireflies layer on top. Every moving
 * piece completes whole cycles inside the 24-second loop, so the stage wraps without a jump.
 * `t` is elapsed milliseconds; t = 0 is the calm frame used when motion is reduced.
 */
import type { DayPart } from "./core";

export const ORIGIN_LOOP_MS = 24000;

const W = 160;
const H = 100;
const HORIZON = 26;
const PARTS: readonly DayPart[] = ["dawn", "morning", "afternoon", "dusk", "twilight", "night"];

type RGB = readonly [number, number, number];
interface Tint { mul: RGB; add: RGB }
interface Palette {
  sky: readonly string[];
  orb: "sun" | "moon";
  orbX: number;
  orbY: number;
  orbCol: string;
  orbHi: string;
  orbR?: number;
  cloud: string;
  cloudSh: string;
  tint: Tint;
  stars: number;
  glow: number;
  bugs: number;
  birds: number;
  fireflies: number;
}


function mk() { return new Uint8ClampedArray(W * H * 4); }
function clamp(v?: any, a?: any, b?: any) { return v < a ? a : v > b ? b : v; }
function mod(n?: any, m?: any) { return ((n % m) + m) % m; }
var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rgbCache: Record<string, RGB> = {};
function rgb(c?: any) {
  if (Array.isArray(c)) return c;
  var v = rgbCache[c];
  if (!v) { v = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; rgbCache[c] = v; }
  return v;
}
function setPx(b?: any, x?: any, y?: any, c?: any, a?: any) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  if (a === undefined) a = 1;
  if (a <= 0) return;
  var col = rgb(c), i = (y * W + x) * 4;
  if (a >= 1) { b[i] = col[0]; b[i + 1] = col[1]; b[i + 2] = col[2]; b[i + 3] = 255; }
  else { b[i] = col[0] * a + b[i] * (1 - a); b[i + 1] = col[1] * a + b[i + 1] * (1 - a); b[i + 2] = col[2] * a + b[i + 2] * (1 - a); b[i + 3] = 255; }
}
function rect(b?: any, x?: any, y?: any, w?: any, h?: any, c?: any, a?: any) { for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) setPx(b, xx, yy, c, a); }
function hline(b?: any, x?: any, y?: any, w?: any, c?: any, a?: any) { for (var i = 0; i < w; i++) setPx(b, x + i, y, c, a); }
function vline(b?: any, x?: any, y?: any, h?: any, c?: any, a?: any) { for (var i = 0; i < h; i++) setPx(b, x, y + i, c, a); }
function ell(b?: any, cx?: any, cy?: any, rx?: any, ry?: any, c?: any, a?: any) {
  if (!(rx > 0 && ry > 0)) return;
  for (var y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
    for (var x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      var dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPx(b, x, y, c, a);
    }
  }
}
function line(b?: any, x0?: any, y0?: any, x1?: any, y1?: any, c?: any, a?: any) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, err = dx + dy;
  for (var guard = 0; guard < 400; guard++) {
    setPx(b, x0, y0, c, a);
    if (x0 === x1 && y0 === y1) break;
    var e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
function poly(b?: any, pts?: any, c?: any, a?: any) {
  var minY = Infinity, maxY = -Infinity, i;
  for (i = 0; i < pts.length; i++) { if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1]; }
  for (var y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
    var xs = [];
    for (i = 0; i < pts.length; i++) {
      var p1 = pts[i], p2 = pts[(i + 1) % pts.length];
      if ((p1[1] <= y && p2[1] > y) || (p2[1] <= y && p1[1] > y)) xs.push(p1[0] + (y - p1[1]) / (p2[1] - p1[1]) * (p2[0] - p1[0]));
    }
    xs.sort(function (u, v) { return u - v; });
    for (i = 0; i + 1 < xs.length; i += 2) {
      for (var x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) setPx(b, x, y, c, a);
    }
  }
}
function glow(b?: any, cx?: any, cy?: any, r?: any, c?: any, strength?: any) {
  for (var y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (var x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / r;
      if (d >= 1) continue;
      var k = (1 - d); k = k * k * strength;
      if (k > 0.02) setPx(b, x, y, c, Math.min(.9, k));
    }
  }
}
function hash(x?: any, y?: any) {
  var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967296;
}
function tcol(p?: any, hex?: any) {
  var c = rgb(hex), m = p.tint.mul, a = p.tint.add;
  return [clamp(Math.round(c[0] * m[0] + a[0]), 0, 255), clamp(Math.round(c[1] * m[1] + a[1]), 0, 255), clamp(Math.round(c[2] * m[2] + a[2]), 0, 255)];
}
function patch(b?: any, cx?: any, cy?: any, rx?: any, ry?: any, c?: any, a?: any) {
  for (var y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
    for (var x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      var dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
      if (d >= 1) continue;
      if ((BAY[(y & 3) * 4 + (x & 3)] + .5) / 16 < a * (1 - d * .55)) setPx(b, x, y, c, .6);
    }
  }
}

const PAL: Record<DayPart, Palette> = {
  dawn: {
    sky: ['#35456f', '#4f5588', '#786397', '#ab7b9e', '#d7938f', '#f2bb96'],
    orb: 'sun', orbX: 108, orbY: 15, orbCol: '#ffe0a0', orbHi: '#fff4cf',
    cloud: '#f1c0b4', cloudSh: '#c38a9a',
    tint: { mul: [1.02, .9, .86], add: [14, 6, 10] },
    stars: .12, glow: .45, bugs: .25, birds: .6, fireflies: 0
  },
  morning: {
    sky: ['#438fc9', '#58a8d9', '#78bfe2', '#9bd3e9', '#c3e2e9', '#e8edcd'],
    orb: 'sun', orbX: 110, orbY: 9, orbCol: '#ffe07a', orbHi: '#fff6c9',
    cloud: '#ffffff', cloudSh: '#d4e5e8',
    tint: { mul: [1, 1, 1], add: [0, 0, 0] },
    stars: 0, glow: .1, bugs: .9, birds: 1, fireflies: 0
  },
  afternoon: {
    sky: ['#3b88c6', '#509dda', '#70b7e5', '#92cde7', '#b4dce4', '#dbe6c6'],
    orb: 'sun', orbX: 101, orbY: 9, orbCol: '#ffe27a', orbHi: '#fff4c1',
    cloud: '#ffffff', cloudSh: '#cfe2e6',
    tint: { mul: [1, 1, 1], add: [0, 0, 0] },
    stars: 0, glow: .08, bugs: 1, birds: 1, fireflies: 0
  },
  dusk: {
    sky: ['#2e356a', '#4e447d', '#844b83', '#c25d78', '#ea8161', '#fbbd73'],
    orb: 'sun', orbX: 65, orbY: 16, orbCol: '#ffb866', orbHi: '#ffe4a3',
    cloud: '#ffb39a', cloudSh: '#c27186',
    tint: { mul: [1.02, .82, .72], add: [16, 4, 0] },
    stars: .25, glow: .85, bugs: .5, birds: .5, fireflies: .35
  },
  twilight: {
    sky: ['#0c1736', '#152452', '#223468', '#34457e', '#5a528f', '#8d6f9b'],
    orb: 'moon', orbX: 102, orbY: 11, orbCol: '#f5edc4', orbHi: '#fff8d8', orbR: 4.5,
    cloud: '#8c82b8', cloudSh: '#5a5b91',
    tint: { mul: [.6, .64, .88], add: [8, 12, 40] },
    stars: .8, glow: 1, bugs: .08, birds: 0, fireflies: .9
  },
  night: {
    sky: ['#061226', '#0a1c34', '#0d2642', '#133550', '#1a445a', '#245467'],
    orb: 'moon', orbX: 106, orbY: 10, orbCol: '#fff0bd', orbHi: '#fff9dc', orbR: 4.9,
    cloud: '#54698a', cloudSh: '#3e5272',
    tint: { mul: [.41, .48, .7], add: [8, 16, 40] },
    stars: 1, glow: 1, bugs: 0, birds: 0, fireflies: 1
  }
};

// ---------- static land (drawn in noon colours, tinted per time of day) ----------
function drawForest(b?: any) {
  // open sky and low, layered hills keep the homestead calm and readable
  rect(b, 0, HORIZON - 2, W, 4, '#78a67c');
  ell(b, 18, HORIZON - 1, 30, 6.4, '#6d9e79');
  ell(b, 78, HORIZON - 1, 42, 5.6, '#79a980');
  ell(b, 136, HORIZON - 1, 34, 6.2, '#6d9e79');
  ell(b, 74, HORIZON - 3.2, 26, 3.2, '#8bb58c');
  ell(b, 20, HORIZON - 2.4, 17, 2.4, '#86b288');
  // a low orchard line at the edges; the centre stays open for sun, cloud and chimney smoke
  var grove = [[2, 22, 6], [10, 23.5, 4.8], [19, 24, 4], [140, 24, 4], [149, 23.5, 5.4], [158, 22.5, 6]];
  for (var i = 0; i < grove.length; i++) {
    var gx = grove[i][0], gy = grove[i][1], gr = grove[i][2];
    rect(b, gx - 1, gy + 1, 2, 5, '#6e5642');
    ell(b, gx, gy, gr * 1.2, gr, '#3c7051');
    ell(b, gx - gr * .28, gy - gr * .28, gr * .72, gr * .6, '#568c63');
    ell(b, gx - gr * .46, gy - gr * .52, gr * .3, gr * .26, '#78ad7c', .7);
  }
  for (i = 0; i < 21; i++) {
    var hx = i * 8 - 1, hy = HORIZON - 1.4 - (i % 3) * .4;
    ell(b, hx, hy, 5, 2.1, i % 2 ? '#4d8662' : '#578f6b');
  }
}
function flower(b?: any, x?: any, y?: any, c?: any) {
  setPx(b, x, y + 2, '#4e7e44', .8); setPx(b, x, y + 1, '#6aa05a', .9);
  setPx(b, x - 1, y, c); setPx(b, x + 1, y, c); setPx(b, x, y - 1, '#fff4d6'); setPx(b, x, y + 1, c); setPx(b, x, y, '#f0bf5a');
}
var GCOLS = ['#a8cc7f', '#96c072', '#86b466', '#7baa5e', '#719f56', '#6a9550'];
function drawGround(b?: any) {
  for (var y = HORIZON; y < H; y++) {
    var f = (y - HORIZON) / (H - 1 - HORIZON) * (GCOLS.length - 1);
    for (var x = 0; x < W; x++) {
      var i = Math.floor(f), fr = f - i;
      if (i + 1 < GCOLS.length && fr > BAY[(y & 3) * 4 + (x & 3)] / 16) i++;
      setPx(b, x, y, GCOLS[i]);
    }
  }
  for (x = 0; x < W; x++) { if (hash(x, 7) < .5) setPx(b, x, HORIZON - 1, '#8dbb69', .7); if (hash(x, 11) < .2) setPx(b, x, HORIZON - 2, '#7aab5c', .7); }
  patch(b, 55, 88, 26, 7, '#a9ce7e', .25); patch(b, 128, 92, 28, 5, '#5e8d49', .22);
  patch(b, 122, 38, 26, 5, '#8fbd6d', .2); patch(b, 29, 66, 12, 5, '#98c271', .18); patch(b, 78, 70, 14, 4, '#7cab5f', .18);
  for (y = HORIZON + 1; y < H; y += 2) {
    for (x = 1; x < W; x += 2) {
      var h = hash(x * 2 + 3, y + 17);
      if (h < .04) setPx(b, x + ((y % 4) === 0 ? 1 : 0), y, '#b5d58b', .42);
      else if (h > .975) setPx(b, x, y, '#5d8e49', .42);
    }
  }
  var fl = [
    [6, 76, '#fff2c0'], [11, 84, '#ffd27d'], [25, 94, '#ffe3a2'], [31, 71, '#ffb7a4'], [42, 94, '#fff1bf'],
    [52, 80, '#ffd985'], [58, 74, '#fff3cc'], [98, 84, '#ffc5b2'], [105, 86, '#fff0c3'], [111, 94, '#ffcf7a'],
    [127, 90, '#ffe9ad'], [138, 94, '#ffc0a6'], [145, 84, '#fff2c6'], [152, 92, '#ffe38f']
  ];
  for (i = 0; i < fl.length; i++) flower(b, fl[i][0], fl[i][1], fl[i][2]);
}
function stone(b?: any, cx?: any, cy?: any, rx?: any, ry?: any, seed?: any) {
  ell(b, cx, cy + 1, rx + .7, ry + .5, '#587742', .28);
  var base = ['#d4c49b', '#cebf95', '#dccfa8'][seed % 3];
  ell(b, cx, cy, rx, ry, base);
  ell(b, cx - .6, cy - .5, rx * .72, ry * .55, '#e9dcb5', .85);
  setPx(b, cx + rx * .6, cy + ry * .6, '#958665', .55);
  if (seed % 4 === 0) setPx(b, cx - rx * .4, cy + ry * .3, '#b4a57f', .6);
}
function drawPath(b?: any) {
  for (var i = 0; i < 19; i++) {
    var s = i / 19;
    var px = 65 + 17 * Math.pow(s, 1.25) + 2.2 * Math.sin(s * Math.PI * 1.15) + (i % 2 ? .9 : -.7);
    var py = 68 + 34 * s;
    stone(b, px, py, 3.1 + 2.1 * s, 1.6 + .8 * s, i);
  }
  // a few pebbles at the edges
  setPx(b, 69, 79, '#d4c49b', .8); setPx(b, 70, 79, '#b8a880', .8);
  setPx(b, 81, 89, '#d4c49b', .85); setPx(b, 82, 89, '#e9dcb5', .7); setPx(b, 82, 90, '#b8a880', .7);
  setPx(b, 76, 95, '#d4c49b', .8); setPx(b, 77, 95, '#b8a880', .8);
}
function bedFrame(b?: any, x?: any, y?: any, w?: any, topH?: any) {
  var faceY = y + topH, faceH = 3;
  rect(b, x - 1, faceY + faceH, w + 3, 2, '#4c7a42', .25);
  rect(b, x, faceY, w, faceH, '#7e553c');
  hline(b, x, faceY, w, '#a1714d'); hline(b, x, faceY + faceH - 1, w, '#5b3c2e');
  for (var px = x + 3; px < x + w; px += 6) vline(b, px, faceY + 1, 2, '#5f402f', .55);
  rect(b, x - 1, y - 1, w + 2, topH + 1, '#b37d54');
  hline(b, x - 1, y - 1, w + 2, '#d59e6c');
  vline(b, x - 1, y - 1, topH + 1, '#93633f'); vline(b, x + w, y - 1, topH + 1, '#7d5239');
  hline(b, x - 1, y + topH, w + 2, '#8f5e40');
  rect(b, x + 2, y + 1, w - 4, topH - 2, '#5a3e31');
  for (var yy = y + 2; yy < y + topH - 1; yy += 2) hline(b, x + 3, yy, w - 6, '#6d4c39', .55);
  for (var xx = x + 4; xx < x + w - 2; xx += 5) setPx(b, xx, y + 2 + ((xx / 5 | 0) % 2), '#4a3228', .6);
}
function cabbage(b?: any, cx?: any, cy?: any) {
  ell(b, cx, cy + 1.2, 3.3, 1.5, '#33593e', .5);
  ell(b, cx, cy, 3.2, 2.7, '#4c8552');
  ell(b, cx - .5, cy - .3, 2.3, 1.9, '#6cab6c');
  ell(b, cx - .9, cy - .8, 1.2, 1, '#9fcf86');
  setPx(b, cx + 2, cy + 1, '#3c6f4a', .7); setPx(b, cx - 2, cy + 1, '#3c6f4a', .7);
  setPx(b, cx + 1, cy - 1, '#c3e2a4', .65);
}
function berryPlant(b?: any, cx?: any, cy?: any) {
  ell(b, cx, cy + 1.2, 3.1, 1.7, '#335e40', .45);
  ell(b, cx - 2, cy, 1.6, 1.4, '#4d8b57');
  ell(b, cx + 1.6, cy - .2, 1.8, 1.6, '#447f50');
  ell(b, cx, cy - 1.1, 1.8, 1.5, '#5d9f63');
  setPx(b, cx - .8, cy - 1.8, '#9bcc82'); setPx(b, cx - 2.2, cy - .6, '#74ad6d');
  ell(b, cx - 2, cy + 1.3, .9, .9, '#e75b49'); setPx(b, cx - 2.5, cy + 1, '#ffb199');
  ell(b, cx + 2.1, cy + 1, .9, .9, '#f06b54'); setPx(b, cx + 1.8, cy + .7, '#ffc0a6');
  setPx(b, cx + .2, cy + 2.2, '#d94e43');
}
function carrotPlant(b?: any, cx?: any, cy?: any) {
  ell(b, cx - 2, cy - .7, 1.2, 2, '#3f7e4f');
  ell(b, cx, cy - 1.7, 1.25, 2.2, '#4f9060');
  ell(b, cx + 2, cy - .8, 1.2, 2, '#3f7e4f');
  setPx(b, cx - 2.4, cy - 2, '#86bd77'); setPx(b, cx, cy - 3.4, '#9bcc82'); setPx(b, cx + 2.3, cy - 2.3, '#86bd77');
  rect(b, cx - 1.2, cy + 2.5, 3, 1.8, '#e38b46'); setPx(b, cx - 1, cy + 2.3, '#f4ad67'); setPx(b, cx + 1, cy + 3.5, '#b86434');
}
function drawGarden(b?: any) {
  bedFrame(b, 102, 44, 34, 8); bedFrame(b, 102, 57, 34, 8); bedFrame(b, 102, 70, 34, 8);
  var crops = [107, 113, 119, 125, 131];
  for (var i = 0; i < crops.length; i++) {
    cabbage(b, crops[i], 48);
    berryPlant(b, crops[i], 61);
    carrotPlant(b, crops[i], 74);
  }
}
function drawScarecrow(b?: any) {
  var cx = 147;
  ell(b, cx, 89, 9, 2.6, '#4b7442', .28);
  rect(b, cx - 1, 75, 3, 14, '#6b4a36'); vline(b, cx - 1, 75, 14, '#906647');
  rect(b, cx - 8, 60, 17, 2, '#70503a'); hline(b, cx - 8, 60, 17, '#946b4e');
  ell(b, cx - 10, 63, 1.6, 2.6, '#e2bb6b'); ell(b, cx + 10, 63, 1.6, 2.6, '#d8ae60');
  poly(b, [[cx - 9.5, 61], [cx + 9.5, 61], [cx + 7, 64], [cx + 7, 76], [cx - 7, 76], [cx - 7, 64]], '#b65a45');
  rect(b, cx - 11, 62, 3, 5, '#a74e3d'); rect(b, cx + 8, 62, 3, 5, '#9a4638');
  hline(b, cx - 11, 66, 3, '#7f3a2f'); hline(b, cx + 8, 66, 3, '#7f3a2f');
  for (var x = cx - 6; x < cx + 6; x += 4) vline(b, x, 62, 13, '#8f4034', .55);
  hline(b, cx - 6, 66, 12, '#8f4034', .45); hline(b, cx - 7, 71, 14, '#8f4034', .45);
  rect(b, cx + 2, 67, 4, 4, '#e6c898'); hline(b, cx + 2, 68, 4, '#b45a46'); setPx(b, cx + 2, 67, '#ffe6b4'); setPx(b, cx + 5, 70, '#ad8e66');
  setPx(b, cx - 10, 67, '#e2bb6b'); setPx(b, cx - 10, 68, '#f0d080'); setPx(b, cx + 9, 68, '#d8ae60'); setPx(b, cx + 10, 69, '#f0d080');
  rect(b, cx - 2, 57, 4, 6, '#cbb286'); vline(b, cx - 2, 57, 6, '#e6cf9f');
  // ragged coat hem
  for (x = cx - 7; x <= cx + 7; x++) if (x % 2 === 0) setPx(b, x, 77, '#74342d', .95);
  ell(b, cx, 53, 4.3, 4.6, '#d2b989'); ell(b, cx - .8, 52.4, 3.5, 3.9, '#f0dca8');
  setPx(b, cx - 2, 52, '#3f3129'); setPx(b, cx + 1, 52, '#3f3129');
  setPx(b, cx - 3, 54, '#d39072', .75); setPx(b, cx + 2, 54, '#d39072', .75);
  hline(b, cx - 2, 55, 4, '#6e5943', .85); setPx(b, cx - 3, 54.5, '#6e5943', .75); setPx(b, cx + 2, 54.5, '#6e5943', .75);
  ell(b, cx, 48.6, 9.2, 2.4, '#b88e4d'); ell(b, cx, 48.1, 8.7, 1.9, '#e3bd6b');
  poly(b, [[cx - 4.5, 42.8], [cx + 4.5, 42.8], [cx + 5.8, 48], [cx - 5.8, 48]], '#d7ae5e');
  hline(b, cx - 4, 43, 9, '#f0d080'); hline(b, cx - 5, 46, 10, '#8d5d3d'); hline(b, cx - 5, 47, 10, '#8d5d3d');
  hline(b, cx - 3, 44, 6, '#e4bf73', .6);
  setPx(b, cx - 6, 50, '#d2aa57'); setPx(b, cx - 7, 51, '#e4c173'); setPx(b, cx + 6, 50, '#d2aa57'); setPx(b, cx + 7, 51, '#c49a4f');
}
function drawHouse(b?: any) {
  function roofRange(y?: any) { var t = (y - 29) / 17; return [50 - 18 * t, 78 + 18 * t]; }
  var x, y, r, k, i;
  for (y = 29; y <= 45; y++) {
    r = roofRange(y);
    var t = (y - 29) / 17;
    for (x = Math.ceil(r[0]); x <= Math.floor(r[1]); x++) {
      var lx = (x - r[0]) / (r[1] - r[0] || 1);
      var c = t < .25 ? '#d98a5c' : t < .7 ? '#cf7650' : '#c26847';
      if (lx > .72) c = t < .25 ? '#c27450' : t < .7 ? '#b96245' : '#a9553f';
      if (hash(x, y) < .045) c = '#b86245';
      setPx(b, x, y, c);
    }
  }
  for (y = 32, k = 0; y <= 45; y += 3, k++) {
    r = roofRange(y);
    for (x = Math.ceil(r[0]) + 1; x <= Math.floor(r[1]) - 1; x++) {
      setPx(b, x, y, '#8d4b38', .55);
      if (hash(x, y - 1) < .35) setPx(b, x, y - 1, '#e6a070', .35);
    }
    for (x = Math.ceil(r[0]) + 2 + (k % 2) * 3; x < Math.floor(r[1]) - 2; x += 5) {
      setPx(b, x, y - 2, '#99513a', .45); setPx(b, x, y - 1, '#99513a', .45);
    }
  }
  // moss creeping on the old roof
  for (y = 34; y <= 44; y++) for (x = 34; x <= 55; x++) {
    var dx = (x - 43) / 7, dy = (y - 40.5) / 4.2;
    if (dx * dx + dy * dy >= 1) continue;
    if (hash(x + 9, y) < .45) setPx(b, x, y, '#7d9151', .72);
    if (hash(x + 9, y) < .12) setPx(b, x, y, '#a0ac67', .7);
  }
  // ridge cap
  rect(b, 49, 27, 31, 3, '#733b2f'); hline(b, 51, 27, 27, '#e2a172'); setPx(b, 49, 28, '#d29261'); setPx(b, 79, 28, '#6a352b');
  // chimney
  rect(b, 77, 23, 9, 15, '#a65b45');
  for (y = 24; y <= 37; y++) {
    if (y % 3 === 0) hline(b, 77, y, 9, '#7f4336', .6);
    for (x = 79 + ((y / 3 | 0) % 2) * 3; x < 86; x += 6) vline(b, x, y, 2, '#7f4336', .45);
  }
  vline(b, 78, 23, 14, '#c37a5f', .55); rect(b, 84, 23, 2, 15, '#844539');
  rect(b, 75, 20, 13, 3, '#6e4438'); hline(b, 76, 20, 11, '#a36955'); hline(b, 78, 19, 7, '#3e302e');
  // eave trim
  rect(b, 31, 45, 67, 4, '#8b593c'); hline(b, 32, 45, 65, '#c58d5e'); hline(b, 32, 48, 65, '#5d3c30'); hline(b, 32, 46, 65, '#7b4d36');
  for (x = 34; x <= 96; x += 8) rect(b, x, 46, 2, 2, '#6b4332', .5);
  // wall
  rect(b, 38, 49, 53, 15, '#f2ddb4');
  rect(b, 38, 49, 2, 15, '#f8e9c5'); rect(b, 89, 49, 2, 15, '#d2b287');
  for (y = 50; y <= 63; y++) for (x = 40; x <= 88; x++) if (hash(x + 3, y + 3) < .04) setPx(b, x, y, '#e3caa0', .5);
  rect(b, 40, 49, 49, 2, '#6f4738', .2);
  // corner timber posts
  rect(b, 37, 48, 3, 17, '#7c4d37'); vline(b, 37, 48, 17, '#a16e4f'); rect(b, 89, 48, 3, 17, '#7c4d37'); hline(b, 89, 48, 3, '#a16e4f');
  // flower-box windows
  function windowBox(ox?: any) {
    rect(b, ox, 51, 13, 10, '#7b4f37');
    rect(b, ox + 1, 52, 11, 8, '#ffdc94');
    rect(b, ox + 1, 52, 11, 2, '#ffeab4');
    rect(b, ox + 1, 58, 11, 2, '#f4c77a');
    vline(b, ox + 6, 52, 8, '#7b4f37'); hline(b, ox + 1, 56, 11, '#7b4f37');
    hline(b, ox + 2, 53, 2, '#fff8df', .9); setPx(b, ox + 3, 54, '#fff8df', .6);
    rect(b, ox - 1, 60, 15, 2, '#b27a51'); hline(b, ox - 1, 60, 15, '#d8a575'); hline(b, ox - 1, 61, 15, '#7e5138');
    rect(b, ox + 1, 61, 12, 3, '#98603f'); hline(b, ox + 1, 61, 12, '#c38b5f'); hline(b, ox + 1, 63, 12, '#6f4733');
    // greenery spilling over the box
    var lf = [[ox + 1, 60, '#335f42'], [ox + 3, 59, '#4c8855'], [ox + 5, 60, '#3b744e'], [ox + 7, 59, '#6ca861'], [ox + 9, 60, '#3c7650'], [ox + 11, 59, '#4d8b57'], [ox + 2, 62, '#4b8453'], [ox + 6, 62, '#477d4f'], [ox + 10, 62, '#5a965c']];
    for (i = 0; i < lf.length; i++) ell(b, lf[i][0], lf[i][1], 1.4, 1.2, lf[i][2]);
    var bl = [[ox + 1, 59, '#ee7467'], [ox + 4, 58, '#ffd56b'], [ox + 7, 59, '#f08a7c'], [ox + 10, 58, '#ffd56b'], [ox + 12, 60, '#fff1c9'], [ox + 6, 60.5, '#ffe08a']];
    for (i = 0; i < bl.length; i++) { setPx(b, bl[i][0], bl[i][1], bl[i][2]); setPx(b, bl[i][0] + 1, bl[i][1], bl[i][2]); }
  }
  windowBox(42); windowBox(76);
  // door
  rect(b, 58, 51, 14, 16, '#784b35'); hline(b, 58, 51, 14, '#a16e4e');
  rect(b, 60, 53, 11, 13, '#42715c'); vline(b, 60, 53, 13, '#5f9276'); vline(b, 70, 53, 13, '#2e5044');
  for (x = 63; x <= 67; x += 2) vline(b, x, 54, 12, '#365f4e', .55);
  rect(b, 61, 54, 9, 8, '#7b4f37'); rect(b, 62, 55, 7, 6, '#ffdc94'); hline(b, 62, 55, 7, '#fff2c6');
  vline(b, 65, 55, 6, '#7b4f37'); hline(b, 62, 57, 7, '#7b4f37');
  setPx(b, 69, 62, '#ffd56a'); setPx(b, 69, 63, '#b68c3d');
  rect(b, 61, 65, 9, 1, '#2f4f43', .6);
  // little rain boots beside the door
  rect(b, 73, 61, 2, 3, '#35625b'); rect(b, 75, 62, 2, 2, '#2d5650'); setPx(b, 73, 61, '#5d9184'); setPx(b, 75, 62, '#4f8277');
  // wall lanterns (glass gets its glow after tinting)
  function lantern(lx?: any) {
    rect(b, lx, 52, 3, 5, '#4c3a30'); setPx(b, lx, 52, '#7a5d49'); setPx(b, lx + 2, 53, '#7a5d49');
    rect(b, lx + 1, 54, 1, 3, '#ffdd94'); setPx(b, lx + 1, 55, '#fff2c4'); hline(b, lx, 57, 3, '#4c3a30');
  }
  lantern(55); lantern(72);
  // deck
  rect(b, 36, 64, 57, 5, '#a9734b'); hline(b, 36, 64, 57, '#d29a66'); hline(b, 36, 65, 57, '#bd8557'); hline(b, 36, 68, 57, '#6a4634');
  for (x = 38; x <= 90; x += 6) vline(b, x, 65, 3, '#875938', .55);
  for (x = 40; x <= 88; x += 6) setPx(b, x, 66, '#5f4333', .5);
  rect(b, 37, 69, 55, 2, '#3d5739', .4);
  // steps
  rect(b, 58, 68, 15, 2, '#d6c6a2'); hline(b, 58, 68, 15, '#f0e2bd'); hline(b, 58, 69, 15, '#b1a07e');
  rect(b, 60, 70, 11, 2, '#c7b691'); hline(b, 60, 70, 11, '#e6d7b2'); hline(b, 60, 71, 11, '#9f8e6e');
}
function drawTree(b?: any) {
  // trunk & roots
  poly(b, [[16, 57], [21, 57], [22, 67], [24, 79], [26, 81], [22, 82], [18, 80], [13, 82], [12, 80], [16, 72]], '#7b513c');
  poly(b, [[16, 58], [18, 58], [18, 68], [19, 79], [16, 80], [15, 70]], '#a16e4d');
  line(b, 21, 58, 22, 76, '#5a382c', .8); line(b, 19, 70, 24, 61, '#5a382c', .6);
  ell(b, 19.5, 69, 1.2, 1.9, '#4b2c24');
  ell(b, 13, 80, 3.2, 1.1, '#5c3a2c', .8); ell(b, 24, 81, 2.6, 1, '#5c3a2c', .8);
  // canopy, lumpy old apple tree
  ell(b, 18, 54, 13, 10, '#2f5a3a');
  ell(b, 11, 54, 5, 4, '#2f5a3a'); ell(b, 25, 53, 4.5, 3.8, '#2f5a3a'); ell(b, 17, 60, 7, 4, '#2f5a3a');
  ell(b, 17, 52.5, 12, 9, '#3e7046');
  ell(b, 10.5, 48.5, 6.4, 4.8, '#4e8750'); ell(b, 23, 48, 6.8, 4.9, '#4c844e');
  ell(b, 14, 55.5, 6.6, 4.2, '#47804d'); ell(b, 23, 56.5, 5.2, 3.8, '#3f7548');
  ell(b, 13, 46.8, 3.6, 2.6, '#68a05a'); ell(b, 22, 46.4, 3.2, 2.2, '#65a05a');
  for (var y = 42; y <= 63; y++) for (var x = 4; x <= 32; x++) {
    var dx = (x - 18) / 13, dy = (y - 54) / 10;
    if (dx * dx + dy * dy > 1) continue;
    var h = hash(x + 27, y + 5);
    if (h < .06) setPx(b, x, y, '#8cbd74', .62);
    else if (h > .955) setPx(b, x, y, '#2e5c3d', .6);
  }
  // apples; light spots make them read at this size
  var ap = [[9, 51], [14, 46.6], [21, 50.2], [27, 46.8], [26, 55], [12, 57], [20, 58.2]];
  for (var i = 0; i < ap.length; i++) {
    ell(b, ap[i][0], ap[i][1], 1.5, 1.4, '#cf503d');
    setPx(b, ap[i][0] - .5, ap[i][1] - .5, '#f68c6c'); setPx(b, ap[i][0] + 1.2, ap[i][1] + .8, '#9f3a30');
    setPx(b, ap[i][0] - .3, ap[i][1] - 1.7, '#3f6b3f', .85);
  }
  // windfalls in the grass
  ell(b, 10, 83, 1.5, 1.3, '#cf503d'); setPx(b, 9.5, 82.5, '#f68c6c'); setPx(b, 10.3, 81.5, '#4e7a48');
  ell(b, 27, 87, 1.4, 1.2, '#c24b3a'); setPx(b, 26.6, 86.6, '#f68c6c');
}
function drawWell(b?: any) {
  var cx = 36, topY = 84, botY = 89, rx = 8.6, ryt = 3.2, ryb = 3.4, x, y;
  ell(b, cx, 91.8, 10.8, 3, '#4c7a42', .28);
  // simple round stone wall, open to the sky
  for (x = cx - 9; x <= cx + 9; x++) {
    var q = (x - cx) / rx, s = Math.sqrt(Math.max(0, 1 - q * q));
    var y0 = Math.round(topY + s * ryt), y1 = Math.round(botY + s * ryb);
    for (y = y0; y <= y1; y++) {
      var c = (x - cx) / rx > .35 ? '#9d937c' : '#b7ac90';
      if (y === y0 || ((y - topY) % 3 === 0)) c = '#8b816c';
      if ((x + ((y / 3 | 0) % 2) * 3) % 5 === 0) c = '#928872';
      setPx(b, x, y, c);
    }
  }
  ell(b, cx, topY, 10, 4.1, '#d9cfb5'); ell(b, cx, topY - .3, 8.8, 3.1, '#e9dfc4');
  ell(b, cx, topY + .2, 7.4, 2.7, '#2f4b47'); ell(b, cx, topY + .8, 6, 1.9, '#4f8d99');
  // two slim posts and a plain crossbar, no heavy roof competing with the house
  rect(b, cx - 9, 77, 2, 9, '#6b4a35'); vline(b, cx - 9, 77, 9, '#94694a');
  rect(b, cx + 7, 77, 2, 9, '#6b4a35'); vline(b, cx + 7, 77, 9, '#94694a');
  rect(b, cx - 10, 77, 20, 2, '#7a523a'); hline(b, cx - 10, 77, 20, '#a87854'); hline(b, cx - 10, 78, 20, '#5f3f30');
  ell(b, cx, 79.6, 1.3, 1.3, '#4b3a30'); setPx(b, cx, 80.3, '#8a6b4b');
  line(b, cx, 80.5, cx, 83.2, '#514136', .8);
  // a small resting bucket and a couple of mossy stones
  ell(b, cx + 14.5, 91.2, 3.6, 1.2, '#4c7a42', .28);
  rect(b, cx + 12, 87.4, 5, 4, '#8b5e3e'); hline(b, cx + 12, 87.4, 5, '#c79a68'); hline(b, cx + 12, 89, 5, '#e3c58f'); hline(b, cx + 12, 90.5, 5, '#6b4632');
  for (x = cx - 10; x <= cx + 9; x += 2) if (hash(x, 15) < .35) setPx(b, x, 90.5, '#6a9b5c', .7);
  ell(b, cx + 2, 90.5, 2.4, 1.2, '#a59b82'); setPx(b, cx + 1, 90, '#d0c6aa');
}
function tuft(b?: any, x?: any, y?: any, c1?: any, c2?: any) {
  vline(b, x, y - 3, 4, c1); setPx(b, x - 1, y - 2, c2); vline(b, x + 1, y - 4, 5, c1); setPx(b, x + 2, y - 2, c2);
  setPx(b, x - 2, y - 1, c1); setPx(b, x + 3, y - 1, c1); setPx(b, x + 1, y - 4, c2);
}
function drawTufts(b?: any) {
  var list = [[10, 90], [51, 91], [99, 84], [138, 84], [140, 93], [157, 92], [55, 94]];
  for (var i = 0; i < list.length; i++) tuft(b, list[i][0], list[i][1], i % 2 ? '#4e844c' : '#5b9455', '#8fbe79');
  tuft(b, 5, 97, '#4e844c', '#8fbe79'); tuft(b, 34, 99, '#4e844c', '#8fbe79'); tuft(b, 150, 98, '#4e844c', '#8fbe79');
}
let landDay: Uint8ClampedArray | null = null;
function getLand() {
  if (landDay) return landDay;
  landDay = mk();
  drawForest(landDay);
  drawGround(landDay);
  drawPath(landDay);
  drawGarden(landDay);
  drawScarecrow(landDay);
  drawHouse(landDay);
  drawTree(landDay);
  drawWell(landDay);
  drawTufts(landDay);
  return landDay;
}

// ---------- sky & atmosphere ----------
var STARS: Array<{ x: number; y: number; p: number; b: number; big: boolean }> = [];
for (var si = 0; si < 44; si++) STARS.push({ x: Math.floor(hash(si * 7 + 3, 5) * W), y: 1 + Math.floor(hash(si * 5 + 11, 3) * 17), p: hash(si + 2, 31) * 6.28, b: .35 + hash(si + 9, 17) * .55, big: hash(si + 5, 23) < .22 });
var CLOUDS = [
  { x: 3, y: 4.5, s: .95, v: 16 }, { x: 30, y: 10.2, s: .58, v: 10 }, { x: 50, y: 3.2, s: .72, v: 20 },
  { x: 76, y: 9, s: .55, v: 12 }, { x: 96, y: 5, s: 1, v: 17 }, { x: 128, y: 11, s: .62, v: 13 }
];
function drawSun(b?: any, x?: any, y?: any, col?: any, hi?: any) {
  var dx, dy, d, q;
  glow(b, x, y, 16, col, .18); glow(b, x, y, 10, hi, .22);
  for (dy = -12; dy <= 12; dy++) for (dx = -12; dx <= 12; dx++) {
    d = Math.sqrt(dx * dx + dy * dy);
    if (d < 5.2 || d > 11.5) continue;
    q = 1 - (d - 5.2) / 6.3;
    if ((BAY[((y + dy) & 3) * 4 + ((x + dx) & 3)] + .5) / 16 < q * q * .75) setPx(b, x + dx, y + dy, col, .65);
  }
  ell(b, x, y, 5.1, 5.1, col); ell(b, x - 1.1, y - 1.1, 3.2, 3.2, hi);
  var dirs = [[1, 0], [0, 1], [-1, 0], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]];
  for (var k = 0; k < dirs.length; k++) for (var t = 7; t <= 10; t++) if ((k + t) % 2 === 0) setPx(b, x + dirs[k][0] * t, y + dirs[k][1] * t, hi, .85);
}
function drawMoon(b?: any, x?: any, y?: any, r?: any, col?: any) {
  glow(b, x, y, r * 3.4, '#d8e3ff', .2); glow(b, x, y, r * 2.2, col, .22);
  for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
    if (dx * dx + dy * dy > r * r) continue;
    if ((dx - 2.3) * (dx - 2.3) + (dy + 1.3) * (dy + 1.3) <= (r * .86) * (r * .86)) continue;
    setPx(b, x + dx, y + dy, col);
  }
  setPx(b, x - r * .45, y - r * .2, '#e0d7b2', .6); setPx(b, x - r * .35, y + r * .35, '#ddd1a8', .45);
}
function drawCloud(b?: any, x?: any, y?: any, s?: any, c?: any, sh?: any, a?: any) {
  var puffs = [[-8, 1, 8, 1.8, sh], [-6, 0, 5.2, 2.2, sh], [2, 0, 6.5, 2.2, sh], [0, -1.3, 4.4, 2.2, c], [-4.8, -1.6, 3.8, 2, c], [3.2, -1.2, 3.6, 1.8, c], [-1, .3, 7, 1.6, c]];
  for (var i = 0; i < puffs.length; i++) { var q = puffs[i]; ell(b, x + q[0] * s, y + q[1] * s, q[2] * s, q[3] * s, q[4], a); }
}
function drawSky(b?: any, part?: any, u?: any) {
  var p = PAL[part as DayPart], cols = p.sky, n = cols.length, x, y, i;
  for (y = 0; y < H; y++) {
    var fy = clamp(y / 28, 0, 1) * (n - 1), base = Math.floor(fy), fr = fy - base;
    for (x = 0; x < W; x++) {
      var idx = base; if (idx + 1 < n && fr > BAY[(y & 3) * 4 + (x & 3)] / 16) idx++;
      var cc = rgb(cols[idx]); i = (y * W + x) * 4;
      b[i] = cc[0]; b[i + 1] = cc[1]; b[i + 2] = cc[2]; b[i + 3] = 255;
    }
  }
  if (p.stars > 0) {
    for (i = 0; i < STARS.length; i++) {
      var st = STARS[i];
      var tw = .35 + .65 * Math.abs(Math.sin(u * Math.PI * 2 * (1 + (i % 3)) + st.p));
      var a = p.stars * tw * st.b;
      setPx(b, st.x, st.y, '#f5efd0', a);
      if (st.big) { setPx(b, st.x - 1, st.y, '#dfe8ff', a * .55); setPx(b, st.x + 1, st.y, '#dfe8ff', a * .55); setPx(b, st.x, st.y - 1, '#dfe8ff', a * .55); setPx(b, st.x, st.y + 1, '#dfe8ff', a * .55); }
    }
    if (p.stars >= .7) {
      var ph = mod(u * 2 + .15, 1);
      if (ph < .08) { var tt = ph / .08; for (i = 0; i < 8; i++) setPx(b, 84 + tt * 24 - i * .9, 3 + tt * 8 - i * .32, '#fff4d4', (1 - tt) * p.stars * (1 - i / 10)); }
    }
  }
  if (p.orb === 'sun') drawSun(b, p.orbX, p.orbY, p.orbCol, p.orbHi);
  else drawMoon(b, p.orbX, p.orbY, p.orbR, p.orbCol);
  for (i = 0; i < CLOUDS.length; i++) {
    var c = CLOUDS[i], cx = mod(c.x + u * c.v + 20, W + 36) - 18;
    drawCloud(b, cx, c.y, c.s, p.cloud, p.cloudSh, .93);
  }
}
function compositeTinted(b?: any, land?: any, tint?: any) {
  var m = tint.mul, a = tint.add;
  for (var i = 0; i < b.length; i += 4) {
    if (land[i + 3] === 0) continue;
    b[i] = clamp(land[i] * m[0] + a[0], 0, 255);
    b[i + 1] = clamp(land[i + 1] * m[1] + a[1], 0, 255);
    b[i + 2] = clamp(land[i + 2] * m[2] + a[2], 0, 255);
    b[i + 3] = 255;
  }
}

// ---------- living details ----------
function drawWellShimmer(b?: any, u?: any) {
  for (var i = 0; i < 4; i++) {
    var x = 36 + Math.sin(u * Math.PI * 2 + i * 1.7) * 4, y = 84.7 + Math.sin(u * Math.PI * 4 + i * 2.1) * .6;
    setPx(b, x, y, '#cfeee7', .35 + .4 * Math.abs(Math.sin(u * Math.PI * 4 + i)));
  }
}
function drawLeaves(b?: any, p?: any, u?: any) {
  for (var i = 0; i < 2; i++) {
    var cyc = mod(u + i * .52, 1);
    var x = 18 + (i ? 8 : -9) * Math.sin(u * Math.PI * 2 * 2 + i * 1.3) + cyc * 5;
    var y = 44 + cyc * 39;
    if (y > 85) continue;
    var c = tcol(p, i ? '#f0b866' : '#a5ce78');
    setPx(b, x, y, c, 1 - cyc * .4); setPx(b, x + (Math.sin(u * 20 + i) > 0 ? 1 : -1), y + 1, c, 1 - cyc * .4);
  }
}
function drawButterflies(b?: any, p?: any, u?: any) {
  var sets = [{ cx: 98, cy: 64, ax: 8, ay: 4, col: '#ffd66b', ph: .5 }, { cx: 34, cy: 69, ax: 7, ay: 4, col: '#ff9f86', ph: 2.1 }];
  for (var i = 0; i < sets.length; i++) {
    var s = sets[i], x = s.cx + s.ax * Math.sin(u * Math.PI * 4 + s.ph), y = s.cy + s.ay * Math.sin(u * Math.PI * 6 + s.ph * 1.7);
    var open = Math.sin(u * Math.PI * 24 + s.ph) > 0;
    var c = tcol(p, s.col), c2 = tcol(p, '#fff3c4');
    setPx(b, x, y, '#5c4536');
    setPx(b, x - 1, y - (open ? 1 : 0), c, .95); setPx(b, x + 1, y - (open ? 1 : 0), c, .95);
    if (open) { setPx(b, x - 2, y, c2, .8); setPx(b, x + 2, y, c2, .8); }
  }
}
function drawBird(b?: any, x?: any, y?: any, _dir?: any, peck?: any, p?: any) {
  var body = tcol(p, '#9a7453'), belly = tcol(p, '#dcbd91'), head = tcol(p, '#6f513e'), beak = tcol(p, '#e8b25e'), leg = tcol(p, '#5d4334');
  setPx(b, x - 1, y - 1, body); setPx(b, x, y - 1, body); setPx(b, x + 1, y - 1, body); setPx(b, x, y, belly); setPx(b, x + 1, y, body);
  if (peck) { setPx(b, x + 2, y, head); setPx(b, x + 3, y + 1, beak); }
  else { setPx(b, x + 2, y - 2, head); setPx(b, x + 3, y - 2, head); setPx(b, x + 4, y - 2, beak); }
  setPx(b, x - 1, y - 2, body); setPx(b, x, y + 1, leg); setPx(b, x + 1, y + 1, leg);
}
function drawBirds(b?: any, p?: any, u?: any) {
  var a = p.birds, bx, by, peck;
  bx = 46 + Math.sin(u * Math.PI * 2 * 2 + .4) * 4; by = 92 - Math.round(Math.abs(Math.sin(u * Math.PI * 2 * 4)) * 1.2);
  peck = Math.sin(u * Math.PI * 2 * 6 + 1) > .5;
  drawBird(b, Math.round(bx), by, 1, peck, p);
  bx = 90 + Math.sin(u * Math.PI * 2 * 2 + 2.5) * 3; by = 90 - Math.round(Math.abs(Math.sin(u * Math.PI * 2 * 4 + 1.2)) * 1.2);
  peck = Math.sin(u * Math.PI * 2 * 6 + 2.4) > .55;
  drawBird(b, Math.round(bx), by, 1, peck, p);
  // two far birds gliding across the sky during daylight
  var c = tcol(p, '#4b5d5f');
  for (var i = 0; i < 2; i++) {
    var fx = mod(46 + i * 28 + u * (14 - i * 4), W + 20) - 10, fy = 12 + i * 3 + Math.sin(u * Math.PI * 2 * 2 + i) * .8;
    var flap = Math.sin(u * Math.PI * 2 * 10 + i * 1.7) > 0 ? 1 : 0;
    setPx(b, fx, fy, c, a * .7); setPx(b, fx - 1, fy - flap, c, a * .7); setPx(b, fx + 1, fy - flap, c, a * .7);
  }
}
function drawSmoke(b?: any, p?: any, u?: any) {
  var c = tcol(p, '#f4eadb');
  for (var i = 0; i < 4; i++) {
    var cyc = mod(u + i / 4, 1);
    var x = 82 + cyc * 6 + Math.sin(cyc * 5 + i * 1.8) * 2.1, y = 19 - cyc * 14;
    var r = 1.1 + cyc * 2.3, a = .48 * Math.sin(Math.PI * Math.min(1, cyc * 1.08)) + .05;
    ell(b, x, y, r, r * .82, c, a); ell(b, x - r * .4, y - r * .35, r * .6, r * .52, c, a * 1.1);
  }
}
function drawLights(b?: any, p?: any, u?: any) {
  var k = p.glow, fl = .95 + .05 * Math.sin(u * Math.PI * 2 * 8);
  glow(b, 48, 56, 14, '#ffd27d', .3 * k * fl);
  glow(b, 82, 56, 14, '#ffd27d', .3 * k * fl);
  glow(b, 56, 54, 6, '#ffda8a', .5 * k); glow(b, 73, 54, 6, '#ffda8a', .5 * k);
  rect(b, 43, 52, 11, 8, '#ffe09a', .5 * k * fl);
  rect(b, 77, 52, 11, 8, '#ffe09a', .5 * k * fl);
  var m = '#6b4333';
  hline(b, 43, 56, 11, m, .9); vline(b, 48, 52, 8, m, .9); hline(b, 77, 56, 11, m, .9); vline(b, 82, 52, 8, m, .9);
  hline(b, 43, 52, 11, '#7b4f37', .85); hline(b, 77, 52, 11, '#7b4f37', .85);
  hline(b, 44, 53, 2, '#fff5d5', .7 * k); setPx(b, 45, 54, '#fff5d5', .55 * k);
  hline(b, 78, 53, 2, '#fff5d5', .7 * k); setPx(b, 78 + 1, 54, '#fff5d5', .55 * k);
}
function drawFireflies(b?: any, p?: any, u?: any) {
  var pts = [[12, 84], [28, 74], [42, 91], [54, 73], [92, 86], [106, 89], [122, 88], [140, 86], [152, 78]];
  for (var i = 0; i < pts.length; i++) {
    var x = pts[i][0] + Math.sin(u * Math.PI * 2 + i * 1.3) * 3.8 + Math.sin(u * Math.PI * 4 + i) * 1.4;
    var y = pts[i][1] + Math.sin(u * Math.PI * 2 * 2 + i * 2.1) * 2.4;
    var blink = Math.max(0, Math.sin(u * Math.PI * 2 * 3 + i * 1.9));
    if (blink < .12) continue;
    var a = p.fireflies * blink;
    glow(b, x, y, 3.2, '#dff29a', .35 * a); setPx(b, x, y, '#fbffd9', a); setPx(b, x - 1, y, '#e6f4a2', a * .5); setPx(b, x + 1, y, '#e6f4a2', a * .5);
  }
}
function render(part: DayPart, u: number) {
  var p = PAL[part], b = mk();
  drawSky(b, part, u);
  compositeTinted(b, getLand(), p.tint);
  drawWellShimmer(b, u);
  drawLeaves(b, p, u);
  if (p.bugs > .05) drawButterflies(b, p, u);
  if (p.birds > .05) drawBirds(b, p, u);
  drawSmoke(b, p, u);
  if (p.glow > .05) drawLights(b, p, u);
  if (p.fireflies > .02) drawFireflies(b, p, u);
  return b;
}

let frameImage: ImageData | null = null;

function renderFrame(ctx: CanvasRenderingContext2D, part: DayPart, u: number): void {
  const pixels = render(part, u);
  if (!frameImage) frameImage = new ImageData(pixels, W, H);
  else frameImage.data.set(pixels);
  ctx.putImageData(frameImage, 0, 0);
}

/** Warms the static land buffer; the six palettes are drawn in code and need no network assets. */
export function preloadOriginBackdrop(): Promise<void> {
  getLand();
  return Promise.resolve();
}

/** Draws one hearthstead frame onto the 160x100 stage for the given local day part. */
export function drawOriginBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, t: number): boolean {
  if (!ctx || !PARTS.includes(part)) return false;
  const u = mod(t, ORIGIN_LOOP_MS) / ORIGIN_LOOP_MS;
  renderFrame(ctx, part, u);
  return true;
}
