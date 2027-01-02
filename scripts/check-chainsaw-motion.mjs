// Regression check for the Chainsaw Man street clock. The renderer receives
// milliseconds, so ambient motion must progress at a calm, seconds-based pace.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const sourcePath = fileURLToPath(new URL("../src/chainsaw-backdrop.ts", import.meta.url));
const source = await readFile(sourcePath, "utf8");
const output = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { drawChainsawBackdrop } = await import(`data:text/javascript;base64,${Buffer.from(output).toString("base64")}`);

function renderNightOrMorning(part, t) {
  const rects = [];
  const alphas = [];
  const ctx = {
    imageSmoothingEnabled: true,
    fillStyle: "#000000",
    globalAlpha: 1,
    save() {
      alphas.push(this.globalAlpha);
    },
    restore() {
      this.globalAlpha = alphas.pop() ?? 1;
    },
    fillRect(x, y, w, h) {
      rects.push({ x, y, w, h, color: this.fillStyle, alpha: this.globalAlpha });
    },
  };
  drawChainsawBackdrop(ctx, part, t);
  return rects;
}

function cloudLeftEdge(t, minY, maxY) {
  const white = renderNightOrMorning("morning", t)
    .filter((r) => r.color === "#FFFFFF" && r.y >= minY && r.y <= maxY);
  return Math.min(...white.map((r) => r.x));
}

const cloudA = (t) => cloudLeftEdge(t, 20, 34);
const cloudB = (t) => cloudLeftEdge(t, 35, 43);
const leftA = cloudA(0);
const leftB = cloudB(0);
assert.equal(cloudA(60000) - leftA, 96, "upper cloud should drift 96 native pixels in 60 seconds");
assert.equal(cloudB(60000) - leftB, 54, "lower cloud should drift 54 native pixels in 60 seconds");
assert.equal(cloudA(118750), leftA, "upper cloud should keep its slow 118.75-second loop");
assert.equal(cloudB(233334), leftB, "lower cloud should keep its slow 233.33-second loop");

const starPattern = (t) => renderNightOrMorning("night", t)
  .filter((r) => r.color === "#D7DEF2")
  .map((r) => (r.w === 2 ? 1 : 0))
  .join("");
const starsAtOneSecond = starPattern(1000);
assert.ok(starsAtOneSecond.includes("1"), "one second after start, some stars should be twinkling");
for (let t = 1000; t <= 1020; t++) {
  assert.equal(starPattern(t), starsAtOneSecond, `star twinkle must stay calm at t=${t}ms`);
}

const glowProfile = (t) => renderNightOrMorning("night", t)
  .filter((r) => r.color === "#FFD37A")
  .map((r) => r.alpha);
const glowAtOneSecond = glowProfile(1000);
assert.ok(glowAtOneSecond.length > 0, "night street lamps should keep their glow");
for (let t = 1000; t <= 1080; t += 16) {
  const next = glowProfile(t);
  assert.equal(next.length, glowAtOneSecond.length);
  next.forEach((alpha, i) => {
    assert.ok(Math.abs(alpha - glowAtOneSecond[i]) < 0.01, `lamp glow must change gently at t=${t}ms`);
  });
}

console.log("Chainsaw Man street clock passed: clouds drift at 1.6 and 0.9 px/s, stars and lamps stay calm.");
