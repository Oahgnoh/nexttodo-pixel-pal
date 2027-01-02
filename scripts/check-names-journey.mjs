// Guards companion names and Growth journey copy across forms, languages, saves and interrupted hatches.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ configFile: false, root, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
let store = new Map();
let lastPending;
const NOW = new Date(2026, 5, 15, 12, 0, 0).getTime();

try {
  const core = await server.ssrLoadModule("/src/core.ts");
  const { SPECIES, SPECIES_IDS, speciesIdsForWorld, speciesName } = await server.ssrLoadModule("/src/species.ts");
  const { fmt, ui, worldName } = await server.ssrLoadModule("/src/i18n.ts");
  const { buildJourney, nextHomeMilestone } = await server.ssrLoadModule("/src/journey.ts");

  // Every species, in both languages: generated names follow the displayed form and language.
  for (const id of SPECIES_IDS) {
    assert.deepEqual(
      [1, 4, 5, 11, 12].map((lv) => nextHomeMilestone(id, lv)),
      [5, 5, 12, 12, null],
      `${id}: home targets Lv.5, then Lv.12, then shows max level even without evolutions`
    );
    for (const lang of ["zh", "en"]) {
      for (const stage of [1, 2, 3]) {
        const generated = { species: id, name: "stale stored name", nameMode: "default" };
        assert.equal(core.companionName(generated, stage, lang), SPECIES[id].names[lang][stage - 1], `${id} generated name ${lang} Lv.${stage}`);
      }
      assert.equal(core.companionName({ species: id, name: "小团", nameMode: "custom" }, 3, lang), "小团", `${id} custom name ${lang}`);
    }
  }

  const worldKeys = { origin: "worldOrigin", rainlamp: "worldRainlamp", windloom: "worldWindloom", echoshore: "worldEchoshore", yuzu: "worldYuzu", pokemon: "worldPokemon", roco: "worldRoco", jojo: "worldJojo", kimetsu: "worldKimetsu", chainsaw: "worldChainsaw" };
  assert.deepEqual(SPECIES.nezuko.tag, { zh: "血鬼术·爆血", en: "Exploding Blood" });
  assert.match(SPECIES.obanai.intro.en, /Serpent Hashira/);
  for (const lang of ["zh", "en"]) {
    const t = ui(lang).home;
    const hatch = ui(lang).hatch;
    assert.equal(worldName("echoshore", hatch), lang === "zh" ? "回音屿" : "Echoshore");
    assert.equal(worldName("yuzu", hatch), lang === "zh" ? "柚汤谷" : "Yuzu Vale");
    assert.equal(worldName("kimetsu", hatch), lang === "zh" ? "鬼灭世界" : "Demon Slayer World");
    assert.equal(worldName("chainsaw", hatch), lang === "zh" ? "电锯人世界" : "Chainsaw Man World");
    for (const id of ["pipnut", "nodkin", "foldlet", ...speciesIdsForWorld("kimetsu"), ...speciesIdsForWorld("chainsaw")]) {
      const { time, ...events } = SPECIES[id].lines[lang];
      assert.equal(Object.keys(events).length, SPECIES[id].lines[lang].task ? 17 : 16);
      assert.deepEqual(Object.keys(time).sort(), ["afternoon", "dawn", "dusk", "morning", "night", "twilight"]);
      for (const [event, lines] of Object.entries({ ...events, ...time })) {
        assert.ok(lines.length >= 2 && lines.every((line) => line.trim()), `${id} ${lang}: ${event} lines`);
      }
    }
    const counts = { none: 0, once: 0, twice: 0 };
    for (const id of SPECIES_IDS) {
      const evo = core.evolutionLevels(id);
      const rows = buildJourney(id, lang, worldName(SPECIES[id].world, hatch));
      const canonical = (stage) => speciesName(id, stage, lang);
      const key = evo.join(",");
      assert.ok(["", "5", "5,12"].includes(key), `${id} is covered by a known timeline`);
      if (key === "") counts.none++;
      if (key === "5") counts.once++;
      if (key === "5,12") counts.twice++;

      assert.deepEqual(rows.map((row) => row.lv), [1, 5, 12], `${id} ${lang}: one milestone per real level, never two at Lv.12`);
      assert.equal(new Set(rows.map((row) => row.lv)).size, rows.length, `${id} ${lang}: no duplicate levels`);
      assert.deepEqual(rows.map((row) => row.kind), key === "" ? ["meeting", "dex", "graduate"] : ["meeting", "evolve", "graduate"], `${id} ${lang}: each milestone has its own icon kind`);
      assert.deepEqual(rows[0], {
        lv: 1,
        kind: "meeting",
        title: t.journeyStart,
        desc: fmt(t.journeyStartDesc, { world: hatch[worldKeys[SPECIES[id].world]] })
      });
      for (const row of rows) assert.ok(!/Lv\./.test(row.desc), `${id} ${lang}: the level is already on the right, not repeated in the copy`);

      if (key === "") {
        assert.equal(rows[1].title, t.journeyLit, `${id}: a plain figure change is described as lighting the Dex`);
        assert.equal(rows[1].desc, t.journeyLitDesc);
        assert.equal(rows[2].title, t.codexGrad);
        assert.equal(rows[2].desc, t.journeyGradDesc);
      } else if (key === "5") {
        assert.equal(rows[1].title, fmt(t.journeyEvolve, { name: canonical(2) }), `${id}: one evolution has its real name`);
        assert.equal(rows[1].desc, t.journeyEvolveMetDesc, `${id}: the same Lv.5 evolution also lights the Dex`);
        assert.equal(rows[2].title, t.codexGrad, `${id}: graduation is separate when no final evolution exists`);
        assert.equal(rows[2].desc, t.journeyGradDesc);
      } else {
        assert.equal(rows[1].title, fmt(t.journeyEvolve, { name: canonical(2) }), `${id}: intermediate evolution`);
        assert.equal(rows[1].desc, t.journeyEvolveMetDesc, `${id}: intermediate evolution also lights the Dex`);
        assert.equal(rows[2].title, fmt(t.journeyFinale, { name: canonical(3) }), `${id}: final evolution and graduation share Lv.12`);
        assert.equal(rows[2].desc, t.journeyFinaleDesc);
        assert.notEqual(rows[2].title, t.codexGrad, `${id}: no detached graduation card beside a final evolution`);
        assert.notEqual(rows[2].desc, t.journeyGradDesc);
      }
    }
    assert.deepEqual(counts, { none: 33, once: 4, twice: 38 }, `all 75 species were checked in ${lang}`);
  }
  assert.equal(ui("zh").home.journeyLit, "点亮图鉴");
  assert.equal(ui("en").home.journeyLit, "Light the Dex");
  assert.ok(ui("zh").home.journeyFinale.includes("进化") && ui("zh").home.journeyFinale.includes("金框毕业"));
  assert.ok(ui("en").home.journeyFinale.includes("Evolve") && ui("en").home.journeyFinale.includes("Gold graduate"));
  assert.equal(ui("zh").home.codexMet, "已点亮", "the shared completion word is not changed for other UI");
  assert.equal(ui("en").home.codexMet, "Lit");

  // A fresh generated name follows stage and language; its mode survives the real evolution write path.
  reset("zh");
  let born = await core.hatchPet("snowbunny", "大耳帽兜", NOW, "zh");
  assert.deepEqual([born.name, born.nameMode], ["大耳帽兜", "default"]);
  assert.equal(store.get(core.PET_KEY).nameMode, "default", "new pets persist generated mode, not just their initial name");
  let snap = (await core.readSnapshot(NOW, "en")).snap;
  assert.deepEqual([snap.pet.name, snap.derived.stage], ["Big-Ear Bonnet", 1]);
  store.get(core.PET_KEY).xpFloor = core.threshold(5);
  for (const [lang, expected] of [["zh", "帽兜娃娃"], ["en", "Bonnet Doll"]]) {
    globalThis.nt.context.language = lang;
    snap = (await core.readSnapshot(NOW, lang)).snap;
    assert.deepEqual([snap.pet.name, snap.pet.nameMode, snap.derived.stage], [expected, "default", 2], `default name at Lv.5 ${lang}`);
  }
  globalThis.nt.context.language = "en";
  let evolved = await core.updatePet({ hatchedAt: NOW, seenStage: 2, evolvedAt: { 2: NOW + 10 } }, NOW + 100);
  assert.deepEqual([evolved.name, evolved.nameMode], ["Bonnet Doll", "default"]);
  assert.equal(store.get(core.PET_KEY).nameMode, "default", "evolution keeps generated mode");
  globalThis.nt.context.language = "zh";
  snap = (await core.readSnapshot(NOW + 100, "zh")).snap;
  assert.equal(snap.pet.name, "帽兜娃娃", "a pet last written in English still localises to Chinese");
  store.get(core.PET_KEY).xpFloor = core.threshold(12);
  for (const [lang, expected] of [["zh", "雪影娃娃"], ["en", "Snowshade Doll"]]) {
    globalThis.nt.context.language = lang;
    const final = (await core.readSnapshot(NOW + 100, lang)).snap;
    assert.deepEqual([final.pet.name, final.pet.nameMode, final.derived.stage], [expected, "default", 3], `default name at Lv.12 ${lang}`);
  }
  globalThis.nt.context.language = "zh";
  snap = (await core.readSnapshot(NOW + 100, "zh")).snap;
  const archivedDefault = await core.archiveGraduation(snap, NOW + 200);
  assert.equal(archivedDefault.newly, true);
  assert.deepEqual([archivedDefault.archive[0].name, archivedDefault.archive[0].nameMode], ["雪影娃娃", "default"]);
  assert.equal((await core.readArchive("en")).archive[0].name, "Snowshade Doll", "generated archive names also follow the language");

  // A custom name never changes at evolution, graduation, archive read or UI language change.
  reset("zh");
  born = await core.hatchPet("snowbunny", "小团", NOW, "zh");
  assert.deepEqual([born.name, born.nameMode], ["小团", "custom"]);
  assert.equal(store.get(core.PET_KEY).nameMode, "custom");
  for (const [level, stage] of [[0, 1], [5, 2], [12, 3]]) {
    store.get(core.PET_KEY).xpFloor = core.threshold(level);
    for (const lang of ["zh", "en"]) {
      globalThis.nt.context.language = lang;
      snap = (await core.readSnapshot(NOW, lang)).snap;
      assert.deepEqual([snap.pet.name, snap.pet.nameMode, snap.derived.stage], ["小团", "custom", stage], `custom name at ${lang} Lv.${level}`);
    }
  }
  globalThis.nt.context.language = "zh";
  evolved = await core.updatePet({ hatchedAt: NOW, seenStage: 2, evolvedAt: { 2: NOW + 10 } }, NOW + 100);
  assert.deepEqual([evolved.name, evolved.nameMode], ["小团", "custom"], "evolution never overwrites a nickname");
  store.get(core.PET_KEY).xpFloor = core.threshold(12);
  snap = (await core.readSnapshot(NOW + 100, "zh")).snap;
  const archivedCustom = await core.archiveGraduation(snap, NOW + 200);
  assert.deepEqual([archivedCustom.archive[0].name, archivedCustom.archive[0].nameMode], ["小团", "custom"]);
  assert.equal((await core.readArchive("en")).archive[0].name, "小团", "archived nicknames are not translated");

  // Saved pets from before nameMode: infer generated names, retain custom ones, and localise old values.
  const oldPet = (patch) => ({ species: "snowbunny", name: "大耳帽兜", hatchedAt: NOW - 86400_000, xpFloor: core.threshold(5), baseCompletions: 0, seenStage: 2, evolvedAt: {}, ...patch });
  for (const [label, patch, expected] of [
    ["old leaf shell", { species: "sprout", name: "叶角兽" }, ["荷背龟", "Eaveback"]],
    ["old fire crest", { species: "ember", name: "Blazecrest", xpFloor: core.threshold(12), seenStage: 3 }, ["报炊雀", "Kettlecall"]],
    ["old wave fin", { species: "aqua", name: "Wavefin" }, ["引溪獭", "Rilltail"]],
    ["old Chinese first-form name", { name: "大耳帽兜" }, ["帽兜娃娃", "Bonnet Doll"]],
    ["old English first-form name", { name: "Big-Ear Bonnet" }, ["帽兜娃娃", "Bonnet Doll"]],
    ["old final generated name", { name: "雪影娃娃", xpFloor: core.threshold(12), seenStage: 3 }, ["雪影娃娃", "Snowshade Doll"]],
    ["old migrated Abu name", { species: "abu", name: "阿布", xpFloor: 0, seenStage: 1 }, ["阿布", "Abu"]]
  ]) {
    reset("zh");
    store.set(core.PET_KEY, oldPet(patch));
    let nameSnap = (await core.readSnapshot(NOW, "zh")).snap;
    assert.deepEqual([nameSnap.pet.name, nameSnap.pet.nameMode], [expected[0], "default"], `${label}: inferred and shown in zh`);
    nameSnap = (await core.readSnapshot(NOW, "en")).snap;
    assert.deepEqual([nameSnap.pet.name, nameSnap.pet.nameMode], [expected[1], "default"], `${label}: follows English`);
  }
  for (const [label, patch, expected, mode] of [
    ["explicit First Home nickname", { species: "sprout", name: "森冠兽", nameMode: "custom" }, "森冠兽", "custom"],
    ["old nickname", { name: "小团" }, "小团", "custom"],
    ["old nickname equal to another species' name", { name: "芽团" }, "芽团", "custom"],
    ["explicit custom mode wins over a canonical-looking name", { name: "大耳帽兜", nameMode: "custom" }, "大耳帽兜", "custom"]
  ]) {
    reset("zh");
    store.set(core.PET_KEY, oldPet(patch));
    for (const lang of ["zh", "en"]) {
      snap = (await core.readSnapshot(NOW, lang)).snap;
      assert.deepEqual([snap.pet.name, snap.pet.nameMode], [expected, mode], `${label} ${lang}`);
    }
  }

  // Archived names from old saves use the same inference and always describe the final form.
  reset("zh");
  const oldEntry = (id, patch) => ({ id, species: "snowbunny", name: "大耳帽兜", world: "origin", graduatedAt: NOW + id, tasksDone: 3, days: 4, careTotal: 5, ...patch });
  store.set(core.ARCHIVE_PREFIX + "101", oldEntry(101, {}));
  store.set(core.ARCHIVE_PREFIX + "102", oldEntry(102, { name: "小团" }));
  store.set(core.ARCHIVE_PREFIX + "103", oldEntry(103, { nameMode: "custom" }));
  const archiveZh = (await core.readArchive("zh")).archive;
  const archiveEn = (await core.readArchive("en")).archive;
  assert.deepEqual(archiveZh.map((e) => [e.name, e.nameMode]), [["雪影娃娃", "default"], ["小团", "custom"], ["大耳帽兜", "custom"]]);
  assert.deepEqual(archiveEn.map((e) => [e.name, e.nameMode]), [["Snowshade Doll", "default"], ["小团", "custom"], ["大耳帽兜", "custom"]]);

  // An interrupted old hatch has no mode either: infer it on replay and localise the recovered pet.
  reset("en");
  await core.hatchPet("snowbunny", "Big-Ear Bonnet", NOW, "en");
  assert.equal(lastPending.pet.nameMode, "default", "a pending hatch records the mode it will use");
  const oldPending = lastPending;
  delete oldPending.pet.nameMode;
  reset("zh");
  store.set(core.PENDING_HATCH_KEY, oldPending);
  await core.recoverPendingHatch(NOW + 1);
  snap = (await core.readSnapshot(NOW + 1, "zh")).snap;
  assert.deepEqual([snap.pet.name, snap.pet.nameMode], ["大耳帽兜", "default"], "old pending hatch localises after recovery");
  assert.equal((await core.readSnapshot(NOW + 1, "en")).snap.pet.name, "Big-Ear Bonnet");

  console.log("Names and Growth journey passed: 75 species × 2 languages; 33/4/38 timelines; default names follow form and language; custom names stay put; old pets, archives and pending hatches migrate on read.");
} finally {
  await server.close();
}

function reset(language) {
  store = new Map();
  lastPending = undefined;
  globalThis.nt = {
    context: { language },
    storage: {
      async get(key) { return store.get(key); },
      async set(key, value) {
        if (key === "hatch/pending/v1") lastPending = JSON.parse(JSON.stringify(value));
        store.set(key, value);
      },
      async remove(key) { store.delete(key); },
      async keys() { return [...store.keys()]; }
    },
    async data() { return { completions: [] }; }
  };
}
