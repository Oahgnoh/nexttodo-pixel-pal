import "./world-picker.css";
import { fmt, ui, worldName } from "./i18n";
import { SPECIES, WORLD_COVERS, WORLDS, speciesIdsForWorld, type World } from "./species";

const lang = nt.context.language;
document.documentElement.lang = lang;
const T = ui(lang);
const args = nt.context.args;
const data = args && typeof args === "object" && !Array.isArray(args) ? args : null;
const current = WORLDS.find((w) => w === data?.world) ?? WORLDS[0];
const covers = data?.covers;

const worldList = document.querySelector<HTMLElement>("#worldList")!;
worldList.setAttribute("aria-label", T.hatch.worldLabel);
document.querySelector<HTMLElement>("#worldLegal")!.textContent = T.legal.notice;

const tags = {
  origin: T.hatch.worldTagOrigin,
  rainlamp: T.hatch.worldTagRainlamp,
  windloom: T.hatch.worldTagWindloom,
  echoshore: T.hatch.worldTagEchoshore,
  yuzu: T.hatch.worldTagYuzu,
  pokemon: T.hatch.worldTagPokemon,
  roco: T.hatch.worldTagRoco,
  jojo: T.hatch.worldTagJojo,
  kimetsu: T.hatch.worldTagKimetsu,
  chainsaw: T.hatch.worldTagChainsaw
};

function span(className: string, text = "") {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = text;
  return el;
}

function drawWorldOption(w: World) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "world-opt";
  btn.setAttribute("role", "option");
  btn.setAttribute("aria-selected", String(w === current));
  btn.tabIndex = w === current ? 0 : -1;

  const strip = span("wo-covers");
  strip.setAttribute("aria-hidden", "true");
  const images = covers && typeof covers === "object" && !Array.isArray(covers) ? covers[w] : null;
  WORLD_COVERS[w].forEach((sp, i) => {
    const src = Array.isArray(images) ? images[i] : null;
    if (typeof src !== "string" || !src.startsWith("data:image/png;base64,")) return;
    const av = span("wo-av");
    av.style.setProperty("--c", SPECIES[sp].color);
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.width = img.height = 27;
    img.draggable = false;
    av.append(img);
    strip.append(av);
  });

  const copy = span("wo-copy");
  const line = span("wo-line");
  line.append(span("wo-name", worldName(w, T.hatch)), span("wo-count", fmt(T.hatch.worldCount, { n: speciesIdsForWorld(w).length })));
  copy.append(line, span("wo-desc", tags[w]));
  const mark = span("wo-radio");
  mark.setAttribute("aria-hidden", "true");
  mark.innerHTML = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2.3 6.2 2.4 2.4 5-5"/></svg>';
  btn.append(strip, copy, mark);
  btn.addEventListener("click", () => void choose(w));
  return btn;
}

function group(label: string, worlds: World[]) {
  const el = document.createElement("div");
  el.className = "world-group";
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", label);
  const head = document.createElement("div");
  head.className = "world-group-head";
  head.setAttribute("aria-hidden", "true");
  head.append(span("label", label), span("rule"), span("num", String(worlds.length).padStart(2, "0")));
  el.append(head, ...worlds.map(drawWorldOption));
  return el;
}

let closing = false;
async function choose(world: World) {
  if (closing) return;
  closing = true;
  try {
    await nt.ui.close(world);
  } catch {
    closing = false;
    void nt.ui.toast(T.notice.saveFailed).catch(() => undefined);
  }
}

worldList.append(
  group(T.hatch.worldGroupOriginal, ["origin", "rainlamp", "windloom", "echoshore", "yuzu"]),
  group(T.hatch.worldGroupGuest, ["pokemon", "roco", "jojo", "kimetsu", "chainsaw"])
);
const options = Array.from(worldList.querySelectorAll<HTMLButtonElement>(".world-opt"));
worldList.addEventListener("keydown", (e) => {
  const i = options.findIndex((option) => option === e.target);
  if (i < 0 || e.isComposing) return;
  // Keep a single activation path for pointer and Enter; Space does not commit.
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (e.key === "Enter" && !e.repeat) options[i].click();
    return;
  }
  const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
  if (!step) return;
  e.preventDefault();
  options[i].tabIndex = -1;
  const next = options[(i + step + options.length) % options.length];
  next.tabIndex = 0;
  next.focus();
});
// Leave Escape unhandled so the host dismisses its own dialog without a result.
options.find((option) => option.tabIndex === 0)?.focus();
