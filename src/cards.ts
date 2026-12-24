// Publishes the pal card and the growth card that other plugins, the cards widget and the agent can read.
// Visible frames and the background both call scheduleCards() after anything that may change the save.
import type { Card } from "@nexttodo/plugin";
import { cardSprite } from "./card-sprites";
import { MAX_LEVEL, formCount, graduatedCount, litCount, readSnapshot, threshold, type Snapshot } from "./core";
import { fmt, stageLabel, ui, type Lang, type Ui } from "./i18n";
import { SPECIES, SPECIES_IDS, type World } from "./species";

/** Names other plugins write in <nt-plugin-card name="...">. */
export const PET_CARD = "pet";
export const ARCHIVE_CARD = "archive";

const TITLE_MAX = 20;
const STATS = ["satiety", "mood", "clean"] as const;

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

function petCard(snap: Snapshot, lang: Lang): Card | null {
  const pet = snap.pet;
  if (!pet) return null;
  const T = ui(lang);
  const d = snap.derived;
  const stageName = stageLabel(T, formCount(pet.species), d.stage);
  const title = clipTitle(`${pet.name} · ${worldName(SPECIES[pet.species].world, T)}`);

  let xpLine: string;
  let progress: number;
  if (d.level >= MAX_LEVEL || d.nextThreshold === null) {
    xpLine = T.cards.max;
    progress = 1;
  } else {
    const start = threshold(d.level);
    progress = unit((d.totalXp - start) / (d.nextThreshold - start));
    xpLine = fmt(T.cards.next, { n: Math.max(0, d.nextThreshold - d.totalXp), lv: d.level + 1 });
  }
  const pct = Math.round(progress * 100);

  const rows = STATS.map((key) => {
    const value = Math.round(d[key]);
    return (
      `<div class="pd-s ${key}"><div class="pd-sh">${T.home.stats[key]}</div>` +
      `<div class="pd-bar"><i style="width:${value}%"></i></div><b>${value}</b></div>`
    );
  }).join("");
  const html =
    `<div class="pd">` +
    `<div class="pd-name">${escapeHtml(pet.name)}</div>` +
    `<div class="pd-top"><img class="pd-pet" src="${cardSprite(pet.species, d.stage)}" alt="" width="56" height="56">` +
    `<div class="pd-who"><span class="pd-lv">Lv.${d.level}</span><span class="pd-stage">${escapeHtml(stageName)}</span></div></div>` +
    `<div class="pd-stats">${rows}</div>` +
    `<div class="pd-xp"><div class="pd-xh"><span>${escapeHtml(xpLine)}</span><b>${pct}%</b></div>` +
    `<div class="pd-bar"><i style="width:${pct}%"></i></div></div>` +
    `</div>`;

  return {
    title,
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
  const read = await readSnapshot(Date.now(), lang);
  // Keep whatever is published when the save can't be read; an empty card would be a lie, not a refresh.
  if (!read.ok) return;
  const snap = read.snap;
  const wanted: Record<string, Card | null> = {
    [PET_CARD]: petCard(snap, lang),
    [ARCHIVE_CARD]: archiveCard(snap, lang)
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
let running: Promise<void> | null = null;
let queued = false;

async function publishSoon(): Promise<void> {
  if (running) {
    queued = true;
    return running;
  }
  running = (async () => {
    try {
      await publish();
    } catch {
      // A card is only another view of the save; failing to publish it must not disturb care, tasks or the page.
    }
  })();
  try {
    await running;
  } finally {
    running = null;
    if (queued) {
      queued = false;
      scheduleCards();
    }
  }
}

/** Coalesces bursts of changes (one task completion touches several keys) into one publish attempt. */
export function scheduleCards(): void {
  if (timer !== undefined) return;
  timer = window.setTimeout(() => {
    timer = undefined;
    void publishSoon();
  }, 300);
}
