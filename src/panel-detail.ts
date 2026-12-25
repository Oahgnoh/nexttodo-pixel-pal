// One read-only line under a task's description: what finishing it gives the pal.
import "./panel.css";
import "./cartridge.css";
import { MAX_LEVEL, TASK_XP, levelFromXp, readSnapshot, threshold } from "./core";
import { fmt, ui } from "./i18n";

const line = document.querySelector<HTMLElement>("#detail")!;

async function draw() {
  document.documentElement.lang = nt.context.language;
  const T = ui(nt.context.language);
  let snap;
  try {
    const read = await readSnapshot(Date.now(), nt.context.language);
    if (!read.ok) {
      line.textContent = T.storage.panel;
      line.hidden = false;
      return;
    }
    snap = read.snap;
  } catch {
    line.textContent = T.storage.panel;
    line.hidden = false;
    return;
  }
  const pet = snap.pet;
  if (!snap.derived.detailEligible) {
    line.textContent = "";
    line.hidden = true;
    return;
  }
  if (!pet) {
    line.textContent = T.panel.notYet;
    line.hidden = false;
    return;
  }
  const after = snap.derived.totalXp + TASK_XP;
  const lv = levelFromXp(after);
  if (snap.derived.level >= MAX_LEVEL) {
    line.textContent = fmt(T.panel.detailFull, { name: pet.name });
  } else if (lv >= MAX_LEVEL) {
    line.textContent = fmt(T.panel.detailGraduate, { name: pet.name });
  } else {
    // Tasks still needed AFTER this one to reach the next level (the +10 XP is already included).
    const need = Math.max(1, Math.ceil((threshold(lv + 1) - after) / TASK_XP));
    line.textContent = fmt(T.panel.detail, { name: pet.name, lv: lv + 1, n: need });
  }
  line.hidden = false;
}

nt.on("data", () => void draw());
nt.on("context", () => void draw());
void draw();
