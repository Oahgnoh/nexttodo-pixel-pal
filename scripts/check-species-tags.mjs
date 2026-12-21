// Every companion carries a single Han glyph as its attribute (and one compact English word).
// Run from prebuild and check so a future world cannot slip a sentence back into the tag chip.
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/species.ts", import.meta.url), "utf8");
const tags = [...source.matchAll(/tag:\s*\{\s*zh:\s*"([^"]+)",\s*en:\s*"([^"]+)"\s*\}/g)];
const problems = [];

for (const [, zh, en] of tags) {
  if ([...zh].length !== 1) problems.push(`"${zh}" is not one Chinese character`);
  if (!/^[A-Za-z0-9-]+$/.test(en)) problems.push(`"${en}" is not one compact English word`);
}
if (tags.length < 22) problems.push(`only found ${tags.length} species tags — the check needs updating`);

if (problems.length) {
  console.error("Species attribute check failed:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log(`Species attribute check passed: ${tags.length} companions, each with one attribute glyph.`);
