// Daily reminder scheduling: at most one notification a day, only when the user hasn't opened Pocket Den that day.
import { dayStr, PET_KEY, readSettings, STATE_KEY } from "./core";
import { fmt, ui, type Lang } from "./i18n";

export const REMINDER_PREFIX = "pet-daily-";
const DAYS_AHEAD = 7;

function atTime(day: string, time: string): number {
  const [y, m, d] = day.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
}

function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(y, m - 1, d + n);
  return dayStr(dt);
}

type RawObject = { state: "ok"; value: Record<string, unknown> | null } | { state: "unavailable" };

async function readRaw(key: string): Promise<RawObject> {
  try {
    const v = await nt.storage.get(key);
    const value = v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
    return { state: "ok", value };
  } catch {
    return { state: "unavailable" };
  }
}

/**
 * Brings this device's scheduled reminders in line with the settings: fills the next 7 days, drops the rest.
 * Safe to call as often as wanted: ids are fixed per day, so re-scheduling replaces instead of piling up.
 */
export async function syncReminders(now = Date.now(), lang: Lang = nt.context.language): Promise<void> {
  if (!nt.context.can?.notify) return;
  let scheduled: { id: string; at: number; title?: string; body?: string }[] = [];
  try {
    scheduled = await nt.notify.list();
  } catch {
    return;
  }
  const mine = scheduled.filter((n) => n.id.startsWith(REMINDER_PREFIX));
  const cancel = async (id: string) => {
    try {
      await nt.notify.cancel(id);
    } catch {
      /* ignore */
    }
  };

  const settingsRead = await readSettings();
  // An unreadable save must not look like "no pet": keep the reminders we already have.
  if (settingsRead.unavailable) return;
  const settings = settingsRead.settings;
  const petRead = await readRaw(PET_KEY);
  if (petRead.state === "unavailable") return;
  const pet = petRead.value;
  if (!settings.reminderOn || !pet || typeof pet.name !== "string") {
    await Promise.all(mine.map((n) => cancel(n.id)));
    return;
  }
  const stateRead = await readRaw(STATE_KEY);
  if (stateRead.state === "unavailable") return;
  const state = stateRead.value;
  const today = dayStr(now);
  const visitedToday = state?.lastVisitDate === today;
  const text = ui(lang).notice;
  const desired = new Map<string, number>();
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const day = addDays(today, i);
    if (i === 0 && visitedToday) continue;
    const at = atTime(day, settings.reminderTime);
    if (at <= now) continue;
    desired.set(REMINDER_PREFIX + day, at);
  }

  for (const n of mine) {
    if (!desired.has(n.id)) await cancel(n.id);
  }
  const existing = new Map(mine.map((n) => [n.id, n]));
  const body = fmt(text.body, { name: pet.name });
  for (const [id, at] of desired) {
    const cur = existing.get(id);
    // Also compare the text, so a language change rewrites already scheduled reminders.
    if (cur && cur.at === at && cur.title === text.title && cur.body === body) continue;
    try {
      await nt.notify.schedule({ id, at, title: text.title, body, card: false });
    } catch {
      /* notify may be refused on this device; the rest of the plugin works regardless */
    }
  }
}

/** The user opened Pocket Den today: today's reminder is no longer wanted. */
export async function cancelTodayReminder(now = Date.now()): Promise<void> {
  if (!nt.context.can?.notify) return;
  try {
    await nt.notify.cancel(REMINDER_PREFIX + dayStr(now));
  } catch {
    /* ignore */
  }
}
