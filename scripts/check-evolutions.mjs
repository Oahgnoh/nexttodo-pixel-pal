// Guards the evolvable-form rules: legacy species keep two evolutions, while new species can change form
// once, twice or never without Lv.12 graduation being treated as an evolution. Run via `npm run check`.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

let store = new Map();
let completions = [];
const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ configFile: false, root, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });

try {
  const core = await server.ssrLoadModule("/src/core.ts");
  const { SPECIES, SPECIES_IDS, WORLD_COVERS, speciesIdsForHatch, speciesIdsForWorld } = await server.ssrLoadModule("/src/species.ts");
  const { stageLabel, ui } = await server.ssrLoadModule("/src/i18n.ts");
  const levels = (species) => [...core.evolutionLevels(species)];
  const T = ui("zh");
  const E = ui("en");

  // Keep the old roster in order, inserting new originals before the guest worlds.
  const legacyOriginals = ["sprout", "ember", "aqua", "dew", "lamp", "parasol", "thread", "kite", "fleece"];
  const echoshore = ["tidelilt", "conchord", "cantara"];
  const yuzu = ["pipnut", "nodkin", "foldlet"];
  const legacyGuests = [
    "bulba", "char", "squirtle", "pika", "chiko", "cynda", "toto", "tree", "torc", "mudk", "turt", "chimp", "pipl",
    "miao", "spark", "bubbl", "shell", "sheep", "mushroom", "snowbird", "stoneliz", "boulder"
  ];
  const newcomers = ["abu", "demonding", "dimo"];
  const newRoco = ["guarddog", "unicorn", "snowbunny", "latt"];
  const twoStage = ["guarddog", "unicorn", "latt"];
  const jojo = ["jonathan", "joseph", "jotaro", "josuke", "giorno", "jolyne", "johnny", "gappy"];
  const kimetsu = ["giyu", "tanjiro", "nezuko", "zenitsu", "inosuke", "gyomei", "sanemi", "muichiro", "obanai", "mitsuri", "tengen", "rengoku", "shinobu"];
  const kimetsuCover = ["giyu", "tanjiro", "nezuko"];
  const chainsaw = ["denji", "pochita", "chainsaw", "makima", "aki", "power", "himeno", "kobeni", "kishibe", "katana"];
  const chainsawCover = ["denji", "pochita", "chainsaw"];
  const singleForm = ["abu", "dimo", ...jojo, ...kimetsu, ...chainsaw];
  assert.equal(SPECIES_IDS.length, 75);
  assert.deepEqual(SPECIES_IDS, [...legacyOriginals, ...echoshore, ...yuzu, ...legacyGuests, ...newcomers, ...newRoco, ...jojo, ...kimetsu, ...chainsaw], "companions keep their order");
  assert.deepEqual(speciesIdsForWorld("yuzu"), yuzu, "Yuzu Vale hatch order");
  assert.deepEqual(WORLD_COVERS.yuzu, yuzu, "Yuzu Vale cover order");
  const { cardSprite } = await server.ssrLoadModule("/src/card-sprites.ts");
  for (const id of yuzu) {
    assert.equal(SPECIES[id].world, "yuzu");
    for (const stage of [1, 2, 3]) {
      const png = Buffer.from(cardSprite(id, stage).split(",")[1], "base64");
      const side = 20 + 4 * stage;
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [side, side], `${id} form ${stage} card`);
    }
  }
  assert.deepEqual(speciesIdsForWorld("echoshore"), echoshore, "Echoshore hatch order");
  assert.deepEqual(WORLD_COVERS.echoshore, echoshore, "Echoshore cover order");
  for (const id of echoshore) assert.equal(SPECIES[id].world, "echoshore", `${id} belongs to Echoshore`);
  assert.deepEqual(speciesIdsForWorld("kimetsu"), kimetsu, "Demon Slayer World dex order");
  assert.deepEqual(speciesIdsForHatch("kimetsu"), [
    "tanjiro", "nezuko", "zenitsu", "inosuke", "giyu", "shinobu", "rengoku",
    "tengen", "mitsuri", "obanai", "muichiro", "sanemi", "gyomei"
  ], "Demon Slayer World hatch order");
  assert.equal(SPECIES.tanjiro.tag.zh, "水+日之呼吸");
  assert.deepEqual(WORLD_COVERS.kimetsu, kimetsuCover, "Demon Slayer World cover order");
  for (const id of kimetsu) assert.equal(SPECIES[id].world, "kimetsu", `${id} belongs to Demon Slayer World`);
  const kimetsuSizes = {
    giyu: [26, 43], tanjiro: [24, 42], nezuko: [28, 42], zenitsu: [26, 43], inosuke: [26, 46],
    gyomei: [23, 49], sanemi: [26, 46], muichiro: [24, 41], obanai: [27, 41], mitsuri: [23, 41],
    tengen: [20, 44], rengoku: [25, 43], shinobu: [25, 43]
  };
  for (const id of kimetsu) {
    const png = Buffer.from(cardSprite(id, 1).split(",")[1], "base64");
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], kimetsuSizes[id], `${id}'s card uses the recovered frame`);
  }
  assert.deepEqual(speciesIdsForWorld("chainsaw"), chainsaw, "Chainsaw Man World dex order");
  assert.deepEqual(speciesIdsForHatch("chainsaw"), chainsaw, "Chainsaw Man World hatch order");
  assert.deepEqual(WORLD_COVERS.chainsaw, chainsawCover, "Chainsaw Man World cover order");
  const chainsawSizes = {
    denji: [19, 30], pochita: [23, 23], chainsaw: [26, 33], makima: [19, 29], aki: [18, 34],
    power: [18, 33], himeno: [19, 29], kobeni: [18, 29], kishibe: [17, 29], katana: [31, 30]
  };
  for (const id of chainsaw) {
    assert.equal(SPECIES[id].world, "chainsaw", `${id} belongs to Chainsaw Man World`);
    for (const stage of [1, 2, 3]) {
      const png = Buffer.from(cardSprite(id, stage).split(",")[1], "base64");
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], chainsawSizes[id], `${id}'s card keeps its recovered frame at stage ${stage}`);
    }
  }
  for (const id of jojo) {
    assert.deepEqual(levels(id), [], `${id} has no evolution levels`);
    assert.equal(core.formCount(id), 1, `${id} has one form`);
    assert.equal(core.stageFromLevel(id, 1), 1, `${id} starts in its only form`);
    await withStorage(core, async () => {
      const care = await feedFromLevel(core, 11, id);
      assert.deepEqual([care.level, care.stage, care.evolvedTo], [12, 1, null], `${id} graduates without evolving`);
    });
  }
  for (const id of [...legacyOriginals, ...legacyGuests, ...echoshore, ...yuzu]) {
    assert.deepEqual(levels(id), [5, 12], `${id} timeline`);
    assert.equal(core.formCount(id), 3, `${id} forms`);
    for (const lv of [1, 4, 5, 11, 12]) assert.equal(core.stageFromLevel(id, lv), lv >= 12 ? 3 : lv >= 5 ? 2 : 1, `${id} Lv.${lv}`);
    assert.equal(stageLabel(T, 3, 1), "幼体");
    assert.equal(stageLabel(T, 3, 2), "成长期");
    assert.equal(stageLabel(T, 3, 3), "完全体");
    assert.equal(stageLabel(E, 3, 1), "Hatchling");
    assert.equal(stageLabel(E, 3, 2), "Growing");
    assert.equal(stageLabel(E, 3, 3), "Fully grown");
  }

  // Abu and Dimo keep one real form from first meeting through gold graduation.
  for (const id of singleForm) {
    assert.deepEqual(levels(id), [], `${id} has no evolution levels`);
    assert.equal(core.formCount(id), 1, `${id} has one form`);
    for (const lv of [1, 4, 5, 11, 12]) assert.equal(core.stageFromLevel(id, lv), 1, `${id} Lv.${lv}`);
    assert.equal(core.nextEvolution(id, 1), null, `${id} never evolves`);
    assert.equal(core.stageLevel(id, 1), 1, `${id} first form starts at Lv.1`);
    assert.equal(stageLabel(T, 1, 1), "初遇形态");
    assert.equal(stageLabel(E, 1, 1), "First form");
    await withStorage(core, async () => {
      const care = await feedFromLevel(core, 11, id);
      assert.deepEqual([care.level, care.stage, care.evolvedTo], [12, 1, null], `${id} graduates without evolving`);
    });
  }

  // Demon Ding evolves once into Ding Demon at Lv.5 and keeps that final form through graduation.
  assert.deepEqual(levels("demonding"), [5]);
  assert.equal(core.formCount("demonding"), 2);
  assert.deepEqual([1, 4, 5, 11, 12].map((lv) => core.stageFromLevel("demonding", lv)), [1, 1, 2, 2, 2]);
  assert.deepEqual(core.nextEvolution("demonding", 1), { stage: 2, atLevel: 5 });
  assert.equal(core.nextEvolution("demonding", 2), null);
  assert.deepEqual([1, 2].map((st) => core.stageLevel("demonding", st)), [1, 5]);
  assert.deepEqual([1, 2].map((st) => stageLabel(T, 2, st)), ["幼体", "最终形态"]);
  assert.deepEqual([1, 2].map((st) => stageLabel(E, 2, st)), ["Hatchling", "Final form"]);
  await withStorage(core, async () => {
    const one = await feedFromLevel(core, 4, "demonding");
    assert.deepEqual([one.level, one.stage, one.evolvedTo], [5, 2, 2], "the real Lv.5 evolution plays");
    const final = await feedFromLevel(core, 11, "demonding");
    assert.deepEqual([final.level, final.stage, final.evolvedTo, final.leveledTo], [12, 2, null, 12], "Lv.12 is graduation only");
    const snap = (await core.readSnapshot(NOW(), "zh")).snap;
    assert.equal(snap.derived.stage, 2);
    assert.equal(snap.derived.level, 12);
  });

  // Guard Hound, Little Unicorn and Latt evolve once at Lv.5 and graduate in their final form.
  for (const id of twoStage) {
    assert.deepEqual(levels(id), [5], `${id} timeline`);
    assert.equal(core.formCount(id), 2, `${id} forms`);
    assert.deepEqual([1, 4, 5, 11, 12].map((lv) => core.stageFromLevel(id, lv)), [1, 1, 2, 2, 2], `${id} forms by level`);
    assert.deepEqual(core.nextEvolution(id, 1), { stage: 2, atLevel: 5 }, `${id} next evolution`);
    assert.equal(core.nextEvolution(id, 2), null, `${id} final form`);
    assert.deepEqual([1, 2].map((st) => core.stageLevel(id, st)), [1, 5], `${id} stage levels`);
    await withStorage(core, async () => {
      const one = await feedFromLevel(core, 4, id);
      assert.deepEqual([one.level, one.stage, one.evolvedTo], [5, 2, 2], `${id} Lv.5 evolution plays`);
      const final = await feedFromLevel(core, 11, id);
      assert.deepEqual([final.level, final.stage, final.evolvedTo, final.leveledTo], [12, 2, null, 12], `${id} Lv.12 is graduation only`);
    });
  }
  // Big-Ear Bonnet keeps both evolutions: Bonnet Doll at Lv.5, Snowshade Doll at Lv.12.
  assert.deepEqual(levels("snowbunny"), [5, 12], "Big-Ear Bonnet timeline");
  assert.equal(core.formCount("snowbunny"), 3, "Big-Ear Bonnet forms");
  assert.deepEqual([1, 4, 5, 11, 12].map((lv) => core.stageFromLevel("snowbunny", lv)), [1, 1, 2, 2, 3], "Big-Ear Bonnet forms by level");
  assert.deepEqual([1, 2, 3].map((st) => core.stageLevel("snowbunny", st)), [1, 5, 12], "Big-Ear Bonnet stage levels");
  await withStorage(core, async () => {
    const mid = await feedFromLevel(core, 4, "snowbunny");
    assert.deepEqual([mid.level, mid.stage, mid.evolvedTo], [5, 2, 2], "the real Lv.5 evolution plays");
    const last = await feedFromLevel(core, 11, "snowbunny");
    assert.deepEqual([last.level, last.stage, last.evolvedTo], [12, 3, 3], "the real Lv.12 evolution plays");
  });

  // Same label helper for sparse species, in both languages.
  assert.deepEqual([1, 2].map((st) => stageLabel(T, 2, st)), ["幼体", "最终形态"]);
  assert.deepEqual([1, 2].map((st) => stageLabel(E, 2, st)), ["Hatchling", "Final form"]);
  assert.deepEqual([1, 2, 3].map((st) => stageLabel(T, 1, st)), ["初遇形态", "初遇形态", "初遇形态"]);
  assert.deepEqual([1, 2, 3].map((st) => stageLabel(E, 1, st)), ["First form", "First form", "First form"]);

  // Pure rules for a custom species: 0, 1 or 2 evolutions at arbitrary levels.
  const withLevels = async (evolvesAt, run) => {
    const previous = SPECIES.sprout.evolvesAt;
    if (evolvesAt === undefined) delete SPECIES.sprout.evolvesAt;
    else SPECIES.sprout.evolvesAt = evolvesAt;
    try {
      await run();
    } finally {
      if (previous === undefined) delete SPECIES.sprout.evolvesAt;
      else SPECIES.sprout.evolvesAt = previous;
    }
  };

  await withLevels([], async () => {
    assert.equal(core.formCount("sprout"), 1);
    for (const lv of [1, 5, 12]) assert.equal(core.stageFromLevel("sprout", lv), 1);
    assert.equal(core.nextEvolution("sprout", 1), null);
    assert.equal(core.stageLevel("sprout", 1), 1);
    await withStorage(core, async () => {
      const care = await feedFromLevel(core, 11);
      assert.equal(care.level, 12);
      assert.equal(care.stage, 1);
      assert.equal(care.evolvedTo, null, "no evolution at Lv.12");
      assert.equal(care.leveledTo, 12);
      assert.equal(core.stageLevel("sprout", 1), 1);
      const snap = (await core.readSnapshot(NOW(), "zh")).snap;
      assert.equal(snap.derived.stage, 1);
      assert.equal(snap.derived.level, 12);
    });
  });

  await withLevels([5], async () => {
    assert.equal(core.formCount("sprout"), 2);
    assert.deepEqual([1, 4, 5, 11, 12].map((lv) => core.stageFromLevel("sprout", lv)), [1, 1, 2, 2, 2]);
    assert.deepEqual(core.nextEvolution("sprout", 1), { stage: 2, atLevel: 5 });
    assert.equal(core.nextEvolution("sprout", 2), null);
    assert.deepEqual([1, 2].map((st) => core.stageLevel("sprout", st)), [1, 5]);
    assert.deepEqual([1, 4, 5, 11, 12].map((lv) => core.stageFromLevel("sprout", lv)), [1, 1, 2, 2, 2]);
    await withStorage(core, async () => {
      const one = await feedFromLevel(core, 4);
      assert.equal(one.level, 5);
      assert.equal(one.stage, 2);
      assert.equal(one.evolvedTo, 2, "the one real evolution still plays");
      const final = await feedFromLevel(core, 11);
      assert.equal(final.level, 12);
      assert.equal(final.stage, 2);
      assert.equal(final.evolvedTo, null, "Lv.12 is graduation only after the final form");
      assert.equal(final.leveledTo, 12);
      const snap = (await core.readSnapshot(NOW(), "zh")).snap;
      assert.equal(snap.derived.stage, 2);
      assert.equal(snap.derived.level, 12);
    });
  });

  await withLevels([4, 9], async () => {
    assert.equal(core.formCount("sprout"), 3);
    assert.deepEqual([1, 3, 4, 8, 9, 12].map((lv) => core.stageFromLevel("sprout", lv)), [1, 1, 2, 2, 3, 3]);
    assert.deepEqual(core.nextEvolution("sprout", 1), { stage: 2, atLevel: 4 });
    assert.deepEqual(core.nextEvolution("sprout", 2), { stage: 3, atLevel: 9 });
    assert.equal(core.nextEvolution("sprout", 3), null);
    assert.deepEqual([1, 2, 3].map((st) => core.stageLevel("sprout", st)), [1, 4, 9]);
  });

  await withLevels(undefined, async () => {
    assert.deepEqual(levels("sprout"), [5, 12]);
    await withStorage(core, async () => {
      const mid = await feedFromLevel(core, 4);
      assert.deepEqual([mid.level, mid.stage, mid.evolvedTo], [5, 2, 2]);
      const last = await feedFromLevel(core, 11);
      assert.deepEqual([last.level, last.stage, last.evolvedTo], [12, 3, 3], "legacy Lv.12 evolution is untouched");
    });
  });

  // A save from a longer line opened with a shorter config must not unlock ghost forms or stamps.
  await withLevels([5], async () => {
    await withStorage(core, async () => {
      setPet(core, { xpFloor: core.threshold(12), seenStage: 3, evolvedAt: { "2": NOW() - 2000, "3": NOW() - 1000, "bad": NOW() } });
      const snap = (await core.readSnapshot(NOW(), "zh")).snap;
      assert.equal(snap.derived.level, 12);
      assert.equal(snap.derived.stage, 2);
      assert.equal(snap.pet.seenStage, 2);
      assert.deepEqual(Object.keys(snap.pet.evolvedAt), ["2"]);
      await core.updatePet({ hatchedAt: snap.pet.hatchedAt, seenStage: 3, evolvedAt: { "3": NOW() } });
      const after = (await core.readSnapshot(NOW(), "zh")).snap;
      assert.equal(after.pet.seenStage, 2);
      assert.deepEqual(Object.keys(after.pet.evolvedAt), ["2"], "an ignored form cannot write an evolution stamp");
    });
  });

  console.log("Evolution rules passed: 75 companions; all previous timelines unchanged; all thirteen Demon Slayer and ten Chainsaw Man companions keep their single recovered form; 0/1/2-evolution timelines, cards and saves checked.");
} finally {
  await server.close();
}

function NOW() {
  return new Date(2026, 5, 15, 12, 0, 0).getTime();
}

function withStorage(_core, run) {
  store = new Map();
  completions = [];
  globalThis.nt = {
    context: { language: "zh" },
    storage: {
      async get(key) { return store.get(key); },
      async set(key, value) { store.set(key, value); },
      async remove(key) { store.delete(key); },
      async keys() { return [...store.keys()]; }
    },
    async data() { return { completions }; }
  };
  return run();
}

function setPet(core, patch = {}) {
  store.clear();
  completions = [];
  const pet = {
    species: "sprout",
    name: "芽芽",
    hatchedAt: NOW() - 86400_000,
    xpFloor: 0,
    baseCompletions: 0,
    seenStage: 1,
    evolvedAt: {},
    ...patch
  };
  store.set(core.PET_KEY, pet);
  return pet;
}

async function feedFromLevel(core, lv, species = "sprout") {
  // One earlier care (+5 XP) and tasks (+10 XP each) put this five XP short of the next level;
  // one more care (+5 XP) crosses exactly that boundary.
  const target = core.threshold(lv + 1);
  setPet(core, { species });
  completions = Array.from({ length: (target - 10) / core.TASK_XP }, (_, i) => ({ id: "task-" + i, deleted: false, completedAt: NOW() - 1000 }));
  store.set("care/2020-01-01", { feed: 1, play: 0, clean: 0 });
  assert.equal(((await core.readSnapshot(NOW(), "zh")).snap).derived.level, lv, "test setup level");
  return await core.performCare("feed", NOW(), { lang: "zh" });
}
