/** The growth-journey milestones for a species. Kept separate from the DOM so the copy and
 *  same-level events can be checked without rendering the main page. */
import { MAX_LEVEL, MET_LEVEL, evolutionLevels, formCount, type StageNo } from "./core";
import { fmt, ui, type Lang } from "./i18n";
import { speciesName, type Species } from "./species";

export interface JourneyStop {
  lv: number;
  title: string;
  desc: string;
  /** The kind of moment this is, independent of its translated title. */
  kind: "meeting" | "evolve" | "dex" | "graduate";
}

/** Single-form pals still have a Dex milestone before graduation. */
export function nextHomeMilestone(sp: Species, level: number): number | null {
  if (level >= MAX_LEVEL) return null;
  const evo = evolutionLevels(sp);
  if (evo.length === 0 && level < MET_LEVEL) return MET_LEVEL;
  return evo.find((lv) => lv > level) ?? MAX_LEVEL;
}

export function buildJourney(sp: Species, lang: Lang, worldLabel: string): JourneyStop[] {
  const t = ui(lang).home;
  const rows: JourneyStop[] = [
    { lv: 1, kind: "meeting", title: t.journeyStart, desc: fmt(t.journeyStartDesc, { world: worldLabel }) }
  ];
  const evo = evolutionLevels(sp);
  for (const lv of evo) {
    if (lv >= MAX_LEVEL) continue;
    const stage = (evo.filter((at) => at <= lv).length + 1) as StageNo;
    rows.push({
      lv,
      kind: "evolve",
      title: fmt(t.journeyEvolve, { name: speciesName(sp, stage, lang) }),
      desc: lv === MET_LEVEL ? t.journeyEvolveMetDesc : t.journeyEvolveDesc
    });
  }
  // A species that evolves at Lv.5 gets no separate "lit" row: its evolution explains both changes.
  if (!evo.includes(MET_LEVEL) && MET_LEVEL < MAX_LEVEL) {
    rows.push({ lv: MET_LEVEL, kind: "dex", title: t.journeyLit, desc: t.journeyLitDesc });
  }
  if (evo.includes(MAX_LEVEL)) {
    // Reaching Lv.12 unlocks the final form and earns the gold frame in the same moment: one milestone.
    rows.push({
      lv: MAX_LEVEL,
      kind: "graduate",
      title: fmt(t.journeyFinale, { name: speciesName(sp, formCount(sp), lang) }),
      desc: t.journeyFinaleDesc
    });
  } else {
    rows.push({ lv: MAX_LEVEL, kind: "graduate", title: t.codexGrad, desc: t.journeyGradDesc });
  }
  rows.sort((a, b) => a.lv - b.lv);
  return rows;
}
