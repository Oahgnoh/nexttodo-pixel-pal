// Data layer shared by every page, the panels and the background: storage keys, parsing, decay, experience and care rules.
// The rules here are the single source of truth; pages, panels and agent actions all call the same functions.
import type { Json } from "@nexttodo/plugin";
import type { Lang } from "./i18n";
import { SPECIES, SPECIES_IDS, normalizeWorld, type Species, type World } from "./species";

export type CareAction = "feed" | "play" | "clean";
export type StageNo = 1 | 2 | 3;
/** A generated name follows the species' current form and interface language; a custom name never changes. */
export type NameMode = "default" | "custom";

export const PET_KEY = "pet/v1";
export const STATE_KEY = "state/v1";
export const SETTINGS_KEY = "settings/v1";
/** Collection keys hold ONE record each (`dex/<species>`, `archive/<companion id>`), so two devices
 *  writing different records never overwrite each other's whole collection. The v1.13-and-earlier
 *  single-document keys below are read once and migrated key by key. */
export const DEX_PREFIX = "dex/";
/** Ordinary dex lights, recorded once when a species first reaches Lv.5. Gold graduation stays in `dex/`. */
export const MET_PREFIX = "met/";
export const ARCHIVE_PREFIX = "archive/";
export const DEX_KEY = "dex/v1";
export const ARCHIVE_KEY = "archive/v1";
export const CARE_PREFIX = "care/";
const V231_MIGRATION_KEY = "schema/v231.1";
/** Written once a hatch is committed; removed only after the new pet, the old companion's
 *  archive row and the old care counters are all settled. */
export const PENDING_HATCH_KEY = "hatch/pending/v1";

export const MAX = 100;
export const MIN = 20;
export const OFFLINE_CAP_MS = 16 * 3600_000;
export const DECAY_PER_HOUR = { satiety: 4, mood: 2, clean: 3 } as const;
export const CARE: Record<CareAction, { stat: "satiety" | "mood" | "clean"; amount: number; cooldownMs: number; daily: number }> = {
  feed: { stat: "satiety", amount: 30, cooldownMs: 3 * 3600_000, daily: 4 },
  play: { stat: "mood", amount: 25, cooldownMs: 3600_000, daily: 4 },
  clean: { stat: "clean", amount: 40, cooldownMs: 6 * 3600_000, daily: 2 }
};
export const CARE_XP = 5;
export const TASK_XP = 10;
export const TASK_MOOD = 3;
export const MAX_LEVEL = 12;
/** At this level a species is lit in the ordinary dex; Lv.12 still adds the gold frame and its memory. */
export const MET_LEVEL = 5;
export const CARE_ACTIONS: CareAction[] = ["feed", "play", "clean"];
export const STAT_KEYS = ["satiety", "mood", "clean"] as const;
export const DEFAULT_STATS = { satiety: 70, mood: 80, clean: 80 };
export const DEFAULT_SETTINGS: Settings = { reminderOn: false, reminderTime: "20:00", soundOn: true, world: "origin" };

export interface Pet {
  species: Species;
  name: string;
  nameMode: NameMode;
  hatchedAt: number;
  xpFloor: number;
  /** How many completions existed when the pet hatched; only tasks finished after that count as experience. -1 means a legacy save without the field. */
  baseCompletions: number;
  seenStage: StageNo;
  evolvedAt: Record<string, number>;
}

export interface PetState {
  satiety: number;
  mood: number;
  clean: number;
  statsAt: number;
  cooldown: Record<CareAction, number>;
  lastVisitDate: string;
  /** Credits already folded into the saved mood and XP. */
  knownCompletions: number;
  /** XP already earned at this exact credit count, including any legacy floor. */
  bankedXp?: number;
  /** Tasks committed by care before the room had a chance to acknowledge them. */
  unheardTasks?: number;
  /** Bumped on every state write; a writer re-reads it right before its set and backs off when another page got there first. */
  rev: number;
  /** Care ledger that replaces the old care/YYYY-MM-DD documents. Absent in legacy saves. */
  care?: CareLedger;
  /** Id of the last care action accepted; a retried request with the same id is not applied twice. */
  lastOpId?: string;
  /** Result of that action, replayed verbatim for a duplicate opId. */
  lastOp?: LastCareOp;
  /** One-off task ids already credited, so unchecking another task never makes a new one free. */
  creditedOnce?: string[];
  /** Completion records already credited; deleting an old record does not take a new repetition's XP. */
  creditedRepeats?: string[];
}

export interface DayCare {
  feed: number;
  play: number;
  clean: number;
}

/** Today's care counts and the current companion's lifetime total, carried inside state/v1. */
export interface CareLedger {
  /** Local YYYY-MM-DD the counts belong to; on a later day they read as zero until the next care. */
  day: string;
  counts: DayCare;
  /** Care actions given to the current companion since it hatched; drives its care XP. */
  total: number;
}

/** Last accepted care action; stored so a duplicate opId returns the original outcome. */
export interface LastCareOp {
  id: string;
  action: CareAction;
  gain: number;
  xp: number;
  level: number;
  stage: StageNo;
  satiety: number;
  mood: number;
  clean: number;
  careToday: DayCare;
  leveledTo: number | null;
  evolvedTo: StageNo | null;
}

export interface Settings {
  reminderOn: boolean;
  reminderTime: string;
  soundOn: boolean;
  /** Which hatch pool the next companion comes from; the pet already in the room is never moved. */
  world: World;
}

/** Collection timestamps by species. `dex` = first gold graduation (Lv.12), `met` = first ordinary light (Lv.5). Survives re-hatching and world switches. */
export type Dex = Partial<Record<Species, number>>;

/** One graduated companion, snapshotted at max level and refreshed to its last interaction on re-hatch. One row per companion (id = hatchedAt). */
export interface ArchiveEntry {
  /** The companion's hatchedAt; doubles as the idempotency key. */
  id: number;
  species: Species;
  name: string;
  nameMode: NameMode;
  world: World;
  graduatedAt: number;
  /** Tasks finished while this companion was around = completedCount - baseCompletions. */
  tasksDone: number;
  /** Days spent together, from hatch to the last interaction. */
  days: number;
  /** Care actions given to this companion, accumulated to the last interaction. */
  careTotal: number;
}
export type PetArchive = ArchiveEntry[];

export interface Derived {
  petXp: number;
  careXp: number;
  /** Resolved completion baseline the task experience is counted from. */
  baseCompletions: number;
  /** The stored pet predates the baseline field and needs rewriting on open. */
  legacyBase: boolean;
  totalXp: number;
  level: number;
  stage: StageNo;
  completedCount: number;
  careTotal: number;
  today: DayCare;
  days: number;
  /** Experience needed to reach the next level; `null` at max level. */
  nextThreshold: number | null;
  satiety: number;
  mood: number;
  clean: number;
  /** Completions seen since the last settled write; their +3 mood is folded into `mood` in memory. */
  pendingTasks: number;
  detailEligible: boolean;
  /** Union of stored credits and currently finished tasks/records, ready for the next state write. */
  onceCredits: string[];
  repeatCredits: string[];
}

export interface Snapshot {
  pet: Pet | null;
  state: PetState;
  settings: Settings;
  /** Global gold collection; which species have ever graduated at Lv.12 and when. */
  dex: Dex;
  /** Global ordinary collection; which species have ever reached Lv.5 and when. Old gold entries also count here. */
  met: Dex;
  /** Per-companion history of graduated pets. */
  archive: PetArchive;
  derived: Derived;
  corrupt: { pet: boolean; state: boolean; care: boolean; settings: boolean; dex: boolean; archive: boolean };
  /** The species was invalid and was repaired to sprout. */
  repairedSpecies: boolean;
  /** The stored statsAt was later than now (the clock went back). */
  clockBack: boolean;
}

/* ------------------------------------------------------------------ time */

export function dayStr(d: Date | number): string {
  const t = typeof d === "number" ? new Date(d) : d;
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Milliseconds of [from, to] that fall in the sleep window 23:00–07:00 local time, counted day by day. */
export function nightOverlapMs(from: number, to: number): number {
  if (to <= from) return 0;
  let total = 0;
  const start = new Date(from);
  const end = new Date(to);
  // Walk local calendar days (not fixed 24h steps) so DST days keep the right 23:00–07:00 window.
  const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1);
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (day.getTime() <= last.getTime()) {
    const nightStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 0, 0, 0).getTime();
    const nightEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 7, 0, 0, 0).getTime();
    const a = Math.max(from, nightStart);
    const b = Math.min(to, nightEnd);
    if (b > a) total += b - a;
    day.setDate(day.getDate() + 1);
  }
  return total;
}

/** Six local day parts; `night` matches the 23:00–07:00 sleep window exactly. Presentation only — never used by decay, XP or care rules. */
export type DayPart = "dawn" | "morning" | "afternoon" | "dusk" | "twilight" | "night";

/** The single source of the day part: local clock hours, derived fresh from `now` on every call. */
export function dayPart(now: number): DayPart {
  const h = new Date(now).getHours();
  if (h >= 23 || h < 7) return "night";
  if (h < 10) return "dawn";
  if (h < 13) return "morning";
  if (h < 17) return "afternoon";
  if (h < 20) return "dusk";
  return "twilight";
}

export function isNight(now: number): boolean {
  return dayPart(now) === "night";
}

export function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/* ------------------------------------------------------------- experience */

/** Cumulative experience needed to reach level `lv`.
 *  Early levels keep the original curve; after Lv.5 each level costs a flat 120 XP (Lv.12 = 1120) instead of growing to 240. */
export function threshold(lv: number): number {
  if (lv <= 5) return 10 * (lv - 1) * (lv + 2);
  return 400 + 120 * (lv - 6);
}

export function levelFromXp(xp: number): number {
  let lv = 1;
  while (lv < MAX_LEVEL && xp >= threshold(lv + 1)) lv++;
  return lv;
}

const CLASSIC_EVOLUTION_LEVELS = [5, 12] as const;

/** The levels where a species visibly changes form. Graduation at Lv.12 is not an evolution by itself. */
export function evolutionLevels(species: Species): readonly number[] {
  return SPECIES[species].evolvesAt ?? CLASSIC_EVOLUTION_LEVELS;
}

export function formCount(species: Species): StageNo {
  return (evolutionLevels(species).length + 1) as StageNo;
}

export function stageFromLevel(species: Species, lv: number): StageNo {
  let stage = 0;
  for (const at of evolutionLevels(species)) if (lv >= at) stage++;
  return (stage + 1) as StageNo;
}

export function stageLevel(species: Species, stage: StageNo): number {
  return stage > 1 ? evolutionLevels(species)[stage - 2] ?? MAX_LEVEL : 1;
}

export function nextEvolution(species: Species, stage: StageNo): { stage: StageNo; atLevel: number } | null {
  const atLevel = evolutionLevels(species)[stage - 1];
  return atLevel === undefined ? null : { stage: (stage + 1) as StageNo, atLevel };
}

/* ----------------------------------------------------------- parse helpers */

function asObject(v: unknown): Record<string, unknown> | null {
  if (v && typeof v === "object" && !Array.isArray(v)) return v as Record<string, unknown>;
  if (typeof v === "string") {
    try {
      const parsed: unknown = JSON.parse(v);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
    } catch {
      /* unreadable */
    }
  }
  return null;
}

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function count(v: unknown): number {
  const n = Math.trunc(num(v, 0));
  return n > 0 ? n : 0;
}

function defaultName(species: Species, lang: Lang): string {
  return SPECIES[species].names[lang][0];
}

/** Saves from before nameMode stored only the rendered name. Recognise a generated name from any
 *  form or language of its own species; custom nicknames (including another species' name) stay custom. */
function inferNameMode(species: Species, name: string): NameMode {
  const names = SPECIES[species].names;
  return names.zh.includes(name) || names.en.includes(name) ? "default" : "custom";
}

function normalizedNameMode(raw: unknown, species: Species, name: string): NameMode {
  return raw === "default" || raw === "custom" ? raw : inferNameMode(species, name);
}

/** The name to show for a companion at this stage. Generated names localise and evolve;
 *  custom names are returned verbatim. */
export function companionName(pet: Pick<Pet, "species" | "name" | "nameMode">, stage: StageNo, lang: Lang): string {
  if (pet.nameMode !== "default") return pet.name;
  const names = SPECIES[pet.species].names[lang];
  return names[Math.max(0, Math.min(names.length - 1, stage - 1))] ?? names[0];
}

/** Custom names are limited; a species' own first-form name may be longer. */
export const MAX_NAME_LEN = 12;

/** Validates a user-typed name: trimmed, 1–12 characters, no control characters. */
export function cleanName(input: string, species?: Species): { ok: true; name: string } | { ok: false; code: "empty" | "long" | "bad" } {
  const name = input.trim();
  if (!name) return { ok: false, code: "empty" };
  if (/[\u0000-\u001f\u007f-\u009f]/.test(name)) return { ok: false, code: "bad" };
  if (Array.from(name).length > MAX_NAME_LEN && !(species && (name === defaultName(species, "en") || name === defaultName(species, "zh")))) return { ok: false, code: "long" };
  return { ok: true, name };
}

export function normalizeTime(v: unknown, fallback = "20:00"): string {
  if (typeof v === "string" && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(v)) return v;
  return fallback;
}

function creditIds(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined;
  return [...new Set(v.filter((x): x is string => typeof x === "string" && x.length > 0))];
}

function sameIds(a: readonly string[] | undefined, b: readonly string[]): boolean {
  return !!a && a.length === b.length && a.every((v, i) => v === b[i]);
}

function parsePet(raw: unknown, now: number, lang: Lang): { pet: Pet | null; corrupt: boolean; repaired: boolean } {
  if (raw === undefined) return { pet: null, corrupt: false, repaired: false };
  const o = asObject(raw);
  if (!o) return { pet: null, corrupt: true, repaired: false };
  let repaired = false;
  let species: Species = "sprout";
  if (typeof o.species === "string" && (SPECIES_IDS as string[]).includes(o.species)) species = o.species as Species;
  else repaired = true;
  const clean = typeof o.name === "string" ? cleanName(o.name, species) : null;
  const name = clean && clean.ok ? clean.name : defaultName(species, lang);
  const nameMode: NameMode = clean && clean.ok ? normalizedNameMode(o.nameMode, species, clean.name) : "default";
  const hatchedAt = typeof o.hatchedAt === "number" && Number.isFinite(o.hatchedAt) && o.hatchedAt > 0 ? o.hatchedAt : now;
  const xpFloor = Math.max(0, num(o.xpFloor, 0));
  const forms = formCount(species);
  const seen = Math.trunc(num(o.seenStage, 1));
  const seenStage = Math.min(forms, Math.max(1, seen)) as StageNo;
  const evolvedAt: Record<string, number> = {};
  if (o.evolvedAt && typeof o.evolvedAt === "object" && !Array.isArray(o.evolvedAt)) {
    for (const [k, v] of Object.entries(o.evolvedAt as Record<string, unknown>)) {
      const st = Number(k);
      if (Number.isInteger(st) && st >= 2 && st <= forms && typeof v === "number" && Number.isFinite(v) && v > 0) evolvedAt[k] = v;
    }
  }
  const baseCompletions = o.baseCompletions === undefined ? -1 : Math.max(0, Math.trunc(num(o.baseCompletions, 0)));
  return { pet: { species, name, nameMode, hatchedAt, xpFloor, baseCompletions, seenStage, evolvedAt }, corrupt: false, repaired };
}

function parseCareLedger(raw: unknown): { ledger: CareLedger | null; corrupt: boolean } {
  if (raw === undefined) return { ledger: null, corrupt: false };
  const o = asObject(raw);
  const c = o ? asObject(o.counts) : null;
  if (!o || !c || typeof o.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(o.day)) return { ledger: null, corrupt: true };
  const counts: DayCare = { feed: count(c.feed), play: count(c.play), clean: count(c.clean) };
  // The total can never be smaller than the counts it already includes; anything else is a damaged record.
  const total = Math.max(count(o.total), counts.feed + counts.play + counts.clean);
  return { ledger: { day: o.day, counts, total }, corrupt: false };
}

function parseLastOp(raw: unknown): LastCareOp | null {
  const o = asObject(raw);
  if (!o || typeof o.id !== "string" || !o.id) return null;
  if (o.action !== "feed" && o.action !== "play" && o.action !== "clean") return null;
  const c = asObject(o.careToday);
  if (!c) return null;
  const nullable = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const evolved = nullable(o.evolvedTo);
  return {
    id: o.id,
    action: o.action,
    gain: num(o.gain, 0),
    xp: Math.max(0, num(o.xp, 0)),
    level: Math.max(1, Math.round(num(o.level, 1))),
    stage: Math.min(3, Math.max(1, Math.round(num(o.stage, 1)))) as StageNo,
    satiety: clamp(num(o.satiety, DEFAULT_STATS.satiety), MIN, MAX),
    mood: clamp(num(o.mood, DEFAULT_STATS.mood), MIN, MAX),
    clean: clamp(num(o.clean, DEFAULT_STATS.clean), MIN, MAX),
    careToday: { feed: count(c.feed), play: count(c.play), clean: count(c.clean) },
    leveledTo: nullable(o.leveledTo),
    evolvedTo: evolved !== null && evolved >= 2 && evolved <= 3 ? (evolved as StageNo) : null
  };
}

function parseState(raw: unknown, now: number): { state: PetState; corrupt: boolean; clockBack: boolean } {
  const fallback = (): PetState => ({
    satiety: DEFAULT_STATS.satiety,
    mood: DEFAULT_STATS.mood,
    clean: DEFAULT_STATS.clean,
    statsAt: now,
    cooldown: { feed: 0, play: 0, clean: 0 },
    lastVisitDate: "",
    knownCompletions: 0,
    rev: 0
  });
  if (raw === undefined) return { state: fallback(), corrupt: false, clockBack: false };
  const o = asObject(raw);
  if (!o || typeof o.satiety !== "number" || typeof o.mood !== "number" || typeof o.clean !== "number" || typeof o.statsAt !== "number") {
    return { state: fallback(), corrupt: true, clockBack: false };
  }
  const cd = asObject(o.cooldown);
  const ledger = parseCareLedger(o.care);
  const lastOp = parseLastOp(o.lastOp);
  const state: PetState = {
    satiety: clamp(num(o.satiety, DEFAULT_STATS.satiety), MIN, MAX),
    mood: clamp(num(o.mood, DEFAULT_STATS.mood), MIN, MAX),
    clean: clamp(num(o.clean, DEFAULT_STATS.clean), MIN, MAX),
    statsAt: o.statsAt,
    cooldown: { feed: Math.max(0, num(cd?.feed, 0)), play: Math.max(0, num(cd?.play, 0)), clean: Math.max(0, num(cd?.clean, 0)) },
    lastVisitDate: typeof o.lastVisitDate === "string" ? o.lastVisitDate : "",
    knownCompletions: o.knownCompletions === undefined ? -1 : count(o.knownCompletions),
    rev: Math.max(0, Math.trunc(num(o.rev, 0)))
  };
  if (ledger.ledger) state.care = ledger.ledger;
  const once = creditIds(o.creditedOnce);
  const repeats = creditIds(o.creditedRepeats);
  if (typeof o.bankedXp === "number") state.bankedXp = count(o.bankedXp);
  if (count(o.unheardTasks)) state.unheardTasks = count(o.unheardTasks);
  if (once) state.creditedOnce = once;
  if (repeats) state.creditedRepeats = repeats;
  if (lastOp) {
    state.lastOpId = lastOp.id;
    state.lastOp = lastOp;
  }
  const clockBack = now < state.statsAt;
  // A damaged ledger is treated as absent so the caller can rebuild it from care/* or from zero.
  return { state, corrupt: ledger.corrupt, clockBack };
}

function parseCare(raw: unknown): { care: DayCare; corrupt: boolean } {
  if (raw === undefined) return { care: { feed: 0, play: 0, clean: 0 }, corrupt: false };
  const o = asObject(raw);
  if (!o) return { care: { feed: 0, play: 0, clean: 0 }, corrupt: true };
  return { care: { feed: count(o.feed), play: count(o.play), clean: count(o.clean) }, corrupt: false };
}

const isSpeciesKey = (s: string): s is Species => (SPECIES_IDS as string[]).includes(s);

/** v2.31.0 briefly stored its four Roco newcomers under shifted IDs. */
const V231_SPECIES: Record<string, { species: Species; archiveStage: 1 | 2; names: [string, string] }> = {
  dimo: { species: "abu", archiveStage: 1, names: ["迪莫", "Dimo"] },
  abu: { species: "demonding", archiveStage: 2, names: ["阿布", "Abu"] },
  demonding: { species: "demonding", archiveStage: 2, names: ["恶魔叮", "Demon Ding"] },
  dingdemon: { species: "dimo", archiveStage: 1, names: ["叮叮恶魔", "Ding Demon"] }
};

function migratedV231Name(oldId: string, name: unknown, species: Species, stage: 1 | 2): string {
  if (typeof name !== "string") return defaultName(species, "zh");
  const legacy = V231_SPECIES[oldId];
  if (name === legacy.names[0]) return SPECIES[species].names.zh[stage - 1];
  if (name === legacy.names[1]) return SPECIES[species].names.en[stage - 1];
  // Names the player chose belong to that companion, not to its old species ID.
  return name;
}

function validTs(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && v > 0;
}

function mergeDex(perSpecies: [string, unknown][], legacyRaw: unknown): { dex: Dex; corrupt: boolean } {
  const dex: Dex = {};
  let corrupt = false;
  if (legacyRaw !== undefined) {
    const o = asObject(legacyRaw);
    if (!o) corrupt = true;
    else {
      for (const [k, v] of Object.entries(o)) {
        if (isSpeciesKey(k) && validTs(v)) dex[k] = v;
      }
    }
  }
  for (const [key, raw] of perSpecies) {
    const sp = key.slice(DEX_PREFIX.length);
    if (validTs(raw) && isSpeciesKey(sp)) {
      dex[sp] = dex[sp] === undefined ? raw : Math.min(dex[sp] as number, raw);
    }
  }
  return { dex, corrupt };
}

export interface DexRead {
  dex: Dex;
  met: Dex;
  corrupt: boolean;
  unavailable: boolean;
}

/** Reads the global collection: one key per species for each tier, plus the legacy gold document if still around.
 *  A legacy gold graduation also proves its species was met, so ordinary lights only ever need their own new keys.
 *  A failed read never masquerades as an empty collection. */
export async function readDex(): Promise<DexRead> {
  const keysRead = await readKeys();
  if (keysRead.kind === "unavailable") return { dex: {}, met: {}, corrupt: false, unavailable: true };
  const keys = keysRead.keys;
  const speciesKeys = keys.filter((k) => k.startsWith(DEX_PREFIX) && isSpeciesKey(k.slice(DEX_PREFIX.length)));
  const metKeys = keys.filter((k) => k.startsWith(MET_PREFIX) && isSpeciesKey(k.slice(MET_PREFIX.length)));
  const [legacyRead, valReads, metReads] = await Promise.all([
    readKey(DEX_KEY),
    Promise.all(speciesKeys.map((k) => readKey(k))),
    Promise.all(metKeys.map((k) => readKey(k)))
  ]);
  if (legacyRead.kind === "unavailable" || valReads.some(isUnavailable) || metReads.some(isUnavailable)) {
    return { dex: {}, met: {}, corrupt: false, unavailable: true };
  }
  const legacyRaw = readValue(legacyRead);
  const vals = valReads.map(readValue);
  const metVals = metReads.map(readValue);
  const gold = mergeDex(speciesKeys.map((k, i) => [k, vals[i]] as [string, unknown]), legacyRaw);
  const met: Dex = {};
  metKeys.forEach((k, i) => {
    const sp = k.slice(MET_PREFIX.length);
    if (validTs(metVals[i]) && isSpeciesKey(sp)) met[sp] = metVals[i] as number;
  });
  for (const sp of SPECIES_IDS) {
    const goldAt = gold.dex[sp];
    if (isGraduated(gold.dex, sp)) met[sp] = met[sp] === undefined ? goldAt : Math.min(met[sp] as number, goldAt as number);
  }
  return { dex: gold.dex, met, corrupt: gold.corrupt, unavailable: false };
}

function parseArchiveEntry(raw: unknown, fallbackId: number, lang: Lang): ArchiveEntry | null {
  const o = asObject(raw);
  if (!o) return null;
  const id = validTs(o.id) ? o.id : fallbackId;
  const species = o.species as Species;
  if (!id || !isSpeciesKey(species)) return null;
  const rawName = typeof o.name === "string" && o.name.trim() ? o.name.slice(0, 24) : null;
  const nameMode: NameMode = rawName ? normalizedNameMode(o.nameMode, species, rawName) : "default";
  const names = SPECIES[species].names[lang];
  // Gold graduates are always remembered in their final form, so a generated archive name uses that form.
  const name = nameMode === "default" ? names[names.length - 1] : rawName;
  return {
    id,
    species,
    name: name ?? defaultName(species, lang),
    nameMode,
    world: normalizeWorld(o.world) ?? "origin",
    graduatedAt: num(o.graduatedAt, id),
    tasksDone: count(o.tasksDone),
    days: count(o.days),
    careTotal: count(o.careTotal)
  };
}

function mergeArchive(perEntry: [string, unknown][], legacyRaw: unknown, lang: Lang): { archive: PetArchive; corrupt: boolean } {
  const byId = new Map<number, ArchiveEntry>();
  let corrupt = false;
  if (legacyRaw !== undefined) {
    const o = asObject(legacyRaw);
    const list = o && Array.isArray(o.entries) ? o.entries : null;
    if (!list) corrupt = true;
    else {
      for (const item of list) {
        const entry = parseArchiveEntry(item, 0, lang);
        if (entry) byId.set(entry.id, entry);
      }
    }
  }
  for (const [key, raw] of perEntry) {
    const entry = parseArchiveEntry(raw, Number(key.slice(ARCHIVE_PREFIX.length)), lang);
    if (entry) byId.set(entry.id, entry);
  }
  const archive = Array.from(byId.values()).sort((a, b) => a.graduatedAt - b.graduatedAt);
  return { archive, corrupt };
}

/** Reads every graduated companion: one key per companion id, plus the legacy list if still around. */
export async function readArchive(lang: Lang = nt.context.language): Promise<{ archive: PetArchive; corrupt: boolean; unavailable: boolean }> {
  const keysRead = await readKeys();
  if (keysRead.kind === "unavailable") return { archive: [], corrupt: false, unavailable: true };
  const entryKeys = keysRead.keys.filter(
    (k) => k.startsWith(ARCHIVE_PREFIX) && /^\d+$/.test(k.slice(ARCHIVE_PREFIX.length)) && k !== ARCHIVE_KEY
  );
  const [legacyRead, valReads] = await Promise.all([readKey(ARCHIVE_KEY), Promise.all(entryKeys.map((k) => readKey(k)))]);
  if (legacyRead.kind === "unavailable" || valReads.some(isUnavailable)) {
    return { archive: [], corrupt: false, unavailable: true };
  }
  const merged = mergeArchive(entryKeys.map((k, i) => [k, readValue(valReads[i])] as [string, unknown]), readValue(legacyRead), lang);
  return { ...merged, unavailable: false };
}

function parseSettings(raw: unknown): { settings: Settings; corrupt: boolean } {
  if (raw === undefined) return { settings: { ...DEFAULT_SETTINGS }, corrupt: false };
  const o = asObject(raw);
  if (!o) return { settings: { ...DEFAULT_SETTINGS }, corrupt: true };
  return {
    settings: {
      reminderOn: o.reminderOn === true,
      reminderTime: normalizeTime(o.reminderTime),
      soundOn: o.soundOn !== false,
      world: normalizeWorld(o.world) ?? "origin"
    },
    corrupt: false
  };
}

/* ------------------------------------------------------------------ decay */

/** Stats after the time that passed since `statsAt`: at most 16 hours, sleep 23:00–07:00 not counted, clamped to [20, 100]. */
function preciseStats(state: PetState, now: number, pendingTasks: number) {
  const span = clamp(now - state.statsAt, 0, OFFLINE_CAP_MS);
  const awake = Math.max(0, span - nightOverlapMs(state.statsAt, state.statsAt + span));
  const hours = awake / 3600_000;
  const mood = clamp(state.mood - DECAY_PER_HOUR.mood * hours, MIN, MAX);
  return {
    satiety: clamp(state.satiety - DECAY_PER_HOUR.satiety * hours, MIN, MAX),
    mood: clamp(mood + pendingTasks * TASK_MOOD, MIN, MAX),
    clean: clamp(state.clean - DECAY_PER_HOUR.clean * hours, MIN, MAX)
  };
}

// Rounding on every passive write would make decay depend on how often a page is opened.
export function settledStats(state: PetState, now: number, pendingTasks = 0) {
  const raw = preciseStats(state, now, pendingTasks);
  const satiety = round1(raw.satiety);
  const mood = round1(raw.mood);
  const clean = round1(raw.clean);
  const decayed = satiety !== state.satiety || mood !== state.mood || clean !== state.clean;
  return { satiety, mood, clean, decayed };
}

export function careAvailability(action: CareAction, cooldown: Record<CareAction, number>, today: DayCare, now: number): { ok: boolean; reason: "ready" | "cooldown" | "daily"; leftMs: number } {
  const used = today[action] || 0;
  if (used >= CARE[action].daily) return { ok: false, reason: "daily", leftMs: 0 };
  const leftMs = Math.max(0, (cooldown[action] || 0) - now);
  if (leftMs > 0) return { ok: false, reason: "cooldown", leftMs };
  return { ok: true, reason: "ready", leftMs: 0 };
}

/* ------------------------------------------------------------------ reads */

/** Storage read that keeps "absent" apart from "the host could not answer". */
type KeyRead = { kind: "ok"; value: unknown } | { kind: "not_found" } | { kind: "unavailable" };
type KeysRead = { kind: "ok"; keys: string[] } | { kind: "unavailable" };
const isUnavailable = (r: KeyRead): boolean => r.kind === "unavailable";
const readValue = (r: KeyRead): unknown => (r.kind === "ok" ? r.value : undefined);

async function readKey(key: string): Promise<KeyRead> {
  try {
    const value = await nt.storage.get(key);
    return value === undefined ? { kind: "not_found" } : { kind: "ok", value };
  } catch {
    return { kind: "unavailable" };
  }
}

async function readKeys(): Promise<KeysRead> {
  try {
    return { kind: "ok", keys: await nt.storage.keys() };
  } catch {
    return { kind: "unavailable" };
  }
}

async function readCompletionCount() {
  try {
    const data = await nt.data();
    // Repeating tasks record every repetition; one-off tasks only end with done_at.
    const records = data.completions ?? [];
    const recorded = new Set(records.map((c) => c.task_id));
    const onceIds = (data.tasks ?? [])
      .filter((t) => t.done_at !== null && !t.dropped && !recorded.has(t.id) && typeof t.id === "string")
      .map((t) => t.id);
    const repeatKeys = records
      .filter((c) => !c.deleted)
      .map((c) => {
        // Real records carry task_id/due/done/again; the id/completedAt fallbacks keep old test data distinct.
        const r = c as unknown as Record<string, unknown>;
        return JSON.stringify([r.task_id ?? r.id ?? "", r.due ?? "", r.done ?? "", r.again ?? "", r.completedAt ?? ""]);
      });
    const task = nt.context.task ? data.tasks?.find((t) => t.id === nt.context.task) : undefined;
    const detailOpen = !!task && task.done_at === null && !task.dropped && (!!task.due?.repeat || !recorded.has(task.id));
    return { repeatKeys, onceIds, detailOpen, unavailable: false };
  } catch {
    return { repeatKeys: [], onceIds: [], detailOpen: false, unavailable: true };
  }
}

/** Thrown when a write depends on data the host could not read; callers stop instead of guessing. */
export class StorageUnavailableError extends Error {
  constructor() {
    super("storage unavailable");
    this.name = "StorageUnavailableError";
  }
}

export async function readSettings(): Promise<{ settings: Settings; corrupt: boolean; unavailable: boolean }> {
  const raw = await readKey(SETTINGS_KEY);
  if (raw.kind === "unavailable") return { settings: { ...DEFAULT_SETTINGS }, corrupt: false, unavailable: true };
  return { ...parseSettings(readValue(raw)), unavailable: false };
}

export async function saveSettings(next: Settings): Promise<void> {
  const value = { reminderOn: !!next.reminderOn, reminderTime: normalizeTime(next.reminderTime), soundOn: !!next.soundOn, world: normalizeWorld(next.world) ?? "origin" };
  await nt.storage.set(SETTINGS_KEY, value);
}

export type SnapshotRead = { ok: true; snap: Snapshot } | { ok: false; reason: "storage_unavailable" };
const STORAGE_DOWN = { ok: false, reason: "storage_unavailable" } as const;

/** Reads the save keys and the completion records, settles stats in memory, derives everything. Writes nothing.
 *  Any failed read fails the whole snapshot: an empty collection or a missing pet would otherwise look real.
 *  Once state/v1 carries the care ledger, the legacy care/* documents are not read at all. */
export async function readSnapshot(now = Date.now(), lang: Lang = nt.context.language): Promise<SnapshotRead> {
  const today = dayStr(now);
  const [petRead, pending] = await Promise.all([readKey(PET_KEY), readKey(PENDING_HATCH_KEY)]);
  if (isUnavailable(petRead) || pending.kind !== "not_found") return STORAGE_DOWN;
  const [stateRead, settingsRead, completed, dexParsed, archiveParsed] = await Promise.all([
    readKey(STATE_KEY),
    readKey(SETTINGS_KEY),
    readCompletionCount(),
    readDex(),
    readArchive(lang)
  ]);
  if (isUnavailable(stateRead) || isUnavailable(settingsRead) || completed.unavailable || dexParsed.unavailable || archiveParsed.unavailable) {
    return STORAGE_DOWN;
  }
  const petParsed = parsePet(readValue(petRead), now, lang);
  const stateParsed = parseState(readValue(stateRead), now);
  const settingsParsed = parseSettings(readValue(settingsRead));

  let careCorrupt = false;
  let careXp = 0;
  let careTotal = 0;
  let todayCare: DayCare = { feed: 0, play: 0, clean: 0 };
  const ledger = stateParsed.state.care;
  if (ledger) {
    careTotal = ledger.total;
    careXp = ledger.total * CARE_XP;
    if (ledger.day === today) todayCare = { ...ledger.counts };
  } else {
    // Legacy save (no ledger yet): the old per-day documents are the only source. This scan stops
    // once settleOnOpen or performCare folds them into state/v1.
    const keysRead = await readKeys();
    if (keysRead.kind === "unavailable") return STORAGE_DOWN;
    const careKeys = keysRead.keys.filter((k) => k.startsWith(CARE_PREFIX) && /^care\/\d{4}-\d{2}-\d{2}$/.test(k));
    const careReads = await Promise.all(careKeys.map((k) => readKey(k)));
    if (careReads.some(isUnavailable)) return STORAGE_DOWN;
    for (let i = 0; i < careKeys.length; i++) {
      const parsed = parseCare(readValue(careReads[i]));
      if (parsed.corrupt) careCorrupt = true;
      const sum = parsed.care.feed + parsed.care.play + parsed.care.clean;
      careTotal += sum;
      careXp += sum * CARE_XP;
      if (careKeys[i] === CARE_PREFIX + today) todayCare = parsed.care;
    }
  }

  const state = stateParsed.state;
  const pet = petParsed.pet;
  // A hatch may span the parallel reads. Never join a newborn to the previous care ledger.
  if (!(await currentPetMatches(asObject(readValue(petRead))?.hatchedAt))) return STORAGE_DOWN;
  // Credits only ever grow. A count-based high-water mark lost track after an unchecked task was
  // replaced, and lowering the hatch baseline let old tasks pay out again.
  const onceCredits = [...new Set([...(state.creditedOnce ?? []), ...completed.onceIds])].sort();
  const repeatCredits = [...new Set([...(state.creditedRepeats ?? []), ...completed.repeatKeys])].sort();
  const completedCount = onceCredits.length + repeatCredits.length;
  // Tasks completed since the last settled write are worth +3 mood each. Fold them into the
  // derived mood so reads show the real value, and any later state write persists them together
  // with the new completion count instead of silently dropping the mood.
  const pendingTasks = state.knownCompletions >= 0 ? Math.max(0, completedCount - state.knownCompletions) : 0;
  const settled = settledStats(state, now, pendingTasks);
  const legacyBase = !!pet && pet.baseCompletions < 0;
  const baseCompletions = !pet || legacyBase ? completedCount : pet.baseCompletions;
  const petXp = pet ? Math.max(0, completedCount - baseCompletions) * TASK_XP : completedCount * TASK_XP;
  // A legacy save counted every task ever finished, including ones from before hatch; a one-time reset
  // keeps only the experience that was really earned by caring.
  const floor = pet ? (legacyBase ? 0 : pet.xpFloor) : 0;
  // A legacy floor may exceed the remaining history. New rewards start on top of that balance.
  const earned = !pet || legacyBase ? 0 : (state.bankedXp ?? floor) + pendingTasks * TASK_XP;
  const totalXp = Math.max(floor, petXp + careXp, earned);
  const level = levelFromXp(totalXp);
  const stage = pet ? stageFromLevel(pet.species, level) : 1;
  if (pet) pet.name = companionName(pet, stage, lang);
  const days = pet ? Math.max(1, Math.round((startOfDay(now) - startOfDay(pet.hatchedAt)) / 86400_000) + 1) : 0;

  const derived: Derived = {
    petXp,
    careXp,
    baseCompletions,
    legacyBase,
    totalXp,
    level,
    stage,
    completedCount,
    careTotal,
    today: todayCare,
    days,
    nextThreshold: level < MAX_LEVEL ? threshold(level + 1) : null,
    satiety: settled.satiety,
    mood: settled.mood,
    clean: settled.clean,
    pendingTasks,
    detailEligible: completed.detailOpen && !onceCredits.includes(nt.context.task ?? ""),
    onceCredits,
    repeatCredits
  };

  return {
    ok: true,
    snap: {
    pet,
    state,
    settings: settingsParsed.settings,
    dex: dexParsed.dex,
    met: dexParsed.met,
    archive: archiveParsed.archive,
    derived,
    corrupt: { pet: petParsed.corrupt, state: stateParsed.corrupt, care: careCorrupt || stateParsed.corrupt, settings: settingsParsed.corrupt, dex: dexParsed.corrupt, archive: archiveParsed.corrupt },
    repairedSpecies: petParsed.repaired,
    clockBack: stateParsed.clockBack
    }
  };
}

/* ----------------------------------------------------------------- writes */

function stateValue(s: PetState): Record<string, Json> {
  const out: Record<string, Json> = {
    satiety: s.satiety,
    mood: s.mood,
    clean: s.clean,
    statsAt: s.statsAt,
    cooldown: { feed: s.cooldown.feed, play: s.cooldown.play, clean: s.cooldown.clean },
    lastVisitDate: s.lastVisitDate,
    knownCompletions: s.knownCompletions,
    rev: s.rev
  };
  if (s.care) out.care = { day: s.care.day, counts: { feed: s.care.counts.feed, play: s.care.counts.play, clean: s.care.counts.clean }, total: s.care.total };
  if (s.bankedXp !== undefined) out.bankedXp = s.bankedXp;
  if (s.unheardTasks) out.unheardTasks = s.unheardTasks;
  if (s.creditedOnce) out.creditedOnce = [...s.creditedOnce];
  if (s.creditedRepeats) out.creditedRepeats = [...s.creditedRepeats];
  if (s.lastOpId) out.lastOpId = s.lastOpId;
  if (s.lastOp) {
    const op = s.lastOp;
    out.lastOp = {
      id: op.id,
      action: op.action,
      gain: op.gain,
      xp: op.xp,
      level: op.level,
      stage: op.stage,
      satiety: op.satiety,
      mood: op.mood,
      clean: op.clean,
      careToday: { feed: op.careToday.feed, play: op.careToday.play, clean: op.careToday.clean },
      leveledTo: op.leveledTo,
      evolvedTo: op.evolvedTo
    };
  }
  return out;
}

export async function writeState(s: PetState): Promise<void> {
  await nt.storage.set(STATE_KEY, stateValue(s));
}

type StateCommit = "ok" | "conflict" | "unavailable";

// Same-origin frames can share a Web Lock. Opaque host frames still use identity/rev checks.
async function withSaveLock<T>(job: () => Promise<T>): Promise<T> {
  let started = false;
  try {
    const locks = globalThis.navigator?.locks;
    if (locks) return await locks.request("oahgnoh/pocket-den/save", () => {
      started = true;
      return job();
    });
  } catch (error) {
    if (started || (error as Error)?.name !== "SecurityError") throw error;
  }
  return job();
}

async function currentPetMatches(expected: unknown): Promise<boolean> {
  const [pet, pending] = await Promise.all([readKey(PET_KEY), readKey(PENDING_HATCH_KEY)]);
  return pet.kind !== "unavailable" && pending.kind === "not_found" && asObject(readValue(pet))?.hatchedAt === expected;
}

async function commitState(next: PetState, baseRev: number, hatchedAt: number): Promise<StateCommit> {
  return withSaveLock<StateCommit>(async () => {
    if (!(await currentPetMatches(hatchedAt))) return "unavailable";
    const current = await readKey(STATE_KEY);
    if (current.kind === "unavailable") return "unavailable";
    const stored = asObject(readValue(current));
    if (count(stored?.rev) !== baseRev) return "conflict";
    await nt.storage.set(STATE_KEY, stateValue(next));
    // Without CAS, two writers may both have passed the same rev check. Retry the lost operation.
    const check = await readKey(STATE_KEY);
    if (check.kind !== "ok") return "unavailable";
    const saved = asObject(check.value);
    if (saved?.rev === next.rev && saved.lastOpId !== next.lastOpId) return "conflict";
    return "ok";
  });
}

/** Read → validate → commit attempts before a writer gives up on a busy state/v1. */
const STATE_COMMIT_ATTEMPTS = 4;

/** Old care/* documents are only read while state/v1 has no ledger; afterwards they are inert leftovers. */
async function purgeLegacyCare(): Promise<void> {
  try {
    const keys = await readKeys();
    if (keys.kind === "unavailable") return;
    for (const k of keys.keys) {
      if (k.startsWith(CARE_PREFIX)) await nt.storage.remove(k);
    }
  } catch {
    /* the ledger is authoritative; leftovers do not change what is read and are retried on the next open */
  }
}

let opSeq = 0;

function newOpId(now: number): string {
  opSeq += 1;
  return `care-${now.toString(36)}-${opSeq.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function lastOpOutcome(op: LastCareOp): CareOutcome {
  return {
    ok: true,
    action: op.action,
    gain: op.gain,
    satiety: op.satiety,
    mood: op.mood,
    clean: op.clean,
    xp: op.xp,
    level: op.level,
    stage: op.stage,
    careToday: { ...op.careToday },
    leveledTo: op.leveledTo,
    evolvedTo: op.evolvedTo
  };
}

function petValue(p: Pet): Record<string, Json> {
  const evolved: Record<string, Json> = {};
  for (const [k, v] of Object.entries(p.evolvedAt)) evolved[k] = v;
  return { species: p.species, name: p.name, nameMode: p.nameMode, hatchedAt: p.hatchedAt, xpFloor: p.xpFloor, baseCompletions: p.baseCompletions, seenStage: p.seenStage, evolvedAt: evolved };
}

async function writeCurrentPet(p: Pet): Promise<Pet | null> {
  return withSaveLock(async () => {
    const [raw, pending] = await Promise.all([readKey(PET_KEY), readKey(PENDING_HATCH_KEY)]);
    if (raw.kind === "unavailable" || pending.kind === "unavailable") throw new StorageUnavailableError();
    const current = asObject(readValue(raw));
    if (pending.kind !== "not_found" || current?.hatchedAt !== p.hatchedAt) return null;
    const saved = parsePet(current, p.hatchedAt, nt.context.language).pet;
    if (!saved || saved.species !== p.species) return null;
    const next = {
      ...p,
      seenStage: Math.max(saved.seenStage, p.seenStage) as StageNo,
      evolvedAt: { ...p.evolvedAt, ...saved.evolvedAt },
      xpFloor: Math.max(saved.baseCompletions < 0 ? 0 : saved.xpFloor, p.xpFloor)
    };
    await nt.storage.set(PET_KEY, petValue(next));
    return next;
  });
}

export async function writeCare(day: string, care: DayCare): Promise<void> {
  await nt.storage.set(CARE_PREFIX + day, { feed: care.feed, play: care.play, clean: care.clean });
}

/** True when a companion of this species has ever graduated. */
export function isGraduated(dex: Dex, species: Species): boolean {
  return typeof dex[species] === "number" && (dex[species] as number) > 0;
}

/** Count of graduated species across all worlds. */
export function graduatedCount(dex: Dex): number {
  return SPECIES_IDS.reduce((n, sp) => n + (isGraduated(dex, sp) ? 1 : 0), 0);
}

/** True when this species has reached Lv.5 at least once (a gold graduation counts too). */
export function isMet(met: Dex, species: Species): boolean {
  return typeof met[species] === "number" && (met[species] as number) > 0;
}

/** Count of ordinary-lit species across all worlds; this is the dex-completion count. */
export function litCount(met: Dex): number {
  return SPECIES_IDS.reduce((n, sp) => n + (isMet(met, sp) ? 1 : 0), 0);
}

/** Lights the ordinary dex entry once at Lv.5. Keeps the earliest timestamp and never clears a gold frame. */
export async function markMet(species: Species, now = Date.now()): Promise<{ met: Dex; newly: boolean }> {
  return serial(async () => {
    const { met, unavailable } = await readDex();
    if (unavailable) throw new StorageUnavailableError();
    if (isMet(met, species)) return { met, newly: false };
    await nt.storage.set(MET_PREFIX + species, now);
    return { met: { ...met, [species]: now }, newly: true };
  });
}

/**
 * Adds a gold frame in the global collection. Keeps the earliest timestamp (idempotent).
 * Returns the fresh collection and whether this call was the first gold graduation of that species.
 */
export async function markGraduated(species: Species, now = Date.now()): Promise<{ dex: Dex; met: Dex; newly: boolean }> {
  return serial(() => recordGold(species, now));
}

async function recordGold(species: Species, now: number) {
  const { dex, met, unavailable } = await readDex();
  if (unavailable) throw new StorageUnavailableError();
  if (isGraduated(dex, species)) return { dex, met, newly: false };
  const next: Dex = { ...dex, [species]: now };
  await nt.storage.set(DEX_PREFIX + species, now);
  if (!isMet(met, species)) await nt.storage.set(MET_PREFIX + species, now);
  return { dex: next, met: isMet(met, species) ? met : { ...met, [species]: now }, newly: true };
}

/**
 * Snapshots a companion into the archive at graduation. Idempotent on `id` (hatchedAt),
 * so a species raised twice leaves two separate rows and a reopened pet never duplicates.
 * `tasksDone` is this companion's own completions (completedCount - baseCompletions), not the global total.
 */
export async function archiveGraduation(snap: Snapshot, now = Date.now()): Promise<{ archive: PetArchive; newly: boolean }> {
  return serial(async () => {
    const pet = snap.pet;
    if (!pet || snap.derived.level < MAX_LEVEL || !(await currentPetMatches(pet.hatchedAt))) return { archive: snap.archive, newly: false };
    const { archive, unavailable } = await readArchive();
    if (unavailable) throw new StorageUnavailableError();
    if (archive.some((e) => e.id === pet.hatchedAt)) return { archive, newly: false };
    const d = snap.derived;
    const entry: ArchiveEntry = {
      id: pet.hatchedAt,
      species: pet.species,
      name: pet.name,
      nameMode: pet.nameMode,
      world: SPECIES[pet.species].world,
      graduatedAt: now,
      tasksDone: Math.max(0, d.completedCount - d.baseCompletions),
      days: d.days,
      careTotal: d.careTotal
    };
    await nt.storage.set(ARCHIVE_PREFIX + entry.id, { ...entry });
    const next = [...archive.filter((e) => e.id !== entry.id), entry].sort((a, b) => a.graduatedAt - b.graduatedAt);
    return { archive: next, newly: true };
  });
}

/**
 * Refreshes a companion's archive row at re-hatch / world switch so the memory reflects the
 * LAST interaction, not the graduation moment. Only max-level (graduated) companions are
 * remembered — this preserves the "graduates only" rule: a pet swapped out before graduation
 * still leaves no record. Idempotent on `id` (hatchedAt): updates an existing row in place,
 * or inserts one as a fallback if graduation-time archiving never happened.
 * `world` is derived from the species (not the current setting), so a world switch cannot
 * mislabel the outgoing companion.
 */
export async function archiveLatest(snap: Snapshot, now = Date.now()): Promise<{ archive: PetArchive; changed: boolean }> {
  return serial(async () => {
    const pet = snap.pet;
    if (!pet) return { archive: snap.archive, changed: false };
    const d = snap.derived;
    if (d.level < MAX_LEVEL) return { archive: snap.archive, changed: false };

    const read = await readArchive();
    if (read.unavailable) throw new StorageUnavailableError();
    const archive = read.archive;
    const stats = {
      name: pet.name,
      nameMode: pet.nameMode,
      world: SPECIES[pet.species].world,
      tasksDone: Math.max(0, d.completedCount - d.baseCompletions),
      days: d.days,
      careTotal: d.careTotal
    };
    const idx = archive.findIndex((e) => e.id === pet.hatchedAt);
    const entry: ArchiveEntry = idx >= 0
      ? { ...archive[idx], ...stats }
      : { id: pet.hatchedAt, species: pet.species, graduatedAt: now, ...stats };
    await nt.storage.set(ARCHIVE_PREFIX + entry.id, { ...entry });
    const next = idx >= 0 ? archive.map((e, i) => (i === idx ? entry : e)) : [...archive, entry];
    next.sort((a, b) => a.graduatedAt - b.graduatedAt);
    return { archive: next, changed: true };
  });
}

/* --------------------------------------------------------------- migration */

/**
 * One-record-per-key layout since v1.14: moves the old single-document `dex/v1` and `archive/v1`
 * into `dex/<species>` / `archive/<id>` keys, then drops the old key. Idempotent; a failed run
 * leaves the old key in place and is retried on the next open.
 */
/**
 * v2.31.0's four Roco IDs pointed at different pictures. Move those saves onto the
 * corrected species so updating cannot turn a pet into a stranger or hide its records.
 */
async function migrateV231Species(): Promise<void> {
  const marker = await readKey(V231_MIGRATION_KEY);
  if (marker.kind === "unavailable") throw new StorageUnavailableError();
  if (marker.kind === "ok" && marker.value === 1) return;
  const petRead = await readKey(PET_KEY);
  if (petRead.kind === "unavailable") throw new StorageUnavailableError();
  const oldPet = asObject(readValue(petRead));
  if (oldPet && typeof oldPet.species === "string" && Object.prototype.hasOwnProperty.call(V231_SPECIES, oldPet.species)) {
    const oldId = oldPet.species;
    const legacy = V231_SPECIES[oldId];
    let stage = legacy.archiveStage;
    if (legacy.species === "demonding") {
      stage = oldId === "abu" ? 1 : 2;
      if (levelFromXp(num(oldPet.xpFloor, 0)) >= 5) stage = 2;
    }
    const next: Record<string, unknown> = {
      ...oldPet,
      species: legacy.species,
      name: migratedV231Name(oldId, oldPet.name, legacy.species, stage),
      evolvedAt: asObject(oldPet.evolvedAt) ?? {}
    };
    if (legacy.species === "demonding" && stage === 2) {
      const evolvedAt = asObject(oldPet.evolvedAt) ?? {};
      if (!validTs(evolvedAt["2"])) next.evolvedAt = { ...evolvedAt, "2": Date.now() };
    }
    await nt.storage.set(PET_KEY, petValue(next as unknown as Pet));
  }

  const keysRead = await readKeys();
  if (keysRead.kind === "unavailable") throw new StorageUnavailableError();
  const keys = keysRead.keys;
  for (const prefix of [DEX_PREFIX, MET_PREFIX]) {
    const moving = keys.filter((k) => k.startsWith(prefix) && Object.prototype.hasOwnProperty.call(V231_SPECIES, k.slice(prefix.length)));
    if (!moving.length) continue;
    // Read every old record before touching keys: some corrected IDs are also old source IDs.
    const merged = new Map<string, number>();
    for (const key of moving) {
      const valueRead = await readKey(key);
      if (valueRead.kind === "unavailable") throw new StorageUnavailableError();
      const value = readValue(valueRead);
      if (!validTs(value)) continue;
      const target = prefix + V231_SPECIES[key.slice(prefix.length)].species;
      const current = merged.get(target);
      if (current === undefined || value < current) merged.set(target, value);
    }
    for (const key of moving) {
      await nt.storage.remove(key);
    }
    for (const [target, value] of merged) await nt.storage.set(target, value);
  }

  for (const key of keys.filter((k) => k.startsWith(ARCHIVE_PREFIX) && /^\d+$/.test(k.slice(ARCHIVE_PREFIX.length)))) {
    const rawRead = await readKey(key);
    if (rawRead.kind === "unavailable") throw new StorageUnavailableError();
    const raw = asObject(readValue(rawRead));
    if (!raw || typeof raw.species !== "string" || !Object.prototype.hasOwnProperty.call(V231_SPECIES, raw.species)) continue;
    const legacy = V231_SPECIES[raw.species];
    await nt.storage.set(key, {
      ...raw,
      species: legacy.species,
      name: migratedV231Name(raw.species, raw.name, legacy.species, legacy.archiveStage)
    });
  }
  // From here on "dimo" and "abu" are the corrected species, never the old mislabelled ones.
  await nt.storage.set(V231_MIGRATION_KEY, 1);
}

export async function migrateKeys(): Promise<void> {
  try {
    const legacyRead = await readKey(DEX_KEY);
    if (legacyRead.kind === "unavailable") return;
    const legacyDex = readValue(legacyRead);
    if (legacyDex !== undefined) {
      const o = asObject(legacyDex);
      if (o) {
        for (const [sp, v] of Object.entries(o)) {
          if (!isSpeciesKey(sp) || !validTs(v)) continue;
          // Only a confirmed absence may be filled in; an unanswered read aborts the migration.
          const current = await readKey(DEX_PREFIX + sp);
          if (current.kind === "unavailable") return;
          if (current.kind === "not_found") await nt.storage.set(DEX_PREFIX + sp, v);
        }
        await nt.storage.remove(DEX_KEY);
      }
    }
  } catch {
    /* retried next open */
  }
  try {
    const legacyRead = await readKey(ARCHIVE_KEY);
    if (legacyRead.kind === "unavailable") return;
    const legacyArchive = readValue(legacyRead);
    if (legacyArchive !== undefined) {
      const o = asObject(legacyArchive);
      const list = o && Array.isArray(o.entries) ? o.entries : null;
      if (list) {
        for (const item of list) {
          const entry = parseArchiveEntry(item, 0, nt.context.language);
          if (!entry) continue;
          const key = ARCHIVE_PREFIX + entry.id;
          const current = await readKey(key);
          if (current.kind === "unavailable") return;
          if (current.kind === "not_found") await nt.storage.set(key, { ...entry });
        }
        await nt.storage.remove(ARCHIVE_KEY);
      }
    }
  } catch {
    /* retried next open */
  }
  try {
    await migrateV231Species();
  } catch {
    /* retried next open */
  }
  try {
    // Only a state/v1 that already carries the ledger may discard the old per-day documents; a
    // legacy save still needs them until settleOnOpen or performCare writes the ledger.
    const stateRead = await readKey(STATE_KEY);
    if (stateRead.kind === "ok" && parseState(readValue(stateRead), Date.now()).state.care) await purgeLegacyCare();
  } catch {
    /* retried next open */
  }
}

/* ------------------------------------------------------------- page opening */

export type OpenResult =
  | {
      ok: true;
      snap: Snapshot;
      /** Completions that happened since this pet last looked (only when we had a known count). */
      missedDone: number;
      /** Species of a companion that newly graduated on this open, if any. */
      graduatedNow: Species | null;
      /** Retained for callers: the Dex Master celebration now belongs to ordinary completion at Lv.5. */
      graduatedAll: boolean;
    }
  | { ok: false; reason: "storage_unavailable" };

/** Panels can recover an interrupted hatch but must not spend a visit or a celebration. */
export async function readPanelSnapshot(now = Date.now(), lang: Lang = nt.context.language): Promise<SnapshotRead> {
  try {
    await recoverPendingHatch(now);
  } catch {
    return STORAGE_DOWN;
  }
  await migrateKeys();
  return readSnapshot(now, lang);
}

function settledState(snap: Snapshot, now: number): PetState {
  const d = snap.derived;
  return {
    ...snap.state,
    ...preciseStats(snap.state, now, d.pendingTasks),
    statsAt: now,
    lastVisitDate: dayStr(now),
    knownCompletions: d.completedCount,
    bankedXp: d.totalXp,
    unheardTasks: 0,
    creditedOnce: d.onceCredits,
    creditedRepeats: d.repeatCredits,
    rev: snap.state.rev + 1
  };
}

/** Only the room consumes offline feedback and first-graduation celebrations. */
export async function settleOnOpen(now = Date.now(), lang: Lang = nt.context.language): Promise<OpenResult> {
  const read = await readPanelSnapshot(now, lang);
  if (!read.ok) return read;
  const snap = read.snap;
  if (!snap.pet) return { ok: true, snap, missedDone: 0, graduatedNow: null, graduatedAll: false };
  const today = dayStr(now);
  const d = snap.derived;
  const missedDone = d.pendingTasks + (snap.state.unheardTasks ?? 0);

  // Reaching the growth stage at Lv.5 lights the ordinary dex entry. This also backfills any
  // in-progress pet from an older version; a legacy gold key already counts as met via readDex.
  if (d.level >= MET_LEVEL && !isMet(snap.met, snap.pet.species)) {
    const m = await markMet(snap.pet.species, now);
    snap.met = m.met;
  }

  // A pet at max level lights up its species in the global collection. Idempotent, and keeps
  // legacy saves that are already past the new cap consistent without resetting their experience.
  let graduatedNow: Species | null = null;
  let dexNewly = false;
  if (d.level >= MAX_LEVEL && !isGraduated(snap.dex, snap.pet.species)) {
    const g = await markGraduated(snap.pet.species, now);
    snap.dex = g.dex;
    snap.met = g.met;
    dexNewly = g.newly;
  }

  // Snapshot this companion into the archive at graduation (idempotent on hatchedAt).
  // Runs regardless of whether the species was already in the dex — raising the same species twice leaves two rows.
  if (d.level >= MAX_LEVEL) {
    const a = await archiveGraduation(snap, now);
    snap.archive = a.archive;
    // Celebrate each companion's first graduation, not only the first time its species is lit.
    if (a.newly || dexNewly) graduatedNow = snap.pet.species;
  }
  // Ordinary completion is no longer tied to this graduation: the last new species may have
  // been met at Lv.5 long before its gold frame arrives. The gold ceremony therefore never
  // doubles as the old "all graduated" popup.
  const graduatedAll = false;

  const migratingCare = snap.state.care === undefined;
  const needsState =
    migratingCare ||
    snap.state.bankedXp !== d.totalXp ||
    !!snap.state.unheardTasks ||
    snap.state.lastVisitDate !== today ||
    snap.state.knownCompletions !== d.completedCount ||
    !sameIds(snap.state.creditedOnce, d.onceCredits) ||
    !sameIds(snap.state.creditedRepeats, d.repeatCredits) ||
    snap.clockBack ||
    snap.corrupt.state ||
    d.satiety !== round1(snap.state.satiety) ||
    d.mood !== round1(snap.state.mood) ||
    d.clean !== round1(snap.state.clean);
  if (needsState) {
    // Fold legacy care/* counts into state/v1 once; a state that already has its ledger keeps it as is.
    const ledger: CareLedger = snap.state.care ?? { day: today, counts: { ...d.today }, total: d.careTotal };
    const nextState = { ...settledState(snap, now), care: ledger };
    try {
      const committed = await commitState(nextState, snap.state.rev, snap.pet.hatchedAt);
      if (committed === "ok") {
        snap.state = nextState;
        d.pendingTasks = 0;
        if (migratingCare) await purgeLegacyCare();
      } else if (!(await currentPetMatches(snap.pet.hatchedAt))) {
        return STORAGE_DOWN;
      }
      // "conflict": another page settled state/v1 meanwhile and its write is the fresher one.
      // If only the state was unavailable, the next open retries the settle.
    } catch {
      /* same as above */
    }
  }
  // Write the floor only after banking the matching IDs: a failed state write must not pay twice.
  if (snap.state.bankedXp === d.totalXp && (snap.pet.xpFloor !== d.totalXp || d.legacyBase || snap.repairedSpecies)) {
    try {
      const saved = await writeCurrentPet({ ...snap.pet, xpFloor: d.totalXp, baseCompletions: d.baseCompletions });
      if (!saved) return STORAGE_DOWN;
      snap.pet = saved;
    } catch {
      /* The banked state remains authoritative until the next open. */
    }
  }
  return { ok: true, snap, missedDone, graduatedNow, graduatedAll };
}

/* ------------------------------------------------------------------ hatch */

/** A committed hatch waiting to finish. The new pet in pet/v1 is the commit marker; the departing
 *  companion and its refreshed archive row travel with the record so a retry can finish on its own. */
interface PendingHatch {
  at: number;
  pet: Pet;
  state: PetState;
  previous: { pet: Pet; entry: ArchiveEntry | null } | null;
  careKeys: string[];
}

function pendingPet(raw: unknown): Pet | null {
  const o = asObject(raw);
  if (!o) return null;
  const species = o.species as Species;
  if (!isSpeciesKey(species) || !validTs(o.hatchedAt)) return null;
  const name = typeof o.name === "string" ? cleanName(o.name, species) : null;
  const nameMode: NameMode = name && name.ok ? normalizedNameMode(o.nameMode, species, name.name) : "default";
  const evolvedAt: Record<string, number> = {};
  const evolved = asObject(o.evolvedAt);
  if (evolved) for (const [k, v] of Object.entries(evolved)) if (validTs(v)) evolvedAt[k] = v;
  return {
    species,
    name: name?.ok ? name.name : defaultName(species, "zh"),
    nameMode,
    hatchedAt: o.hatchedAt,
    xpFloor: Math.max(0, num(o.xpFloor, 0)),
    baseCompletions: num(o.baseCompletions, -1),
    seenStage: Math.min(formCount(species), Math.max(1, Math.round(num(o.seenStage, 1)))) as StageNo,
    evolvedAt
  };
}

function pendingState(raw: unknown): PetState | null {
  const o = asObject(raw);
  const cooldown = o ? asObject(o.cooldown) : null;
  if (!o || !cooldown) return null;
  const ledger = parseCareLedger(o.care);
  const lastOp = parseLastOp(o.lastOp);
  const state: PetState = {
    satiety: clamp(num(o.satiety, DEFAULT_STATS.satiety), MIN, MAX),
    mood: clamp(num(o.mood, DEFAULT_STATS.mood), MIN, MAX),
    clean: clamp(num(o.clean, DEFAULT_STATS.clean), MIN, MAX),
    statsAt: num(o.statsAt, 0),
    cooldown: { feed: num(cooldown.feed, 0), play: num(cooldown.play, 0), clean: num(cooldown.clean, 0) },
    lastVisitDate: typeof o.lastVisitDate === "string" ? o.lastVisitDate : "",
    knownCompletions: num(o.knownCompletions, -1),
    bankedXp: 0,
    rev: Math.max(0, Math.trunc(num(o.rev, 0)))
  };
  if (ledger.ledger) state.care = ledger.ledger;
  const once = creditIds(o.creditedOnce);
  const repeats = creditIds(o.creditedRepeats);
  if (once) state.creditedOnce = once;
  if (repeats) state.creditedRepeats = repeats;
  if (lastOp) {
    state.lastOpId = lastOp.id;
    state.lastOp = lastOp;
  }
  return state;
}

function parsePending(raw: unknown): PendingHatch | null {
  const o = asObject(raw);
  if (!o) return null;
  const pet = pendingPet(o.pet);
  const state = pendingState(o.state);
  if (!pet || !state) return null;
  let previous: PendingHatch["previous"] = null;
  if (o.previous !== null && o.previous !== undefined) {
    const prev = asObject(o.previous);
    const prevPet = prev ? pendingPet(prev.pet) : null;
    if (!prev || !prevPet) return null;
    let entry: ArchiveEntry | null = null;
    if (prev.entry !== null && prev.entry !== undefined) {
      entry = parseArchiveEntry(prev.entry, 0, nt.context.language);
      if (!entry) return null;
    }
    previous = { pet: prevPet, entry };
  }
  const careKeys = Array.isArray(o.careKeys)
    ? o.careKeys.filter((k): k is string => typeof k === "string" && k.startsWith(CARE_PREFIX))
    : [];
  return { at: num(o.at, 0), pet, state, previous, careKeys };
}

/** The archive row a departing companion leaves when the new one is welcomed. Mirrors archiveLatest:
 *  only Lv.12 companions are remembered, and an existing row is refreshed with the last stats. */
function archiveEntryForDeparting(snap: Snapshot, now: number): ArchiveEntry | null {
  const pet = snap.pet;
  const d = snap.derived;
  if (!pet || d.level < MAX_LEVEL) return null;
  const existing = snap.archive.find((e) => e.id === pet.hatchedAt);
  return {
    id: pet.hatchedAt,
    species: pet.species,
    name: pet.name,
    nameMode: pet.nameMode,
    world: SPECIES[pet.species].world,
    graduatedAt: existing?.graduatedAt ?? now,
    tasksDone: Math.max(0, d.completedCount - d.baseCompletions),
    days: d.days,
    careTotal: d.careTotal
  };
}

/** Forward-only replay. Every step is idempotent, and the pending record outlives them all. */
async function applyPendingHatch(pending: PendingHatch): Promise<void> {
  await nt.storage.set(PET_KEY, petValue(pending.pet));
  await nt.storage.set(STATE_KEY, stateValue(pending.state));
  if (pending.previous?.entry) {
    const entry = pending.previous.entry;
    await recordGold(entry.species, entry.graduatedAt);
    await nt.storage.set(ARCHIVE_PREFIX + entry.id, { ...entry });
  }
  for (const key of pending.careKeys) await nt.storage.remove(key);
  await nt.storage.remove(PENDING_HATCH_KEY);
}

function recoverPendingHatchInner(now: number): Promise<void> {
  return withSaveLock(() => replayHatch(now));
}

async function replayHatch(now: number): Promise<void> {
  const pendingRead = await readKey(PENDING_HATCH_KEY);
  if (pendingRead.kind === "unavailable") throw new StorageUnavailableError();
  if (pendingRead.kind === "not_found") return;
  const pending = parsePending(pendingRead.value);
  if (!pending) {
    // Nothing was touched before the record was complete, so an unreadable record can only be dropped.
    await nt.storage.remove(PENDING_HATCH_KEY);
    return;
  }
  const petRead = await readKey(PET_KEY);
  if (petRead.kind === "unavailable") throw new StorageUnavailableError();
  const current = asObject(readValue(petRead));
  const currentAt = num(current?.hatchedAt, NaN);
  const isNew = currentAt === pending.pet.hatchedAt;
  const isOld = pending.previous !== null && currentAt === pending.previous.pet.hatchedAt;
  if (current !== null && !isNew && !isOld) {
    // A third companion was hatched elsewhere after this record was written: never overwrite it.
    // Only the archive row the committed hatch promised for the previous companion is still owed.
    const entry = pending.previous?.entry;
    if (entry) {
      await recordGold(entry.species, entry.graduatedAt);
      const key = ARCHIVE_PREFIX + entry.id;
      const existing = await readKey(key);
      if (existing.kind === "unavailable") throw new StorageUnavailableError();
      if (existing.kind === "not_found") await nt.storage.set(key, { ...entry });
    }
    await nt.storage.remove(PENDING_HATCH_KEY);
    return;
  }
  await applyPendingHatch(pending);
  void now;
}

/** Finishes a hatch that was interrupted after it was committed. Safe to call at any time. */
export function recoverPendingHatch(now = Date.now()): Promise<void> {
  return serial(() => recoverPendingHatchInner(now));
}

export async function hatchPet(species: Species, inputName: string, now = Date.now(), lang: Lang = nt.context.language): Promise<Pet> {
  const cleaned = cleanName(inputName, species);
  if (!cleaned.ok) throw new Error("invalid name");
  return serial(async () => {
    await recoverPendingHatchInner(now);
    const read = await readSnapshot(now, lang);
    if (!read.ok) throw new StorageUnavailableError();
    const snap = read.snap;
    const keysRead = await readKeys();
    if (keysRead.kind === "unavailable") throw new StorageUnavailableError();
    const completed = snap.derived.completedCount;
    const pet: Pet = {
      species,
      name: cleaned.name,
      nameMode: cleaned.name === defaultName(species, lang) ? "default" : "custom",
      hatchedAt: now,
      xpFloor: 0,
      baseCompletions: completed,
      seenStage: 1,
      evolvedAt: {}
    };
    const state: PetState = {
      satiety: DEFAULT_STATS.satiety,
      mood: DEFAULT_STATS.mood,
      clean: DEFAULT_STATS.clean,
      statsAt: now,
      cooldown: { feed: 0, play: 0, clean: 0 },
      lastVisitDate: dayStr(now),
      knownCompletions: completed,
      bankedXp: 0,
      creditedOnce: [...snap.derived.onceCredits],
      creditedRepeats: [...snap.derived.repeatCredits],
      rev: snap.state.rev + 1,
      // A new companion never inherits the old one's care counts or total, whatever care/* leftovers exist.
      care: { day: dayStr(now), counts: { feed: 0, play: 0, clean: 0 }, total: 0 }
    };
    // Care records are per-day, not per-companion; clear leftovers so a new pal always starts from zero care XP.
    const pending: PendingHatch = {
      at: now,
      pet,
      state,
      previous: snap.pet ? { pet: snap.pet, entry: archiveEntryForDeparting(snap, now) } : null,
      careKeys: keysRead.keys.filter((k) => k.startsWith(CARE_PREFIX))
    };
    // The single commit point: before this write the old pet is untouched; after it the new pet always wins.
    await withSaveLock(async () => {
      if (!(await currentPetMatches(snap.pet?.hatchedAt))) throw new StorageUnavailableError();
      const current = await readKey(STATE_KEY);
      if (isUnavailable(current) || count(asObject(readValue(current))?.rev) !== snap.state.rev) throw new StorageUnavailableError();
      await nt.storage.set(PENDING_HATCH_KEY, pending as unknown as NonNullable<Json>);
      await applyPendingHatch(pending);
    });
    return pet;
  });
}

/* -------------------------------------------------------------- care action */

export interface CareOutcome {
  ok: true;
  action: CareAction;
  gain: number;
  satiety: number;
  mood: number;
  clean: number;
  xp: number;
  level: number;
  stage: StageNo;
  careToday: DayCare;
  /** Set when this action pushed the level up (the highest level reached). */
  leveledTo: number | null;
  /** True when this action is what first made a new stage reachable. */
  evolvedTo: StageNo | null;
}

export interface CareRefusal {
  ok: false;
  reason: "not_hatched" | "cooldown" | "daily_limit" | "busy" | "storage_unavailable";
  action: CareAction;
  remainingSeconds?: number;
}

let queue: Promise<unknown> = Promise.resolve();

/** Serialises care actions inside one page, so double taps can't both read the same counts. */
function serial<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job, job);
  queue = run.catch(() => undefined);
  return run;
}

/**
 * One care action: validate against today's counts and the cooldown, then commit stats, cooldown and
 * the care ledger in ONE state/v1 set. Passing a stable opId makes retries idempotent; a concurrent
 * writer that moved rev first makes this re-read and validate again instead of overwriting it.
 */
export function performCare(action: CareAction, now = Date.now(), options: { lang?: Lang; opId?: string; hatchedAt?: number } = {}): Promise<CareOutcome | CareRefusal> {
  return serial(async () => {
    await recoverPendingHatchInner(now);
    const opId = options.opId ?? newOpId(now);
    let expected = options.hatchedAt;
    for (let attempt = 0; attempt < STATE_COMMIT_ATTEMPTS; attempt++) {
      const read = await readSnapshot(now, options.lang ?? nt.context.language);
      if (!read.ok) return { ok: false, reason: "storage_unavailable", action } as CareRefusal;
      const snap = read.snap;
      if (!snap.pet) return { ok: false, reason: "not_hatched", action } as CareRefusal;
      expected ??= snap.pet.hatchedAt;
      if (expected !== snap.pet.hatchedAt) return { ok: false, reason: "busy", action } as CareRefusal;
      // Same opId already committed (e.g. the response was lost and the request replayed): replay its answer.
      const last = snap.state.lastOp;
      if (snap.state.lastOpId === opId && last && last.id === opId && last.action === action) return lastOpOutcome(last);
      const avail = careAvailability(action, snap.state.cooldown, snap.derived.today, now);
      if (!avail.ok) {
        return avail.reason === "daily"
          ? ({ ok: false, reason: "daily_limit", action } as CareRefusal)
          : ({ ok: false, reason: "cooldown", action, remainingSeconds: Math.ceil(avail.leftMs / 1000) } as CareRefusal);
      }
      const today = dayStr(now);
      const d = snap.derived;
      const before: DayCare = { ...d.today };
      const stats = { satiety: d.satiety, mood: d.mood, clean: d.clean };
      const def = CARE[action];
      stats[def.stat] = clamp(round1(stats[def.stat] + def.amount), MIN, MAX);
      const after: DayCare = { ...before, [action]: before[action] + 1 };
      const totalXp = d.totalXp + CARE_XP;
      const level = levelFromXp(totalXp);
      const stage = stageFromLevel(snap.pet.species, level);
      const prevStage = stageFromLevel(snap.pet.species, d.level);
      const outcome: CareOutcome = {
        ok: true,
        action,
        gain: round1(stats[def.stat] - d[def.stat]),
        satiety: stats.satiety,
        mood: stats.mood,
        clean: stats.clean,
        xp: totalXp,
        level,
        stage,
        careToday: after,
        leveledTo: level > d.level ? level : null,
        evolvedTo: stage > prevStage ? stage : null
      };
      const nextState: PetState = {
        ...settledState(snap, now),
        [def.stat]: stats[def.stat],
        cooldown: { ...snap.state.cooldown, [action]: now + def.cooldownMs },
        bankedXp: totalXp,
        unheardTasks: (snap.state.unheardTasks ?? 0) + d.pendingTasks,
        care: { day: today, counts: after, total: d.careTotal + 1 },
        lastOpId: opId,
        lastOp: {
          id: opId,
          action,
          gain: outcome.gain,
          xp: outcome.xp,
          level: outcome.level,
          stage: outcome.stage,
          satiety: outcome.satiety,
          mood: outcome.mood,
          clean: outcome.clean,
          careToday: after,
          leveledTo: outcome.leveledTo,
          evolvedTo: outcome.evolvedTo
        }
      };
      const committed = await commitState(nextState, snap.state.rev, expected);
      if (committed === "unavailable") return { ok: false, reason: "storage_unavailable", action } as CareRefusal;
      if (committed === "conflict") continue;
      // First write after a legacy save also retires the old per-day documents; the ledger wins from now on.
      if (!snap.state.care) await purgeLegacyCare();
      return outcome;
    }
    return { ok: false, reason: "busy", action } as CareRefusal;
  });
}

/* ------------------------------------------------- tasks done while visible */

/**
 * Persists pending task completions (their +3 mood each is already folded into derived.mood):
 * one state write that records the new completion count. Returns what changed, including how many
 * completions were newly counted.
 */
export async function claimTaskMood(now = Date.now(), expected?: number): Promise<{ mood: number; level: number; stage: StageNo; leveledTo: number | null; totalXp: number; applied: number } | null> {
  return serial(async () => {
    await recoverPendingHatchInner(now);
    for (let attempt = 0; attempt < STATE_COMMIT_ATTEMPTS; attempt++) {
      const read = await readSnapshot(now);
      if (!read.ok) throw new StorageUnavailableError();
      const snap = read.snap;
      if (!snap.pet) return null;
      expected ??= snap.pet.hatchedAt;
      if (expected !== snap.pet.hatchedAt) return null;
      const d = snap.derived;
      const nextState = settledState(snap, now);
      const committed = await commitState(nextState, snap.state.rev, expected);
      if (committed === "unavailable") throw new StorageUnavailableError();
      if (committed === "conflict") continue;
      const applied = d.pendingTasks + (snap.state.unheardTasks ?? 0);
      return { mood: d.mood, level: d.level, stage: d.stage, leveledTo: null, totalXp: d.totalXp, applied };
    }
    // Another page kept winning the race: report failure so the caller keeps its pending completions.
    throw new StorageUnavailableError();
  });
}

/** An animation can finish after a handover. Never apply it to a different companion. */
export async function updatePet(patch: { hatchedAt: number; seenStage: StageNo; evolvedAt: Record<string, number> }, now = Date.now()): Promise<Pet | null> {
  return serial(async () => {
    await recoverPendingHatchInner(now);
    const read = await readSnapshot(now);
    if (!read.ok) throw new StorageUnavailableError();
    const snap = read.snap;
    if (!snap.pet || snap.pet.hatchedAt !== patch.hatchedAt) return null;
    const forms = snap.derived.stage;
    const evolvedAt = { ...snap.pet.evolvedAt };
    for (const [k, v] of Object.entries(patch.evolvedAt)) {
      const st = Number(k);
      if (Number.isInteger(st) && st >= 2 && st <= forms && (evolvedAt[k] === undefined || v < evolvedAt[k])) evolvedAt[k] = v;
    }
    const next: Pet = {
      ...snap.pet,
      xpFloor: Math.max(snap.derived.legacyBase ? 0 : snap.pet.xpFloor, snap.state.bankedXp ?? 0),
      baseCompletions: snap.derived.baseCompletions,
      seenStage: Math.min(forms, Math.max(snap.pet.seenStage, patch.seenStage)) as StageNo,
      evolvedAt
    };
    return writeCurrentPet(next);
  });
}

/* ----------------------------------------------------------------- misc */

/** Status word tier for a stat: 0 = 70+, 1 = 40–69, 2 = 20–39. */
export function statTier(v: number): 0 | 1 | 2 {
  return v >= 70 ? 0 : v >= 40 ? 1 : 2;
}

export function speciesColor(species: Species): string {
  return SPECIES[species].color;
}
