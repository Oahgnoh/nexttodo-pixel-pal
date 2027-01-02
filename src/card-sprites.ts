// Only the plain frame of each stage, for the HTML of a published card. Cards cannot draw on a canvas, so the PNG
// data URL is embedded as it is; the room keeps using the canvas path in sprites.ts.
import type { StageNo } from "./core";
import { ORIGIN_SPRITES } from "./origin-sprites";
import { POKEMON_SPRITES } from "./pokemon-sprites";
import { POKEMON2_SPRITES } from "./pokemon2-sprites";
import { POKEMON3_SPRITES } from "./pokemon3-sprites";
import { POKEMON4_SPRITES } from "./pokemon4-sprites";
import { RAINLAMP_SPRITES } from "./rainlamp-sprites";
import { ROCO_SPRITES } from "./roco-sprites";
import { WINDLOOM_SPRITES } from "./windloom-sprites";
import { JOJO_SPRITES } from "./jojo-sprites";
import { ECHOSHORE_SPRITES } from "./echoshore-sprites";
import { YUZU_SPRITES } from "./yuzu-sprites";
import { KIMETSU_SPRITES } from "./kimetsu-sprites";
import { CHAINSAW_SPRITES } from "./chainsaw-sprites";
import type { Species } from "./species";

type Stage = "1" | "2" | "3";
type NormalFrame = { normal: string };

const FRAMES: Record<Species, Partial<Record<Stage, NormalFrame>>> = {
  ...ORIGIN_SPRITES,
  ...RAINLAMP_SPRITES,
  ...WINDLOOM_SPRITES,
  ...POKEMON_SPRITES,
  ...POKEMON2_SPRITES,
  ...POKEMON3_SPRITES,
  ...POKEMON4_SPRITES,
  ...ROCO_SPRITES,
  ...JOJO_SPRITES,
  ...ECHOSHORE_SPRITES,
  ...YUZU_SPRITES,
  ...KIMETSU_SPRITES,
  ...CHAINSAW_SPRITES
};

/** PNG data URL of the species' plain frame for this stage. */
export function cardSprite(species: Species, stage: StageNo): string {
  const frames = FRAMES[species];
  // Sparse species reuse their last drawn form until the next configured form is supplied.
  for (let st = Math.min(3, stage); st >= 1; st--) {
    const frame = frames[String(st) as Stage];
    if (frame) return frame.normal;
  }
  throw new Error("Missing sprite frames for " + species);
}
