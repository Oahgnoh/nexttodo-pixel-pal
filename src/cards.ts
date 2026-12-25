// Publishes the pal and growth cards that other plugins, the widgets and the agent can read.
// Visible frames and the background both call scheduleCards() after anything that may change the save.
import type { Card } from "@nexttodo/plugin";
import { cardSprite } from "./card-sprites";
import { MAX_LEVEL, formCount, graduatedCount, litCount, readSnapshot, threshold, type Snapshot } from "./core";
import { fmt, stageLabel, ui, type Lang, type Ui } from "./i18n";
import { SPECIES, SPECIES_IDS, type World } from "./species";

/** Names other plugins write in <nt-plugin-card name="...">. */
export const PET_CARD = "pet";
export const ARCHIVE_CARD = "archive";
// Earlier versions published this card; send null once so hosts remove any existing copy.
const RETIRED_CARE_CARD = "care";

const TITLE_MAX = 20;
// The host shares one 8 KB stylesheet between cards, so internal selectors stay short.
const STATS = [
  { key: "satiety", cls: "r" },
  { key: "mood", cls: "s" },
  { key: "clean", cls: "t" }
] as const;

function worldName(world: World, T: Ui): string {
  if (world === "origin") return T.hatch.worldOrigin;
  if (world === "rainlamp") return T.hatch.worldRainlamp;
  if (world === "windloom") return T.hatch.worldWindloom;
  if (world === "pokemon") return T.hatch.worldPokemon;
  if (world === "roco") return T.hatch.worldRoco;
  return T.hatch.worldJojo;
}

/** Card titles are one line of at most 20 characters; the host refuses anything longer. */
function clipTitle(text: string): string {
  const chars = Array.from(text.replace(/\s+/g, " ").trim());
  if (chars.length <= TITLE_MAX) return chars.join("");
  return chars.slice(0, TITLE_MAX - 1).join("") + "…";
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return text.replace(/[&<>"']/g, (ch) => map[ch] ?? ch);
}

function unit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function xpParts(snap: Snapshot, T: Ui): { xpLine: string; progress: number } {
  const d = snap.derived;
  if (d.level >= MAX_LEVEL || d.nextThreshold === null) return { xpLine: T.cards.max, progress: 1 };
  const start = threshold(d.level);
  const progress = unit((d.totalXp - start) / (d.nextThreshold - start));
  return {
    xpLine: fmt(T.cards.next, { n: Math.max(0, d.nextThreshold - d.totalXp), lv: d.level + 1 }),
    progress
  };
}

function petCard(snap: Snapshot, lang: Lang): Card | null {
  const pet = snap.pet;
  if (!pet) return null;
  const T = ui(lang);
  const d = snap.derived;
  const world = worldName(SPECIES[pet.species].world, T);
  const stageName = stageLabel(T, formCount(pet.species), d.stage);
  const { xpLine, progress } = xpParts(snap, T);
  const pct = Math.round(progress * 100);
  const rows = STATS.map((stat, i) => {
    const value = Math.round(d[stat.key]);
    return (
      `${i ? `<i class="j"></i>` : ""}` +
      `<span class="d ${stat.cls}">${escapeHtml(T.cards.shortStats[stat.key])}<b>${value}</b></span>`
    );
  }).join("");
  const legacyColors = { satiety: "var(--nt-chart-2)", mood: "var(--nt-chart-5)", clean: "var(--nt-chart-1)" };
  const legacyRows = STATS.map((stat) => {
    const value = Math.round(d[stat.key]);
    const color = legacyColors[stat.key];
    return (
      `<div style="display:grid;grid-template-columns:auto minmax(24px,1fr) auto;align-items:center;column-gap:8px;min-width:0">` +
      `<div style="color:var(--nt-text-variant);font-size:11px;line-height:1.3;white-space:nowrap">${escapeHtml(T.home.stats[stat.key])}</div>` +
      `<div style="height:4px;overflow:hidden;border-radius:99px;background:color-mix(in srgb,${color} 18%,transparent)"><i style="display:block;width:${value}%;height:100%;border-radius:inherit;background:${color}"></i></div>` +
      `<b style="color:var(--nt-text);font-size:11px;font-weight:600;line-height:1.3;font-variant-numeric:tabular-nums;white-space:nowrap">${value}</b></div>`
    );
  }).join("");
  // Keep the pre-2.40 pet design for desktop hosts; phone cards keep their care-focused view.
  const desktopPet =
    `<div class="old" style="flex-direction:column;min-width:0;color:var(--nt-text);font-family:var(--nt-font);font-size:13px;line-height:1.35;-webkit-font-smoothing:antialiased">` +
    `<div style="margin:0;font-size:19px;font-weight:650;line-height:1.3;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(pet.name)}</div>` +
    `<div style="display:flex;align-items:center;gap:10px;min-width:0;margin-top:2px">` +
    `<img src="${cardSprite(pet.species, d.stage)}" alt="" width="56" height="56" style="flex:none;width:56px;height:56px;display:block;image-rendering:pixelated;filter:drop-shadow(0 3px 2px color-mix(in srgb,var(--nt-text) 12%,transparent))">` +
    `<div style="display:flex;flex-direction:column;align-items:flex-start;flex:1;min-width:0">` +
    `<span style="color:var(--nt-primary);font-size:20px;font-weight:650;line-height:1.15;letter-spacing:.01em;font-variant-numeric:tabular-nums">Lv.${d.level}</span>` +
    `<span style="margin-top:1px;color:var(--nt-text-variant);font-size:11.5px;line-height:1.35;white-space:nowrap">${escapeHtml(stageName)}</span>` +
    `</div></div>` +
    `<div style="display:flex;flex-direction:column;gap:6px;margin-top:11px">${legacyRows}</div>` +
    `<div style="margin-top:11px">` +
    `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;color:var(--nt-text-variant);font-size:11px;line-height:1.3;white-space:nowrap">` +
    `<span>${escapeHtml(xpLine)}</span><b style="color:var(--nt-text);font-weight:600;font-variant-numeric:tabular-nums">${pct}%</b></div>` +
    `<div style="height:5px;margin-top:5px;overflow:hidden;border-radius:99px;background:color-mix(in srgb,var(--nt-primary) 18%,transparent)"><i style="display:block;width:${pct}%;height:100%;border-radius:inherit;background:var(--nt-primary)"></i></div>` +
    `</div></div>`;
  const html =
    `<div class="w"><div class="x"><div class="a b lang-${lang}">` +
    `<div class="f"><span class="l">${escapeHtml(pet.name)}</span>` +
    `<span class="p">Lv.${d.level}</span></div>` +
    `<div class="m"><div class="q"><i class="y"></i>` +
    `<img class="z" src="${cardSprite(pet.species, d.stage)}" alt="" width="74" height="74"></div></div>` +
    `<div class="h"><div class="i">${rows}</div>` +
    `<div class="n">${escapeHtml(xpLine)}</div></div>` +
    `</div></div>${desktopPet}</div>`;

  return {
    title: clipTitle(`${pet.name} · ${world}`),
    value: `Lv.${d.level}`,
    text: `${stageName}\n${xpLine}`,
    progress,
    html
  };
}

function archiveCard(snap: Snapshot, lang: Lang): Card {
  const T = ui(lang);
  const lit = litCount(snap.met);
  const gold = graduatedCount(snap.dex);
  const total = SPECIES_IDS.length;
  const litLine = fmt(lit === 1 ? T.cards.litOne : T.cards.litMany, { n: lit });
  const goldLine = fmt(gold === 1 ? T.cards.goldOne : T.cards.goldMany, { n: gold });
  return {
    title: T.cards.archiveTitle,
    value: `${lit} / ${total}`,
    text: `${litLine}\n${goldLine}`,
    progress: total > 0 ? lit / total : 0
  };
}

function sameCard(was: Card | null, want: Card | null): boolean {
  if (!was || !want) return was === want;
  return (
    was.title === want.title &&
    was.text === want.text &&
    (was.value ?? "") === (want.value ?? "") &&
    (was.progress ?? -1) === (want.progress ?? -1) &&
    (was.html ?? "") === (want.html ?? "")
  );
}

async function publish(): Promise<void> {
  if (!nt.cards) return;
  const lang = nt.context.language;
  const now = Date.now();
  const read = await readSnapshot(now, lang);
  // Keep whatever is published when the save can't be read; an empty card would be a lie, not a refresh.
  if (!read.ok) return;
  const snap = read.snap;
  const wanted: Record<string, Card | null> = {
    [PET_CARD]: petCard(snap, lang),
    [ARCHIVE_CARD]: archiveCard(snap, lang),
    [RETIRED_CARE_CARD]: null
  };
  // Only send what differs from what is already published: the host counts cards among the 60 writes a minute,
  // and a data event also arrives for our own write.
  const current = new Map((await nt.cards.list()).map((entry) => [entry.name, entry.card]));
  const changed: Record<string, Card | null> = {};
  for (const [name, card] of Object.entries(wanted)) {
    if (!sameCard(current.get(name) ?? null, card)) changed[name] = card;
  }
  if (Object.keys(changed).length) await nt.cards.set(changed);
}

let timer: number | undefined;
let publishTail = Promise.resolve();
let queued = false;

/** Coalesces bursts of changes (one task completion touches several keys) into one publish attempt. */
export function scheduleCards(): void {
  if (timer !== undefined) return;
  timer = window.setTimeout(() => {
    timer = undefined;
    void publishCardsNow();
  }, 300);
}

/** A widget tap or a midnight refresh is waited on by the host, so send the new cards before resolving. */
export function publishCardsNow(): Promise<void> {
  if (timer !== undefined) {
    window.clearTimeout(timer);
    timer = undefined;
  }
  // Callers can share a queued read, but an in-flight snapshot may predate the tap.
  if (!queued) {
    queued = true;
    publishTail = publishTail.then(async () => {
      queued = false;
      try {
        await publish();
      } catch {
        // A failed card update must not block care or later refreshes.
      }
    });
  }
  return publishTail;
}
