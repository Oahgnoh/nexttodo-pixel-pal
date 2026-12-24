// Runs while NextTodo is open: keeps the daily reminder in order and answers the agent's two actions.
import type { Json } from "@nexttodo/plugin";
import { CARE_CARD, publishCardsNow, scheduleCards } from "./cards";
import { MAX_LEVEL, TASK_XP, formCount, nextEvolution, performCare, readSnapshot, recoverPendingHatch, threshold, type CareAction } from "./core";
import { stageLabel, ui } from "./i18n";
import { syncReminders } from "./reminders";
import { SPECIES, type Lang } from "./species";

const lang = (): Lang => nt.context.language;

function keepReminders() {
  void syncReminders(Date.now(), lang()).catch(() => undefined);
}

async function status() {
  const l = lang();
  try {
    await recoverPendingHatch();
  } catch {
    /* the read below reports storage trouble */
  }
  const read = await readSnapshot(Date.now(), l);
  if (!read.ok) return { ok: false, reason: "storage_unavailable", message: ui(l).storage.agent };
  const snap = read.snap;
  const pet = snap.pet;
  if (!pet) return { hatched: false };
  const d = snap.derived;
  const next = nextEvolution(pet.species, d.stage);
  return {
    hatched: true,
    name: pet.name,
    species: pet.species,
    stage: d.stage,
    stageName: stageLabel(ui(l), formCount(pet.species), d.stage),
    level: d.level,
    xp: d.totalXp,
    nextThreshold: d.nextThreshold,
    satiety: d.satiety,
    mood: d.mood,
    clean: d.clean,
    careToday: { feed: d.today.feed, play: d.today.play, clean: d.today.clean },
    evolvedAt: pet.evolvedAt,
    seenStage: pet.seenStage,
    maxLevel: MAX_LEVEL,
    xpPerTask: TASK_XP,
    nextEvolution: next ? { ...next, atXp: threshold(next.atLevel) } : null
  };
}

nt.actions.handle("pet_status", async () => (await status()) as unknown as Json);

nt.actions.handle("care_pet", async (args): Promise<Json> => {
  const action = args.action as CareAction | "pat";
  const l = lang();
  if (action === "pat") {
    const read = await readSnapshot(Date.now(), l);
    if (!read.ok) return { ok: false, reason: "storage_unavailable", summary: ui(l).storage.agent } as unknown as Json;
    const snap = read.snap;
    const pet = snap.pet;
    if (!pet) return { ok: false, reason: "not_hatched" } as unknown as Json;
    return { ok: true, action: "pat", name: pet.name, line: SPECIES[pet.species].lines[l].pat[0] } as unknown as Json;
  }
  if (action !== "feed" && action !== "play" && action !== "clean") {
    throw new Error('action must be "feed", "play", "clean" or "pat"');
  }
  const res = await performCare(action, Date.now(), { lang: l });
  if (!res.ok) {
    if (res.reason === "not_hatched") return { ok: false, reason: "not_hatched" } as unknown as Json;
    if (res.reason === "storage_unavailable") {
      return { ok: false, action, reason: "storage_unavailable", summary: ui(l).storage.agent } as unknown as Json;
    }
    if (res.reason === "daily_limit") {
      const summary = l === "en" ? "That care is used up for today — try again tomorrow." : "今天这次已经用完了，明天再来。";
      return { ok: false, action, reason: "daily_limit", summary } as unknown as Json;
    }
    return { ok: false, action, reason: "cooldown", remainingSeconds: res.remainingSeconds ?? 0 } as unknown as Json;
  }
  return {
    ok: true,
    action,
    satiety: res.satiety,
    mood: res.mood,
    clean: res.clean,
    xp: res.xp,
    level: res.level,
    stage: res.stage,
    careToday: res.careToday
  } as unknown as Json;
});

// Reminder upkeep: on start, when the app comes back to the front, when it gets back online, and once a minute.
async function keepUpToDate() {
  try {
    await recoverPendingHatch();
  } catch {
    /* storage trouble: reminders and cards leave the last good state alone */
  }
  keepReminders();
  scheduleCards();
}

void keepUpToDate();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") void keepUpToDate();
});
window.addEventListener("online", () => void keepUpToDate());
window.setInterval(() => void keepUpToDate(), 60_000);
nt.on("notification", () => void keepUpToDate());
nt.on("context", () => {
  // Language or theme changed: reschedule so the text follows the new language.
  void keepUpToDate();
});
// Tasks finished elsewhere, or the tasks this device made while no page was open, also move the cards.
nt.on("changed", scheduleCards);
nt.on("task.created", scheduleCards);
nt.on("task.completed", scheduleCards);
nt.on("task.updated", scheduleCards);
nt.on("task.deleted", scheduleCards);

// A tap in the care widget runs the same care action as the page; the host redraws after this promise settles.
nt.on("card.action", async (event) => {
  if (event.card !== CARE_CARD) return;
  const action = event.action;
  if (action !== "feed" && action !== "play" && action !== "clean") return;
  await performCare(action, Date.now(), { lang: lang() });
  await publishCardsNow();
});
nt.on("card.refresh", () => publishCardsNow());
