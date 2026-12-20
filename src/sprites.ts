// Pixel art drawn on canvases: original creatures, the egg, the stage backdrop, plus the embedded Pokémon frames.
// Fixed palettes, never themed.
import type { Species } from "./species";
import { hasSpriteFrames } from "./species";
import { POKEMON_FAMILIES, POKEMON_SPRITES, type PokeFrame } from "./pokemon-sprites";
import { POKEMON2_FAMILIES, POKEMON2_SPRITES } from "./pokemon2-sprites";
import { POKEMON3_FAMILIES, POKEMON3_SPRITES } from "./pokemon3-sprites";
import { POKEMON4_FAMILIES, POKEMON4_SPRITES } from "./pokemon4-sprites";
import { ROCO_FAMILIES, ROCO_SPRITES } from "./roco-sprites";
import { MOC_FAMILIES, MOC_SPRITES } from "./moc-sprites";

export type Expr = "normal" | "happy" | "eat" | "sleep" | "blink" | "surprised" | "dizzy" | "sad";
export type Stage = 1 | 2 | 3;

export const STAGE_N: Record<Stage, number> = { 1: 24, 2: 28, 3: 32 };

interface Pal {
  base: string;
  shade: string;
  outline: string;
  belly: string;
  cheek: string;
  leaf?: string;
  leaf2?: string;
  stem?: string;
  flame1?: string;
  flame2?: string;
  flame3?: string;
  fin?: string;
}

export const PAL: Record<Species, Pal> = {
  sprout: { base: "#7DC46B", shade: "#58A24F", outline: "#263B24", belly: "#EAF6D2", cheek: "#F2A39B", leaf: "#A6DE80", leaf2: "#6DBE5C", stem: "#5E9B4A" },
  ember: { base: "#F2954F", shade: "#CE6835", outline: "#40231A", belly: "#FFE3BD", cheek: "#EE8B7B", flame1: "#E85A2A", flame2: "#F8A235", flame3: "#FFE382" },
  aqua: { base: "#7FC3EA", shade: "#4F93C5", outline: "#1E3348", belly: "#DDF3FD", cheek: "#F2A0B4", fin: "#A9DDF7" },
  // Pokémon frames carry their own colours; these entries only feed the egg spots and palette typing.
  bulba: { base: "#7BCE7B", shade: "#528C52", outline: "#263B24", belly: "#EAF6D2", cheek: "#E66B73" },
  char: { base: "#F79429", shade: "#D66342", outline: "#40231A", belly: "#F7E69C", cheek: "#F76B4A" },
  squirtle: { base: "#73C5F7", shade: "#529C9C", outline: "#1E3348", belly: "#D6E6F7", cheek: "#94A5F7" },
  pika: { base: "#F6D531", shade: "#C5A429", outline: "#3E2D14", belly: "#FFFF6B", cheek: "#F66252" },
  // Gen II families from the second Pokémon world.
  chiko: { base: "#7BCE7B", shade: "#5A9E5A", outline: "#263B24", belly: "#EAF6D2", cheek: "#E66B73" },
  cynda: { base: "#F7A04A", shade: "#D97B3F", outline: "#40231A", belly: "#FFE3BD", cheek: "#F66B5A" },
  toto: { base: "#6FBDEB", shade: "#4A8FC7", outline: "#1E3348", belly: "#DDF3FD", cheek: "#F2A0B4" },
  // Gen III families from the third Pokémon world.
  tree: { base: "#7BCE7B", shade: "#4F8F4F", outline: "#263B24", belly: "#EAF6D2", cheek: "#E66B73" },
  torc: { base: "#F7A04A", shade: "#D97B3F", outline: "#40231A", belly: "#FFE3BD", cheek: "#F66B5A" },
  mudk: { base: "#6FBDEB", shade: "#4A8FC7", outline: "#1E3348", belly: "#DDF3FD", cheek: "#F2A0B4" },
  // Roco World families: grass cat, fire imp and water blob.
  miao: { base: "#8FBE3C", shade: "#5E8A26", outline: "#263B24", belly: "#EAF6C6", cheek: "#E87884" },
  spark: { base: "#F08A45", shade: "#C2542A", outline: "#40231A", belly: "#FBE38E", cheek: "#E85B4A" },
  bubbl: { base: "#7CC9EE", shade: "#4990D0", outline: "#1E3348", belly: "#DBF6FD", cheek: "#EF94A1" },
  // Moc World families: grass pup, fire turtle and water snake.
  pup: { base: "#8FBE3C", shade: "#5E8A26", outline: "#263B24", belly: "#EAF6C6", cheek: "#E87884" },
  tort: { base: "#F08A45", shade: "#C2542A", outline: "#40231A", belly: "#FBE38E", cheek: "#E85B4A" },
  jade: { base: "#7CC9EE", shade: "#4990D0", outline: "#1E3348", belly: "#DBF6FD", cheek: "#EF94A1" },
  // Gen IV families from the fourth Pokémon world.
  turt: { base: "#7BCE7B", shade: "#4F8F4F", outline: "#263B24", belly: "#EAF6D2", cheek: "#E66B73" },
  chimp: { base: "#F7A04A", shade: "#D97B3F", outline: "#40231A", belly: "#FFE3BD", cheek: "#F66B5A" },
  pipl: { base: "#6FBDEB", shade: "#4A8FC7", outline: "#1E3348", belly: "#DDF3FD", cheek: "#F2A0B4" }
};

/* ------------------------------------------------- embedded Pokémon frames */

/** Loaded <img> per frame; filled by preloadSprites() and drawn 1:1 so every sprite pixel stays crisp. */
const POKE_IMGS: Record<string, { normal: HTMLImageElement; sil: HTMLImageElement }> = {};
let pokeReady: Promise<void> | null = null;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

/** Every embedded Pokémon frame from all Pokémon worlds, keyed by family and stage. */
function allPokeFrames(): [string, "1" | "2" | "3", PokeFrame][] {
  const list: [string, "1" | "2" | "3", PokeFrame][] = [];
  for (const fam of POKEMON_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, POKEMON_SPRITES[fam][st]]);
  }
  for (const fam of POKEMON2_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, POKEMON2_SPRITES[fam][st]]);
  }
  for (const fam of POKEMON3_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, POKEMON3_SPRITES[fam][st]]);
  }
  for (const fam of POKEMON4_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, POKEMON4_SPRITES[fam][st]]);
  }
  for (const fam of ROCO_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, ROCO_SPRITES[fam][st]]);
  }
  for (const fam of MOC_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, MOC_SPRITES[fam][st]]);
  }
  return list;
}

/** Loads every Pokémon frame image once; pages await this before their first paint. */
export function preloadSprites(): Promise<void> {
  if (pokeReady) return pokeReady;
  const jobs: Promise<void>[] = [];
  for (const [fam, st, frame] of allPokeFrames()) {
    const key = `${fam}-${st}`;
    jobs.push(
      Promise.all([loadImage(frame.normal), loadImage(frame.sil)]).then(([normal, sil]) => {
        POKE_IMGS[key] = { normal, sil };
      })
    );
  }
  pokeReady = Promise.all(jobs).then(() => undefined);
  return pokeReady;
}

function pokeImg(sp: Species, stage: Stage, sil: boolean): HTMLImageElement | null {
  const slot = POKE_IMGS[`${sp}-${stage}`];
  if (!slot) return null;
  const img = sil ? slot.sil : slot.normal;
  return img.complete && img.naturalWidth ? img : null;
}

const MARK_HEART = [".h.h.", "hhhhh", "hhhhh", ".hhh.", "..h.."];
const MARK_BANG = [".xx.", ".xx.", ".xx.", "....", ".xx."];
const MARK_STAR = ["..s..", "..s..", "sssss", "..s..", "..s.."];
const MARK_CRUMB = [".cc.", "cccc", ".cc."];

function mark(ctx: Ctx, x: number, y: number, rows: string[], ch: string, color: string) {
  ctx.fillStyle = color;
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      if (rows[j][i] === ch) ctx.fillRect(x + i, y + j, 1, 1);
    }
  }
}

/** Small pixel marks that stand in for facial expressions on the static Pokémon frames. */
function drawPokeMarks(ctx: Ctx, ox: number, oy: number, N: number, expr: Expr | undefined) {
  if (!expr || expr === "normal" || expr === "blink" || expr === "sleep") return;
  const x = ox + N - 2;
  const y = Math.max(1, oy - 2);
  if (expr === "happy") mark(ctx, x, y, MARK_HEART, "h", "#F06A8C");
  else if (expr === "eat") {
    mark(ctx, x, oy + N - 4, MARK_CRUMB, "c", "#F7D673");
    mark(ctx, x - 5, oy + N - 7, MARK_CRUMB, "c", "#FFF0B8");
  } else if (expr === "surprised") mark(ctx, x, y, MARK_BANG, "x", "#F2954F");
  else if (expr === "dizzy" || expr === "sad") mark(ctx, x, y, MARK_STAR, "s", "#F7C64A");
}

function drawPokeCreature(ctx: Ctx, ox: number, oy: number, sp: Species, stage: Stage, opt: CreatureOpt) {
  const N = STAGE_N[stage];
  const sil = !!opt.sil;
  const img = pokeImg(sp, stage, sil);
  if (img) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, ox, oy, N, N);
  }
  if (!sil) drawPokeMarks(ctx, ox, oy, N, opt.expr);
}

/** True once every Pokémon frame is decoded (always true after preloadSprites()). */
export function spritesReady(): boolean {
  return allPokeFrames().every(([fam, st]) => !!POKE_IMGS[`${fam}-${st}`]);
}

export interface CreatureOpt {
  expr?: Expr;
  frame?: number;
  sil?: boolean;
  /** Sprout: leaves droop when hungry. */
  droop?: boolean;
  /** Ember: tail flame shrinks when mood is low. */
  lowMood?: boolean;
  /** Aqua: head bubble goes grey when dirty. */
  dirty?: boolean;
}

type Ctx = CanvasRenderingContext2D;

function blobCells(cx: number, cy: number, rx: number, ry: number): Set<string> {
  const cells = new Set<string>();
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) cells.add(x + "," + y);
    }
  }
  return cells;
}

function isEdge(cells: Set<string>, x: number, y: number): boolean {
  return !cells.has(x + 1 + "," + y) || !cells.has(x - 1 + "," + y) || !cells.has(x + "," + (y + 1)) || !cells.has(x + "," + (y - 1));
}

interface Pen {
  rect(x: number, y: number, w: number, h: number, c: string): void;
  dot(x: number, y: number, c: string): void;
}

function pen(ctx: Ctx, ox: number, oy: number, sil: boolean): Pen {
  return {
    rect(x, y, w, h, c) {
      ctx.fillStyle = sil ? "#FFFFFF" : c;
      ctx.fillRect(ox + x, oy + y, w, h);
    },
    dot(x, y, c) {
      ctx.fillStyle = sil ? "#FFFFFF" : c;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  };
}

function drawFoot(p: Pen, cx: number, cy: number, rx: number, ry: number, pal: Pal) {
  const cells = blobCells(cx, cy, rx, ry);
  cells.forEach((k) => {
    const [x, y] = k.split(",").map(Number);
    p.dot(x, y, isEdge(cells, x, y) ? pal.outline : pal.shade);
  });
}

function drawBody(p: Pen, cx: number, cy: number, rx: number, ry: number, pal: Pal): Set<string> {
  const cells = blobCells(cx, cy, rx, ry);
  const edges: [number, number][] = [];
  cells.forEach((k) => {
    const [x, y] = k.split(",").map(Number);
    if (isEdge(cells, x, y)) {
      edges.push([x, y]);
      return;
    }
    p.dot(x, y, y >= cy + ry * 0.4 ? pal.shade : pal.base);
  });
  edges.forEach(([x, y]) => p.dot(x, y, pal.outline));
  return cells;
}

function drawBelly(p: Pen, bodyCells: Set<string>, cx: number, cy: number, rx: number, ry: number, color: string) {
  blobCells(cx, cy, rx, ry).forEach((k) => {
    if (!bodyCells.has(k)) return;
    const [x, y] = k.split(",").map(Number);
    if (bodyCells.has(x + 1 + "," + y) && bodyCells.has(x - 1 + "," + y) && bodyCells.has(x + "," + (y + 1)) && bodyCells.has(x + "," + (y - 1))) {
      p.dot(x, y, color);
    }
  });
}

function drawFlame(p: Pen, x: number, y: number, h: number, pal: Pal, flick: number) {
  const f1 = pal.flame1!, f2 = pal.flame2!, f3 = pal.flame3!;
  for (let i = 0; i < h; i++) {
    const t = i / (h - 1 || 1);
    const w = i === h - 1 ? 1 : Math.max(1, Math.round(1 + (1 - t) * h * 0.55));
    let xx = x - Math.floor(w / 2);
    if (i >= Math.floor(h * 0.55)) xx += flick ? 1 : 0;
    const c = i < h * 0.32 ? f3 : i < h * 0.68 ? f2 : f1;
    p.rect(xx, y - i, w, 1, c);
  }
}

function drawLeafBlob(p: Pen, cx: number, cy: number, rx: number, ry: number, pal: Pal, main: string) {
  const cells = blobCells(cx, cy, rx, ry);
  cells.forEach((k) => {
    const [x, y] = k.split(",").map(Number);
    if (isEdge(cells, x, y)) p.dot(x, y, pal.outline);
    else p.dot(x, y, (x + y) % 5 === 0 ? pal.leaf! : main);
  });
}

function drawSprout(p: Pen, cx: number, top: number, stage: Stage, pal: Pal, droop: boolean) {
  const d = droop ? 1 : 0;
  if (stage === 1) {
    p.rect(cx - 1, top - 3, 2, 3, pal.stem!);
    p.rect(cx - 5 - d, top - 4 + d, 3, 1, pal.leaf!);
    p.rect(cx - 5 - d, top - 3 + d, 4, 2, pal.leaf!);
    p.rect(cx - 3 - d, top - 2 + d, 2, 1, pal.leaf2!);
    p.rect(cx + 2 + d, top - 4 + d, 3, 1, pal.leaf!);
    p.rect(cx + 1 + d, top - 3 + d, 4, 2, pal.leaf!);
    p.rect(cx + 1 + d, top - 2 + d, 2, 1, pal.leaf2!);
  } else if (stage === 2) {
    p.rect(cx - 9 - d, top - 2 + d, 2, 3, pal.leaf2!);
    p.rect(cx - 8 - d, top - 5 + d, 2, 6, pal.leaf!);
    p.rect(cx - 7 - d, top - 3 + d, 2, 4, pal.leaf!);
    p.rect(cx + 7 + d, top - 2 + d, 2, 3, pal.leaf2!);
    p.rect(cx + 6 + d, top - 5 + d, 2, 6, pal.leaf!);
    p.rect(cx + 5 + d, top - 3 + d, 2, 4, pal.leaf!);
    p.rect(cx - 1, top - 2, 2, 2, pal.stem!);
  } else {
    drawLeafBlob(p, cx, top - 4 + d, 6.5, 4, pal, pal.leaf2!);
    drawLeafBlob(p, cx - 6.5, top - 1 + d, 2.6, 2, pal, pal.leaf!);
    drawLeafBlob(p, cx + 6.5, top - 1 + d, 2.6, 2, pal, pal.leaf!);
    p.rect(cx - 1, top - 1, 2, 2, pal.stem!);
    p.dot(cx - 3, top - 5 + d, "#F7D154");
    p.dot(cx + 3, top - 4 + d, "#F7D154");
    p.dot(cx, top - 7 + d, "#F29BB0");
  }
}

function bubbleRing(p: Pen, cx: number, cy: number, r: number, dirty: boolean) {
  const cells = blobCells(cx, cy, r, r);
  cells.forEach((k) => {
    const [x, y] = k.split(",").map(Number);
    if (isEdge(cells, x, y)) p.dot(x, y, dirty ? "#E4E9EB" : "#FFFFFF");
    else p.dot(x, y, dirty ? "#AEB9BD" : "#BFE9FA");
  });
  p.rect(Math.round(cx - r * 0.5), Math.round(cy - r * 0.6), 2, 1, dirty ? "#CBD3D6" : "#FFFFFF");
}

function drawBubbles(p: Pen, cx: number, cy: number, rx: number, ry: number, stage: Stage, pal: Pal, dirty: boolean, frame: number) {
  const r = stage === 1 ? 3 : stage === 2 ? 3.5 : 4;
  const bx = Math.round(cx + rx - (stage === 1 ? 2 : 3));
  const by = Math.round(cy - ry - (stage === 1 ? 1 : 2));
  bubbleRing(p, bx, by, r, dirty);
  const sx = Math.round(bx + (stage === 1 ? 4 : 5));
  const sy = Math.round(by - (stage === 1 ? 3 : 4) + (frame ? 0 : 1));
  p.rect(sx, sy, 2, 2, dirty ? "#DDE3E5" : "#E9F8FE");
  p.rect(sx, sy, 1, 1, dirty ? "#C4CDD1" : "#BFE9FA");

  if (stage === 3) {
    const pts = [
      [cx - 6, cy - ry - 3],
      [cx, cy - ry - 5],
      [cx + 6, cy - ry - 3]
    ];
    for (const [px, py] of pts) {
      const x = Math.round(px);
      const y = Math.round(py);
      p.rect(x - 2, y + 1, 5, 2, pal.fin!);
      p.rect(x - 1, y, 3, 1, "#FFFFFF");
      p.dot(x, y - 1, "#FFFFFF");
    }
  }
}

function drawFace(p: Pen, cx: number, cy: number, rx: number, ry: number, expr: Expr, stage: Stage) {
  const ink = "#221E1B";
  const eL = Math.round(cx - rx * 0.4) - 1;
  const eR = Math.round(cx + rx * 0.4) - 1;
  const ey = Math.round(cy - ry * 0.12);
  const mx = Math.round(cx) - 1;
  const my = Math.round(cy + ry * 0.26);
  const open = (x: number) => {
    p.rect(x, ey, 2, 2, ink);
    if (stage >= 2) p.rect(x, ey, 1, 1, "#FFFFFF");
  };
  for (const x of [eL, eR]) {
    if (expr === "happy") {
      p.rect(x - 1, ey + 1, 1, 1, ink);
      p.rect(x, ey, 2, 1, ink);
      p.rect(x + 2, ey + 1, 1, 1, ink);
    } else if (expr === "sleep" || expr === "blink" || expr === "eat") {
      p.rect(x - 1, ey + 1, 3, 1, ink);
    } else if (expr === "surprised") {
      p.rect(x - 1, ey - 1, 4, 4, ink);
      p.rect(x, ey, 1, 1, "#FFFFFF");
      p.rect(x + 1, ey, 1, 1, "#FFFFFF");
    } else if (expr === "dizzy") {
      p.rect(x - 1, ey - 1, 1, 1, ink);
      p.rect(x, ey, 2, 1, ink);
      p.rect(x + 2, ey - 1, 1, 1, ink);
      p.rect(x - 1, ey + 2, 1, 1, ink);
      p.rect(x, ey + 1, 2, 1, ink);
      p.rect(x + 2, ey + 2, 1, 1, ink);
    } else if (expr === "sad") {
      p.rect(x - 1, ey + 1, 3, 1, ink);
      p.rect(x, ey, 2, 1, ink);
    } else {
      open(x);
    }
  }
  if (expr === "happy") {
    p.rect(mx - 1, my, 1, 1, ink);
    p.rect(mx, my + 1, 2, 1, ink);
    p.rect(mx + 2, my, 1, 1, ink);
  } else if (expr === "eat" || expr === "surprised" || expr === "dizzy") {
    p.rect(mx, my, 2, 2, ink);
  } else if (expr === "sleep") {
    p.rect(mx, my + 1, 2, 1, ink);
  } else if (expr === "sad") {
    p.rect(mx - 1, my + 1, 4, 1, ink);
  } else {
    p.rect(mx, my + 1, 2, 1, ink);
  }
}

export function drawCreature(ctx: Ctx, ox: number, oy: number, sp: Species, stage: Stage, opt: CreatureOpt = {}) {
  if (hasSpriteFrames(sp)) {
    drawPokeCreature(ctx, ox, oy, sp, stage, opt);
    return;
  }
  const sil = !!opt.sil;
  const pal = PAL[sp];
  const p = pen(ctx, ox, oy, sil);
  const N = STAGE_N[stage];
  const cx = N / 2;
  const cy = N / 2 + 2.5;
  const rx = stage === 1 ? 8 : stage === 2 ? 9.5 : 11;
  const ry = stage === 1 ? 7 : stage === 2 ? 8 : 9;
  const top = Math.round(cy - ry);
  const frame = opt.frame || 0;
  const expr = opt.expr || "normal";
  const cxi = Math.round(cx);

  drawFoot(p, Math.round(cx - rx * 0.52), Math.round(cy + ry * 0.95), 2.4, 1.5, pal);
  drawFoot(p, Math.round(cx + rx * 0.52), Math.round(cy + ry * 0.95), 2.4, 1.5, pal);

  if (sp === "ember") {
    let tailH = stage === 1 ? 5 : stage === 2 ? 7 : 9;
    if (opt.lowMood) tailH = Math.max(2, tailH - 2);
    if (!sil) drawFlame(p, Math.round(cx + rx - 1), Math.round(cy + ry * 0.3), tailH, pal, frame);
  }
  if (sp === "aqua" && stage >= 2) {
    const fw = stage === 2 ? 3 : 4;
    const fxL = Math.round(cx - rx - fw + 2);
    const fxR = Math.round(cx + rx - 2);
    const fy = Math.round(cy + 1);
    p.rect(fxL, fy, fw, 1, pal.fin!);
    p.rect(fxL + 1, fy + 1, fw - 1, 1, pal.fin!);
    p.rect(fxL + 2, fy + 2, Math.max(1, fw - 2), 1, pal.fin!);
    p.rect(fxR, fy, fw, 1, pal.fin!);
    p.rect(fxR, fy + 1, fw - 1, 1, pal.fin!);
    p.rect(fxR, fy + 2, Math.max(1, fw - 2), 1, pal.fin!);
  }

  const cells = drawBody(p, cx, cy, rx, ry, pal);
  drawBelly(p, cells, cx, cy + ry * 0.42, rx * 0.55, ry * 0.42, pal.belly);

  if (!sil) {
    const chY = Math.round(cy + ry * 0.18);
    p.rect(Math.round(cx - rx * 0.62), chY, 2, 1, pal.cheek);
    p.rect(Math.round(cx + rx * 0.62 - 2), chY, 2, 1, pal.cheek);
  }

  drawFace(p, cx, cy, rx, ry, expr, stage);

  if (sp === "sprout") drawSprout(p, cxi, top, stage, pal, !!opt.droop);
  if (sp === "ember") {
    if (stage === 2) {
      if (!sil) {
        drawFlame(p, cxi - 6, top + 2, 4, pal, frame);
        drawFlame(p, cxi + 6, top + 2, 4, pal, frame);
      }
    } else if (stage === 3) {
      if (!sil) {
        drawFlame(p, cxi - 6, top + 2, 4, pal, frame);
        drawFlame(p, cxi + 6, top + 2, 4, pal, frame);
        drawFlame(p, cxi, top + 1, 7, pal, frame);
      }
    }
  }
  if (sp === "aqua") drawBubbles(p, cx, cy, rx, ry, stage, pal, !!opt.dirty, frame);
}

export function drawCreatureSil(ctx: Ctx, ox: number, oy: number, sp: Species, stage: Stage) {
  drawCreature(ctx, ox, oy, sp, stage, { sil: true, expr: "happy" });
}

/** Draws a static creature on a small canvas (portraits, panels, dex) at 1:1 logical pixels; CSS scales it, pixelated. */
export function drawPortrait(canvas: HTMLCanvasElement, sp: Species, stage: Stage, opt: CreatureOpt = {}) {
  const N = STAGE_N[stage];
  const size = N + 2;
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  if (!c) return;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, size, size);
  drawCreature(c, 1, 1, sp, stage, opt);
}

/* ------------------------------------------------------------------ stage */

const SKY = {
  day: {
    top: "#B9E3F1",
    bot: "#E6F5F4",
    hill: "#A9D9B4",
    ground: "#94CE85",
    gdark: "#7FBA73",
    mat: "#F0DBAA",
    matEdge: "#D4B57A",
    cloud: "#FFFFFF",
    sun: "#F8D568",
    tuft: "#79B56D",
    f1: "#F29BB0",
    f2: "#F7D154",
    moon: "#F4E9B8"
  },
  night: {
    top: "#1D2A4B",
    bot: "#31466E",
    hill: "#2C4A5B",
    ground: "#38594F",
    gdark: "#2E4C43",
    mat: "#6E5B48",
    matEdge: "#544434",
    cloud: "#465A80",
    moon: "#F4E9B8",
    sun: "#F4E9B8",
    tuft: "#2F5348",
    f1: "#8A5A78",
    f2: "#B59B52"
  }
} as const;

const STARS: [number, number][] = [
  [12, 8],
  [28, 20],
  [44, 6],
  [58, 16],
  [76, 9],
  [94, 22],
  [108, 6],
  [118, 18],
  [8, 30],
  [70, 28],
  [150, 26],
  [36, 30]
];
const TUFTS: [number, number][] = [
  [8, 64],
  [20, 70],
  [132, 65],
  [146, 72],
  [30, 88],
  [126, 86],
  [10, 80],
  [152, 60]
];
const FLOWERS: [number, number, number][] = [
  [26, 66, 0],
  [140, 68, 1],
  [14, 88, 1],
  [150, 90, 0],
  [118, 62, 0]
];

function drawCloud(ctx: Ctx, x: number, y: number, col: string) {
  ctx.fillStyle = col;
  const rows: [number, number][] = [
    [4, 10],
    [2, 14],
    [0, 18],
    [1, 16]
  ];
  for (let i = 0; i < rows.length; i++) ctx.fillRect(Math.round(x) + rows[i][0], y + i, rows[i][1], 1);
  ctx.fillRect(Math.round(x) + 3, y - 2, 6, 2);
  ctx.fillRect(Math.round(x) + 5, y - 3, 3, 1);
}

/** Draws the 160×100 backdrop. `unlock` adds the fully-grown scene detail of that species. */
export function drawBackdrop(ctx: Ctx, night: boolean, t: number, unlock: Species | null) {
  const c = night ? SKY.night : SKY.day;
  ctx.fillStyle = c.top;
  ctx.fillRect(0, 0, 160, 100);
  ctx.fillStyle = c.bot;
  ctx.fillRect(0, 32, 160, 32);

  if (night) {
    ctx.fillStyle = c.moon;
    for (let y = 0; y < 13; y++)
      for (let x = 0; x < 13; x++) {
        const dx = x - 6;
        const dy = y - 6;
        const dx2 = x - 4;
        const dy2 = y - 5;
        if (dx * dx + dy * dy <= 36 && dx2 * dx2 + dy2 * dy2 > 22) ctx.fillRect(128 + x, 4 + y, 1, 1);
      }
    for (let i = 0; i < STARS.length; i++) {
      const tw = (Math.floor(t / 900) + i * 3) % 7;
      if (tw === 0) continue;
      ctx.fillStyle = tw < 3 ? "#9FB0D8" : "#F4E9B8";
      ctx.fillRect(STARS[i][0], STARS[i][1], 1, 1);
    }
  } else {
    ctx.fillStyle = c.sun;
    for (let sy = 0; sy < 11; sy++)
      for (let sx = 0; sx < 11; sx++) {
        const ddx = sx - 5;
        const ddy = sy - 5;
        if (ddx * ddx + ddy * ddy <= 20) ctx.fillRect(128 + sx, 4 + sy, 1, 1);
      }
    ctx.fillStyle = c.sun;
    ctx.fillRect(133, 0, 1, 2);
    ctx.fillRect(133, 17, 1, 2);
    ctx.fillRect(124, 9, 2, 1);
    ctx.fillRect(141, 9, 2, 1);
  }

  const drift = (t * 0.002) % 200;
  drawCloud(ctx, ((18 + drift) % 200) - 24, 14, c.cloud);
  drawCloud(ctx, ((88 + drift) % 200) - 24, 22, c.cloud);
  drawCloud(ctx, ((150 + drift) % 200) - 24, 9, c.cloud);

  ctx.fillStyle = c.hill;
  for (let hx = 0; hx < 160; hx++) {
    const h = Math.round(52 + 4 * Math.sin(hx / 17) + 2 * Math.sin(hx / 6 + 1));
    ctx.fillRect(hx, h, 1, 62 - h);
  }
  ctx.fillStyle = c.gdark;
  ctx.fillRect(0, 60, 160, 3);
  ctx.fillStyle = c.ground;
  ctx.fillRect(0, 63, 160, 37);

  ctx.fillStyle = c.tuft;
  for (const [tx, ty] of TUFTS) {
    ctx.fillRect(tx, ty, 1, 1);
    ctx.fillRect(tx + 1, ty - 1, 1, 2);
    ctx.fillRect(tx + 2, ty, 1, 2);
  }
  for (const [fx, fy, col] of FLOWERS) {
    ctx.fillStyle = c.tuft;
    ctx.fillRect(fx + 1, fy + 1, 1, 3);
    ctx.fillStyle = col ? c.f1 : c.f2;
    ctx.fillRect(fx, fy, 3, 1);
    ctx.fillRect(fx + 1, fy - 1, 1, 3);
    ctx.fillStyle = "#FFF6D8";
    ctx.fillRect(fx + 1, fy, 1, 1);
  }

  // Fully-grown detail, one per species.
  if (unlock === "sprout") {
    drawBush(ctx, 24, 72, c.tuft, "#5E9B4A", "#8ACB74", c.f1);
    drawBush(ctx, 136, 88, c.tuft, "#5E9B4A", "#8ACB74", c.f2);
  } else if (unlock === "ember") {
    drawRock(ctx, 22, 84, c.gdark, "#8C8378", "#B5AB9C");
    drawRock(ctx, 138, 76, c.gdark, "#7E756B", "#A69C8D");
  } else if (unlock === "aqua") {
    ctx.fillStyle = night ? "#27456B" : "#8FD3EF";
    ctx.fillRect(18, 84, 22, 5);
    ctx.fillRect(20, 82, 16, 2);
    ctx.fillRect(24, 81, 8, 1);
    ctx.fillStyle = night ? "#3A608C" : "#B8E6F7";
    ctx.fillRect(23, 85, 8, 1);
    ctx.fillRect(30, 87, 5, 1);
  }

  ctx.fillStyle = c.matEdge;
  ctx.fillRect(48, 76, 64, 10);
  ctx.fillStyle = c.mat;
  ctx.fillRect(49, 77, 62, 8);
  ctx.fillStyle = c.matEdge;
  ctx.fillRect(56, 80, 10, 1);
  ctx.fillRect(94, 80, 10, 1);
}

function drawBush(ctx: Ctx, x: number, y: number, ground: string, dark: string, light: string, blossom: string) {
  ctx.fillStyle = ground;
  ctx.fillRect(x - 9, y + 4, 22, 2);
  ctx.fillStyle = dark;
  ctx.fillRect(x - 6, y, 4, 5);
  ctx.fillRect(x - 2, y - 2, 5, 7);
  ctx.fillRect(x + 2, y + 1, 5, 4);
  ctx.fillStyle = light;
  ctx.fillRect(x - 5, y + 1, 2, 1);
  ctx.fillRect(x - 1, y - 1, 2, 1);
  ctx.fillRect(x + 4, y + 2, 2, 1);
  ctx.fillStyle = blossom;
  ctx.fillRect(x - 3, y + 2, 1, 1);
  ctx.fillRect(x + 2, y + 3, 1, 1);
  ctx.fillRect(x + 5, y + 1, 1, 1);
}

function drawRock(ctx: Ctx, x: number, y: number, shadow: string, dark: string, light: string) {
  ctx.fillStyle = shadow;
  ctx.fillRect(x - 6, y + 4, 16, 2);
  ctx.fillStyle = dark;
  ctx.fillRect(x - 5, y + 1, 11, 4);
  ctx.fillRect(x - 3, y, 6, 1);
  ctx.fillStyle = light;
  ctx.fillRect(x - 3, y + 1, 4, 1);
  ctx.fillRect(x + 1, y + 2, 2, 1);
}

export function drawShadow(ctx: Ctx, petX: number, lift: number, N: number) {
  ctx.fillStyle = "rgba(24,34,24,.20)";
  const shW = Math.round(N * 0.62) - Math.round(lift * 0.25);
  for (let r = 0; r < 3; r++) {
    const half = Math.max(3, shW - r * 5);
    ctx.fillRect(Math.round(petX - half / 2), 81 + (r === 0 ? 1 : r === 2 ? -1 : 0), half, 1);
  }
}

