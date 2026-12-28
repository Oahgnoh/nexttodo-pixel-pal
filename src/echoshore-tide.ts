import type { DayPart } from "./core";

// The same displacement field serves all six plates. Its entries are source pixel
// indices, not colours: even the small highlights keep the current hour's palette.
const W = 160, H = 100, TAU = Math.PI * 2;
const { sin, cos, min, max } = Math;
const at = (x: number, y: number) => y * W + x;
const clamp = (v: number, lo: number, hi: number) => min(hi, max(lo, v));
function ramp(v: number) {
  const t = clamp(v, 0, 1);
  return t * t * (3 - 2 * t);
}

// The preview samples on a pixel grid with ties rounded to the even pixel.
function round(v: number) {
  const r = Math.round(v);
  return r - v === 0.5 && (r & 1) ? r - 1 : r;
}

const birdOrigins = [[55, 19], [61, 16], [67, 20]];
const wing = [-1, 0, 0, -1, -1];
const skyOffset = [-1, -1, 1, -1, 1];

function flock(out: Uint16Array, part: DayPart, a: number) {
  if (part !== "morning" && part !== "afternoon" && part !== "dusk") return;
  // Uncover the nearest sky band under each of the original five-pixel birds.
  for (const [x, y] of birdOrigins) {
    for (let i = 0; i < 5; i++) {
      const p = at(x + i, y + 1 + wing[i]);
      out[p] = p + skyOffset[i];
    }
  }
  if (part === "morning") out[at(71, 20)] = at(69, 20);
  if (part === "dusk") out[at(69, 21)] = at(70, 21);

  const flip = cos(a) < 0 ? -1 : 1;
  for (let j = 0; j < birdOrigins.length; j++) {
    const [x, y] = birdOrigins[j];
    const lag = (1 - j) * 0.045;
    const cx = x + 2 + round(41 * (sin(a + lag) - sin(lag)) + 1.5 * sin(3 * a) + (j - 1) * 1.6 * sin(2 * a));
    const cy = y + 1 + round(5.2 * (cos(a) - 1) + 2.35 * sin(2 * a) + 1.4 * sin(3 * a) + 0.9 * (sin(4 * a + j) - sin(j)));
    const phi = (17 + j) * a + 0.53 * (j - 1) + 0.52 * sin(3 * a + j);
    const stroke = sin(4 * a + 0.45 * j) < -0.32 ? 0.85 : cos(phi);
    const q = stroke > 0.29 ? 1 : stroke < -0.29 ? -1 : 0;
    for (let i = 0; i < 5; i++) {
      const dy = q ? q * wing[i] : i === (sin(phi) > 0 ? 0 : 4) ? -1 : 0;
      out[at(cx + flip * (i - 2), cy + dy)] = at(x + i, y + 1 + wing[i]);
    }
  }
}

// Inclusive source spans of the breaking wave, one list per row starting at y=51.
const crest = [
  [[35, 40]], [[33, 42]], [[32, 43]], [[31, 43]], [[30, 40], [43, 43]], [[29, 42]],
  [[28, 36], [42, 60]], [[24, 37], [42, 52]], [[21, 42]], [[20, 20], [28, 51]], [[20, 52]], [[38, 38]]
];
const exposedWater = [26, 26, 26, 26, 26, 26, 26, 23, 46, 24, 54, 31];
// Keep the lip and wake visible even when the wave flattens to five rows.
const crestRows: Record<number, number[]> = {
  4: [51, 54, 59, 61, 62], 5: [51, 53, 56, 59, 61, 62], 6: [51, 52, 54, 56, 59, 61, 62],
  7: [51, 52, 54, 56, 58, 59, 61, 62], 8: [51, 52, 53, 54, 56, 58, 59, 61, 62],
  9: [51, 52, 53, 54, 55, 56, 58, 59, 61, 62], 10: [51, 52, 53, 54, 55, 56, 58, 59, 60, 61, 62],
  11: [51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62], 12: [51, 52, 53, 54, 54, 55, 56, 57, 58, 59, 60, 61, 62]
};
// Lip travel, drop, foot drift, width and shoreward slide. Interpolate cyclically.
const poses = [
  [0, 0, 0, 1, 0], [2, -0.7, 0.7, 1, 0], [5.2, 0.2, 1.65, 1.02, 0.3], [7.7, 2.3, 2.8, 1.06, 0.9],
  [8.7, 5.2, 4.3, 1.14, 1.6], [8.3, 7.6, 5.6, 1.25, 2.3], [6.7, 8.6, 5.8, 1.35, 2.7], [3, 8.9, 4.2, 1.39, 2.6],
  [0, 8.6, 2.6, 1.38, 2.4], [-2.8, 8, 1.3, 1.28, 1.8], [-4.3, 7.3, 0.1, 1.14, 1.2], [-5.8, 6, -0.6, 1.03, 0.65],
  [-5.5, 4, -0.8, 0.96, 0.15], [-4.5, 2, -0.8, 0.96, 0], [-3, 1, -0.6, 0.98, 0], [-1.8, 0.4, -0.35, 1, 0]
];

function pose(phase: number) {
  const n = poses.length, pos = (phase % 1) * n;
  const i = Math.floor(pos), t = pos - i;
  return poses[i].map((b, k) => {
    const a = poses[(i + n - 1) % n][k], c = poses[(i + 1) % n][k], d = poses[(i + 2) % n][k];
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  });
}

function curl(out: Uint16Array, ocean: Uint8Array, foam: Uint8Array, u: number) {
  const [tip, drop, foot, spread, slide] = pose(3 * u + 0.016 * sin(TAU * u));
  const top = round(51 + drop), bottom = round(62 + slide);
  function transplant(sy: number, span: number[], y: number, off: number, width: number) {
    const [left, right] = span;
    const start = round(36 + (left - 36) * width + off), end = round(36 + (right - 36) * width + off);
    for (let x = start; x <= end; x++) {
      const p = at(x, y);
      if (ocean[p] && !foam[out[p]]) out[p] = at(clamp(round((x - off - 36) / width + 36), left, right), sy);
    }
  }
  for (const sy of [57, 58]) {
    transplant(sy, crest[sy - 51][1], sy + round(0.44 * drop + 0.53 * slide), foot + 0.16 * (tip - foot), 1 + (spread - 1) * 0.39);
  }
  for (let y = top; y <= bottom; y++) {
    const sy = crestRows[bottom - top][y - top], z = (sy - 51) / 11;
    const off = foot + (tip - foot) * (1 - z) ** 1.35, width = 1 + (spread - 1) * (0.72 + 0.28 * z);
    for (const span of crest[sy - 51]) {
      if ((sy === 57 || sy === 58) && span[0] === 42) continue; // two independent foam streaks above
      transplant(sy, span, y, off, width);
    }
  }
}

/** Read the afternoon stencil once. No per-frame canvas readback or frame bank. */
export function createTide(day: Uint8ClampedArray) {
  const sand = at(80, 80), damp = at(64, 73);
  const water = Uint16Array.from({ length: W * H }, (_, i) => i);
  const out = new Uint16Array(W * H);
  const foam = new Uint8Array(W * H), shore = new Uint8Array(W * H), rock = new Uint8Array(W * H);
  const ocean = new Uint8Array(W * H), breaker = new Uint8Array(W * H);
  const rocks = new Set([0x683c58, 0xa65148, 0x3e3356, 0x305062, 0x538870, 0xdd8348, 0xffca77, 0xef6249, 0xc7c963, 0x386a91]);
  const near = new Uint16Array(W * (H + 4)).fill(sand), movable = new Uint8Array(W * H);
  const boundary = [141, 138, 136, 134, 132, 130, 129, 127, 124, 121, 117, 106, 101, 98, 94, 57, 54, 51];
  for (let y = 44; y < H; y++) {
    let last = -1;
    for (let x = 0; x < W; x++) {
      const p = at(x, y), i = 4 * p;
      const rgb = (day[i] << 16) | (day[i + 1] << 8) | day[i + 2];
      foam[p] = Number(rgb === 0xfffce6);
      rock[p] = Number(rocks.has(rgb));
      const wet = rgb === 0xe8af7a || rgb === 0xf4c488, dry = rgb === 0xffda95;
      shore[p] = Number(wet || dry);
      if (y >= 79 && x >= 45 && dry) movable[p] = 1;
      if (y < 82 || x < boundary[y - 82] || (y === 97 && x >= 81 && x < 90)) continue;
      if (wet || foam[p] || rgb === 0x75d6c6 || rgb === 0xa9e4d2 || rgb === 0xbae9d6) {
        near[p] = last = p;
        movable[p] = 1;
      }
    }
    if (last >= 0) near.fill(last, last + 1, at(0, y + 1));
  }
  // Extend the lower-right swash just beyond the picture so its edge can roll in.
  for (let k = 0; k < 4; k++) {
    const row = at(0, H + k);
    for (const [l, r, ref] of [[48 - 2*k, 53 - 2*k, 54], [53 - 2*k, 57 - 2*k, 58], [57 - 2*k, 79 + k, 65],
      [79 + k, 88 - k, 78], [88 - k, 93 - k, 96], [93 - k, W, 111], [63 - 2*k, 73 + 2*k, 111]]) {
      near.fill(at(ref, 99), row + l, row + r);
    }
  }
  for (let i = 0; i < crest.length; i++) {
    const y = 51 + i;
    for (const [l, r] of crest[i]) {
      breaker.fill(1, at(l, y), at(r + 1, y));
      water.fill(at(exposedWater[i], y), at(l, y), at(r + 1, y));
    }
  }

  // Track the continuous lower edge of the original foam over the whole cove.
  const edge = new Uint8Array(W), bias = new Float64Array(W);
  for (let x = 27; x <= 141; x++) {
    let y = 72;
    while (y >= 60 && !foam[at(x, y)]) y--;
    if (y < 60) return null; // A host without accurate readback keeps the still plate.
    edge[x] = y;
    shore[at(x, y - 1)] = shore[at(x, y)] = 1;
  }
  for (let x = 27; x <= 141; x++) {
    const smooth = 0.12 * (edge[max(27, x - 2)] + edge[min(141, x + 2)]) +
      0.23 * (edge[max(27, x - 1)] + edge[min(141, x + 1)]) + 0.30 * edge[x];
    bias[x] = clamp(smooth - edge[x], -0.39, 0.39);
  }
  const amplitude = new Float64Array(W * 26), baseline = new Float64Array(W * 26);
  for (let y = 44; y <= 69; y++) {
    for (let x = 0; x < W; x++) {
      const p = at(x, y), i = p - W * 44;
      if (rock[p] || shore[p] || (y >= 63 && x < 24)) continue;
      ocean[p] = 1;
      amplitude[i] = 1.2 + 0.82 * sin(x * 0.065 + y * 0.21) ** 2;
      baseline[i] = sin(-y * 0.94 + x * 0.02);
    }
  }

  function swells(a: number) {
    for (let y = 44; y <= 69; y++) {
      const ripple = 0.8 * sin(8 * a - y * 0.31) * sin(3 * a);
      for (let x = 0; x < W; x++) {
        const p = at(x, y), i = p - W * 44;
        if (!ocean[p]) continue;
        const shift = round(amplitude[i] * (sin(5 * a - y * 0.94 + x * 0.02) - baseline[i]) + ripple);
        const source = at(clamp(x + shift, 0, W - 1), y);
        if (ocean[source]) out[p] = water[source];
      }
    }
  }

  function wash(a: number) {
    let line = 0;
    for (let x = 27; x <= 141; x++) {
      const weight = ramp((x - 27) / 10) * ramp((141 - x) / 8);
      const delay = 0.021 * (x - 58) + 0.28 * sin(x * 0.109), h = 3 * a - delay;
      const d = weight * (1.02 * (1 - cos(3 * a)) - (1.85 + 0.24 * cos(a + x * 0.05)) * sin(3 * a)
        + 1.05 * (cos(h) - cos(delay) * cos(3 * a)) + 0.46 * sin(6 * a) * cos(x * 0.105 - a)
        + 0.37 * sin(2 * a) * sin(x * 0.158 - 3 * a));
      const y = edge[x], next = round(y + bias[x] + clamp(d, -2.5, 3.95));
      line = x === 27 ? next : clamp(next, line - 1, line + 1);
      const delta = line - y;
      if (!delta) continue;
      for (let v = min(-1, delta - 1); v <= max(2, delta + 2); v++) {
        const p = at(x, y + v), offset = v - delta;
        if (rock[p] || breaker[p] || !(shore[p] || ocean[p])) continue;
        if (offset > 2) out[p] = offset === 3 && sin(h) < 0 ? damp : sand;
        else {
          const source = at(x, y + max(-2, offset));
          if (!rock[source]) out[p] = water[source];
        }
      }
    }
  }

  function foreground(a: number) {
    for (let x = 45; x < W; x++) {
      const amount = (1.60 * sin(3 * a) + 0.65 * (1 - cos(3 * a)) + 0.68 * sin(4 * a) * cos(x * 0.075 - 3 * a))
        * ramp((x - 45) / 20) * ramp((146 - x) / 14) * (0.40 + 0.60 * ramp((x - 72) / 22));
      const offset = at(round(amount * 0.77), round(amount * 0.91));
      for (let p = at(x, 79); p < out.length; p += W) if (movable[p]) out[p] = near[p + offset];
    }
  }

  return (part: DayPart, u: number) => {
    const a = TAU * u;
    out.set(water);
    swells(a);
    wash(a);
    foreground(a);
    curl(out, ocean, foam, u);
    flock(out, part, a);
    return out;
  };
}
