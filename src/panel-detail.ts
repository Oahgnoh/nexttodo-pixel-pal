// One read-only line under a task's description: what finishing it gives the pal.
import "./panel.css";
import { MAX_LEVEL, TASK_XP, levelFromXp, readSnapshot, threshold } from "./core";
import { fmt, ui } from "./i18n";

const line = document.querySelector<HTMLElement>("#detail")!;

async function draw() {
  const T = ui(nt.context.language);
  let snap;
  try {
    snap = await readSnapshot(Date.now(), nt.context.language);
  } catch {
    line.hidden = true;
    return;
  }
  const pet = snap.pet;
  if (!pet) {
    line.textContent = T.panel.detailHatch;
    line.hidden = false;
    return;
  }
  const after = snap.derived.totalXp + TASK_XP;
  const lv = levelFromXp(after);
  if (lv >= MAX_LEVEL) {
    line.textContent = fmt(T.panel.detailFull, { name: pet.name });
  } else {
    // How many tasks, counting this one, until the next level.
    const need = Math.max(1, Math.ceil((threshold(lv + 1) - snap.derived.totalXp) / TASK_XP));
    line.textContent = fmt(T.panel.detail, { name: pet.name, lv: lv + 1, n: need });
  }
  line.hidden = false;
}

nt.on("data", () => void draw());
nt.on("context", () => void draw());
void draw();
