// Helpers the two compact panels share: which stat needs attention, what to say about it, which action to offer.
import { CARE, CARE_ACTIONS, careAvailability, type CareAction, type DayCare } from "./core";
import type { Lang } from "./i18n";
import { SPECIES, type Species } from "./species";

export type StatKey = "satiety" | "mood" | "clean";

export const STAT_ACTION: Record<StatKey, CareAction> = { satiety: "feed", mood: "play", clean: "clean" };

export function lowestStat(stats: { satiety: number; mood: number; clean: number }): StatKey {
  const keys: StatKey[] = ["satiety", "mood", "clean"];
  let best: StatKey = "satiety";
  for (const k of keys) if (stats[k] < stats[best]) best = k;
  return best;
}

/** One sentence for the panel: what the lowest stat says, or a content line when everything is fine. */
export function statusSentence(sp: Species, lang: Lang, stats: { satiety: number; mood: number; clean: number }): string {
  const lines = SPECIES[sp].lines[lang];
  const low = lowestStat(stats);
  if (stats[low] >= 70) return lines.ok[0];
  return low === "satiety" ? lines.hungry[0] : low === "mood" ? lines.bored[0] : lines.dirty[0];
}

export function actionLine(sp: Species, lang: Lang, action: CareAction): string {
  const lines = SPECIES[sp].lines[lang];
  return action === "feed" ? lines.eat[0] : action === "play" ? lines.play[0] : lines.clean[0];
}

export function patLine(sp: Species, lang: Lang): string {
  const lines = SPECIES[sp].lines[lang];
  return lines.pat[0];
}

/** The action the quick button should offer: the lowest stat's, falling back to the others; `null` when all are unavailable. */
export function quickAction(cooldown: Record<CareAction, number>, today: DayCare, stats: { satiety: number; mood: number; clean: number }, now: number): CareAction | null {
  const order = (["satiety", "mood", "clean"] as StatKey[]).sort((a, b) => stats[a] - stats[b]).map((k) => STAT_ACTION[k]);
  for (const action of order) {
    if (careAvailability(action, cooldown, today, now).ok) return action;
  }
  return null;
}

export function cooldownLeft(action: CareAction, cooldown: Record<CareAction, number>, now: number): number {
  return Math.max(0, (cooldown[action] || 0) - now);
}

export { CARE, CARE_ACTIONS };
