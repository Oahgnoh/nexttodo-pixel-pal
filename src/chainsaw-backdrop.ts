/**
 * Chainsaw Man World: a compact 160×100 city lane, all drawn at native pixel scale.
 * Six local day parts keep the same composition; street lamps and a few windows glow after dusk.
 * Purely procedural scenery inspired by the world's mood; no third-party artwork is embedded here.
 */
import type { DayPart } from "./core";

interface StreetPalette {
  skyTop: string; skyMid: string; skyLow: string;
  far: string; mid: string; near: string;
  roof: string; trim: string; shade: string;
  window: string; windowOn: string;
  road: string; kerb: string; walk: string;
  lamp: string; glow: string; celestial: string; cloud: string;
}

const STREET: Record<DayPart, StreetPalette> = {
  dawn: {
    skyTop: "#675A86", skyMid: "#C77F88", skyLow: "#F4B787", far: "#786C8D", mid: "#5A4A69", near: "#37304B",
    roof: "#42334F", trim: "#9A6D7D", shade: "#291F3B", window: "#D7A58C", windowOn: "#FFE3A2",
    road: "#343044", kerb: "#5D4A61", walk: "#806879", lamp: "#FFE0A1", glow: "#F6B77D", celestial: "#FFE5BA", cloud: "#E9AD9F"
  },
  morning: {
    skyTop: "#6CA5CE", skyMid: "#A7D1E1", skyLow: "#E7F1D7", far: "#8AA6B7", mid: "#6F849A", near: "#49596E",
    roof: "#536276", trim: "#C5B6A5", shade: "#314054", window: "#A8C6CC", windowOn: "#FFEAB7",
    road: "#5C6572", kerb: "#A79F9B", walk: "#C8B7A7", lamp: "#ECE3B7", glow: "#FFEAB7", celestial: "#FFF2B0", cloud: "#FFFFFF"
  },
  afternoon: {
    skyTop: "#5BA4D3", skyMid: "#8FCBE2", skyLow: "#FFE4B5", far: "#789BB3", mid: "#5C7A96", near: "#3C536C",
    roof: "#485B72", trim: "#D6B693", shade: "#293D54", window: "#A2C4D2", windowOn: "#FFEAB7",
    road: "#58616D", kerb: "#B6A99A", walk: "#D0BEAA", lamp: "#EEE5C2", glow: "#FFEAB7", celestial: "#FFF0A0", cloud: "#FFFDF3"
  },
  dusk: {
    skyTop: "#555783", skyMid: "#B06D82", skyLow: "#F4A264", far: "#806679", mid: "#604D67", near: "#3A304C",
    roof: "#473652", trim: "#B47A72", shade: "#281F3C", window: "#C89480", windowOn: "#FFD688",
    road: "#373144", kerb: "#705660", walk: "#96706B", lamp: "#FFE0A1", glow: "#FFAA66", celestial: "#FFD59A", cloud: "#E69893"
  },
  twilight: {
    skyTop: "#272C52", skyMid: "#515A82", skyLow: "#B58498", far: "#515774", mid: "#3B3F5D", near: "#252A43",
    roof: "#30314D", trim: "#776A84", shade: "#191C33", window: "#8D93AE", windowOn: "#FFE29B",
    road: "#252A3B", kerb: "#4B4A60", walk: "#646078", lamp: "#FFE6A8", glow: "#F4C27C", celestial: "#F4E7C4", cloud: "#7A7D9B"
  },
  night: {
    skyTop: "#111832", skyMid: "#202D52", skyLow: "#405079", far: "#293451", mid: "#1E2942", near: "#141D33",
    roof: "#1D2940", trim: "#526080", shade: "#0E1428", window: "#374C70", windowOn: "#FFD985",
    road: "#182236", kerb: "#36445F", walk: "#414D68", lamp: "#FFE9A8", glow: "#FFD37A", celestial: "#E9E4C4", cloud: "#4B5B7D"
  }
};

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawChainsawBackdrop(ctx: CanvasRenderingContext2D, part: DayPart, t: number): boolean {
  const c = STREET[part];
  ctx.imageSmoothingEnabled = false;
  // The stage clock passes milliseconds; keep every ambient motion in seconds.
  const seconds = t / 1000;
  const late = part === "dusk" || part === "twilight" || part === "night";
  const lit = part === "night" ? 0.8 : part === "twilight" ? 0.68 : part === "dusk" ? 0.55 : 0.14;

  // Layered evening sky with a low, pixel-stepped horizon.
  px(ctx, 0, 0, 160, 100, c.skyTop);
  px(ctx, 0, 14, 160, 16, c.skyMid);
  px(ctx, 0, 24, 160, 14, c.skyLow);
  px(ctx, 0, 34, 160, 8, c.skyMid);

  // Sun by day, crescent by twilight/night.
  if (part === "night" || part === "twilight") {
    for (let y = -6; y <= 6; y++) {
      for (let x = -6; x <= 6; x++) {
        if (x * x + y * y <= 34 && (x - 2) * (x - 2) + (y + 1) * (y + 1) > 25) px(ctx, 129 + x, 16 + y, 1, 1, c.celestial);
      }
    }
    if (part === "night") {
      const stars = [[17, 8], [35, 17], [51, 6], [74, 12], [96, 7], [111, 21], [147, 9], [61, 23], [89, 18], [25, 25]];
      for (let i = 0; i < stars.length; i++) {
        const twinkle = t > 0 && Math.sin(seconds * 1.4 + i * 1.7) > 0.7 ? 2 : 1;
        px(ctx, stars[i][0], stars[i][1], twinkle, twinkle, "#D7DEF2");
      }
    }
  } else {
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) if (x * x + y * y <= 58) px(ctx, 127 + x, 17 + y, 1, 1, c.celestial);
    }
  }

  // Two thin clouds drifting at different speeds; t=0 keeps the reduced-motion still.
  const driftA = ((part === "night" ? 11 : 25) + Math.floor((seconds * 1.6) % 190)) % 190;
  const driftB = ((part === "night" ? 67 : 83) + Math.floor((seconds * 0.9) % 210)) % 210;
  const cloud = (x: number, y: number, w: number, h: number) => {
    px(ctx, x, y, w, h, c.cloud);
    px(ctx, x + 7, y - 3, w - 17, 3, c.cloud);
    px(ctx, x + 14, y + h, w - 31, 2, c.cloud);
    px(ctx, x + 3, y + h, w - 12, 2, c.skyMid);
  };
  cloud(driftA - 28, 27, 34, 4);
  cloud(driftB - 30, 40, 25, 3);

  // Distant skyline: narrow stacked lots, rooftop tanks and antennas.
  const far = [[0, 49, 12, 25], [13, 53, 10, 21], [24, 45, 14, 29], [40, 51, 9, 23], [50, 48, 15, 26],
    [67, 54, 8, 20], [77, 44, 12, 30], [91, 50, 11, 24], [103, 47, 13, 27], [118, 52, 8, 22], [128, 46, 12, 28], [142, 51, 18, 23]];
  for (const [x, y, w, h] of far) {
    px(ctx, x, y, w, h, c.far);
    px(ctx, x + 2, y - 2, w - 5, 2, c.roof);
    for (let yy = y + 4; yy < y + h - 2; yy += 5) {
      for (let xx = x + 2; xx < x + w - 2; xx += 4) px(ctx, xx, yy, 2, 2, (xx + yy) % 11 < 8 ? c.mid : c.window);
    }
  }
  px(ctx, 31, 39, 4, 6, c.roof);
  px(ctx, 84, 38, 3, 6, c.roof);
  px(ctx, 107, 41, 1, 6, c.roof);
  px(ctx, 146, 41, 1, 5, c.roof);

  // Mid-distance houses in the lane.
  const houses = [[0, 44, 23, 29], [23, 50, 20, 23], [43, 47, 19, 26], [108, 48, 22, 25], [131, 43, 29, 30]];
  for (let hi = 0; hi < houses.length; hi++) {
    const [x, y, w, h] = houses[hi];
    px(ctx, x, y, w, h, c.mid);
    px(ctx, x - 1, y - 2, w + 2, 2, c.roof);
    px(ctx, x + 1, y + 3, w - 2, 1, c.trim);
    px(ctx, x + 4, y + h - 4, w - 8, 1, c.shade);
    for (let yy = y + 7; yy < y + h - 8; yy += 8) {
      for (let xx = x + 4; xx < x + w - 4; xx += 8) {
        const on = ((xx * 3 + yy * 5 + hi * 7) % 100) / 100 < lit;
        px(ctx, xx, yy, 4, 5, on ? c.windowOn : c.window);
        px(ctx, xx + 1, yy + 6, 2, 1, c.trim);
        if (on) px(ctx, xx, yy + 5, 4, 1, c.windowOn);
      }
    }
    if (hi === 2 || hi === 4) {
      // Doorways and little awnings add scale to the row.
      px(ctx, x + w / 2 - 3, y + h - 10, 6, 10, c.shade);
      px(ctx, x + w / 2 - 4, y + h - 11, 8, 1, c.trim);
    }
  }

  // A narrow alley gap lets the far skyline show through between the houses.
  px(ctx, 62, 51, 46, 22, c.far);
  px(ctx, 66, 58, 12, 15, c.mid);
  px(ctx, 81, 54, 10, 19, c.mid);
  px(ctx, 93, 61, 11, 12, c.mid);
  for (const [x, y] of [[69, 62], [84, 59], [97, 65], [72, 68], [87, 66]]) px(ctx, x, y, 3, 3, (x + y) % 4 === 0 ? c.windowOn : c.window);

  // Road and pavement from the shared stage line down to the bottom edge.
  px(ctx, 0, 68, 160, 32, c.road);
  px(ctx, 0, 66, 160, 3, c.walk);
  px(ctx, 0, 69, 160, 2, c.kerb);
  px(ctx, 0, 71, 160, 1, c.shade);
  for (let x = 0; x < 160; x += 12) px(ctx, x, 66, 7, 1, c.walk === "#C8B7A7" ? "#B6A594" : c.kerb);
  for (let x = 4; x < 160; x += 32) px(ctx, x, 88, 16, 2, c.trim);
  // Subtle kerb-side gutter and a single drain cover.
  px(ctx, 0, 79, 160, 1, c.shade);
  px(ctx, 119, 84, 8, 3, c.kerb);
  for (let x = 120; x < 127; x += 2) px(ctx, x, 85, 1, 1, c.shade);

  // Street lamps frame the little stage; their halos are stepped like old game palettes.
  const lampPositions = [34, 105];
  for (let i = 0; i < lampPositions.length; i++) {
    const x = lampPositions[i];
    px(ctx, x, 45, 2, 26, c.trim);
    px(ctx, x - 2, 43, 8, 2, c.roof);
    px(ctx, x + 4, 44, 2, 2, c.shade);
    px(ctx, x + 3, 45, 5, 3, lit ? c.lamp : c.trim);
    px(ctx, x - 2, 70, 6, 2, c.roof);
    if (late) {
      const flicker = t > 0 ? 0.75 + 0.25 * Math.sin(seconds * 2.1 + i * 2.4) : 1;
      const alpha = String(0.12 + 0.1 * flicker);
      ctx.save();
      ctx.globalAlpha = Number(alpha);
      px(ctx, x - 3, 48, 11, 8, c.glow);
      px(ctx, x, 56, 5, 8, c.glow);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.28 * flicker;
      px(ctx, x + 2, 73, 9, 4, c.glow);
      px(ctx, x - 1, 77, 12, 2, c.glow);
      ctx.restore();
      if (i === 0) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        px(ctx, 42, 63, 1, 1, c.lamp);
        px(ctx, 47, 60, 1, 1, c.lamp);
        px(ctx, 39, 59, 1, 1, c.lamp);
        ctx.restore();
      }
    }
  }

  // A small unlit awning and signboard lend the street some lived-in character.
  px(ctx, 135, 61, 20, 2, c.roof);
  px(ctx, 137, 63, 16, 1, c.trim);
  px(ctx, 140, 55, 9, 6, c.shade);
  px(ctx, 141, 56, 7, 1, c.trim);
  px(ctx, 141, 58, 4, 1, c.trim);
  px(ctx, 142, 64, 2, 2, c.roof);
  px(ctx, 149, 64, 2, 2, c.roof);
  return true;
}
