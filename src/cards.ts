// Publishes the pal, care and growth cards that other plugins, the widgets and the agent can read.
// Visible frames and the background both call scheduleCards() after anything that may change the save.
import type { Card } from "@nexttodo/plugin";
import { cardSprite } from "./card-sprites";
import { MAX_LEVEL, formCount, graduatedCount, litCount, readSnapshot, threshold, type Snapshot } from "./core";
import { fmt, stageLabel, ui, type Lang, type Ui } from "./i18n";
import { SPECIES, SPECIES_IDS, type World } from "./species";

/** Names other plugins write in <nt-plugin-card name="...">. */
export const PET_CARD = "pet";
export const CARE_CARD = "care";
export const ARCHIVE_CARD = "archive";

const TITLE_MAX = 20;
const STATS = [
  { key: "satiety", cls: "pd-sat", action: "feed" },
  { key: "mood", cls: "pd-mood", action: "play" },
  { key: "clean", cls: "pd-clean", action: "clean" }
] as const;

// Keep the paths short; the care card repeats these icons three times in every saved widget.
const ICONS: Record<(typeof STATS)[number]["key"], string> = {
  satiety:
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M4 11.5h16a8 8 0 0 1-16 0Z"></path>` +
    `<path d="M8.5 4.5c0 1.2 1.2 1.5 1.2 2.6M12 3.5c0 1.2 1.2 1.5 1.2 2.6M15.5 4.5c0 1.2 1.2 1.5 1.2 2.6"></path></svg>`,
  mood:
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<circle cx="12" cy="12" r="8.5"></circle>` +
    `<path d="M4.6 9.3c4.8 1.6 9.8 5 12.5 10.2M19.4 9.6c-4.8 1.6-9.4 4.8-12 9.8"></path></svg>`,
  clean:
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M12 3.2c3.6 4.7 5.8 7.1 5.8 10.6a5.8 5.8 0 0 1-11.6 0c0-3.5 2.2-5.9 5.8-10.6Z"></path>` +
    `<path d="M9.6 14c.2 1.5 1.1 2.3 2.5 2.5"></path></svg>`
};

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

function xpParts(snap: Snapshot, T: Ui): { xpLine: string; progress: number; pct: number } {
  const d = snap.derived;
  if (d.level >= MAX_LEVEL || d.nextThreshold === null) return { xpLine: T.cards.max, progress: 1, pct: 100 };
  const start = threshold(d.level);
  const progress = unit((d.totalXp - start) / (d.nextThreshold - start));
  return {
    xpLine: fmt(T.cards.next, { n: Math.max(0, d.nextThreshold - d.totalXp), lv: d.level + 1 }),
    progress,
    pct: Math.round(progress * 100)
  };
}

function statLabel(T: Ui, key: (typeof STATS)[number]["key"]): string {
  // The square card has room for a short English label; the wide one keeps the UI's own name.
  return (
    `<span class="pd-lf">${escapeHtml(T.home.stats[key])}</span>` +
    `<span class="pd-ls">${escapeHtml(T.cards.shortStats[key])}</span>`
  );
}

function xpRow(xpLine: string, pct: number): string {
  return (
    `<div class="pd-xr"><span>${escapeHtml(xpLine)}</span><b>${pct}%</b></div>` +
    `<div class="pd-bar"><i style="width:${pct}%"></i></div>`
  );
}

function petCard(snap: Snapshot, lang: Lang): Card | null {
  const pet = snap.pet;
  if (!pet) return null;
  const T = ui(lang);
  const d = snap.derived;
  const world = worldName(SPECIES[pet.species].world, T);
  const stageName = stageLabel(T, formCount(pet.species), d.stage);
  const { xpLine, progress, pct } = xpParts(snap, T);
  const rows = STATS.map((stat) => {
    const value = Math.round(d[stat.key]);
    return `<span class="pd-stat ${stat.cls}"><i></i>${statLabel(T, stat.key)}<b>${value}</b></span>`;
  }).join("");
  const html =
    `<div class="pd pdp">` +
    `<div class="pd-art"><i class="pd-floor"></i>` +
    `<img class="pd-pet" src="${cardSprite(pet.species, d.stage)}" alt="" width="84" height="84"></div>` +
    `<div class="pd-head"><span class="pd-name">${escapeHtml(pet.name)}</span>` +
    `<span class="pd-meta"><b class="pd-lv">Lv.${d.level}</b>` +
    `<span class="pd-form">· ${escapeHtml(stageName)}</span></span></div>` +
    `<div class="pd-sub">${escapeHtml(world)} · ${escapeHtml(stageName)}</div>` +
    `<div class="pd-stats">${rows}</div>` +
    `<div class="pd-xp">${xpRow(xpLine, pct)}</div>` +
    `</div>`;

  return {
    title: clipTitle(`${pet.name} · ${world}`),
    value: `Lv.${d.level}`,
    text: `${stageName}\n${xpLine}`,
    progress,
    html
  };
}

function careCard(snap: Snapshot, lang: Lang): Card | null {
  const pet = snap.pet;
  if (!pet) return null;
  const T = ui(lang);
  const d = snap.derived;
  const world = worldName(SPECIES[pet.species].world, T);
  const stageName = stageLabel(T, formCount(pet.species), d.stage);
  const values = STATS.map((stat) => Math.round(d[stat.key]));
  let lowest = 0;
  for (let i = 1; i < STATS.length; i++) {
    if (values[i] < values[lowest]) lowest = i;
  }
  const needCare = STATS[lowest];
  const hint = `<span class="pd-hint ${needCare.cls}"><i></i>` +
    `${escapeHtml(fmt(T.cards.careHint, { stat: T.cards.shortStats[needCare.key] }))}</span>`;
  // Taps land in the background: data-action names the same care action the page and the agent use.
  const actions = STATS.map((stat, i) => {
    const label = escapeHtml(T.panel[stat.action]);
    const note = i === lowest ? ` · ${escapeHtml(T.cards.needCare)}` : "";
    return (
      `<span class="pd-act ${stat.cls}${i === lowest ? " pd-pri" : ""}" data-action="${stat.action}" ` +
      `aria-label="${label} ${values[i]}${note}">` +
      `${ICONS[stat.key]}<span class="pd-num">${values[i]}</span><span class="pd-lab">${label}</span></span>`
    );
  }).join("");
  const html =
    `<div class="pd pdc">` +
    `<div class="pd-head"><span class="pd-name">${escapeHtml(pet.name)}</span>` +
    `<b class="pd-lv">Lv.${d.level}</b>${hint}</div>` +
    `<div class="pd-art"><i class="pd-floor"></i>` +
    `<img class="pd-pet" src="${cardSprite(pet.species, d.stage)}" alt="" width="84" height="84"></div>` +
    `<div class="pd-actions">${actions}</div>` +
    `</div>`;

  return {
    title: clipTitle(`${T.cards.careTitle} · ${pet.name}`),
    value: `Lv.${d.level}`,
    text: `${world} · ${stageName}\n${STATS.map((stat, i) => `${T.home.stats[stat.key]} ${values[i]}`).join(" · ")}`,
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
    [CARE_CARD]: careCard(snap, lang),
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

/** A widget tap or a midnight refresh is waited on by the host, so send the new cards before resolving. */
export async function publishCardsNow(): Promise<void> {
  await publishSoon();
}
