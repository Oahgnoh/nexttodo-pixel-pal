// 口袋小屋 · Pocket Den — main page: hatching, the stage and its interactions, care, growth archive.
import "./style.css";
import "./cartridge.css";
import "./hatch.css";
import {
  CARE,
  CARE_ACTIONS,
  CARE_XP,
  DEFAULT_SETTINGS,
  MAX_LEVEL,
  MET_LEVEL,
  STAT_KEYS,
  TASK_XP,
  claimTaskMood,
  archiveGraduation,
  careAvailability,
  cleanName,
  clamp,
  companionName,
  dayPart,
  dayStr,
  evolutionLevels,
  formCount,
  graduatedCount,
  hatchPet,
  isGraduated,
  isMet,
  isNight,
  litCount,
  markGraduated,
  markMet,
  nextEvolution,
  performCare,
  readSnapshot,
  saveSettings,
  settleOnOpen,
  settledStats,
  statTier,
  stageLevel,
  StorageUnavailableError,
  threshold,
  updatePet,
  type CareAction,
  type CareOutcome,
  type DayCare,
  type DayPart,
  type OpenResult,
  type Pet,
  type PetArchive,
  type Settings,
  type Snapshot
} from "./core";
import { scheduleCards } from "./cards";
import { fmt, stageLabel, ui, type Lang } from "./i18n";
import { buildJourney } from "./journey";
import { cancelTodayReminder, syncReminders } from "./reminders";
import { playSound, setSoundEnabled, unlockAudio } from "./sound";
import { SPECIES, SPECIES_IDS, WORLD_COVERS, WORLDS, speciesIdsForWorld, speciesName, type Species, type World } from "./species";
import {
  STAGE_N,
  drawBackdrop,
  drawCreature,
  drawCreatureSil,
  drawPortrait,
  drawShadow,
  preloadSprites,
  type Expr,
  type Stage
} from "./sprites";

// Vite strips the `-webkit-` prefix from `appearance` at build time (its target list
// is safari16.4+ where the unprefixed property is enough), but real-device WebKit
// still needs the prefix or the system skin leaks through. Buttons, tabs, fields
// and checkboxes are now NextTodo's own components (v1.13.0); only the hand-drawn
// world-pack picker card is a plain <button> that still needs the prefix.
const webkitShim = document.createElement("style");
webkitShim.textContent = ".h-world,.h-card,.care,.codexItem{ -webkit-appearance: none; }";
document.head.appendChild(webkitShim);

const $ = <T extends HTMLElement>(sel: string): T => document.querySelector<T>(sel)!;
const setText = (node: HTMLElement, text: string) => {
  if (node.textContent !== text) node.textContent = text;
};
const setHidden = (node: HTMLElement, hidden: boolean) => {
  if (node.hidden !== hidden) node.hidden = hidden;
};

let lang: Lang = nt.context.language;
document.documentElement.lang = lang;
let T = ui(lang);
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let reduceMotion = reduceQuery.matches;
reduceQuery.addEventListener("change", () => {
  reduceMotion = reduceQuery.matches;
});

/* ---------------------------------------------------------------- elements */

const viewHatch = $("#viewHatch");
const viewHome = $("#viewHome");
const viewArchive = $("#viewArchive");
const storageNotice = $("#storageNotice");
const storageTitle = $("#storageTitle");
const storageBody = $("#storageBody");
const storageRetry = $<HTMLButtonElement>("#storageRetry");
const hatchBrandName = $("#hatchBrandName");
const hatchBrandTag = $("#hatchBrandTag");
const hatchTitle = $("#hatchTitle");
const hatchSub = $("#hatchSub");
const worldOpen = $<HTMLButtonElement>("#worldOpen");
const worldCover = $("#worldCover");
const worldNameEl = $("#worldName");
const worldCount = $("#worldCount");
const worldDesc = $("#worldDesc");
const worldSwitchLabel = $("#worldSwitchLabel");
const pickLabel = $("#pickLabel");
const pickCountEl = $("#pickCount");
const petGrid = $("#petGrid");
const pdArt = $("#pdArt");
const pdImg = $<HTMLImageElement>("#pdImg");
const pdEn = $("#pdEn");
const pdKind = $("#pdKind");
const pdKindText = $("#pdKindText");
const pdIntro = $("#pdIntro");
const hatchPetFoot = $("#hatchPetFoot");
const hatchLegal = $("#hatchLegal");
const nameInput = $<HTMLInputElement>("#nameInput");
const nameErr = $("#nameErr");
const hatchBtn = $<HTMLButtonElement>("#hatchBtn");
const hatchLabel = $("#hatchLabel");
const sheetLayer = $("#sheetLayer");
const sheetScrim = $("#sheetScrim");
const worldSheet = $<HTMLElement>("#worldSheet");
const sheetGrab = $("#sheetGrab");
const sheetScroll = $("#sheetScroll");
const sheetTitle = $("#sheetTitle");
const sheetList = $("#sheetList");

const stage = $<HTMLCanvasElement>("#stage");
const ctx = stage.getContext("2d")!;
const bubbleEl = $("#bubble");
const floatsEl = $("#floats");
const srStatus = $("#srStatus");
const titleEl = $("#title");
const levelChip = $("#levelChip");
const xpBar = $("#xpBar");
const xpValue = $("#xpValue");
const xpHint = $("#xpHint");
const caresEl = $("#cares");
const openArchive = $<HTMLButtonElement>("#openArchive");
const archiveLabel = $("#archiveLabel");

// Handheld-cartridge skin: section captions and dex meter.
const statusTitle = $("#statusTitle");
const dexProgressFill = $("#dexProgressFill");
const dexProgressPct = $("#dexProgressPct");
const dexGoldLabel = $("#dexGoldLabel");
const dexAward = $("#dexAward");
const dexAwardTitle = $("#dexAwardTitle");
const dexAwardNote = $("#dexAwardNote");

const archBig = $<HTMLCanvasElement>("#archBig");
const archName = $("#archName");
const archLevel = $("#archLevel");
const dexEl = $("#dex");
const dexLabel = $("#dexLabel");
const codexWorlds = $("#codexWorlds");
const codexLabel = $("#codexLabel");
const gradOverlay = $("#gradOverlay");
const gradArt = $<HTMLCanvasElement>("#gradArt");
const gradTitle = $("#gradTitle");
const gradDesc = $("#gradDesc");
const gradDex = $("#gradDex");
const gradMedalText = $("#gradMedalText");
const gradLitLabel = $("#gradLitLabel");
const gradGoldLabel = $("#gradGoldLabel");
const gradUnmetLabel = $("#gradUnmetLabel");
const gradLitCount = $("#gradLitCount");
const gradGoldCount = $("#gradGoldCount");
const gradUnmetCount = $("#gradUnmetCount");
const gradNext = $<HTMLButtonElement>("#gradNext");
const gradStay = $<HTMLButtonElement>("#gradStay");
const factEls = {
  days: [$("#factDaysL"), $("#factDays")] as const,
  done: [$("#factDoneL"), $("#factDone")] as const,
  care: [$("#factCareL"), $("#factCare")] as const
};
const archEvo = $("#archEvo");
const archTabs = $<HTMLElement & { value: string }>("#archTabs");
const archScroll = $("#archScroll");
const tabCurrent = $<HTMLElement>("#tabCurrent");
const tabDex = $<HTMLElement>("#tabDex");
const tabHistory = $<HTMLElement>("#tabHistory");
const paneCurrent = $("#paneCurrent");
const paneDex = $("#paneDex");
const paneHistory = $("#paneHistory");
const historyLabel = $("#historyLabel");
const historyHint = $("#historyHint");
const historyList = $("#historyList");
const journeyTitle = $("#journeyTitle");
const journeyList = $("#journeyList");
const newPalBtn = $<HTMLButtonElement>("#newPalBtn");
const newPalHint = $("#newPalHint");
const confirmOverlay = $("#newPalOverlay");
const confirmTitle = $("#confirmTitle");
const confirmDesc = $("#confirmDesc");
const confirmList = $("#confirmList");
const confirmAck = $<HTMLInputElement>("#confirmAck");
const confirmAckLabel = $("#confirmAckLabel");
const confirmCancel = $<HTMLButtonElement>("#confirmCancel");
const confirmGo = $<HTMLButtonElement>("#confirmGo");
const dexOverlay = $("#dexOverlay");
const dexModalTitle = $("#dexModalTitle");
const dexModalDesc = $("#dexModalDesc");
const dexStages = $("#dexStages");
const dexClose = $<HTMLButtonElement>("#dexClose");

/* ------------------------------------------------------------------ state */

type PartType = "heart" | "star" | "spark" | "dust" | "bubble" | "confetti";
interface Part {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  t: number;
  type: PartType;
}
type AnimType = "feed" | "play" | "clean" | "task" | "evolve";
interface Anim {
  type: AnimType;
  t0: number;
  dur: number;
  hit: number;
  fired: boolean;
  stage?: Stage;
  count?: number;
  gain?: number;
  offline?: boolean;
}
type IdleType = "look" | "yawn" | "hop" | "stretch";

const S = {
  view: "hatch" as "hatch" | "home" | "archive",
  ready: false,
  pet: null as Pet | null,
  settings: { ...DEFAULT_SETTINGS } as Settings,
  dex: {} as Record<string, number>,
  met: {} as Record<string, number>,
  archive: [] as PetArchive,
  totalXp: 0,
  level: 1,
  stage: 1 as Stage,
  petXp: 0,
  careXp: 0,
  careTotal: 0,
  completedCount: 0,
  baseCompletions: 0,
  days: 0,
  statSource: null as { state: Snapshot["state"]; pending: number } | null,
  satiety: 70,
  mood: 80,
  clean: 80,
  cooldown: { feed: 0, play: 0, clean: 0 } as Record<CareAction, number>,
  today: { feed: 0, play: 0, clean: 0 } as DayCare,
  todayStr: dayStr(Date.now()),
  anim: null as Anim | null,
  expr: "normal" as Expr,
  exprUntil: 0,
  hopUntil: 0,
  dizzyUntil: 0,
  patTimes: [] as number[],
  petX: 80,
  lift: 0,
  dragging: false,
  drag: null as null | { id: number; sx: number; sy: number; px: number; lift: number; moved: boolean },
  dropAt: 0,
  parts: [] as Part[],
  bubbleUntil: 0,
  lastLine: "",
  /** In-memory only: the day part whose ambient line has already been said this session (never saved). */
  timeGreetedPart: "" as DayPart | "",
  nextIdleAt: 0,
  idle: null as null | { type: IdleType; t0: number },
  evolveQueue: [] as Stage[],
  pendingLevel: 0,
  lastLevel: 1,
  pendingDone: 0,
  pendingOffline: false,
  doneTimer: 0,
  hatchSpecies: null as Species | null,
  nameTouched: false,
  hatching: false,
  caring: false,
  finishing: false,
  gradSpecies: null as Species | null,
  pendingGrad: null as Species | null,
  dexModalSpecies: null as Species | null,
  dexModalDay: "",
  dexModalDate: "",
  archTab: "current" as "current" | "dex" | "history",
  /** Storage can't be read right now: every view is hidden and a retry notice takes their place. */
  storageDown: false,
  retrying: false
};

const nowMs = () => performance.now();

function pick<T>(arr: T[], last: T | string): T {
  if (!arr.length) return "" as T;
  if (arr.length === 1) return arr[0];
  let out = arr[Math.floor(Math.random() * arr.length)];
  let guard = 0;
  while (out === last && guard++ < 8) out = arr[Math.floor(Math.random() * arr.length)];
  return out;
}

function toast(text: string) {
  try {
    void Promise.resolve(nt.ui.toast(text)).catch(() => undefined);
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------- snapshot */

function applySnapshot(snap: Snapshot, now: number) {
  if (S.pet && S.pet.hatchedAt !== snap.pet?.hatchedAt) {
    S.anim = null;
    S.evolveQueue = [];
    S.pendingGrad = null;
    S.pendingLevel = S.pendingDone = 0;
    S.pendingOffline = false;
    S.lastLevel = snap.derived.level;
    if (!gradOverlay.hidden) hideGraduationModal();
  }
  S.pet = snap.pet;
  S.settings = snap.settings;
  S.dex = { ...snap.dex };
  S.met = { ...snap.met };
  S.archive = [...snap.archive];
  const d = snap.derived;
  S.totalXp = d.totalXp;
  S.level = d.level;
  S.stage = d.stage;
  S.petXp = d.petXp;
  S.careXp = d.careXp;
  S.careTotal = d.careTotal;
  S.completedCount = d.completedCount;
  S.baseCompletions = d.baseCompletions;
  S.days = d.days;
  S.statSource = { state: snap.state, pending: d.pendingTasks };
  S.satiety = d.satiety;
  S.mood = d.mood;
  S.clean = d.clean;
  S.cooldown = { ...snap.state.cooldown };
  S.today = { ...d.today };
  S.todayStr = dayStr(now);
  setSoundEnabled(snap.settings.soundOn);
  // Any snapshot can be the first one to see Lv.5 (live care, task completion, an external
  // change or an old save). Record the ordinary light once, without waiting for graduation.
  if (snap.pet && d.level >= MET_LEVEL && !isMet(S.met, snap.pet.species)) {
    const hatchedAt = snap.pet.hatchedAt;
    void markMet(snap.pet.species).then((m) => {
      if (S.pet?.hatchedAt !== hatchedAt) return;
      S.met = m.met;
      if (S.view === "archive") void renderArchive();
    }).catch(() => undefined);
  }
}

function resetToHatch(snap: Snapshot | null, now: number) {
  if (S.doneTimer) {
    window.clearTimeout(S.doneTimer);
    S.doneTimer = 0;
  }
  if (backOff) {
    const off = backOff;
    backOff = null;
    try {
      off();
    } catch {
      /* ignore */
    }
  }
  dropModalBack();
  setHidden(confirmOverlay, true);
  setHidden(gradOverlay, true);
  setHidden(dexOverlay, true);
  S.dexModalSpecies = null;
  S.dexModalDay = "";
  S.dexModalDate = "";
  S.anim = null;
  S.evolveQueue = [];
  S.pendingLevel = 0;
  S.pendingDone = 0;
  S.pendingOffline = false;
  S.pendingGrad = null;
  S.gradSpecies = null;
  S.expr = "normal";
  S.exprUntil = 0;
  S.hopUntil = 0;
  S.dizzyUntil = 0;
  S.patTimes = [];
  S.lift = 0;
  S.dragging = false;
  S.drag = null;
  S.parts = [];
  S.hatching = false;
  S.caring = false;
  S.finishing = false;
  S.idle = null;
  if (snap) applySnapshot(snap, now);
  S.lastLevel = 1;
  S.lastLine = "";
  S.timeGreetedPart = "";
  S.hatchSpecies = null;
  S.nameTouched = false;
  showHatch();
}

function queueUnseenEvolutions() {
  const pet = S.pet;
  if (!pet || S.stage <= pet.seenStage) return;
  for (let st = pet.seenStage + 1; st <= S.stage; st++) {
    if (st >= 2 && !S.evolveQueue.includes(st as Stage)) S.evolveQueue.push(st as Stage);
  }
  S.evolveQueue.sort();
}

/** Storage couldn't be read: hide every view (they would be stale or empty) and say why. */
function enterStorageDown() {
  if (!S.storageDown) {
    S.anim = null;
    S.evolveQueue = [];
    S.pendingDone = 0;
    S.pendingOffline = false;
    S.pendingLevel = 0;
    S.pendingGrad = null;
    S.gradSpecies = null;
    S.dexModalSpecies = null;
    S.hatching = false;
    S.caring = false;
    S.finishing = false;
    if (S.doneTimer) {
      window.clearTimeout(S.doneTimer);
      S.doneTimer = 0;
    }
    stopLoop();
    closeWorldSheet(false);
    dropModalBack();
    setHidden(confirmOverlay, true);
    setHidden(gradOverlay, true);
    setHidden(dexOverlay, true);
    setHidden(viewHatch, true);
    setHidden(viewHome, true);
    setHidden(viewArchive, true);
    if (S.hatchSpecies) refreshHatchSelection();
  }
  S.storageDown = true;
  S.ready = true;
  T = ui(lang);
  storageTitle.textContent = T.storage.title;
  storageBody.textContent = T.storage.body;
  storageRetry.textContent = S.retrying ? T.storage.retrying : T.storage.retry;
  storageRetry.toggleAttribute("disabled", S.retrying);
  setHidden(storageNotice, false);
  if (!storageNotice.contains(document.activeElement)) {
    // The notice can appear before the host upgrades nt-button, so keep focus working in plain HTML too.
    if (!storageRetry.hasAttribute("tabindex")) storageRetry.setAttribute("tabindex", "-1");
    storageRetry.focus({ preventScroll: true });
  }
}

function leaveStorageDown() {
  S.storageDown = false;
  storageRetry.toggleAttribute("disabled", false);
  setHidden(storageNotice, true);
}

/** A retry runs a full settle: it is the only path that can also finish a hatch or a missed day. */
async function retryFromStorageDown() {
  if (S.retrying) return;
  S.retrying = true;
  if (S.storageDown) {
    T = ui(lang);
    storageRetry.toggleAttribute("disabled", true);
    storageRetry.textContent = T.storage.retrying;
  }
  try {
    await boot();
  } finally {
    S.retrying = false;
    if (S.storageDown) {
      storageRetry.toggleAttribute("disabled", false);
      storageRetry.textContent = ui(lang).storage.retry;
    }
  }
}

async function reloadReadOnly(resuming = false) {
  if (!S.ready && !S.pet) return;
  if (S.storageDown) {
    await retryFromStorageDown();
    return;
  }
  const now = Date.now();
  const read = await readSnapshot(now, lang);
  if (!read.ok) {
    enterStorageDown();
    return;
  }
  const snap = read.snap;
  if (!snap.pet) {
    // Started over from the settings page: jump straight back to hatching.
    if (S.pet || S.view !== "hatch") {
      resetToHatch(snap, now);
      return;
    }
    // Still on the hatch page: a world switch in the settings page swaps the cards in place.
    const worldChanged = snap.settings.world !== S.settings.world;
    applySnapshot(snap, now);
    if (worldChanged) {
      S.hatchSpecies = null;
      S.nameTouched = false;
      renderHatch();
    }
    return;
  }
  if (!S.pet) {
    applySnapshot(snap, now);
    S.lastLevel = S.level;
    showHome();
    return;
  }
  applySnapshot(snap, now);
  const pet = S.pet;
  // While the chooser is up the previous companion is still stored; its evolutions must not queue.
  if (pet && S.view !== "hatch") {
    queueUnseenEvolutions();
    // An external change (another page, the agent, or tasks finished while hidden) may have
    // brought this companion to max level. Record and celebrate it the same as a live level-up.
    if (S.level >= MAX_LEVEL && (!isGraduated(S.dex, pet.species) || !S.archive.some((e) => e.id === pet.hatchedAt))) {
      void onGraduated(pet.species);
    }
  }
  if (S.view === "archive") void renderArchive();
  if (S.view === "home") {
    updateHUD(nowMs());
    if (resuming) resumeRoom();
    if (S.pet && !S.anim && S.evolveQueue.length) startEvolution();
  }
}

/* --------------------------------------------------------------- bubbles */

function say(text: string, ms = 2500) {
  if (!text) return;
  S.lastLine = text;
  bubbleEl.textContent = text;
  setHidden(bubbleEl, false);
  S.bubbleUntil = nowMs() + ms;
  srStatus.textContent = text;
}

function floatText(text: string, lx: number, ly: number) {
  const span = document.createElement("span");
  span.className = "float";
  span.textContent = text;
  span.style.left = `${(lx / 160) * 100}%`;
  span.style.top = `${(ly / 100) * 100}%`;
  floatsEl.appendChild(span);
  window.setTimeout(() => span.remove(), 1150);
}

function addParts(x: number, y: number, type: PartType, n: number) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    S.parts.push({
      x: x + (Math.random() * 14 - 7),
      y: y + (Math.random() * 6 - 3),
      vx: (Math.random() - 0.5) * 0.018,
      vy: -(0.018 + Math.random() * 0.02),
      life: 0,
      max: 650 + Math.random() * 350,
      t: -1,
      type
    });
  }
}

function drawParts(c: CanvasRenderingContext2D, now: number) {
  for (let i = S.parts.length - 1; i >= 0; i--) {
    const p = S.parts[i];
    if (p.t < 0) p.t = now;
    const dt = Math.min(60, now - p.t);
    p.t = now;
    p.life += dt;
    if (p.life >= p.max) {
      S.parts.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    if (p.type === "heart") {
      c.fillStyle = "#EE6F8C";
      c.fillRect(x - 1, y - 1, 1, 1);
      c.fillRect(x + 1, y - 1, 1, 1);
      c.fillRect(x - 2, y, 5, 1);
      c.fillRect(x - 1, y + 1, 3, 1);
      c.fillRect(x, y + 2, 1, 1);
    } else if (p.type === "star" || p.type === "spark") {
      c.fillStyle = p.type === "star" ? "#F6C445" : "#FFF4B8";
      c.fillRect(x, y - 2, 1, 5);
      c.fillRect(x - 2, y, 5, 1);
    } else if (p.type === "dust") {
      c.fillStyle = "rgba(120,104,78,.55)";
      c.fillRect(x, y, 2, 1);
    } else if (p.type === "bubble") {
      c.fillStyle = "rgba(255,255,255,.75)";
      c.fillRect(x, y, 4, 1);
      c.fillRect(x, y + 3, 4, 1);
      c.fillRect(x - 1, y + 1, 1, 2);
      c.fillRect(x + 4, y + 1, 1, 2);
    } else if (p.type === "confetti") {
      c.fillStyle = ["#F6C445", "#EE6F8C", "#7DC46B", "#7FC3EA"][i % 4];
      c.fillRect(x, y, 2, 1);
      c.fillRect(x + 1, y + 1, 2, 1);
    }
  }
}

/* ------------------------------------------------------- care icon glyphs */

function drawCareIcon(canvas: HTMLCanvasElement, action: CareAction) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const R = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  c.clearRect(0, 0, 16, 16);
  if (action === "feed") {
    // moss dumpling
    R(6, 3, 4, 1, "#3E5B33");
    R(5, 4, 6, 1, "#3E5B33");
    R(4, 5, 8, 1, "#3E5B33");
    R(4, 6, 8, 5, "#3E5B33");
    R(3, 7, 10, 2, "#5E9B4A");
    R(4, 5, 8, 5, "#9EDB7A");
    R(5, 6, 2, 1, "#D8F2BC");
    R(7, 3, 2, 2, "#5E9B4A");
    R(9, 4, 2, 1, "#7DC46B");
    R(4, 10, 8, 1, "#4E8340");
  } else if (action === "play") {
    R(5, 4, 6, 1, "#3A3227");
    R(4, 5, 8, 1, "#3A3227");
    R(3, 6, 10, 4, "#3A3227");
    R(4, 10, 8, 1, "#3A3227");
    R(5, 11, 6, 1, "#3A3227");
    R(4, 6, 8, 4, "#FFF6E2");
    R(5, 5, 6, 1, "#FFF6E2");
    R(5, 10, 6, 1, "#FFF6E2");
    R(5, 6, 3, 2, "#3C86C6");
    R(5, 8, 2, 2, "#3C86C6");
    R(9, 8, 3, 2, "#E0708F");
  } else {
    // bubbles
    const ring = (cx: number, cy: number, r: number, col: string) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const dx = x + 0.5 - cx;
          const dy = y + 0.5 - cy;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d <= r && d > r - 1.1) R(x, y, 1, 1, col);
        }
    };
    ring(6.5, 9, 4.5, "#4F93C5");
    ring(6.5, 9, 4.5, "#BFE9FA");
    R(4, 6, 2, 1, "#FFFFFF");
    ring(12, 4.5, 2.6, "#4F93C5");
    R(13, 3, 1, 1, "#FFFFFF");
    R(3, 13, 2, 1, "#7FC3EA");
  }
}

/* ---------------------------------------------------------- stage drawing */

function currentNight(): boolean {
  return isNight(Date.now());
}

function drawStage(c: CanvasRenderingContext2D, now: number) {
  const part = dayPart(Date.now());
  const night = part === "night";
  const pet = S.pet;
  const stageNo: Stage = S.stage;
  const N = STAGE_N[stageNo];
  const frame = Math.floor(now / 420) % 2;
  const sp: Species = pet ? pet.species : "sprout";

  // Walking back to the mat after being put down.
  if (!S.dragging && S.petX !== 80 && now > S.dropAt + 260) {
    S.petX += (80 - S.petX) * 0.12;
    if (Math.abs(S.petX - 80) < 0.4) S.petX = 80;
  }

  drawBackdrop(c, part, reduceMotion ? 0 : now, pet && S.stage === formCount(pet.species) ? pet.species : null, pet ? SPECIES[pet.species].world : null);

  const a = S.anim;
  const e = a ? now - a.t0 : 0;
  let expr: Expr = "normal";
  let jump = 0;
  const lift = S.lift;

  if (a && a.type === "evolve") {
    expr = "normal";
  } else if (a && a.type === "feed") {
    expr = e < 450 ? "normal" : e < 1450 ? "eat" : "happy";
    jump = e > 1450 && e < 1750 ? 2 : 0;
  } else if (a && a.type === "play") {
    expr = "happy";
    jump = e < 1500 ? Math.round(Math.abs(Math.sin(e / 170)) * 7) : 0;
  } else if (a && a.type === "clean") {
    expr = e < 380 ? "surprised" : "happy";
    jump = e > 1450 && e < 1700 ? 3 : 0;
  } else if (a && a.type === "task") {
    expr = "happy";
    jump = e > 0 && e < 280 ? 4 : 0;
  } else if (S.dragging) {
    expr = "surprised";
  } else if (now < S.dizzyUntil) {
    expr = "dizzy";
  } else if (S.idle && now - S.idle.t0 < 520) {
    if (S.idle.type === "look") expr = "surprised";
    else if (S.idle.type === "yawn") expr = "eat";
    else {
      expr = "happy";
      const t = now - S.idle.t0;
      if (S.idle.type === "hop") jump = Math.round(Math.abs(Math.sin(t / 130)) * 4);
      else jump = 1;
    }
  } else if (now < S.exprUntil) {
    expr = now >= S.dizzyUntil && S.expr === "dizzy" ? "happy" : S.expr;
  } else if (now < S.hopUntil) {
    expr = "happy";
    jump = 2;
  } else if (night) {
    expr = "sleep";
  } else {
    expr = "normal";
    if (!reduceMotion) jump = Math.floor(now / 650) % 2 ? 1 : 0;
  }
  if (expr === "normal" && !night && (now % 3700) < 130) expr = "blink";

  // Idle fidgets every 8–15 s.
  if (!a && !S.dragging && !night && now > S.nextIdleAt && now >= S.dizzyUntil && now >= S.exprUntil) {
    S.nextIdleAt = now + 8000 + Math.random() * 7000;
    if (!reduceMotion) {
      const kinds: IdleType[] = ["look", "yawn", "hop", "stretch"];
      S.idle = { type: kinds[Math.floor(Math.random() * kinds.length)], t0: now };
    }
  }

  drawShadow(c, S.petX, lift, N, pet ? SPECIES[pet.species].world : null);

  // Props drawn behind the creature.
  if (a && a.type === "feed") {
    const fx = S.petX - 20;
    let fy = 46;
    if (e < 380) fy = 28 + (e / 380) * 48;
    else if (e < 1450) fy = 76;
    if (e < 1700) {
      const x = Math.round(fx);
      const y = Math.round(fy);
      c.fillStyle = "#4E8340";
      c.fillRect(x - 3, y + 4, 7, 1);
      c.fillStyle = "#5E9B4A";
      c.fillRect(x - 3, y, 7, 5);
      c.fillRect(x - 2, y - 1, 5, 1);
      c.fillStyle = "#9EDB7A";
      c.fillRect(x - 2, y + 1, 5, 3);
      c.fillStyle = "#E9F8D8";
      c.fillRect(x - 2, y + 1, 1, 1);
    }
  }
  if (a && a.type === "play" && e < 1650) {
    const bx = S.petX + 22 + Math.sin(e / 150) * 16;
    const by = 76 - Math.abs(Math.sin(e / 150)) * 26;
    const bxx = Math.round(bx);
    const byy = Math.round(by);
    c.fillStyle = "#24211C";
    c.fillRect(bxx - 3, byy - 3, 7, 7);
    c.fillStyle = "#FFF6E2";
    c.fillRect(bxx - 2, byy - 2, 5, 5);
    c.fillStyle = "#3C86C6";
    c.fillRect(bxx - 2, byy - 2, 2, 2);
    c.fillRect(bxx - 2, byy, 2, 2);
    c.fillRect(bxx + 1, byy + 1, 2, 2);
  }

  const opts = {
    frame,
    droop: sp === "sprout" && S.satiety < 40,
    lowMood: sp === "ember" && S.mood < 40,
    dirty: sp === "aqua" && S.clean < 40
  };

  if (a && a.type === "evolve") {
    const st = a.stage!;
    const silFrom = reduceMotion ? 150 : 900;
    const newFrom = reduceMotion ? 1250 : 1900;
    if (e < silFrom) {
      if (!reduceMotion) {
        c.fillStyle = `rgba(255,255,255,${Math.floor(e / 150) % 2 === 0 ? 0.55 : 0.05})`;
        c.fillRect(0, 0, 160, 100);
      }
      const old = Math.max(1, st - 1) as Stage;
      drawCreature(c, Math.round(S.petX - STAGE_N[old] / 2), Math.round(80 - STAGE_N[old]), sp, old, { ...opts, expr: "surprised" });
    } else if (e < newFrom) {
      c.fillStyle = `rgba(18,24,44,${reduceMotion ? 0.32 : 0.42})`;
      c.fillRect(0, 0, 160, 100);
      const NN = STAGE_N[st];
      drawCreatureSil(c, Math.round(S.petX - NN / 2), Math.round(80 - NN), sp, st);
    } else {
      const NN = STAGE_N[st];
      const jump2 = reduceMotion ? 0 : e < 2500 ? (Math.floor(e / 140) % 2 ? 4 : 0) : 0;
      drawCreature(c, Math.round(S.petX - NN / 2), Math.round(80 - NN - jump2), sp, st, { ...opts, expr: "happy" });
      if (!reduceMotion && e < 2700 && Math.floor(e / 60) % 3 === 0) addParts(S.petX, 56, "confetti", 1);
    }
  } else {
    drawCreature(c, Math.round(S.petX - N / 2), Math.round(80 - N - lift - jump), sp, stageNo, { ...opts, expr });
  }

  // Cleaning bubbles around the creature.
  if (a && a.type === "clean" && !reduceMotion) {
    for (let i = 0; i < 9; i++) {
      const ph = (e * 0.07 + i * 13) % 46;
      const px = S.petX + Math.sin(i * 2.3 + e / 380) * 18;
      const py = 78 - ph;
      c.fillStyle = "rgba(255,255,255,.82)";
      c.fillRect(Math.round(px), Math.round(py), 4, 1);
      c.fillRect(Math.round(px) - 1, Math.round(py) + 1, 1, 2);
      c.fillRect(Math.round(px) + 4, Math.round(py) + 1, 1, 2);
      c.fillRect(Math.round(px), Math.round(py) + 3, 4, 1);
    }
  }

  // Zzz while asleep.
  if (!a && expr === "sleep" && !reduceMotion) {
    const zt = Math.floor(now / 700) % 3;
    c.fillStyle = "rgba(240,246,255,.9)";
    const zx = Math.round(S.petX + 12 + zt * 3);
    const zy = Math.round(48 - zt * 5);
    c.fillRect(zx, zy, 3, 1);
    c.fillRect(zx + 1, zy + 1, 1, 1);
    c.fillRect(zx, zy + 2, 3, 1);
    c.fillRect(zx + 5, zy - 6, 2, 1);
    c.fillRect(zx + 6, zy - 5, 1, 1);
    c.fillRect(zx + 5, zy - 4, 2, 1);
  }

  drawParts(c, now);
}

/* --------------------------------------------------------- animation ticks */

function fireEffect(a: Anim) {
  const pet = S.pet;
  if (!pet) return;
  const lines = SPECIES[pet.species].lines[lang];
  const now = nowMs();
  if (a.type !== "task" && a.type !== "evolve") {
    if (a.gain) floatText(fmt(T.home.xpFloatStat, { k: T.home.statLabel[CARE[a.type].stat], n: a.gain }), S.petX - 12, 52);
    floatText(fmt(T.home.xpFloat, { n: CARE_XP }), S.petX + 26, 44);
  }
  if (a.type === "feed") {
    addParts(S.petX, 58, "heart", 2);
    say(pick(lines.eat, S.lastLine), 2000);
    playSound("eat");
    S.expr = "happy";
    S.exprUntil = now + 900;
  } else if (a.type === "play") {
    addParts(S.petX, 58, "star", 3);
    say(pick(lines.play, S.lastLine), 2000);
    playSound("tap");
    S.expr = "happy";
    S.exprUntil = now + 900;
  } else if (a.type === "clean") {
    addParts(S.petX, 58, "spark", 4);
    say(pick(lines.clean, S.lastLine), 2000);
    playSound("tap");
    S.expr = "happy";
    S.exprUntil = now + 900;
  } else if (a.type === "task") {
    const n = a.count ?? 1;
    floatText(fmt(T.home.xpFloat, { n: n * TASK_XP }), S.petX, 46);
    if (!a.offline) addParts(S.petX, 56, "star", 2);
    S.expr = "happy";
    S.exprUntil = now + 800;
    playSound(n > 1 || S.level > S.lastLevel ? "level" : "tap");
  }
}

function afterAnimEnd() {
  if (S.anim) return;
  if (S.evolveQueue.length) {
    startEvolution();
    return;
  }
  if (S.pendingLevel > 0 && S.pet) {
    const lv = S.pendingLevel;
    S.pendingLevel = 0;
    S.lastLevel = Math.max(S.lastLevel, lv);
    const lines = SPECIES[S.pet.species].lines[lang];
    say(lv >= MAX_LEVEL ? pick(lines.max, S.lastLine) : fmt(T.home.levelUp, { lv }), 2300);
    S.expr = "happy";
    S.exprUntil = nowMs() + 1100;
    playSound("level");
    if (lv >= MAX_LEVEL) void checkGraduation();
  }
  if (S.pendingDone > 0 && !S.anim && S.view === "home" && !document.hidden) void flushDone();
}

function tick(now: number) {
  const a = S.anim;
  if (!a) return;
  const e = now - a.t0;
  if (!a.fired && e >= a.hit) {
    a.fired = true;
    fireEffect(a);
  }
  if (e >= a.dur) {
    const type = a.type;
    const st = a.stage;
    S.anim = null;
    if (type === "evolve" && st) {
      void finishEvolution(st);
    } else {
      afterAnimEnd();
    }
  }
}

/* ---------------------------------------------------------------- evolve */

function pushEvolve(st: Stage) {
  if (!S.evolveQueue.includes(st)) {
    S.evolveQueue.push(st);
    S.evolveQueue.sort();
  }
  if (!S.anim) startEvolution();
}

function startEvolution() {
  const pet = S.pet;
  if (!pet || S.anim) return;
  const st = S.evolveQueue[0];
  if (!st) return;
  if (pet.seenStage >= st) {
    S.evolveQueue.shift();
    startEvolution();
    return;
  }
  S.pendingLevel = 0;
  S.idle = null;
  S.expr = "normal";
  S.exprUntil = 0;
  S.anim = { type: "evolve", t0: nowMs(), dur: reduceMotion ? 2400 : 3000, hit: 1e9, fired: true, stage: st };
  playSound("evolve");
  updateHUD(nowMs());
}

async function finishEvolution(st: Stage) {
  if (S.finishing || !S.pet) return;
  S.finishing = true;
  const { species: sp, hatchedAt } = S.pet;
  try {
    const updated = await updatePet({ hatchedAt, seenStage: st, evolvedAt: { [String(st)]: Date.now() } });
    const now = Date.now();
    const read = await readSnapshot(now, lang);
    if (!read.ok) {
      enterStorageDown();
      return;
    }
    if (S.pet?.hatchedAt !== hatchedAt) return;
    applySnapshot(read.snap, now);
    S.lastLevel = S.level;
    if (!updated || read.snap.pet?.hatchedAt !== hatchedAt || updated.seenStage < st) return;
  } catch {
    // Not saved: the evolution is queued again so it replays (and writes) next time.
    if (S.pet?.hatchedAt === hatchedAt && !S.evolveQueue.includes(st)) S.evolveQueue.unshift(st);
    void reloadReadOnly().catch(() => undefined);
    return;
  } finally {
    S.finishing = false;
  }
  S.evolveQueue = S.evolveQueue.filter((s) => s !== st);
  S.expr = "happy";
  S.exprUntil = nowMs() + 1400;
  say(pick(SPECIES[sp].lines[lang].evolve, S.lastLine), 2800);
  if (S.evolveQueue.length) window.setTimeout(() => startEvolution(), 700);
  else if (S.pendingDone > 0) void flushDone();
  if (S.view === "archive") void renderArchive();
  if (S.level >= MAX_LEVEL) void checkGraduation();
}

/* --------------------------------------------------------------- actions */

async function doCare(action: CareAction) {
  if (!S.pet || S.view !== "home" || S.caring) return;
  if (S.anim && S.anim.type === "evolve") return;
  unlockAudio();
  S.caring = true;
  const now = Date.now();
  const hatchedAt = S.pet.hatchedAt;
  try {
    const res = await performCare(action, now, { lang, hatchedAt });
    if (!res.ok) {
      if (res.reason === "storage_unavailable") enterStorageDown();
      else await reloadReadOnly();
      return;
    }
    const freshNow = Date.now();
    const read = await readSnapshot(freshNow, lang);
    if (!read.ok) {
      enterStorageDown();
      return;
    }
    applySnapshot(read.snap, freshNow);
    if (read.snap.pet?.hatchedAt !== hatchedAt) return;
    S.anim = {
      type: action,
      gain: res.gain,
      t0: nowMs(),
      dur: action === "feed" ? 1900 : action === "play" ? 1700 : 1800,
      hit: action === "feed" ? 650 : action === "play" ? 600 : 800,
      fired: false
    };
    S.expr = "normal";
    S.exprUntil = 0;
    S.idle = null;
    S.nextIdleAt = nowMs() + 5000;
    const out = res as CareOutcome;
    if (out.evolvedTo) pushEvolve(out.evolvedTo);
    else if (out.leveledTo) S.pendingLevel = Math.max(S.pendingLevel, out.leveledTo);
    updateHUD(nowMs());
  } catch {
    toast(T.notice.saveFailed);
    await reloadReadOnly();
  } finally {
    S.caring = false;
    updateHUD(nowMs());
  }
}

function onPat() {
  const pet = S.pet;
  if (!pet || S.view !== "home") return;
  unlockAudio();
  const now = nowMs();
  const lines = SPECIES[pet.species].lines[lang];
  S.idle = null;
  S.nextIdleAt = now + 5000;
  if (currentNight()) {
    say(pick(lines.dream, S.lastLine), 2400);
    return;
  }
  const evolving = S.anim?.type === "evolve";
  if (!evolving && now >= S.dizzyUntil) {
    S.expr = "happy";
    S.exprUntil = now + 950;
  }
  if (now < S.dizzyUntil) {
    // Soothing during dizziness: a normal line, but the timer keeps running.
    if (!reduceMotion) addParts(S.petX, 56, "heart", 2);
    say(pick(lines.pat, S.lastLine), 2200);
    return;
  }
  S.patTimes = S.patTimes.filter((t) => now - t < 2500);
  S.patTimes.push(now);
  if (S.patTimes.length >= 5) {
    S.patTimes = [];
    S.dizzyUntil = now + 2000;
    if (!evolving) {
      S.expr = "dizzy";
      S.exprUntil = S.dizzyUntil;
    }
    say(pick(lines.dizzy, S.lastLine), 1900);
    return;
  }
  if (!evolving) S.hopUntil = now + 420;
  if (!reduceMotion) addParts(S.petX, 56, "heart", 3);
  say(pick(lines.pat, S.lastLine), 2300);
  playSound("tap");
}

/* ------------------------------------------------------ pointer interation */

function canvasPos(e: PointerEvent): { x: number; y: number } {
  const r = stage.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 160, y: ((e.clientY - r.top) / r.height) * 100 };
}

function hitPet(pt: { x: number; y: number }): boolean {
  if (!S.pet) return false;
  const N = STAGE_N[S.stage];
  const half = N * 0.6; // bounding box widened by 20%
  const top = 80 - N * 1.06 - S.lift;
  const bottom = 84;
  return pt.x >= S.petX - half && pt.x <= S.petX + half && pt.y >= top && pt.y <= bottom;
}

stage.addEventListener("pointerdown", (e) => {
  if (S.view !== "home" || !S.pet) return;
  if (e.button !== undefined && e.button !== 0) return;
  const pt = canvasPos(e);
  if (!hitPet(pt)) return;
  S.drag = { id: e.pointerId, sx: pt.x, sy: pt.y, px: S.petX, lift: S.lift, moved: false };
  try {
    stage.setPointerCapture(e.pointerId);
  } catch {
    /* ignore */
  }
  e.preventDefault();
});

stage.addEventListener("pointermove", (e) => {
  const d = S.drag;
  if (!d || e.pointerId !== d.id) return;
  const pt = canvasPos(e);
  if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > 5) {
    if (S.anim?.type === "evolve") return; // dragging is off during the show
    d.moved = true;
    S.dragging = true;
    S.lift = Math.max(4, S.lift);
    S.idle = null;
    if (S.pet) say(pick(SPECIES[S.pet.species].lines[lang].lift, S.lastLine), 1800);
  }
  if (d.moved) {
    S.petX = clamp(d.px + (pt.x - d.sx), 24, 136);
    S.lift = clamp(4 + (d.sy - pt.y), 0, 40);
  }
});

function endDrag(e: PointerEvent) {
  const d = S.drag;
  if (!d || e.pointerId !== d.id) return;
  S.drag = null;
  if (d.moved) {
    const now = nowMs();
    S.dragging = false;
    S.lift = 0;
    S.dropAt = now;
    S.hopUntil = now + 350;
    S.expr = "happy";
    S.exprUntil = now + 700;
    addParts(S.petX, 79, "dust", 4);
    if (S.pet) say(pick(SPECIES[S.pet.species].lines[lang].drop, S.lastLine), 1500);
  } else {
    onPat();
  }
}
stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);

stage.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && S.view === "home") {
    e.preventDefault();
    onPat();
  }
});

/* ------------------------------------------------------------------- HUD */

function cooldownText(ms: number): string {
  const sec = Math.max(1, Math.ceil(ms / 1000));
  if (sec < 60) return fmt(T.home.cooldownSec, { n: sec });
  if (sec < 3600) return fmt(T.home.cooldownMin, { n: Math.ceil(sec / 60) });
  let h = Math.floor(sec / 3600);
  let m = Math.ceil((sec % 3600) / 60);
  if (m === 60) {
    h += 1;
    m = 0;
  }
  if (m === 0) return fmt(T.home.cooldownHourOnly, { h });
  return fmt(T.home.cooldownHour, { h, m });
}

function ensureSegs(container: HTMLElement) {
  if (container.children.length === 10) return;
  container.replaceChildren(...Array.from({ length: 10 }, () => document.createElement("i")));
}

function setSegs(container: HTMLElement, on: number) {
  ensureSegs(container);
  const kids = container.children;
  for (let i = 0; i < kids.length; i++) {
    const want = i < on;
    if ((kids[i] as HTMLElement).classList.contains("on") !== want) kids[i].classList.toggle("on", want);
    // The last filled block glows a little, marking where progress stands.
    const tip = want && i === on - 1;
    if ((kids[i] as HTMLElement).classList.contains("tip") !== tip) kids[i].classList.toggle("tip", tip);
  }
}

const statRows = STAT_KEYS.map((k) => ({
  k,
  seg: $(`[data-seg="${k}"]`),
  word: $(`[data-word="${k}"]`)
}));

// The stat icons are the care glyphs in miniature: food for satiety, a ball for mood, bubbles for clean.
const STAT_ICON: Record<(typeof STAT_KEYS)[number], CareAction> = { satiety: "feed", mood: "play", clean: "clean" };
for (const cv of Array.from(document.querySelectorAll<HTMLCanvasElement>(".sico"))) {
  const k = cv.closest<HTMLElement>(".stat")?.dataset.stat as (typeof STAT_KEYS)[number] | undefined;
  if (k) drawCareIcon(cv, STAT_ICON[k]);
}

let dayReloading = false;

function updateHUD(now: number) {
  const pet = S.pet;
  if (S.view !== "home" || !pet) return;
  const today = dayStr(Date.now());
  if (today !== S.todayStr && !dayReloading) {
    dayReloading = true;
    void reloadReadOnly(true).catch(() => undefined).finally(() => {
      dayReloading = false;
    });
  }

  const stageName = stageLabel(T, formCount(pet.species), S.stage);
  setText(titleEl, pet.name);
  setText(levelChip, `${T.home.level.replace("{lv}", String(S.level))} · ${stageName}`);

  const t0 = threshold(S.level);
  const t1 = S.level >= MAX_LEVEL ? t0 + 1 : threshold(S.level + 1);
  const fill = S.level >= MAX_LEVEL ? 10 : clamp(Math.round(((S.totalXp - t0) / (t1 - t0)) * 10), 0, 10);
  setSegs(xpBar, fill);
  if (xpBar.getAttribute("aria-valuenow") !== String(fill)) xpBar.setAttribute("aria-valuenow", String(fill));
  setText(xpValue, S.level >= MAX_LEVEL ? `${S.totalXp} / ${S.totalXp}` : `${S.totalXp} / ${t1}`);
  if (S.level >= MAX_LEVEL) {
    setText(xpHint, T.home.hintFull);
  } else {
    const node = nextEvolution(pet.species, S.stage)?.atLevel ?? MAX_LEVEL;
    const needTasks = Math.max(1, Math.ceil((threshold(node) - S.totalXp) / 10));
    setText(xpHint, fmt(T.home.hint, { n: needTasks, lv: node }));
  }

  const vals: Record<(typeof STAT_KEYS)[number], number> = { satiety: S.satiety, mood: S.mood, clean: S.clean };
  for (const row of statRows) {
    const v = vals[row.k];
    const tier = statTier(v);
    setSegs(row.seg, clamp(Math.round(v / 10), 0, 10));
    row.seg.classList.toggle("low", tier === 2);
    setText(row.word, String(Math.round(v)));
  }

  const evolving = S.anim?.type === "evolve";
  const dateNow = Date.now();
  for (const action of CARE_ACTIONS) {
    const btn = $(`#care-${action}`) as HTMLButtonElement;
    const sub = btn.querySelector<HTMLElement>(".csub")!;
    const label = btn.querySelector<HTMLElement>(".clabel")!;
    setText(label, T.home.care[action].label);
    const av = careAvailability(action, S.cooldown, S.today, dateNow);
    let disabled = true;
    let text = "";
    if (!av.ok && av.reason === "daily") text = T.home.care[action].full;
    else if (!av.ok && av.reason === "cooldown") text = cooldownText(av.leftMs);
    else if (evolving) text = T.home.evolving;
    else {
      disabled = false;
      text = T.home.care[action].ready;
    }
    if (S.caring) disabled = true;
    if (btn.disabled !== disabled) btn.disabled = disabled;
    setText(sub, text);
  }

  const desc = `${pet.name} · ${T.home.level.replace("{lv}", String(S.level))} · ${stageName} · ${T.home.words.satiety[statTier(S.satiety)]} · ${T.home.words.mood[statTier(S.mood)]} · ${T.home.words.clean[statTier(S.clean)]}`;
  if (stage.getAttribute("aria-label") !== desc) stage.setAttribute("aria-label", desc);
  void now;
}

/* ---------------------------------------------------- hatching & view flow */

/** The six hatch worlds in two editorial groups: our own three, then the three guest worlds. */
const ORIGINAL_WORLDS: World[] = ["origin", "rainlamp", "windloom"];
const GUEST_WORLDS: World[] = ["pokemon", "roco", "jojo"];

function worldName(w: World): string {
  if (w === "origin") return T.hatch.worldOrigin;
  if (w === "rainlamp") return T.hatch.worldRainlamp;
  if (w === "windloom") return T.hatch.worldWindloom;
  if (w === "roco") return T.hatch.worldRoco;
  if (w === "jojo") return T.hatch.worldJojo;
  return T.hatch.worldPokemon;
}

function worldTag(w: World): string {
  if (w === "origin") return T.hatch.worldTagOrigin;
  if (w === "rainlamp") return T.hatch.worldTagRainlamp;
  if (w === "windloom") return T.hatch.worldTagWindloom;
  if (w === "roco") return T.hatch.worldTagRoco;
  if (w === "jojo") return T.hatch.worldTagJojo;
  return T.hatch.worldTagPokemon;
}

function worldShortTag(w: World): string {
  if (w === "origin") return T.hatch.worldShortOrigin;
  if (w === "rainlamp") return T.hatch.worldShortRainlamp;
  if (w === "windloom") return T.hatch.worldShortWindloom;
  if (w === "roco") return T.hatch.worldShortRoco;
  if (w === "jojo") return T.hatch.worldShortJojo;
  return T.hatch.worldShortPokemon;
}

/** Hatch portraits are always stage one. Cache their data URLs for the img-based chooser. */
const hatchArtCache = new Map<Species, string>();
function hatchArt(sp: Species): string {
  let url = hatchArtCache.get(sp);
  if (!url) {
    const cv = document.createElement("canvas");
    drawPortrait(cv, sp, 1, { expr: "normal" });
    url = cv.toDataURL("image/png");
    hatchArtCache.set(sp, url);
  }
  return url;
}

function artImage(sp: Species, size: number): HTMLImageElement {
  const img = document.createElement("img");
  img.src = hatchArt(sp);
  img.alt = "";
  img.width = size;
  img.height = size;
  img.draggable = false;
  return img;
}

function coverStrip(w: World, avClass: "wt-av" | "wo-av", size: number): HTMLSpanElement {
  const strip = document.createElement("span");
  strip.className = avClass === "wt-av" ? "wt-covers" : "wo-covers";
  for (const sp of WORLD_COVERS[w]) {
    const av = document.createElement("span");
    av.className = avClass;
    av.style.setProperty("--c", SPECIES[sp].color);
    av.append(artImage(sp, size));
    strip.append(av);
  }
  return strip;
}

let worldSheetOpen = false;
let sheetReturnFocus: HTMLElement | null = null;
let sheetPrevOverflow: string | null = null;
type SheetDrag = {
  pointerId: number;
  startY: number;
  startTop: number;
  y: number;
  top: number;
  lastY: number;
  lastT: number;
  velocity: number;
};
let sheetDrag: SheetDrag | null = null;

/** The compact current-world card opens the full six-world picker as a bottom sheet. */
function renderWorldButton() {
  const w = S.settings.world;
  const name = worldName(w);
  const count = fmt(T.hatch.worldCount, { n: speciesIdsForWorld(w).length });
  worldCover.replaceChildren(...coverStrip(w, "wt-av", 28).childNodes);
  worldNameEl.textContent = name;
  worldCount.textContent = count;
  worldDesc.textContent = worldShortTag(w);
  worldOpen.setAttribute("aria-label", fmt(T.hatch.worldAria, { name, count, action: T.hatch.switchLabel }));
}

function drawWorldOption(w: World): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "world-opt";
  btn.dataset.world = w;
  btn.setAttribute("role", "radio");
  const on = w === S.settings.world;
  btn.setAttribute("aria-checked", String(on));
  btn.tabIndex = on ? 0 : -1;

  const copy = document.createElement("span");
  copy.className = "wo-copy";
  const line = document.createElement("span");
  line.className = "wo-line";
  const name = document.createElement("span");
  name.className = "wo-name";
  name.textContent = worldName(w);
  const count = document.createElement("span");
  count.className = "wo-count";
  count.textContent = fmt(T.hatch.worldCount, { n: speciesIdsForWorld(w).length });
  line.append(name, count);
  const desc = document.createElement("span");
  desc.className = "wo-desc";
  desc.textContent = worldTag(w);
  copy.append(line, desc);

  const radio = document.createElement("span");
  radio.className = "wo-radio";
  radio.setAttribute("aria-hidden", "true");
  radio.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2.3 6.2 2.4 2.4 5-5"/></svg>';

  btn.append(coverStrip(w, "wo-av", 27), copy, radio);
  return btn;
}

function renderWorldSheet() {
  const block = (label: string, worlds: World[]): DocumentFragment => {
    const frag = document.createDocumentFragment();
    const head = document.createElement("div");
    head.className = "sheet-group-head";
    const text = document.createElement("span");
    text.textContent = label;
    const rule = document.createElement("span");
    rule.className = "rule";
    rule.setAttribute("aria-hidden", "true");
    const num = document.createElement("span");
    num.className = "num";
    num.textContent = String(worlds.length).padStart(2, "0");
    head.append(text, rule, num);
    frag.append(head, ...worlds.map(drawWorldOption));
    return frag;
  };
  sheetList.replaceChildren(
    block(T.hatch.worldGroupOriginal, ORIGINAL_WORLDS),
    block(T.hatch.worldGroupGuest, GUEST_WORLDS)
  );
}

function openWorldSheet() {
  if (S.hatching || worldSheetOpen) return;
  const active = document.activeElement;
  sheetReturnFocus = active instanceof HTMLElement && active !== document.body ? active : worldOpen;
  renderWorldSheet();
  setHidden(sheetLayer, false);
  sheetScroll.scrollTop = 0;
  worldSheet.style.transform = "";
  worldSheetOpen = true;
  worldOpen.setAttribute("aria-expanded", "true");
  sheetPrevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  pushModalBack(() => closeWorldSheet(), T.hatch.worldLabel);
  window.requestAnimationFrame(() => {
    if (!worldSheetOpen) return;
    (sheetList.querySelector<HTMLElement>('.world-opt[aria-checked="true"]') ?? sheetList.querySelector<HTMLElement>(".world-opt"))?.focus({ preventScroll: true });
  });
}

function closeWorldSheet(restoreFocus = true) {
  if (!worldSheetOpen) return;
  if (sheetDrag) {
    try {
      sheetGrab.releasePointerCapture(sheetDrag.pointerId);
    } catch {
      /* pointer already released */
    }
    sheetDrag = null;
  }
  worldSheet.classList.remove("dragging");
  worldSheet.style.transform = "";
  worldSheetOpen = false;
  setHidden(sheetLayer, true);
  worldOpen.setAttribute("aria-expanded", "false");
  if (sheetPrevOverflow !== null) {
    document.body.style.overflow = sheetPrevOverflow;
    sheetPrevOverflow = null;
  }
  dropModalBack();
  if (restoreFocus) {
    const target = sheetReturnFocus && sheetReturnFocus.isConnected ? sheetReturnFocus : worldOpen;
    target.focus({ preventScroll: true });
  }
  sheetReturnFocus = null;
}

/** The handle drags the sheet with the finger; a short flick or a clear pull down dismisses it. */
function startSheetDrag(e: PointerEvent) {
  if (!worldSheetOpen || S.hatching || (e.pointerType === "mouse" && e.button !== 0)) return;
  const rect = worldSheet.getBoundingClientRect();
  sheetDrag = {
    pointerId: e.pointerId,
    startY: e.clientY,
    startTop: rect.top,
    y: e.clientY,
    top: rect.top,
    lastY: e.clientY,
    lastT: e.timeStamp,
    velocity: 0
  };
  worldSheet.classList.add("dragging");
  try {
    sheetGrab.setPointerCapture(e.pointerId);
  } catch {
    /* capture is best-effort; pointer moves still reach the handle */
  }
  e.preventDefault();
}

function moveSheetDrag(e: PointerEvent) {
  if (!sheetDrag || sheetDrag.pointerId !== e.pointerId) return;
  const drag = sheetDrag;
  drag.top = Math.max(drag.startTop, drag.startTop + e.clientY - drag.startY);
  const elapsed = e.timeStamp - drag.lastT;
  if (elapsed > 0) {
    drag.velocity = (e.clientY - drag.lastY) / elapsed;
    drag.lastY = e.clientY;
    drag.lastT = e.timeStamp;
  }
  drag.y = e.clientY;
  worldSheet.style.transform = `translateY(${Math.round(drag.top - drag.startTop)}px)`;
}

function endSheetDrag(e: PointerEvent) {
  if (!sheetDrag || sheetDrag.pointerId !== e.pointerId) return;
  const drag = sheetDrag;
  sheetDrag = null;
  worldSheet.classList.remove("dragging");
  try {
    sheetGrab.releasePointerCapture(e.pointerId);
  } catch {
    /* pointer already released */
  }
  const travel = drag.top - drag.startTop;
  // A finger held still before lifting is not a flick, even if the last movement was fast.
  if (e.timeStamp - drag.lastT > 80) drag.velocity = 0;
  if (e.type === "pointerup" && (travel > Math.max(96, window.innerHeight * 0.24) || (travel > 12 && drag.velocity > 0.6))) {
    worldSheet.style.transform = "";
    closeWorldSheet();
    return;
  }
  worldSheet.style.transform = "";
}

/** Choosing a world persists it as the hatch-time setting; the current companion is never moved. */
function selectPack(w: World) {
  if (S.hatching || w === S.settings.world) return;
  const prev = S.settings;
  S.settings = { ...prev, world: w };
  S.hatchSpecies = null;
  S.nameTouched = false;
  void saveSettings(S.settings).catch(() => {
    S.settings = prev;
    S.hatchSpecies = null;
    S.nameTouched = false;
    toast(T.notice.saveFailed);
    renderHatch();
  });
  renderHatch();
}

/** A thin companion card: first-meeting portrait, name and element only. Later forms stay in the dex. */
function drawHatchCard(sp: Species): HTMLButtonElement {
  const info = SPECIES[sp];
  const nm = info.names[lang][0];
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "pet-card";
  btn.dataset.pet = sp;
  btn.setAttribute("role", "radio");
  btn.setAttribute("aria-checked", "false");
  btn.tabIndex = -1;
  btn.style.setProperty("--c", info.color);
  btn.setAttribute("aria-label", fmt(T.hatch.petAria, { name: nm, kind: info.tag[lang] }));

  const art = document.createElement("span");
  art.className = "pet-art";
  art.append(artImage(sp, 50));
  const name = document.createElement("span");
  name.className = "pet-name";
  name.textContent = nm;
  const tag = document.createElement("span");
  tag.className = "pet-kind";
  const dot = document.createElement("i");
  dot.setAttribute("aria-hidden", "true");
  tag.append(dot, document.createTextNode(info.tag[lang]));

  btn.append(art, name, tag);
  btn.addEventListener("click", () => selectHatch(sp));
  return btn;
}

const nameMeasure = document.createElement("canvas").getContext("2d")!;

/** Keeps the editable name exactly as wide as its text, so the heading reads like a name, not a field. */
function fitNameInput() {
  const cs = getComputedStyle(nameInput);
  nameMeasure.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const text = nameInput.value || nameInput.placeholder || "";
  const spacing = Number.parseFloat(cs.letterSpacing) || 0;
  const measured = nameMeasure.measureText(text).width + Math.max(0, text.length - 1) * spacing;
  const minimum = Number.parseFloat(cs.fontSize) * 2.1;
  nameInput.style.width = `${Math.ceil(Math.max(minimum, measured + 4))}px`;
}

function refreshHatchLabel() {
  fitNameInput();
  if (!S.hatchSpecies) {
    hatchLabel.textContent = "";
    hatchBtn.disabled = true;
    return;
  }
  const name = nameInput.value.trim() || SPECIES[S.hatchSpecies].names[lang][0];
  hatchLabel.textContent = S.hatching ? T.hatch.hatching : fmt(T.hatch.confirm, { name });
  hatchBtn.disabled = S.hatching;
}

function setNameError(text: string) {
  setText(nameErr, text);
  nameInput.classList.toggle("err", !!text);
  if (text) nameInput.setAttribute("aria-invalid", "true");
  else nameInput.removeAttribute("aria-invalid");
}

/** The selected first form, its one-line intro, and the inline name field. No evolution spoilers. */
function refreshHatchSelection() {
  const sp = S.hatchSpecies;
  if (!sp) return;
  for (const card of Array.from(petGrid.children) as HTMLElement[]) {
    const on = card.dataset.pet === sp;
    card.classList.toggle("on", on);
    card.setAttribute("aria-checked", String(on));
    card.tabIndex = on ? 0 : -1;
  }
  setNameError("");
  const info = SPECIES[sp];
  const nm = info.names[lang][0];
  if (!S.nameTouched) nameInput.value = nm;
  nameInput.disabled = S.hatching;
  pdArt.style.setProperty("--c", info.color);
  pdImg.src = hatchArt(sp);
  pdImg.alt = fmt(T.hatch.detailAlt, { name: nm });
  pdEn.textContent = (lang === "en" ? info.tag.en : info.names.en[0]).toUpperCase();
  pdEn.lang = "en";
  pdEn.hidden = lang === "en";
  pdKind.style.setProperty("--c", info.color);
  pdKindText.textContent = info.tag[lang];
  pdIntro.textContent = info.intro[lang];
  refreshHatchLabel();
}

function renderPetChooser() {
  const ids = speciesIdsForWorld(S.settings.world);
  if (!S.hatchSpecies || !ids.includes(S.hatchSpecies)) {
    S.hatchSpecies = ids[0];
    S.nameTouched = false;
  }
  petGrid.dataset.count = String(ids.length);
  petGrid.dataset.compact = String(ids.length > 6);
  petGrid.setAttribute("aria-label", fmt(T.hatch.pickAria, {
    count: fmt(T.hatch.worldCount, { n: ids.length }),
    names: ids.map((sp) => SPECIES[sp].names[lang][0]).join(lang === "en" ? ", " : "、")
  }));
  petGrid.replaceChildren(...ids.map(drawHatchCard));
  pickCountEl.textContent = fmt(T.hatch.pickCount, { n: ids.length });
  refreshHatchSelection();
}

function selectHatch(sp: Species) {
  if (S.hatching || sp === S.hatchSpecies) return;
  const prev = S.hatchSpecies;
  const wasDefault = !S.nameTouched || !nameInput.value.trim() || (!!prev && nameInput.value.trim() === SPECIES[prev].names[lang][0]);
  S.hatchSpecies = sp;
  if (wasDefault) S.nameTouched = false;
  refreshHatchSelection();
}

function renderHatch() {
  T = ui(lang);
  setHidden(viewHome, true);
  setHidden(viewArchive, true);
  setHidden(viewHatch, false);
  hatchBrandName.textContent = T.appName;
  hatchBrandTag.textContent = T.tag;
  viewHatch.querySelector(".brandbar")?.setAttribute("aria-label", T.appName);
  hatchTitle.textContent = T.hatch.worldTitle;
  hatchSub.textContent = T.hatch.worldSub;
  worldSwitchLabel.textContent = T.hatch.switchLabel;
  pickLabel.textContent = T.hatch.pickLabel;
  nameInput.placeholder = T.hatch.namePlaceholder;
  nameInput.setAttribute("aria-label", T.hatch.nameLabel);
  nameInput.title = T.hatch.nameLabel;
  hatchPetFoot.textContent = T.hatch.petFoot;
  hatchLegal.textContent = T.legal.notice;
  sheetTitle.textContent = T.hatch.worldLabel;
  renderWorldButton();
  renderPetChooser();
  if (worldSheetOpen) renderWorldSheet();
}

function showHatch() {
  closeWorldSheet(false);
  S.view = "hatch";
  window.scrollTo(0, 0);
  renderHatch();
}

function renderHomeTexts() {
  T = ui(lang);
  for (const row of statRows) {
    const nameEl = row.seg.closest(".stat")?.querySelector<HTMLElement>(".sname");
    if (nameEl) nameEl.textContent = T.home.stats[row.k];
  }
  for (const action of CARE_ACTIONS) {
    const btn = $(`#care-${action}`);
    const label = btn.querySelector<HTMLElement>(".clabel");
    if (label) label.textContent = T.home.care[action].label;
    void (btn as HTMLElement);
  }
  archiveLabel.textContent = T.home.archive;
  openArchive.setAttribute("aria-label", T.home.archive);
  statusTitle.textContent = T.home.statusTitle;
}

function showHome() {
  T = ui(lang);
  S.view = "home";
  window.scrollTo(0, 0);
  setHidden(viewHatch, true);
  setHidden(viewArchive, true);
  setHidden(viewHome, false);
  renderHomeTexts();
  ensureSegs(xpBar);
  for (const row of statRows) ensureSegs(row.seg);
  updateHUD(nowMs());
  if (S.ready && S.pet) {
    queueUnseenEvolutions();
    if (!S.anim && S.evolveQueue.length) {
      window.setTimeout(() => {
        if (S.view === "home" && !S.anim) startEvolution();
      }, 380);
    }
    resumeRoom();
  }
}

let backOff: (() => void) | null = null;

/* Modal layers: the device back gesture closes the topmost overlay before it leaves the page. */
let modalBackOff: (() => void) | null = null;

function dropModalBack() {
  if (!modalBackOff) return;
  const off = modalBackOff;
  modalBackOff = null;
  try {
    off();
  } catch {
    /* already dropped */
  }
}

function pushModalBack(close: () => void, title: string) {
  dropModalBack();
  try {
    modalBackOff = nt.ui.onBack(() => {
      modalBackOff = null;
      close();
    }, { title });
  } catch {
    modalBackOff = null;
  }
}

/** Keeps Tab within the open overlay so focus cannot wander behind it. */
function trapFocus(e: KeyboardEvent, root: HTMLElement) {
  if (e.key !== "Tab") return;
  const items = Array.from(
    root.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
  ).filter((el) => !el.hidden && el.getClientRects().length > 0);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !root.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || !root.contains(active))) {
    e.preventDefault();
    first.focus();
  }
}

async function renderArchive() {
  const pet = S.pet;
  if (!pet || S.view !== "archive") return;
  const myLang = lang;
  T = ui(lang);
  tabCurrent.textContent = T.home.tabCurrent;
  tabDex.textContent = T.home.tabDex;
  tabHistory.textContent = T.home.tabHistory;
  newPalBtn.textContent = T.home.newPal;
  newPalHint.replaceChildren(
    ...T.home.newPalHint.split(/(?<=[，；])/).map((part) => {
      const clause = document.createElement("span");
      clause.className = "newpal-clause";
      clause.textContent = part;
      return clause;
    }),
  );
  const sp = pet.species;
  drawPortrait(archBig, sp, S.stage, { expr: "normal" });
  archName.textContent = pet.name;
  const forms = formCount(sp);
  archLevel.textContent = `Lv.${S.level} · ${stageLabel(T, forms, S.stage)}`;
  renderJourney(sp);

  dexLabel.textContent = T.home.dex;
  const items: HTMLElement[] = [];
  ([1, 2, 3] as Stage[]).filter((st) => st <= forms).forEach((st) => {
    const locked = st > pet.seenStage;
    const item = document.createElement("div");
    item.className = "dexItem" + (locked ? " locked" : "") + (st === S.stage ? " now" : "");
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    drawPortrait(cv, sp, st, locked ? { sil: true, expr: "happy" } : { expr: "normal" });
    if (locked) cv.classList.add("sil");
    const nm = document.createElement("strong");
    nm.className = "dname";
    nm.textContent = locked ? T.home.unknownName : speciesName(sp, st, lang);
    const note = document.createElement("small");
    note.className = "dnote";
    note.textContent = locked ? fmt(T.hatch.stageUnlock, { lv: stageLevel(sp, st) }) : stageLabel(T, forms, st);
    item.append(cv, nm, note);
    if (st === S.stage && !locked) {
      const tag = document.createElement("span");
      tag.className = "nowTag";
      tag.textContent = T.home.stageNow;
      item.appendChild(tag);
    }
    items.push(item);
  });
  dexEl.replaceChildren(...items);

  factEls.days[0].textContent = T.home.days;
  factEls.days[1].textContent = fmt(T.home.dayUnit, { n: S.days });
  factEls.done[0].textContent = T.home.totalDone;
  factEls.done[1].textContent = String(Math.max(0, S.completedCount - S.baseCompletions));
  factEls.care[0].textContent = T.home.totalCare;
  factEls.care[1].textContent = String(S.careTotal);

  // Evolution date lives next to the level; species that never change form have no such date.
  setHidden(archEvo, evolutionLevels(sp).length === 0);
  const stamps = Object.values(pet.evolvedAt);
  if (evolutionLevels(sp).length === 0) {
    archEvo.textContent = "";
  } else if (stamps.length) {
    const latest = Math.max(...stamps);
    const day = dayStr(latest);
    let shown = day;
    try {
      shown = await nt.format.date(day);
    } catch {
      /* keep the raw date */
    }
    if (S.view === "archive" && lang === myLang) archEvo.textContent = fmt(T.home.evolvedTag, { d: shown });
  } else {
    archEvo.textContent = T.home.evolvedNone;
  }
  if (S.view === "archive") {
    if (S.archTab === "dex") void renderDex();
    else if (S.archTab === "history") void renderHistory();
  }
}

/** Fill the dex tab: the collection, grouped by world so a new world is just another group. */
let dexRenderSeq = 0;

async function renderDex() {
  const seq = ++dexRenderSeq;
  T = ui(lang);
  const mCount = litCount(S.met);
  const gCount = graduatedCount(S.dex);
  const gTotal = SPECIES_IDS.length;
  codexLabel.textContent = mCount >= gTotal
    ? `${T.home.master} · ${mCount}/${gTotal}`
    : fmt(T.home.codex, { n: mCount, total: gTotal });
  const pct = gTotal > 0 ? Math.round((mCount / gTotal) * 100) : 0;
  dexProgressFill.style.width = `${pct}%`;
  dexProgressPct.textContent = `${pct}%`;
  setText(dexGoldLabel, fmt(T.home.codexGold, { n: gCount, total: gTotal }));
  dexAward.hidden = mCount < gTotal;
  setText(dexAwardTitle, fmt(T.home.awardTitle, { total: gTotal }));
  setText(dexAwardNote, T.home.awardNote);

  const groups: HTMLElement[] = [];
  for (const w of WORLDS) {
    const ids = speciesIdsForWorld(w);
    const group = document.createElement("div");
    group.className = "codex-group";
    const title = document.createElement("div");
    title.className = "codex-group-title";
    title.textContent = worldName(w);
    const grid = document.createElement("div");
    grid.className = "codex";

    const items: HTMLElement[] = [];
    for (const id of ids) {
      const gold = isGraduated(S.dex, id);
      const seen = isMet(S.met, id);
      const done = seen || gold;
      // Unlocked entries are real buttons that open the species' full evolution line.
      const item = document.createElement(done ? "button" : "div");
      item.className = "codexItem" + (done ? " done" : " locked") + (gold ? " gold" : "");
      const last = formCount(id);
      item.title = (done ? speciesName(id, last, lang) + " · " : "") + (done ? (gold ? T.home.codexGrad : T.home.codexMet) : T.home.codexLocked);
      const cv = document.createElement("canvas");
      cv.setAttribute("aria-hidden", "true");
      drawPortrait(cv, id, last, done ? { expr: "happy" } : { sil: true, expr: "happy" });
      if (!done) cv.classList.add("sil");
      const nm = document.createElement("span");
      nm.className = "cname";
      nm.textContent = done ? speciesName(id, last, lang) : T.home.unknownName;
      const note = document.createElement("span");
      note.className = "cnote";
      if (done) {
        const raw = dayStr((gold ? S.dex[id] : S.met[id]) as number);
        let shown = raw;
        try {
          shown = await nt.format.date(raw);
        } catch {
          /* keep raw */
        }
        note.textContent = fmt(gold ? T.home.codexDate : T.home.codexMetDate, { d: shown });
        item.title += " · " + note.textContent + " · " + T.home.codexOpen;
        item.dataset.species = id;
        item.setAttribute("aria-haspopup", "dialog");
        (item as HTMLButtonElement).type = "button";
        item.addEventListener("click", () => showDexModal(id, raw, shown));
      } else {
        note.textContent = T.home.codexLocked;
      }
      item.append(cv, nm, note);
      items.push(item);
    }
    grid.replaceChildren(...items);
    group.append(title, grid);
    groups.push(group);
  }
  if (seq !== dexRenderSeq) return;
  codexWorlds.replaceChildren(...groups);
}

/** Fills the dex detail layer with only the forms this species actually has. */
function fillDexModal(species: Species, shownDate: string) {
  T = ui(lang);
  const forms = formCount(species);
  setText(dexModalTitle, speciesName(species, forms, lang));
  const dateLine = fmt(isGraduated(S.dex, species) ? T.home.codexDate : T.home.codexMetDate, { d: shownDate });
  setText(dexModalDesc, `${SPECIES[species].tag[lang]} · ${dateLine}`);
  setText(dexClose, T.home.codexClose);
  const cells: HTMLElement[] = [];
  ([1, 2, 3] as Stage[]).filter((st) => st <= forms).forEach((st, i) => {
    if (i > 0) {
      const arrow = document.createElement("span");
      arrow.className = "dex-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      cells.push(arrow);
    }
    const cell = document.createElement("div");
    cell.className = "dex-stage";
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    drawPortrait(cv, species, st, { expr: st === forms ? "happy" : "normal" });
    const stage = document.createElement("span");
    stage.className = "ds-stage";
    stage.textContent = stageLabel(T, forms, st);
    const name = document.createElement("span");
    name.className = "ds-name";
    name.textContent = speciesName(species, st, lang);
    cell.append(cv, stage, name);
    cells.push(cell);
  });
  dexStages.dataset.forms = String(forms);
  dexStages.replaceChildren(...cells);
}

function showDexModal(species: Species, day: string, shownDate: string) {
  S.dexModalSpecies = species;
  S.dexModalDay = day;
  S.dexModalDate = shownDate;
  fillDexModal(species, shownDate);
  dexOverlay.hidden = false;
  pushModalBack(() => hideDexModal(true), speciesName(species, formCount(species), lang));
  dexClose.focus({ preventScroll: true });
}

function hideDexModal(restoreFocus = false) {
  dropModalBack();
  dexOverlay.hidden = true;
  const species = S.dexModalSpecies;
  S.dexModalSpecies = null;
  S.dexModalDay = "";
  S.dexModalDate = "";
  if (!restoreFocus) return;
  const trigger = species ? codexWorlds.querySelector<HTMLElement>(`.codexItem[data-species="${species}"]`) : null;
  (trigger ?? archTabs).focus({ preventScroll: true });
}

/** Switch the archive between "current companion" / "dex" / "history" panes. */
function setArchTab(tab: "current" | "dex" | "history") {
  S.archTab = tab;
  T = ui(lang);
  tabCurrent.textContent = T.home.tabCurrent;
  tabDex.textContent = T.home.tabDex;
  tabHistory.textContent = T.home.tabHistory;
  archTabs.value = tab;
  setHidden(paneCurrent, tab !== "current");
  setHidden(paneDex, tab !== "dex");
  setHidden(paneHistory, tab !== "history");
  archScroll.scrollTop = 0;
  if (tab === "dex") void renderDex();
  if (tab === "history") void renderHistory();
}

/** Renders the species' real evolution timeline, with shared events kept on one milestone. */
const LIT_DEX_GLYPH = [
  '<svg viewBox="0 0 24 24" class="journey-glyph--dex" aria-hidden="true">',
  '  <g transform="translate(-1.5 .9)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter">',
  '    <path d="M10.5 7.4C8.4 5.8 5.8 5.2 2.8 5.7V18c2.9-.5 5.5 0 7.7 1.5V7.4Z"/>',
  '    <path d="M10.5 7.4c2.1-1.6 4.7-2.2 7.7-1.7V18c-3-.5-5.6 0-7.7 1.5V7.4Z"/>',
  '    <path d="M10.5 7.4v12.1M5.2 9.7c1.1 0 2 .2 2.9.6M5.2 12.4c1.1 0 2 .2 2.9.6"/>',
  '  </g>',
  '  <path fill="currentColor" d="M20.2 1.3l.83 2.37 2.37.83-2.37.83-.83 2.37-.83-2.37-2.37-.83 2.37-.83.83-2.37Z"/>',
  '</svg>'
].join("");

/** A mortarboard and swinging tassel make the final milestone feel like a real graduation. */
const GRADUATE_GLYPH = [
  '<svg viewBox="0 0 24 24" class="journey-glyph--graduate" aria-hidden="true">',
  '  <g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter">',
  '    <path d="M12 3.6 21.8 8.1 12 12.6 2.2 8.1 12 3.6Z"/>',
  '    <path d="M6.1 10.4v4.8c0 1.8 2.6 3.4 5.9 3.4s5.9-1.6 5.9-3.4v-4.8"/>',
  '    <path d="M21.4 8.8v7.2"/>',
  '  </g>',
  '  <circle cx="21.4" cy="17.4" r="1.8" fill="currentColor"/>',
  '</svg>'
].join("");

function renderJourney(sp: Species): void {
  const rows = buildJourney(sp, lang, worldName(SPECIES[sp].world));
  let nextMarked = false;
  const nodes = rows.map((row) => {
    const done = S.level >= row.lv;
    const next = !done && !nextMarked;
    if (next) nextMarked = true;
    const step = document.createElement("div");
    step.className = "journey-step" + (done ? " done" : next ? " next" : "");
    const node = document.createElement("span");
    node.className = "journey-node";
    node.setAttribute("aria-hidden", "true");
    node.dataset.kind = row.kind;
    if (row.kind === "dex") {
      // Lighting the Dex is its own reward: keep the little lit book even once complete.
      const glyph = document.createElement("span");
      glyph.className = "journey-glyph";
      glyph.innerHTML = LIT_DEX_GLYPH;
      node.append(glyph);
    } else if (row.kind === "graduate") {
      // Graduation always keeps its cap, whether it is upcoming, waiting or earned.
      const glyph = document.createElement("span");
      glyph.className = "journey-glyph";
      glyph.innerHTML = GRADUATE_GLYPH;
      node.append(glyph);
    } else {
      node.textContent = done ? "✓" : "·";
    }
    const copy = document.createElement("div");
    copy.className = "journey-copy";
    const title = document.createElement("strong");
    title.textContent = row.title;
    const desc = document.createElement("small");
    desc.textContent = row.desc;
    copy.append(title, desc);
    const level = document.createElement("span");
    level.className = "journey-level";
    level.textContent = `Lv.${row.lv}`;
    step.append(node, copy, level);
    return step;
  });
  setText(journeyTitle, T.home.journeyTitle);
  journeyList.replaceChildren(...nodes);
}

/** Renders the graduated-companions history list. */
let historyRenderSeq = 0;

async function renderHistory() {
  const seq = ++historyRenderSeq;
  T = ui(lang);
  const entries = [...S.archive].sort((a, b) => b.graduatedAt - a.graduatedAt);
  historyLabel.textContent = fmt(T.home.historyLabel, { n: entries.length });
  historyHint.textContent = T.home.historyHint;
  historyHint.hidden = entries.length === 0;
  if (!entries.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    if (S.pet) {
      const art = document.createElement("canvas");
      art.className = "history-empty-art";
      art.width = 86;
      art.height = 86;
      art.setAttribute("aria-hidden", "true");
      drawPortrait(art, S.pet.species, S.stage, { expr: "normal" });
      empty.append(art);
    }
    const title = document.createElement("strong");
    title.textContent = T.home.historyEmptyTitle;
    const desc = document.createElement("p");
    desc.textContent = T.home.historyEmptyDesc;
    const cta = document.createElement("nt-button");
    cta.textContent = T.home.historyEmptyCta;
    cta.setAttribute("variant", "tonal");
    cta.addEventListener("click", () => setArchTab("current"));
    empty.append(title, desc, cta);
    if (seq === historyRenderSeq) historyList.replaceChildren(empty);
    return;
  }

  const cards: HTMLElement[] = [];
  for (const e of entries) {
    // A wrapper keeps the card the first child of its parent, so nt-card doesn't add its own top gap.
    const slot = document.createElement("div");
    slot.className = "card-slot";
    const card = document.createElement("nt-card");
    card.className = "history-item";

    const row = document.createElement("div");
    row.className = "hi-row";

    const ava = document.createElement("canvas");
    ava.className = "hi-ava";
    ava.width = 40;
    ava.height = 40;
    ava.setAttribute("aria-hidden", "true");
    const last = formCount(e.species);
    drawPortrait(ava, e.species, last, { expr: "happy" });

    const body = document.createElement("div");
    body.className = "hi-body";
    const name = document.createElement("div");
    name.className = "hi-name";
    // Old archive saves may have stored a generated name in the old UI language.
    // Resolve it against the current language here as well, so switching language
    // immediately updates Memories without rewriting the saved, custom or original name.
    const remembered = SPECIES[e.species].names[lang];
    name.textContent = e.nameMode === "default" ? remembered[remembered.length - 1] : e.name;
    const sub = document.createElement("div");
    sub.className = "hi-sub";
    const wLabel = worldName(SPECIES[e.species].world);
    sub.textContent = speciesName(e.species, last, lang) + " · " + fmt(T.home.historyWorld, { name: wLabel });
    const date = document.createElement("div");
    date.className = "hi-date";
    let shown = dayStr(e.graduatedAt);
    try {
      shown = await nt.format.date(shown);
    } catch {
      /* keep raw */
    }
    date.textContent = fmt(T.home.historyGrad, { d: shown });
    const gold = document.createElement("span");
    gold.className = "hi-grad";
    gold.textContent = T.home.codexGrad;
    body.append(name, sub, date, gold);

    row.append(ava, body);

    const stats = document.createElement("div");
    stats.className = "hi-stats";
    const stat = (label: string, value: number) => {
      const s = document.createElement("div");
      s.className = "hi-stat";
      const v = document.createElement("strong");
      v.className = "hi-val";
      v.textContent = String(value);
      const l = document.createElement("small");
      l.className = "hi-key";
      l.textContent = label;
      s.append(v, l);
      return s;
    };
    stats.append(
      stat(T.home.historyDays, e.days),
      stat(T.home.historyTasks, e.tasksDone),
      stat(T.home.historyCare, e.careTotal)
    );

    const inner = document.createElement("div");
    inner.className = "hi-in";
    inner.append(row, stats);
    card.append(inner);
    slot.append(card);
    cards.push(slot);
  }
  if (seq !== historyRenderSeq) return;
  historyList.replaceChildren(...cards);
}

function registerArchiveBack() {
  if (backOff) {
    const off = backOff;
    backOff = null;
    try {
      off();
    } catch {
      /* already dropped */
    }
  }
  try {
    backOff = nt.ui.onBack(() => {
      backOff = null;
      showHome();
    }, { title: T.home.archiveTitle });
  } catch {
    backOff = null;
  }
}

function showArchive() {
  if (!S.pet || S.view !== "home") return;
  T = ui(lang);
  S.view = "archive";
  window.scrollTo(0, 0);
  setHidden(viewHome, true);
  setHidden(viewHatch, true);
  setHidden(viewArchive, false);
  setArchTab("current");
  void renderArchive();
  registerArchiveBack();
}

/* -------------------------------------------------------------- graduation */

function showGraduationModal(species: Species) {
  const pet = S.pet;
  if (!pet) return;
  T = ui(lang);
  S.gradSpecies = species;
  setText(gradTitle, fmt(T.grad.title, { name: pet.name }));
  setText(gradDesc, fmt(T.grad.desc, { name: pet.name }));
  setText(gradMedalText, T.grad.badge);
  setText(gradNext, T.grad.next);
  setText(gradStay, T.grad.stay);
  drawPortrait(gradArt, species, formCount(species), { expr: "happy" });

  const dots: HTMLElement[] = [];
  let lit = 0;
  let gold = 0;
  for (const id of SPECIES_IDS) {
    const graduated = isGraduated(S.dex, id);
    const seen = isMet(S.met, id) || graduated;
    if (seen) lit++;
    if (graduated) gold++;
    const d = document.createElement("span");
    d.className = "gdot" + (seen ? " on" : "") + (graduated ? " gold-on" : "");
    d.setAttribute("aria-hidden", "true");
    dots.push(d);
  }
  gradDex.replaceChildren(...dots);
  setText(gradLitLabel, T.grad.lit);
  setText(gradGoldLabel, T.grad.gold);
  setText(gradUnmetLabel, T.grad.unmet);
  setText(gradLitCount, String(lit));
  setText(gradGoldCount, String(gold));
  setText(gradUnmetCount, String(SPECIES_IDS.length - lit));
  gradOverlay.hidden = false;
  pushModalBack(() => hideGraduationModal(true), T.grad.title);
  gradNext.focus();
}

function hideGraduationModal(restoreFocus = false) {
  dropModalBack();
  gradOverlay.hidden = true;
  S.gradSpecies = null;
  if (restoreFocus && S.view === "home") stage.focus({ preventScroll: true });
}

/** After a pet reaches max level, light up its species and celebrate on first graduation. */
let gradRecording = 0;

async function onGraduated(species: Species) {
  const pet = S.pet;
  if (!pet || pet.species !== species || S.level < MAX_LEVEL) return;
  if (gradRecording === pet.hatchedAt) return;
  gradRecording = pet.hatchedAt;
  try {
    const now = Date.now();
    const read = await readSnapshot(now, lang);
    if (!read.ok || read.snap.pet?.hatchedAt !== pet.hatchedAt || read.snap.derived.level < MAX_LEVEL) return;
    const g = await markGraduated(species, now);
    if (S.pet?.hatchedAt !== pet.hatchedAt) return;
    S.dex = g.dex;
    S.met = g.met;
    const a = await archiveGraduation(read.snap, now);
    if (S.pet?.hatchedAt !== pet.hatchedAt) return;
    S.archive = a.archive;
    if (S.view === "archive") void renderArchive();
    // Celebrate each companion's first graduation. archiveGraduation is idempotent per
    // hatchedAt, so reopening an already-graduated pal never repeats the celebration.
    if (g.newly || a.newly) {
      S.pendingGrad = species;
      tryShowGraduation();
    }
  } catch {
    // A forced reload here would immediately attempt the same failed write again.
  } finally {
    if (gradRecording === pet.hatchedAt) gradRecording = 0;
  }
}

/** Call after any level/evolution animation settles; celebrates the first time a pet hits max level. */
async function checkGraduation() {
  const pet = S.pet;
  if (!pet || S.level < MAX_LEVEL) return;
  await onGraduated(pet.species);
}

/** Shows a queued graduation celebration only when nothing else is animating. */
function tryShowGraduation() {
  if (!S.pendingGrad || S.view !== "home") return;
  if (S.anim || S.evolveQueue.length || S.caring || S.finishing) return;
  const species = S.pendingGrad;
  S.pendingGrad = null;
  showGraduationModal(species);
}

/* ---------------------------------------------------- new-pal confirmation */

/** Text, checklist and labels of the "raise a new pal" dialog, in the current language. */
function fillNewPalConfirm() {
  setText(confirmTitle, T.home.confirm.title);
  setText(confirmDesc, T.home.confirm.desc);
  setText(confirmAckLabel, T.home.confirm.ack);
  setText(confirmCancel, T.home.confirm.cancel);
  setText(confirmGo, T.home.confirm.go);
  const items = T.home.confirm.items.map((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    return li;
  });
  confirmList.replaceChildren(...items);
}

/** Ask the user to acknowledge what happens to the current companion before opening the chooser. */
function showNewPalConfirm() {
  T = ui(lang);
  fillNewPalConfirm();
  confirmAck.checked = false;
  confirmGo.toggleAttribute("disabled", true);
  confirmOverlay.hidden = false;
  pushModalBack(closeNewPalConfirm, T.home.confirm.title);
  confirmCancel.focus();
}

function hideNewPalConfirm() {
  dropModalBack();
  confirmOverlay.hidden = true;
}

function closeNewPalConfirm() {
  hideNewPalConfirm();
  newPalBtn.focus({ preventScroll: true });
}

/** Show the chooser without touching the current companion. The outgoing pal, its archive row and
 *  the care reset all travel inside the hatch's pending record, and only the committed hatch applies
 *  them — so backing out of the chooser leaves the old companion exactly as it was. */
let enteringNewPal = false;

async function enterNewPal() {
  if (enteringNewPal) return;
  enteringNewPal = true;
  try {
    const now = Date.now();
    const read = await readSnapshot(now, lang);
    if (!read.ok) {
      enterStorageDown();
      return;
    }
    // Reflect the stored companion in memory (it is still current until the hatch commits) and drop
    // every leftover animation, queued evolution or pending celebration before the chooser shows.
    resetToHatch(read.snap, now);
    void syncReminders(now, lang);
  } finally {
    enteringNewPal = false;
  }
}

async function graduateToNext() {
  await enterNewPal();
}

/* --------------------------------------------------------- hatch beat */

/* The egg stage was retired in v1.9.0 — its canvas, sprite and speech bubble were
   hidden and drew every frame for nothing. Keep only a short "hatching…" beat so the
   button state is perceptible; reduced-motion users skip it entirely. */
function waitHatchBeat(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 600));
}

function nameError(): string {
  const raw = nameInput.value.trim();
  if (!raw) return "";
  const cleaned = cleanName(raw, S.hatchSpecies ?? undefined);
  if (cleaned.ok) return "";
  return cleaned.code === "long" ? T.hatch.errLong : T.hatch.errBad;
}

async function onHatchClick() {
  if (S.hatching) return;
  if (!S.hatchSpecies) return;
  const sp = S.hatchSpecies;
  // A blank field simply keeps the companion's own name.
  const typed = nameInput.value.trim() ? nameInput.value : SPECIES[sp].names[lang][0];
  const cleaned = cleanName(typed, sp);
  if (!cleaned.ok) {
    setNameError(cleaned.code === "long" ? T.hatch.errLong : cleaned.code === "empty" ? T.hatch.errEmpty : T.hatch.errBad);
    nameInput.focus();
    return;
  }
  setNameError("");
  nameInput.blur();
  nameInput.disabled = true;
  unlockAudio();
  S.hatching = true;
  // Keep the chooser in view while the brief "hatching…" beat plays.
  window.scrollTo({ top: 0, behavior: "auto" });
  hatchBtn.disabled = true;
  hatchLabel.textContent = T.hatch.hatching;
  try {
    if (!reduceMotion) await waitHatchBeat();
    // The hatch's pending record owns the handover: the outgoing pal stays current until this commits,
    // and a commit that loses power half-way is finished on the next settle.
    await hatchPet(sp, cleaned.name, Date.now(), lang);
    S.hatching = false;
    S.view = "home";
    const now = Date.now();
    const read = await readSnapshot(now, lang);
    if (!read.ok) {
      enterStorageDown();
      return;
    }
    applySnapshot(read.snap, now);
    S.lastLevel = S.level;
    S.hatching = false;
    S.nameTouched = false;
    S.hatchSpecies = null;
    // Nothing queued for the previous companion may play against the newcomer.
    S.evolveQueue = [];
    S.pendingLevel = 0;
    S.pendingDone = 0;
    S.pendingGrad = null;
    if (backOff) {
      backOff();
      backOff = null;
    }
    showHome();
    S.ready = true;
    S.expr = "happy";
    S.exprUntil = nowMs() + 900;
    // The hatch greeting is this day part's greeting; the ambient line must not follow it immediately.
    S.timeGreetedPart = dayPart(Date.now());
    say(pick(SPECIES[sp].lines[lang].greet, ""), 2600);
    playSound("tap");
    void cancelTodayReminder(now);
    void syncReminders(now, lang);
    scheduleCards();
  } catch (e) {
    S.hatching = false;
    nameInput.disabled = false;
    refreshHatchSelection();
    if (e instanceof StorageUnavailableError) enterStorageDown();
    else toast(T.notice.saveFailed);
  }
}

nameInput.addEventListener("input", () => {
  S.nameTouched = true;
  setNameError(nameError());
  refreshHatchLabel();
});
nameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing) {
    e.preventDefault();
    void onHatchClick();
  }
});
hatchBtn.addEventListener("click", () => void onHatchClick());
// Arrow keys move between the companions, as a radio group should.
petGrid.addEventListener("keydown", (e) => {
  const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
  if (!step) return;
  e.preventDefault();
  const cards = Array.from(petGrid.querySelectorAll<HTMLElement>(".pet-card"));
  if (!cards.length) return;
  const cur = S.hatchSpecies ? cards.findIndex((c) => c.dataset.pet === S.hatchSpecies) : -1;
  const next = cur < 0 ? cards[0] : cards[(cur + step + cards.length) % cards.length];
  selectHatch(next.dataset.pet as Species);
  next.focus();
});

worldOpen.addEventListener("click", openWorldSheet);
sheetGrab.addEventListener("pointerdown", startSheetDrag);
sheetGrab.addEventListener("pointermove", moveSheetDrag);
sheetGrab.addEventListener("pointerup", endSheetDrag);
sheetGrab.addEventListener("pointercancel", endSheetDrag);
sheetScrim.addEventListener("click", () => closeWorldSheet());
sheetList.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".world-opt");
  if (!btn || S.hatching) return;
  selectPack(btn.dataset.world as World);
  closeWorldSheet(false);
  const selected = petGrid.querySelector<HTMLElement>('.pet-card[aria-checked="true"]');
  (selected ?? worldOpen).focus({ preventScroll: true });
});
// The world sheet is a radio group too: arrows move and choose in place.
sheetList.addEventListener("keydown", (e) => {
  const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
  if (!step || S.hatching) return;
  const btns = Array.from(sheetList.querySelectorAll<HTMLElement>(".world-opt"));
  if (!btns.length) return;
  e.preventDefault();
  const cur = btns.findIndex((b) => b.dataset.world === S.settings.world);
  const next = btns[(cur + step + btns.length) % btns.length];
  const w = next.dataset.world as World;
  selectPack(w);
  window.requestAnimationFrame(() => {
    sheetList.querySelector<HTMLElement>(`.world-opt[data-world="${w}"]`)?.focus({ preventScroll: true });
  });
});
worldSheet.addEventListener("keydown", (e) => trapFocus(e, worldSheet));

/* ---------------------------------------------------------- task feedback */

function resumeRoom() {
  if (document.hidden || S.view !== "home" || !S.pet || !S.statSource || S.storageDown) return;
  const { state, pending } = S.statSource;
  const now = Date.now();
  const firstVisit = state.lastVisitDate !== dayStr(now);
  if (firstVisit) void cancelTodayReminder(now);
  // Even with no tasks, the first visible visit must persist today's date before reminders resync.
  if (firstVisit || pending || state.unheardTasks) {
    S.pendingOffline = true;
    S.pendingDone = Math.max(1, S.pendingDone);
  }
  if (S.pendingDone && !S.anim) void flushDone();
}

function showTaskFeedback(n: number, offline: boolean) {
  S.idle = null;
  S.nextIdleAt = nowMs() + 5000;
  if (offline) {
    say(fmt(T.home.heard, { n }), 2800);
    S.hopUntil = nowMs() + 420;
    addParts(S.petX, 56, "star", 3);
  }
  if (S.anim) S.anim = null;
  S.anim = { type: "task", t0: nowMs(), dur: 750, hit: 0, fired: false, count: n, offline };
}

async function flushDone() {
  const n = S.pendingDone;
  if (!n || !S.pet || S.storageDown) return;
  if (document.hidden || S.view !== "home") return;
  S.pendingDone = 0;
  const offline = S.pendingOffline;
  S.pendingOffline = false;
  const hatchedAt = S.pet.hatchedAt;
  const prevLevel = S.lastLevel;
  let claimed: Awaited<ReturnType<typeof claimTaskMood>>;
  try {
    claimed = await claimTaskMood(Date.now(), hatchedAt);
  } catch {
    if (S.pet?.hatchedAt !== hatchedAt) return;
    S.pendingDone += n;
    S.pendingOffline = S.pendingOffline || offline;
    void reloadReadOnly().catch(() => undefined);
    return;
  }
  const now = Date.now();
  const read = await readSnapshot(now, lang);
  if (!read.ok) {
    enterStorageDown();
    return;
  }
  if (S.pet?.hatchedAt !== hatchedAt) return;
  applySnapshot(read.snap, now);
  if (read.snap.pet?.hatchedAt !== hatchedAt) return;
  if (claimed && claimed.applied > 0) showTaskFeedback(claimed.applied, offline);
  S.lastLevel = S.level;
  queueUnseenEvolutions();
  if (!S.evolveQueue.length && S.level > prevLevel) S.pendingLevel = S.level;
  scheduleCards();
}

/* --------------------------------------------------------------- lifecycle */

let rafId = 0;

/* ------------------------------------------------------- day-part lines */

/** Picks the line for a day part: the species' own `time` lines first, then the shared i18n ones. */
function timeLineFor(part: DayPart): string {
  const pet = S.pet;
  if (!pet) return "";
  const own = SPECIES[pet.species].lines[lang].time?.[part];
  const list = own && own.length ? own : T.timeLines[part];
  return list && list.length ? pick(list, S.lastLine) : "";
}

/** Says the ambient line once when the stage enters a new daytime part. In-memory only; night keeps sleeping. */
function maybeTimeLine(now: number) {
  if (!S.pet || S.view !== "home" || document.hidden) return;
  const part = dayPart(Date.now());
  if (part === "night" || S.timeGreetedPart === part) return;
  if (S.anim || S.dragging || S.hatching || S.evolveQueue.length || S.pendingGrad) return;
  if (now < S.bubbleUntil || now < S.dizzyUntil) return;
  S.timeGreetedPart = part;
  const text = timeLineFor(part);
  if (text) say(text, 2400);
}

function frame(now: number) {
  rafId = requestAnimationFrame(frame);
  if (S.storageDown || S.view !== "home") return;
  tick(now);
  drawStage(ctx, now);
  updateHUD(now);
  maybeTimeLine(now);
  tryShowGraduation();
  if (S.bubbleUntil && now > S.bubbleUntil) {
    setHidden(bubbleEl, true);
    S.bubbleUntil = 0;
  }
}

function startLoop() {
  if (S.storageDown) return;
  if (!rafId) rafId = requestAnimationFrame(frame);
}

function stopLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}

let booting = false;

async function boot() {
  if (booting) return;
  booting = true;
  try {
    await preloadSprites();
    const now = Date.now();
    T = ui(lang);
    let result: OpenResult;
    try {
      result = await settleOnOpen(now, lang);
    } catch {
      const read = await readSnapshot(now, lang);
      result = read.ok
        ? { ok: true, snap: read.snap, missedDone: 0, graduatedNow: null, graduatedAll: false }
        : { ok: false, reason: "storage_unavailable" };
    }
    if (!result.ok) {
      enterStorageDown();
      return;
    }
    leaveStorageDown();
    const { snap, missedDone, graduatedNow } = result;
  if (snap.corrupt.state || snap.corrupt.care || snap.corrupt.settings) toast(T.notice.stateCorrupt);
  if (snap.corrupt.pet) toast(T.notice.petCorrupt);
  if (!snap.pet) {
    applySnapshot({ ...snap, pet: null }, now);
    S.ready = true;
    showHatch();
    startLoop();
    return;
  }
  applySnapshot(snap, now);
  S.lastLevel = S.level;
  S.hatchSpecies = null;
  S.petX = 80;
  S.dropAt = 0;
  showHome();
  startLoop();
  void cancelTodayReminder(now);

  const pet = snap.pet;
  queueUnseenEvolutions();
  if (graduatedNow) {
    S.pendingGrad = graduatedNow;
  }
  if (missedDone > 0) {
    // settleOnOpen already committed these credits. Claiming again would return zero.
    showTaskFeedback(missedDone, true);
    if (S.evolveQueue.length) window.setTimeout(() => startEvolution(), 1000);
  } else if (S.evolveQueue.length) {
    window.setTimeout(() => startEvolution(), 380);
  } else {
    const sp = pet.species;
    // Reserve this day part's greeting now, before the first frame can ask for an ambient line.
    S.timeGreetedPart = dayPart(Date.now());
    window.setTimeout(() => {
      if (S.view === "home" && !S.anim) {
        say(pick(SPECIES[sp].lines[lang].greet, S.lastLine), 2600);
      }
      if (S.view === "home") {
        S.expr = "happy";
        S.exprUntil = nowMs() + 850;
      }
    }, 280);
  }
    S.ready = true;
  } finally {
    booting = false;
  }
}

/* ------------------------------------------------------------------ events */

nt.on("task.completed", () => {
  if (!S.ready || !S.pet || S.storageDown) return;
  if (S.view !== "home" || document.hidden) {
    // Not on the room screen right now: just refresh so the (virtual) mood reflects the task.
    void reloadReadOnly().catch(() => undefined);
    return;
  }
  S.pendingDone += 1;
  if (S.doneTimer) return;
  S.doneTimer = window.setTimeout(() => {
    S.doneTimer = 0;
    void flushDone();
  }, 320);
});

nt.on("data", () => {
  scheduleCards();
  if (!S.ready || S.hatching) return;
  void reloadReadOnly().catch(() => undefined);
});

/** Applies a new interface language in place: the page keeps its state and scroll position, and every
 *  rendered text, list and open overlay is filled again from the new strings without reloading. */
function redrawForLanguage() {
  T = ui(lang);
  document.documentElement.lang = lang;
  // Generated names follow the freshly selected language; custom names return unchanged.
  if (S.pet) S.pet.name = companionName(S.pet, S.stage, lang);
  S.bubbleUntil = 0;
  S.lastLine = "";
  setHidden(bubbleEl, true);
  srStatus.textContent = "";
  floatsEl.replaceChildren();

  if (!S.ready) {
    // Still booting: keep the view hidden until boot() has chosen home or hatch.
    return;
  }
  if (S.storageDown) {
    storageTitle.textContent = T.storage.title;
    storageBody.textContent = T.storage.body;
    storageRetry.textContent = S.retrying ? T.storage.retrying : T.storage.retry;
    return;
  }

  if (S.view === "hatch") {
    renderHatch();
  } else if (S.view === "home") {
    setHidden(viewHatch, true);
    setHidden(viewArchive, true);
    setHidden(viewHome, false);
    renderHomeTexts();
    updateHUD(nowMs());
  } else {
    registerArchiveBack();
    void renderArchive();
  }

  // Open overlays stay open and keep their checked/acknowledged state; only their texts are filled again.
  if (!confirmOverlay.hidden) {
    fillNewPalConfirm();
    pushModalBack(closeNewPalConfirm, T.home.confirm.title);
  }
  if (!gradOverlay.hidden && S.gradSpecies) showGraduationModal(S.gradSpecies);
  if (!dexOverlay.hidden && S.dexModalSpecies) {
    const species = S.dexModalSpecies;
    const day = S.dexModalDay;
    fillDexModal(species, S.dexModalDate);
    pushModalBack(() => hideDexModal(true), speciesName(species, formCount(species), lang));
    void (async () => {
      let shown = day;
      try {
        shown = await nt.format.date(day);
      } catch {
        /* keep the raw day */
      }
      if (S.dexModalSpecies === species && !dexOverlay.hidden) {
        S.dexModalDate = shown;
        fillDexModal(species, shown);
      }
    })();
  }
}

nt.on("context", () => {
  const next = nt.context.language;
  if (next === lang) return;
  lang = next;
  redrawForLanguage();
  scheduleCards();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (S.anim && S.anim.type === "evolve") {
      // Interrupted by leaving: nothing is saved, so it replays next time the page shows.
      S.anim = null;
    }
    if (S.drag) {
      S.drag = null;
      S.dragging = false;
      S.lift = 0;
    }
    stopLoop();
    return;
  }
  startLoop();
  void (async () => {
    if (!S.ready) return;
    if (!S.pet) {
      await reloadReadOnly().catch(() => undefined);
      return;
    }
    await reloadReadOnly(true).catch(() => undefined);
    if (!S.pet || S.storageDown) return;
    if (S.view === "home") {
      S.lastLevel = S.level;
      if (!S.anim && S.evolveQueue.length) startEvolution();
      if (!S.anim && S.pendingLevel > 0) afterAnimEnd();
    }
  })();
});

// Recompute from the stored timestamp, never from the previously rounded display values.
window.setInterval(() => {
  if (!S.ready || document.hidden || S.storageDown || !S.pet || !S.statSource) return;
  const now = Date.now();
  if (dayStr(now) !== S.todayStr) {
    if (!dayReloading) void reloadReadOnly(true).catch(() => undefined);
    return;
  }
  const stats = settledStats(S.statSource.state, now, S.statSource.pending);
  S.satiety = stats.satiety;
  S.mood = stats.mood;
  S.clean = stats.clean;
}, 60_000);

/* -------------------------------------------------------------------- init */

openArchive.addEventListener("click", () => showArchive());
archTabs.addEventListener("change", () => {
  const v = archTabs.value;
  if (v === "current" || v === "dex" || v === "history") setArchTab(v);
});
gradNext.addEventListener("click", () => void graduateToNext());
gradStay.addEventListener("click", () => hideGraduationModal(true));
newPalBtn.addEventListener("click", () => showNewPalConfirm());
storageRetry.addEventListener("click", () => void retryFromStorageDown());
confirmAck.addEventListener("change", () => {
  confirmGo.toggleAttribute("disabled", !confirmAck.checked);
  if (confirmAck.checked) confirmGo.focus();
});
confirmCancel.addEventListener("click", () => closeNewPalConfirm());
confirmGo.addEventListener("click", () => {
  if (!confirmAck.checked) return;
  hideNewPalConfirm();
  void enterNewPal();
});
confirmOverlay.addEventListener("click", (e) => {
  if (e.target !== confirmOverlay) return;
  closeNewPalConfirm();
});
dexClose.addEventListener("click", () => hideDexModal(true));
dexOverlay.addEventListener("click", (e) => {
  if (e.target === dexOverlay) hideDexModal(true);
});
// Esc closes whichever overlay is open, and focus returns to the control that opened it.
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.isComposing) return;
  if (worldSheetOpen) {
    e.preventDefault();
    closeWorldSheet();
  } else if (!dexOverlay.hidden) {
    e.preventDefault();
    hideDexModal(true);
  } else if (!gradOverlay.hidden) {
    e.preventDefault();
    hideGraduationModal(true);
  } else if (!confirmOverlay.hidden) {
    e.preventDefault();
    closeNewPalConfirm();
  }
});
for (const ov of [confirmOverlay, gradOverlay, dexOverlay]) {
  ov.addEventListener("keydown", (e) => {
    const card = ov.querySelector<HTMLElement>(".modal-card");
    if (card) trapFocus(e, card);
  });
}

caresEl.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-action]");
  if (!btn || btn.disabled) return;
  void doCare(btn.dataset.action as CareAction);
});

for (const action of CARE_ACTIONS) {
  drawCareIcon($(`#care-${action} canvas`), action);
}

// Wait for the opened state before choosing a view: rendering hatch first paints
// the hatch page for a frame or two before a returning owner's home is ready.
void boot();
scheduleCards();
