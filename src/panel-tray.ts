// The desktop tray panel: a small portrait, three 5-segment stats and one quick care button.
import "./panel.css";
import "./cartridge.css";
import { MAX, MIN, STAT_KEYS, dayStr, performCare, readSnapshot, settleOnOpen, settledStats, statTier, type CareAction, type DayCare, type Pet, type Snapshot } from "./core";
import { scheduleCards } from "./cards";
import { fmt, ui, type Lang } from "./i18n";
import { actionLine, patLine, quickAction, statusSentence } from "./panel-kit";
import { SPECIES } from "./species";
import { drawPortrait, preloadSprites } from "./sprites";

const card = document.querySelector<HTMLElement>("#card")!;
const petBtn = document.querySelector<HTMLButtonElement>("#pet")!;
const portrait = document.querySelector<HTMLCanvasElement>("#portrait")!;
const nameEl = document.querySelector<HTMLElement>("#ptName")!;
const lvEl = document.querySelector<HTMLElement>("#ptLv")!;
const lineEl = document.querySelector<HTMLElement>("#ptLine")!;
const quickBtn = document.querySelector<HTMLElement>("#quick")!;
const offline = document.querySelector<HTMLElement>("#offline")!;
const offlineText = document.querySelector<HTMLElement>("#offlineText")!;
const offlineRetry = document.querySelector<HTMLElement>("#offlineRetry")!;
const rows = STAT_KEYS.map((k) => ({
  k,
  stat: document.querySelector<HTMLElement>(`.pt-stat[data-stat="${k}"]`)!,
  seg: document.querySelector<HTMLElement>(`[data-seg="${k}"]`)!,
  word: document.querySelector<HTMLElement>(`[data-word="${k}"]`)!
}));

// Real-device WebKit needs the prefixed appearance (the bundler strips it from CSS);
// this string survives bundling, so the hand-drawn portrait button keeps no native skin.
const appearanceShim = document.createElement("style");
appearanceShim.textContent = ".pt-pet{ -webkit-appearance: none; }";
document.head.appendChild(appearanceShim);

const lang = (): Lang => nt.context.language;
const nowMs = () => performance.now();

let snap: Snapshot | null = null;
let knownDay = "";
let pet: Pet | null = null;
let level = 1;
let stage: 1 | 2 | 3 = 1;
let stats = { satiety: 70, mood: 80, clean: 80 };
let cooldown: Record<CareAction, number> = { feed: 0, play: 0, clean: 0 };
let today: DayCare = { feed: 0, play: 0, clean: 0 };
let override: { text: string; until: number } | null = null;
let drawnKey = "";
let busy = false;
let restoreTimer = 0;
let unavailable = false;
let retrying = false;

function apply(next: Snapshot) {
  snap = next;
  knownDay = dayStr(Date.now());
  pet = next.pet;
  level = next.derived.level;
  stage = next.derived.stage;
  stats = { satiety: next.derived.satiety, mood: next.derived.mood, clean: next.derived.clean };
  cooldown = { ...next.state.cooldown };
  today = { ...next.derived.today };
}

function setSegs(container: HTMLElement, on: number) {
  if (container.children.length !== 5) container.replaceChildren(...Array.from({ length: 5 }, () => document.createElement("i")));
  for (let i = 0; i < 5; i++) container.children[i].classList.toggle("on", i < on);
}

function render() {
  document.documentElement.lang = lang();
  const T = ui(lang());
  offline.hidden = !unavailable;
  offlineText.textContent = T.storage.panel;
  offlineRetry.toggleAttribute("disabled", retrying);
  offlineRetry.textContent = retrying ? T.storage.retrying : T.storage.retry;
  if (!pet || unavailable) {
    card.hidden = true;
    return;
  }
  card.hidden = false;
  const sp = pet.species;
  const key = `${sp}:${stage}`;
  if (key !== drawnKey) {
    drawnKey = key;
    drawPortrait(portrait, sp, stage, { expr: "normal" });
  }
  nameEl.textContent = pet.name;
  lvEl.textContent = fmt(T.home.level, { lv: level });
  const now = nowMs();
  if (override && now < override.until) lineEl.textContent = override.text;
  else {
    override = null;
    lineEl.textContent = statusSentence(sp, lang(), stats);
  }

  for (const row of rows) {
    const v = stats[row.k];
    const tier = statTier(v);
    const filled = Math.round(((Math.max(MIN, Math.min(MAX, v)) - MIN) / (MAX - MIN)) * 5);
    // Five blocks over 20–100: full at 100, empty at 20 (the floor), so low never looks like zero care.
    setSegs(row.seg, Math.max(1, filled));
    row.stat.classList.toggle("low", tier === 2);
    const nameEl = row.stat.querySelector<HTMLElement>(".pt-sname");
    if (nameEl) nameEl.textContent = T.home.stats[row.k];
    row.word.textContent = T.home.words[row.k][tier];
  }

  const action = quickAction(cooldown, today, stats, Date.now());
  petBtn.setAttribute("aria-label", `${T.panel.pat} · ${pet.name}`);
  petBtn.title = T.panel.pat;
  if (!action) {
    quickBtn.hidden = true;
    quickBtn.dataset.action = "";
  } else {
    quickBtn.hidden = false;
    quickBtn.dataset.action = action;
    quickBtn.textContent = T.panel[action];
    quickBtn.toggleAttribute("disabled", busy);
  }
}

async function load(first: boolean) {
  if (first) await preloadSprites();
  try {
    // settleOnOpen also folds in any tasks completed since the last visit (+3 mood each),
    // so opening the panel never swallows that mood bonus.
    const result = await settleOnOpen(Date.now(), lang());
    if (!result.ok) {
      unavailable = true;
      render();
      scheduleCards();
      return;
    }
    unavailable = false;
    apply(result.snap);
  } catch {
    unavailable = true;
  }
  render();
  scheduleCards();
}

petBtn.addEventListener("click", () => {
  if (!pet || unavailable) return;
  const lines = SPECIES[pet.species].lines[lang()];
  override = { text: patLine(pet.species, lang()) || lines.pat[0], until: nowMs() + 2200 };
  render();
  window.clearTimeout(restoreTimer);
  restoreTimer = window.setTimeout(render, 2260);
});

quickBtn.addEventListener("click", () => {
  const action = quickBtn.dataset.action as CareAction | "";
  if (!action || busy || !pet || unavailable) return;
  busy = true;
  quickBtn.setAttribute("disabled", "");
  void (async () => {
    try {
      const res = await performCare(action, Date.now(), { lang: lang() });
      if (!res.ok && res.reason === "storage_unavailable") {
        unavailable = true;
      } else {
        const now = Date.now();
        const read = await readSnapshot(now, lang());
        if (!read.ok) {
          unavailable = true;
        } else {
          apply(read.snap);
          scheduleCards();
          if (res.ok && pet) {
            override = { text: actionLine(pet.species, lang(), action), until: nowMs() + 2400 };
            window.clearTimeout(restoreTimer);
            restoreTimer = window.setTimeout(render, 2460);
          }
        }
      }
    } catch {
      unavailable = true;
      /* ignore; next open settles again */
    }
    busy = false;
    render();
  })();
});

// Time moves the stats and expires cooldowns: recompute from the last snapshot once a minute,
// no storage read. Data changes arrive as events; a new day re-reads that day's care counts.
function refreshClock() {
  if (!snap || !pet || unavailable) return;
  const now = Date.now();
  if (dayStr(now) !== knownDay) {
    void load(false);
    return;
  }
  const settled = settledStats(snap.state, now);
  stats = { satiety: settled.satiety, mood: settled.mood, clean: settled.clean };
  render();
}

nt.on("data", () => void load(false));
offlineRetry.addEventListener("click", () => {
  if (retrying) return;
  retrying = true;
  render();
  void load(false).finally(() => {
    retrying = false;
    render();
  });
});
nt.on("context", () => {
  override = null;
  render();
  scheduleCards();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) void load(false);
});
window.setInterval(() => {
  if (!document.hidden) refreshClock();
}, 60_000);
void load(true);
