// Every companion carries a compact attribute label and matching compact English words,
// joined with "+" for a dual attribute. Nezuko uses a Blood Demon Art rather than a breathing style.
// Run from prebuild and check so a future world cannot slip a sentence back into the tag chip.
import { readFileSync } from "node:fs";

const source = ["../src/species.ts", "../src/chainsaw-species.ts"]
  .map((file) => readFileSync(new URL(file, import.meta.url), "utf8"))
  .join("\n");
const tags = [...source.matchAll(/tag:\s*\{\s*zh:\s*"([^"]+)",\s*en:\s*"([^"]+)"\s*\}/g)];
const problems = [];
const twoGlyph = new Set(["波纹", "探知", "时停", "复原", "创生", "丝化", "回转", "剥取", "链锯", "支配", "退魔", "幽灵", "猎魔", "上司", "新人", "公安", "刀刃"]);
const breathing = new Set(["水之呼吸", "日之呼吸", "雷之呼吸", "兽之呼吸", "岩之呼吸", "风之呼吸", "霞之呼吸", "蛇之呼吸", "恋之呼吸", "音之呼吸", "炎之呼吸", "虫之呼吸"]);
const special = new Map([["血鬼术·爆血", "Exploding Blood"]]);

for (const [, zh, en] of tags) {
  if (!special.has(zh) && !zh.split("+").every((part) => twoGlyph.has(part) || breathing.has(part) || [...part].length === 1)) problems.push(`"${zh}" is not a compact Chinese attribute label`);
  if (special.has(zh) ? special.get(zh) !== en : !en.split("+").every((part) => /^[A-Za-z0-9-]+$/.test(part))) problems.push(`"${en}" is not a valid compact English attribute`);
}
if (tags.length !== 75) problems.push(`expected 75 species tags, found ${tags.length}`);

if (problems.length) {
  console.error("Species attribute check failed:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log(`Species attribute check passed: ${tags.length} companions, each with a compact attribute label.`);
