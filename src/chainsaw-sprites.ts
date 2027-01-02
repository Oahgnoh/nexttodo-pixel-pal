/**
 * Chainsaw Man World: ten single-form companions in the requested roster order.
 * Normal frames were sampled from the supplied pixel art, background removed and bottom-centred;
 * each white silhouette is derived from the matching normal frame's alpha channel.
 * Fan processing only; the characters belong to their respective rights holders.
 */
import denji from "./chainsaw-assets/denji.png?inline";
import denjiSil from "./chainsaw-assets/denji-sil.png?inline";
import pochita from "./chainsaw-assets/pochita.png?inline";
import pochitaSil from "./chainsaw-assets/pochita-sil.png?inline";
import chainsaw from "./chainsaw-assets/chainsaw.png?inline";
import chainsawSil from "./chainsaw-assets/chainsaw-sil.png?inline";
import makima from "./chainsaw-assets/makima.png?inline";
import makimaSil from "./chainsaw-assets/makima-sil.png?inline";
import aki from "./chainsaw-assets/aki.png?inline";
import akiSil from "./chainsaw-assets/aki-sil.png?inline";
import power from "./chainsaw-assets/power.png?inline";
import powerSil from "./chainsaw-assets/power-sil.png?inline";
import himeno from "./chainsaw-assets/himeno.png?inline";
import himenoSil from "./chainsaw-assets/himeno-sil.png?inline";
import kobeni from "./chainsaw-assets/kobeni.png?inline";
import kobeniSil from "./chainsaw-assets/kobeni-sil.png?inline";
import kishibe from "./chainsaw-assets/kishibe.png?inline";
import kishibeSil from "./chainsaw-assets/kishibe-sil.png?inline";
import katana from "./chainsaw-assets/katana.png?inline";
import katanaSil from "./chainsaw-assets/katana-sil.png?inline";

export const CHAINSAW_FAMILIES = ["denji", "pochita", "chainsaw", "makima", "aki", "power", "himeno", "kobeni", "kishibe", "katana"] as const;
export type ChainsawSpecies = (typeof CHAINSAW_FAMILIES)[number];
export interface ChainsawFrame { normal: string; sil: string; }
export const CHAINSAW_SPRITES: Record<ChainsawSpecies, Partial<Record<"1" | "2" | "3", ChainsawFrame>>> = {
  denji: { "1": { normal: denji, sil: denjiSil } },
  pochita: { "1": { normal: pochita, sil: pochitaSil } },
  chainsaw: { "1": { normal: chainsaw, sil: chainsawSil } },
  makima: { "1": { normal: makima, sil: makimaSil } },
  aki: { "1": { normal: aki, sil: akiSil } },
  power: { "1": { normal: power, sil: powerSil } },
  himeno: { "1": { normal: himeno, sil: himenoSil } },
  kobeni: { "1": { normal: kobeni, sil: kobeniSil } },
  kishibe: { "1": { normal: kishibe, sil: kishibeSil } },
  katana: { "1": { normal: katana, sil: katanaSil } }
};
