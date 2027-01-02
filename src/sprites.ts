// Pixel art drawn on canvases: original creatures, the egg, the stage backdrop, plus the embedded Pokémon frames.
// Fixed palettes, never themed.
import type { Species, World } from "./species";
import { hasSpriteFrames } from "./species";
import type { DayPart } from "./core";
import { drawRainlampBackdrop } from "./rainlamp-backdrop";
import { drawOriginBackdrop, preloadOriginBackdrop } from "./origin-backdrop-runtime";
import { POKEMON_FAMILIES, POKEMON_SPRITES, type PokeFrame } from "./pokemon-sprites";
import { POKEMON2_FAMILIES, POKEMON2_SPRITES } from "./pokemon2-sprites";
import { POKEMON3_FAMILIES, POKEMON3_SPRITES } from "./pokemon3-sprites";
import { POKEMON4_FAMILIES, POKEMON4_SPRITES } from "./pokemon4-sprites";
import { ROCO_FAMILIES, ROCO_SPRITES } from "./roco-sprites";
import { RAINLAMP_FAMILIES, RAINLAMP_SPRITES } from "./rainlamp-sprites";
import { WINDLOOM_FAMILIES, WINDLOOM_SPRITES } from "./windloom-sprites";
import { JOJO_FAMILIES, JOJO_SPRITES } from "./jojo-sprites";
import { ECHOSHORE_FAMILIES, ECHOSHORE_SPRITES } from "./echoshore-sprites";
import { YUZU_FAMILIES, YUZU_SPRITES } from "./yuzu-sprites";
import { KIMETSU_FAMILIES, KIMETSU_SPRITES } from "./kimetsu-sprites";
import { CHAINSAW_FAMILIES, CHAINSAW_SPRITES } from "./chainsaw-sprites";
import { drawChainsawBackdrop, releaseChainsawMotion } from "./chainsaw-backdrop";
import kimetsuAtlasUrl from "./kimetsu-backdrop.png?inline";
import { drawKimetsuMotion } from "./kimetsu-motion";
import { drawJojoBackdrop, preloadJojoBackdrop } from "./jojo-backdrop-runtime";
import { drawRocoBackdrop, preloadRocoBackdrop } from "./roco-backdrop-runtime";
import { drawWindloomBackdrop, preloadWindloomBackdrop } from "./windloom-backdrop-runtime";
import { drawEchoshoreBackdrop, preloadEchoshoreBackdrop } from "./echoshore-backdrop";
import { drawYuzuBackdrop, preloadYuzuBackdrop } from "./yuzu-backdrop";
import { drawPokemonMeadow } from "./pokemon-backdrop";
import { ORIGIN_EXPRESSIONS, ORIGIN_FAMILIES, ORIGIN_SPRITES, type OriginExpression, type OriginFrame, type OriginSpecies } from "./origin-sprites";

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
  // Roco newcomers: a tide-shell trio, a quiet hill spirit trio and a glowing mushroom trio.
  shell: { base: "#80BD97", shade: "#5BA5B3", outline: "#192F3D", belly: "#E9F5F0", cheek: "#E67D94" },
  sheep: { base: "#FEFEFE", shade: "#D1CCD9", outline: "#1F152C", belly: "#F6F0F0", cheek: "#E78599" },
  mushroom: { base: "#9590EF", shade: "#524D88", outline: "#1D1834", belly: "#F6F0FF", cheek: "#F07F93" },
  // Roco winter-and-stone newcomers: snowbird, stone lizard and rolling boulder trios.
  snowbird: { base: "#95C6E6", shade: "#375B98", outline: "#182337", belly: "#FFFFFF", cheek: "#F1AC60" },
  stoneliz: { base: "#D2C2A8", shade: "#534778", outline: "#241C2E", belly: "#94F6F8", cheek: "#8B8BC7" },
  boulder: { base: "#80C1A8", shade: "#566887", outline: "#192F37", belly: "#C8EFBC", cheek: "#BF7462" },
  // Roco newcomers carry their own frames; these palettes only feed egg spots and shared typing.
  abu: { base: "#E9ECF4", shade: "#B9C2D8", outline: "#222A48", belly: "#FFFFFF", cheek: "#F09AA0" },
  demonding: { base: "#594653", shade: "#382D39", outline: "#30242E", belly: "#F3E2AE", cheek: "#E89846" },
  dimo: { base: "#4A97EE", shade: "#2F63BF", outline: "#1E2A44", belly: "#F4F4F6", cheek: "#D7899A" },
  // Later Roco arrivals also carry their own frames; these palettes only feed egg spots and shared typing.
  guarddog: { base: "#F2D39C", shade: "#D7A45D", outline: "#3B2417", belly: "#FFF1CF", cheek: "#E8786B" },
  unicorn: { base: "#F4F6E6", shade: "#6FBF9A", outline: "#1F3D3A", belly: "#FFFFFF", cheek: "#F1A7B5" },
  snowbunny: { base: "#E9F4FF", shade: "#8CB9E6", outline: "#1B2C44", belly: "#FFFFFF", cheek: "#F2A0B4" },
  latt: { base: "#F4D75C", shade: "#4E9BD8", outline: "#2B2A1C", belly: "#FFF2A8", cheek: "#EE8B7B" },
  // JOJO World: eight single-form pals; these palettes only feed egg spots and shared typing.
  jonathan: { base: "#441B6B", shade: "#2A1246", outline: "#120A1C", belly: "#FFD0B1", cheek: "#FBA984" },
  joseph: { base: "#AC28B5", shade: "#6A186E", outline: "#170B1C", belly: "#FFD2B5", cheek: "#FBA984" },
  jotaro: { base: "#636171", shade: "#3B3440", outline: "#0C0A10", belly: "#FEEC34", cheek: "#F6A88C" },
  josuke: { base: "#A958D9", shade: "#5E2A86", outline: "#1C1230", belly: "#FFD0B4", cheek: "#FCA986" },
  giorno: { base: "#FED82B", shade: "#C79A14", outline: "#191514", belly: "#FEF84E", cheek: "#FFCAAB" },
  jolyne: { base: "#1DBC61", shade: "#0E7A3E", outline: "#08130E", belly: "#FECAAE", cheek: "#F6A88C" },
  johnny: { base: "#1663BF", shade: "#0E3F7C", outline: "#141B2B", belly: "#FFFFFF", cheek: "#F6A88C" },
  gappy: { base: "#115CBA", shade: "#0B3B76", outline: "#11151F", belly: "#FFFFFF", cheek: "#F6A88C" },
  // Gen IV families from the fourth Pokémon world.
  turt: { base: "#7BCE7B", shade: "#4F8F4F", outline: "#263B24", belly: "#EAF6D2", cheek: "#E66B73" },
  chimp: { base: "#F7A04A", shade: "#D97B3F", outline: "#40231A", belly: "#FFE3BD", cheek: "#F66B5A" },
  pipl: { base: "#6FBDEB", shade: "#4A8FC7", outline: "#1E3348", belly: "#DDF3FD", cheek: "#F2A0B4" },
  // Rainlamp world: rain-drop frog, roof-lantern firefly and paper-parasol spirit.
  dew: { base: "#57BFAF", shade: "#38959A", outline: "#20323F", belly: "#FFF0C9", cheek: "#F3928D" },
  lamp: { base: "#FFD05C", shade: "#F1A345", outline: "#20323F", belly: "#FFF2BF", cheek: "#F18A80" },
  parasol: { base: "#F49497", shade: "#DB7184", outline: "#20323F", belly: "#FFF0CD", cheek: "#FFD16B" },
  // Windloom world: a silk-tail weasel, a kite-swallow and a cloud-fleece lamb.
  thread: { base: "#6E8CB8", shade: "#4A6796", outline: "#1C2A42", belly: "#F4E9C9", cheek: "#E7A39C" },
  kite: { base: "#F1B24F", shade: "#CF7C3C", outline: "#3A222F", belly: "#FFEFBF", cheek: "#E98972" },
  fleece: { base: "#8FCABD", shade: "#5FA8A1", outline: "#1B3738", belly: "#F7EBCF", cheek: "#EAA59C" },
  // Echoshore world: tide-listening hare, shell drummer and shorebird singer.
  tidelilt: { base: "#208F98", shade: "#22617A", outline: "#292340", belly: "#A9F2D5", cheek: "#F78873" },
  conchord: { base: "#CE4553", shade: "#873455", outline: "#292340", belly: "#FFBC76", cheek: "#C17A68" },
  cantara: { base: "#6875CC", shade: "#44468C", outline: "#292340", belly: "#FFF5D9", cheek: "#E56A41" },
  // Yuzu Vale: curling peel, steam and leaf wings.
  pipnut: { base: "#FFC748", shade: "#F48A39", outline: "#342842", belly: "#FFF1BD", cheek: "#FF8976" },
  nodkin: { base: "#C4E7F1", shade: "#596BA8", outline: "#342842", belly: "#FFFBEB", cheek: "#EF8D82" },
  foldlet: { base: "#5BBF99", shade: "#16736F", outline: "#342842", belly: "#FFF3CD", cheek: "#E95658" },
  // Demon Slayer World: recovered frames; these palettes feed egg spots and typing.
  giyu: { base: "#3E8DC1", shade: "#245E8E", outline: "#111A26", belly: "#EAF4FA", cheek: "#EBA59A" },
  tanjiro: { base: "#2F7A58", shade: "#1E5640", outline: "#12241D", belly: "#E6F2DF", cheek: "#EBA59A" },
  nezuko: { base: "#C45572", shade: "#8F3856", outline: "#2B1620", belly: "#FBE2E8", cheek: "#F0A4B4" },
  zenitsu: { base: "#D9A52E", shade: "#A0721B", outline: "#2B200C", belly: "#FFF1BC", cheek: "#F0A184" },
  inosuke: { base: "#5C7E78", shade: "#3F5D58", outline: "#182826", belly: "#E8E1CF", cheek: "#E89B86" },
  gyomei: { base: "#6F826B", shade: "#4C5E48", outline: "#1D281C", belly: "#E9E7D8", cheek: "#D9A48F" },
  sanemi: { base: "#8B7B5E", shade: "#655741", outline: "#241E16", belly: "#F3EAD8", cheek: "#E6A18A" },
  muichiro: { base: "#4F9B8C", shade: "#2E6E64", outline: "#161F24", belly: "#E6F3EE", cheek: "#F0B0A0" },
  obanai: { base: "#3E6657", shade: "#27483B", outline: "#101C17", belly: "#F1EFD9", cheek: "#DAA79B" },
  mitsuri: { base: "#D46C83", shade: "#A24761", outline: "#2C1620", belly: "#FBECE4", cheek: "#F2A08E" },
  tengen: { base: "#C28E2B", shade: "#8F6418", outline: "#2A1C09", belly: "#FCF1C2", cheek: "#F3A192" },
  rengoku: { base: "#D2542E", shade: "#9C351C", outline: "#2D140C", belly: "#FFE6B0", cheek: "#F3A17D" },
  shinobu: { base: "#8E6EAE", shade: "#644685", outline: "#20172D", belly: "#F5EAF8", cheek: "#F0A7B5" },
  // Chainsaw Man World: one recovered frame per companion; palettes feed egg spots and shared typing.
  denji: { base: "#D9772B", shade: "#9B4B20", outline: "#2A1710", belly: "#F5E6D2", cheek: "#E99B75" },
  pochita: { base: "#E26836", shade: "#A14122", outline: "#2B1510", belly: "#F5D3AE", cheek: "#EE946C" },
  chainsaw: { base: "#C9483D", shade: "#822A29", outline: "#241315", belly: "#E4DED4", cheek: "#DA7A69" },
  makima: { base: "#C9564B", shade: "#8E3736", outline: "#27181B", belly: "#F2DED0", cheek: "#E9A58B" },
  aki: { base: "#4D5E8B", shade: "#303D60", outline: "#151A2B", belly: "#E9E3DD", cheek: "#DFA086" },
  power: { base: "#D9BC69", shade: "#A1843F", outline: "#2B2317", belly: "#F6ECD3", cheek: "#EB9F88" },
  himeno: { base: "#49638D", shade: "#2E415F", outline: "#151A29", belly: "#EDE5DB", cheek: "#E7A087" },
  kobeni: { base: "#C97888", shade: "#8F4B5B", outline: "#28171E", belly: "#EFE3DC", cheek: "#F0A691" },
  kishibe: { base: "#626A75", shade: "#3C4450", outline: "#15181E", belly: "#E5E1D8", cheek: "#D6A38C" },
  katana: { base: "#8B8C92", shade: "#555A67", outline: "#1B1E26", belly: "#EEEBE4", cheek: "#D8A48F" },
};

/* ------------------------------------------------- embedded Pokémon frames */

type LoadedFrame = {
  normal: HTMLImageElement;
  sil: HTMLImageElement;
  /** Origin only: repainted faces and state+expression combinations. */
  state?: HTMLImageElement;
  expr?: Record<OriginExpression, HTMLImageElement>;
  stateExpr?: Record<OriginExpression, HTMLImageElement>;
};
/** Loaded <img> per frame; filled by preloadSprites() and drawn 1:1 so every sprite pixel stays crisp. */
const POKE_IMGS: Record<string, LoadedFrame> = {};
// One lossless 160×600 strip; the companion and shadow stay on the shared stage.
const KIMETSU_ROWS: Record<DayPart, number> = { dawn: 0, morning: 1, afternoon: 2, dusk: 3, twilight: 4, night: 5 };
let kimetsuAtlas: HTMLImageElement | undefined;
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
    for (const st of ["1", "2", "3"] as const) {
      const frame = ROCO_SPRITES[fam][st];
      if (frame) list.push([fam, st, frame]);
    }
  }
  for (const fam of RAINLAMP_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, RAINLAMP_SPRITES[fam][st]]);
  }
  for (const fam of WINDLOOM_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, WINDLOOM_SPRITES[fam][st]]);
  }
  for (const fam of JOJO_FAMILIES) {
    const frame = JOJO_SPRITES[fam]["1"];
    if (frame) list.push([fam, "1", frame]);
  }
  for (const fam of ECHOSHORE_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, ECHOSHORE_SPRITES[fam][st]]);
  }
  for (const fam of YUZU_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, YUZU_SPRITES[fam][st]]);
  }
  for (const fam of KIMETSU_FAMILIES) {
    const frame = KIMETSU_SPRITES[fam]["1"];
    if (frame) list.push([fam, "1", frame]);
  }
  for (const fam of CHAINSAW_FAMILIES) {
    const frame = CHAINSAW_SPRITES[fam]["1"];
    if (frame) list.push([fam, "1", frame]);
  }
  return list;
}

/** The First Home trio now ships embedded frames too: normal, silhouette, expressions and state variants. */
function allOriginFrames(): [OriginSpecies, "1" | "2" | "3", OriginFrame][] {
  const list: [OriginSpecies, "1" | "2" | "3", OriginFrame][] = [];
  for (const fam of ORIGIN_FAMILIES) {
    for (const st of ["1", "2", "3"] as const) list.push([fam, st, ORIGIN_SPRITES[fam][st]]);
  }
  return list;
}

function loadExprImages(src: Record<OriginExpression, string>): Promise<Record<OriginExpression, HTMLImageElement>> {
  return Promise.all(
    ORIGIN_EXPRESSIONS.map(async (expr) => [expr, await loadImage(src[expr])] as const)
  ).then((pairs) => Object.fromEntries(pairs) as Record<OriginExpression, HTMLImageElement>);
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
  for (const [fam, st, frame] of allOriginFrames()) {
    const key = `${fam}-${st}`;
    jobs.push(
      (async () => {
        const [normal, sil, expr, stateExpr, state] = await Promise.all([
          loadImage(frame.normal),
          loadImage(frame.sil),
          loadExprImages(frame.expr),
          loadExprImages(frame.stateExpr),
          loadImage(frame.state)
        ]);
        POKE_IMGS[key] = { normal, sil, state, expr, stateExpr };
      })()
    );
  }
  jobs.push(preloadOriginBackdrop());
  jobs.push(preloadRocoBackdrop());
  jobs.push(preloadJojoBackdrop());
  jobs.push(preloadWindloomBackdrop());
  jobs.push(preloadEchoshoreBackdrop());
  jobs.push(preloadYuzuBackdrop());
  jobs.push(loadImage(kimetsuAtlasUrl).then((img) => {
    if (img.naturalWidth === 160 && img.naturalHeight === 600) kimetsuAtlas = img;
  }));
  pokeReady = Promise.all(jobs).then(() => undefined);
  return pokeReady;
}

function pokeImg(sp: Species, stage: Stage, sil: boolean): HTMLImageElement | null {
  const slot = POKE_IMGS[`${sp}-${stage}`];
  if (!slot) return null;
  const img = sil ? slot.sil : slot.normal;
  return img.complete && img.naturalWidth ? img : null;
}

/** Natural pixel height of an embedded frame; taller single-form pals need a matching touch target. */
export function spriteHeight(sp: Species, stage: Stage): number {
  return pokeImg(sp, stage, false)?.naturalHeight || STAGE_N[stage];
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
    // Keep the recovered pixels 1:1; frames from newer single-form pals can be larger than their stage slot.
    const w = img.naturalWidth || N;
    const h = img.naturalHeight || N;
    ctx.drawImage(img, ox + Math.floor((N - w) / 2), oy + N - h, w, h);
  }
  if (!sil) drawPokeMarks(ctx, ox, oy, N, opt.expr);
}

function isOriginSpecies(sp: Species): sp is OriginSpecies {
  return (ORIGIN_FAMILIES as readonly string[]).includes(sp);
}

/**
 * Draw the redrawn First Home trio when its embedded frames are ready.
 * Returns false so an unusually early paint can fall back to the old procedural look.
 * Expressions and low-care states are baked into the frame variants.
 */
function drawOriginCreature(ctx: Ctx, ox: number, oy: number, sp: OriginSpecies, stage: Stage, opt: CreatureOpt): boolean {
  const slot = POKE_IMGS[`${sp}-${stage}`];
  if (!slot) return false;
  const sil = !!opt.sil;
  const expr = opt.expr || "normal";
  const lowCare = (sp === "sprout" && !!opt.droop) || (sp === "ember" && !!opt.lowMood) || (sp === "aqua" && !!opt.dirty);
  let img: HTMLImageElement | undefined;
  if (sil) img = slot.sil;
  else if (expr === "normal") img = lowCare ? slot.state : slot.normal;
  else img = lowCare ? slot.stateExpr?.[expr] : slot.expr?.[expr];
  if (!img || !img.complete || !img.naturalWidth) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, ox, oy, STAGE_N[stage], STAGE_N[stage]);
  return true;
}

/** True once every embedded frame is decoded (always true after preloadSprites()). */
export function spritesReady(): boolean {
  return (
    allPokeFrames().every(([fam, st]) => !!POKE_IMGS[`${fam}-${st}`]) &&
    allOriginFrames().every(([fam, st]) => {
      const slot = POKE_IMGS[`${fam}-${st}`];
      return !!slot && !!slot.state && ORIGIN_EXPRESSIONS.every((expr) => !!slot.expr?.[expr] && !!slot.stateExpr?.[expr]);
    })
  );
}

export interface CreatureOpt {
  expr?: Expr;
  frame?: number;
  sil?: boolean;
  /** Sprout: leaves lose their brightness when hungry. */
  droop?: boolean;
  /** Ember: flames dim when mood is low. */
  lowMood?: boolean;
  /** Aqua: bubbles turn grey when dirty. */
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
  if (isOriginSpecies(sp)) {
    if (drawOriginCreature(ctx, ox, oy, sp, stage, opt)) return;
    // If a frame is somehow not decoded yet, keep the old procedural origin look as a safe fallback.
  } else if (hasSpriteFrames(sp)) {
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
  // Origin portraits keep their expression frames; other embedded frames report their own pixel box.
  const frame = !isOriginSpecies(sp) && hasSpriteFrames(sp) ? pokeImg(sp, stage, !!opt.sil) : null;
  const w = frame?.naturalWidth || N;
  const h = frame?.naturalHeight || N;
  const size = Math.max(N, w, h) + 2;
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  if (!c) return;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, size, size);
  // Center the actual frame, undoing drawPokeCreature's bottom-center anchor within the stage slot.
  const x = Math.floor((size - w) / 2) - Math.floor((N - w) / 2);
  const y = Math.floor((size - h) / 2) + h - N;
  drawCreature(c, x, y, sp, stage, opt);
}

/* ------------------------------------------------------------------ stage */

interface SkyPalette {
  top: string;
  bot: string;
  hill: string;
  ground: string;
  gdark: string;
  mat: string;
  matEdge: string;
  cloud: string;
  sun: string;
  tuft: string;
  f1: string;
  f2: string;
  moon: string;
}

const SKY: Record<"day" | "night", SkyPalette> = {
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
};

/** Six day parts drawn on the 160×100 stage. Morning and night reuse the SKY baselines; the rest are fixed light grades. */
const PART_SKY: Record<DayPart, SkyPalette> = {
  dawn: {
    top: "#C8DEEC",
    bot: "#F5EAD6",
    hill: "#B4D8B0",
    ground: "#A1D18B",
    gdark: "#87BC76",
    mat: "#F3E0B4",
    matEdge: "#D8BA82",
    cloud: "#FFF4E4",
    sun: "#FAD98A",
    tuft: "#7DB36E",
    f1: "#F4A7B8",
    f2: "#F8D968",
    moon: "#F4E9B8"
  },
  morning: SKY.day,
  afternoon: {
    top: "#AFE0F0",
    bot: "#EAF5E7",
    hill: "#A6D8AE",
    ground: "#92CC82",
    gdark: "#7CB770",
    mat: "#F2DEA8",
    matEdge: "#D5B577",
    cloud: "#FFFFFF",
    sun: "#FFE07A",
    tuft: "#78B46C",
    f1: "#F29BB0",
    f2: "#F7D154",
    moon: "#F4E9B8"
  },
  dusk: {
    top: "#D9A98E",
    bot: "#F2D3A8",
    hill: "#B7A87E",
    ground: "#9CB478",
    gdark: "#80996A",
    mat: "#EAC998",
    matEdge: "#C9A26E",
    cloud: "#FBE2C4",
    sun: "#F5944E",
    tuft: "#7E9B64",
    f1: "#E88A86",
    f2: "#F6BE5A",
    moon: "#F4E9B8"
  },
  twilight: {
    top: "#6E7FA8",
    bot: "#B9A7A8",
    hill: "#6C8490",
    ground: "#66827A",
    gdark: "#506964",
    mat: "#AF9880",
    matEdge: "#87705C",
    cloud: "#9AA5BE",
    sun: "#E8935C",
    tuft: "#4E6B5E",
    f1: "#B57E8E",
    f2: "#C9A96E",
    moon: "#F4E9B8"
  },
  night: SKY.night
};

/** Sun position per day part (top-left of its 11×11 disc), shared with the previewed layout. */
const SUN_AT: Record<Exclude<DayPart, "night">, [number, number]> = {
  dawn: [118, 20],
  morning: [128, 4],
  afternoon: [132, 4],
  dusk: [126, 26],
  twilight: [126, 47]
};

/** Three clouds per part: [start x, y, big flag]; they drift right at the original speed. */
const CLOUDS: Record<DayPart, [number, number, number][]> = {
  dawn: [[18, 14, 0], [88, 22, 1], [150, 10, 0]],
  morning: [[18, 14, 0], [88, 22, 1], [150, 9, 0]],
  afternoon: [[18, 12, 0], [88, 20, 0], [150, 8, 0]],
  dusk: [[10, 11, 0], [74, 19, 1], [140, 12, 0]],
  twilight: [[16, 13, 0], [86, 21, 0], [148, 10, 0]],
  night: [[18, 14, 0], [88, 22, 0], [150, 9, 0]]
};

/** Fixed palettes, never themed. Mixes two #rrggbb colours into another #rrggbb (deterministic, no alpha). */
function mixColor(a: string, b: string, t: number): string {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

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

function drawCloud(ctx: Ctx, x: number, y: number, col: string, night: boolean) {
  const shade = night ? "#32425E" : "#D8E4EC";
  const bx = Math.round(x);
  ctx.fillStyle = col;
  ctx.fillRect(bx + 4, y - 2, 6, 1);
  ctx.fillRect(bx + 2, y - 1, 11, 2);
  ctx.fillRect(bx, y + 1, 16, 1);
  ctx.fillStyle = shade;
  ctx.fillRect(bx + 2, y + 2, 13, 1);
  ctx.fillRect(bx + 5, y + 3, 7, 1);
}

function drawSun(ctx: Ctx, cx: number, cy: number, col: string, low: boolean) {
  ctx.fillStyle = col;
  for (let sy = 0; sy < 11; sy++)
    for (let sx = 0; sx < 11; sx++) {
      const a = sx - 5;
      const b = sy - 5;
      if (a * a + b * b <= 20) ctx.fillRect(cx + sx, cy + sy, 1, 1);
    }
  // Rays follow the disc; low suns (dusk / twilight) skip protruding rays so nothing floats above.
  if (!low) {
    ctx.fillRect(cx + 5, Math.max(0, cy - 4), 1, 2);
    ctx.fillRect(cx + 5, cy + 13, 1, 2);
    ctx.fillRect(cx - 4, cy + 5, 2, 1);
    ctx.fillRect(cx + 13, cy + 5, 2, 1);
  }
  ctx.fillStyle = low ? "#FFD3A0" : "#FFF3BE";
  ctx.fillRect(cx + 2, cy + 2, 2, 1);
}

function drawMoon(ctx: Ctx, col: string) {
  ctx.fillStyle = col;
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 13; x++) {
      const dx = x - 6;
      const dy = y - 6;
      const dx2 = x - 4;
      const dy2 = y - 5;
      if (dx * dx + dy * dy <= 36 && dx2 * dx2 + dy2 * dy2 > 22) ctx.fillRect(128 + x, 4 + y, 1, 1);
    }
}

/** Draws the 160×100 backdrop for a day part. `unlock` adds the fully-grown scene detail of that species. */
export function drawBackdrop(ctx: Ctx, part: DayPart, t: number, unlock: Species | null, world: World | null = null) {
  // Drop the large animation sheet when a new companion comes from another world.
  if (world !== "chainsaw") releaseChainsawMotion();
  else if (drawChainsawBackdrop(ctx, part, t)) return;
  // The First Home layers the creek and kettle house over a moving sky.
  if (world === "origin" && drawOriginBackdrop(ctx, part, t)) return;
  // Windloom companions bring the sun-warmed dye terrace, its turning mill and hanging cloth.
  if (world === "windloom" && drawWindloomBackdrop(ctx, part, t)) return;
  // JOJO companions bring the Golden Wind canal; plates and FX layers run on the shared stage clock.
  if (world === "jojo" && drawJojoBackdrop(ctx, part, t)) return;
  // The tide and flock share the stage clock, including its reduced-motion pose.
  if (world === "echoshore" && drawEchoshoreBackdrop(ctx, part, t)) return;
  if (world === "yuzu" && drawYuzuBackdrop(ctx, part)) return;
  if (world === "kimetsu" && kimetsuAtlas) {
    const row = KIMETSU_ROWS[part];
    // The original still remains available during decoding and for reduced motion.
    if (t > 0 && drawKimetsuMotion(ctx, row, t)) return;
    ctx.drawImage(kimetsuAtlas, 0, row * 100, 160, 100, 0, 0, 160, 100);
    return;
  }
  // Roco companions arrive on the floating Starwhisper isles; ambient layers move over the plates.
  if (world === "roco" && drawRocoBackdrop(ctx, part, t)) return;
  // Poke World keeps the original meadow, now with its own layered hills, craft and ambient life.
  if (world === "pokemon") {
    drawPokemonMeadow(ctx, part, t);
    return;
  }
  // Rainlamp companions bring their own rainy-town yard (with all six local day parts);
  // every other world keeps the familiar meadow below.
  if (world === "rainlamp") {
    drawRainlampBackdrop(ctx, part, t, unlock);
    return;
  }
  const c = PART_SKY[part];
  const night = part === "night";

  // Sky bands with a 3-row stair transition instead of a hard line at y = 32.
  ctx.fillStyle = c.top;
  ctx.fillRect(0, 0, 160, 30);
  ctx.fillStyle = mixColor(c.top, c.bot, 0.25);
  ctx.fillRect(0, 30, 160, 1);
  ctx.fillStyle = mixColor(c.top, c.bot, 0.5);
  ctx.fillRect(0, 31, 160, 1);
  ctx.fillStyle = mixColor(c.top, c.bot, 0.75);
  ctx.fillRect(0, 32, 160, 1);
  ctx.fillStyle = c.bot;
  ctx.fillRect(0, 33, 160, 31);

  if (part === "night") {
    drawMoon(ctx, c.moon);
    for (let i = 0; i < STARS.length; i++) {
      const tw = (Math.floor(t / 950) + i * 3) % 7;
      ctx.fillStyle = tw === 0 ? "#7C8EB8" : tw < 3 ? "#9FB0D8" : "#F4E9B8";
      ctx.fillRect(STARS[i][0], STARS[i][1], 1, 1);
    }
  } else {
    const [sx, sy] = SUN_AT[part];
    drawSun(ctx, sx, sy, c.sun, part === "dusk" || part === "twilight");
    if (part === "twilight") {
      for (let i = 0; i < STARS.length; i += 2) {
        ctx.fillStyle = i % 4 === 0 ? "#DCE4F2" : "#A9B6D0";
        ctx.fillRect(STARS[i][0], STARS[i][1], 1, 1);
      }
    }
  }

  // Drifting clouds are drawn after the sun / moon so they can overlap it naturally.
  const drift = (t * 0.002) % 200;
  for (const [x0, y0] of CLOUDS[part]) drawCloud(ctx, ((x0 + drift) % 200) - 24, y0, c.cloud, night);

  // Hills, ground and meadow: same heights as the original daily backdrop.
  const hillH: number[] = [];
  ctx.fillStyle = c.hill;
  for (let hx = 0; hx < 160; hx++) {
    const h = Math.round(52 + 4 * Math.sin(hx / 17) + 2 * Math.sin(hx / 6 + 1));
    hillH.push(h);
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

  // Fully-grown detail, one per species. Bushes dim with the evening light so they stay in the palette.
  if (unlock === "sprout") {
    const dim = part === "dusk" ? 0.26 : part === "twilight" ? 0.42 : part === "night" ? 0.5 : 0;
    const bushDark = mixColor("#5E9B4A", c.hill, dim);
    const bushLight = mixColor("#8ACB74", c.hill, dim);
    drawBush(ctx, 24, 72, c.tuft, bushDark, bushLight, c.f1);
    drawBush(ctx, 136, 88, c.tuft, bushDark, bushLight, c.f2);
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

  // Per-day-part ambient detail: fixed pixels, deterministic from `t`; none of it is gameplay state.
  if (part === "dawn") {
    // Two narrow slanted dawn shafts, low warm cloud streaks, dew tips and two twinkling drops.
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = k ? "rgba(255,243,199,.11)" : "rgba(255,243,199,.16)";
      const x0 = 96 + k * 28;
      for (let d = 0; d < 56; d += 2) {
        const bx = Math.round(x0 - d * 0.8);
        const by = Math.round(10 + d * 1.05);
        if (by < 88 && bx > 0) ctx.fillRect(bx, by, 3, 1);
      }
    }
    ctx.fillStyle = "rgba(255,176,132,.36)";
    ctx.fillRect(22, 36, 18, 1);
    ctx.fillRect(46, 39, 26, 1);
    ctx.fillRect(78, 35, 14, 1);
    ctx.fillRect(98, 41, 22, 1);
    ctx.fillRect(126, 37, 16, 1);
    ctx.fillStyle = "#FFFDF0";
    for (const [tx, ty] of TUFTS) if (tx % 2 === 0) ctx.fillRect(tx + 1, ty - 2, 1, 1);
    for (const [fx, fy] of FLOWERS) ctx.fillRect(fx + 1, fy, 1, 1);
    const g = Math.round(Math.sin(t / 900));
    ctx.fillStyle = "#FFFBE8";
    ctx.fillRect(44 + g, 52, 1, 1);
    ctx.fillRect(116 - g, 56, 1, 1);
  } else if (part === "morning") {
    // Two wispy cirrus streaks and a faint mat highlight.
    ctx.fillStyle = "rgba(255,255,255,.42)";
    ctx.fillRect(28, 10, 26, 1);
    ctx.fillRect(38, 12, 12, 1);
    ctx.fillRect(102, 19, 28, 1);
    ctx.fillRect(112, 21, 12, 1);
    ctx.fillStyle = "rgba(255,248,214,.16)";
    ctx.fillRect(56, 79, 20, 3);
  } else if (part === "afternoon") {
    // Warm staggered light patches, flower glints and two drifting dust motes.
    ctx.fillStyle = "rgba(255,244,186,.32)";
    ctx.fillRect(54, 79, 26, 3);
    ctx.fillStyle = "rgba(255,244,186,.20)";
    ctx.fillRect(60, 82, 16, 2);
    ctx.fillRect(84, 79, 12, 2);
    ctx.fillStyle = "#FFFBE8";
    for (const [fx, fy] of FLOWERS) ctx.fillRect(fx + 1, fy, 1, 1);
    const d1 = Math.round(34 + Math.sin(t / 900) * 8);
    const d2 = Math.round(112 + Math.cos(t / 1100) * 8);
    ctx.fillStyle = "#FFF6D8";
    ctx.fillRect(d1, 38 + Math.round(Math.sin(t / 700) * 2), 1, 1);
    ctx.fillRect(d2, 46 + Math.round(Math.cos(t / 850) * 2), 1, 1);
  } else if (part === "dusk") {
    // Sunset streaks, a warm ridge line and a stepped mat shadow fading to the right.
    ctx.fillStyle = "rgba(255,176,124,.30)";
    ctx.fillRect(8, 35, 46, 2);
    ctx.fillRect(64, 38, 32, 1);
    ctx.fillRect(104, 36, 42, 2);
    ctx.fillStyle = "rgba(242,201,140,.55)";
    for (let hx = 0; hx < 160; hx++) {
      const h = hillH[hx];
      if (h <= 56 && hx % 4 !== 0) ctx.fillRect(hx, h, 1, 1);
    }
    ctx.fillStyle = "rgba(84,58,38,.20)";
    ctx.fillRect(112, 78, 6, 2);
    ctx.fillStyle = "rgba(84,58,38,.14)";
    ctx.fillRect(118, 80, 5, 3);
    ctx.fillStyle = "rgba(84,58,38,.09)";
    ctx.fillRect(123, 83, 4, 2);
    ctx.fillStyle = "rgba(84,58,38,.12)";
    for (const [tx, ty] of TUFTS) if (tx > 90) ctx.fillRect(tx + 3, ty + 1, 2, 1);
  } else if (part === "twilight") {
    // A 1px glow along the ridge near the half-sunk sun, staggered warm mat patches and two fireflies.
    ctx.fillStyle = mixColor(c.hill, "#F0A264", 0.5);
    for (let hx = 116; hx <= 142; hx++) {
      const h = hillH[hx];
      if (h <= 57) ctx.fillRect(hx, h, 1, 1);
    }
    ctx.fillStyle = "rgba(255,214,138,.30)";
    ctx.fillRect(54, 79, 22, 2);
    ctx.fillStyle = "rgba(255,214,138,.18)";
    ctx.fillRect(62, 82, 12, 1);
    ctx.fillRect(86, 80, 10, 1);
    const f1 = Math.round(36 + Math.sin(t / 1000) * 6);
    const f2 = Math.round(120 + Math.cos(t / 1200) * 6);
    const fy1 = 58 + Math.round(Math.sin(t / 780) * 2);
    const fy2 = 66 + Math.round(Math.cos(t / 920) * 2);
    ctx.fillStyle = "#FFE08A";
    ctx.fillRect(f1, fy1, 1, 1);
    ctx.fillRect(f2, fy2, 1, 1);
    ctx.fillStyle = "rgba(255,224,138,.40)";
    ctx.fillRect(f1 + 1, fy1 + 1, 1, 1);
    ctx.fillRect(f2 - 1, fy2 + 1, 1, 1);
  } else {
    // Night: a faint cool rim on the mat, a few moonlit grass tips and a soft halo around the moon.
    ctx.fillStyle = "rgba(150,170,208,.15)";
    ctx.fillRect(49, 77, 62, 1);
    ctx.fillStyle = "rgba(190,206,236,.50)";
    for (const [tx, ty] of TUFTS) if (tx % 3 === 0) ctx.fillRect(tx + 1, ty - 2, 1, 1);
    ctx.fillStyle = "rgba(244,233,184,.16)";
    ctx.fillRect(124, 4, 2, 2);
    ctx.fillRect(139, 12, 2, 2);
  }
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

export function drawShadow(ctx: Ctx, petX: number, lift: number, N: number, world: World | null = null) {
  if (world === "roco") {
    // The sunlit flagstones need a tighter, darker contact shadow; the shared faint ellipse reads as floating there.
    const settle = Math.max(0.35, 1 - lift * 0.03);
    const half = Math.round((N * 0.42 + 3) * settle);
    const cx = Math.round(petX) - 1;
    const rows: readonly (readonly [number, number, number])[] = [
      [0, 0.46, 0.28], [1, 0.8, 0.34], [2, 1, 0.3], [3, 0.66, 0.17], [4, 0.3, 0.08]
    ];
    for (const [dy, k, a] of rows) {
      const w = Math.max(2, Math.round(half * k));
      ctx.fillStyle = `rgba(26,30,46,${(a * settle).toFixed(3)})`;
      ctx.fillRect(cx - Math.floor(w / 2), 80 + dy, w, 1);
    }
    return;
  }
  ctx.fillStyle = "rgba(24,34,24,.20)";
  const shW = Math.round(N * 0.62) - Math.round(lift * 0.25);
  for (let r = 0; r < 3; r++) {
    const half = Math.max(3, shW - r * 5);
    ctx.fillRect(Math.round(petX - half / 2), 81 + (r === 0 ? 1 : r === 2 ? -1 : 0), half, 1);
  }
}
