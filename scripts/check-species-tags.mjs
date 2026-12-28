// Every companion carries one or two Han glyphs as attributes (and matching compact English words),
// joined with "+" for a dual attribute. The eight JOJO companions and Giyu's 水柱 are the only two-glyph labels.
// Run from prebuild and check so a future world cannot slip a sentence back into the tag chip.
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/species.ts", import.meta.url), "utf8");
const tags = [...source.matchAll(/tag:\s*\{\s*zh:\s*"([^"]+)",\s*en:\s*"([^"]+)"\s*\}/g)];
const problems = [];
const twoGlyph = new Set(["波纹", "探知", "时停", "复原", "创生", "丝化", "回转", "剥取", "水柱"]);

for (const [, zh, en] of tags) {
  if (!twoGlyph.has(zh) && !zh.split("+").every((part) => [...part].length === 1)) problems.push(`"${zh}" is not one or two Chinese attribute glyphs`);
  if (!en.split("+").every((part) => /^[A-Za-z0-9-]+$/.test(part))) problems.push(`"${en}" is not one or two compact English attribute words`);
}
if (tags.length !== 53) problems.push(`expected 53 species tags, found ${tags.length}`);

if (problems.length) {
  console.error("Species attribute check failed:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log(`Species attribute check passed: ${tags.length} companions, each with one or two attribute glyphs.`);
