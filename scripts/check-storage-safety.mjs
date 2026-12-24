// Guards the "never guess on a failed read, never leave half a hatch" rules:
// fault-injected storage must refuse writes, a committed hatch must finish on the next open,
// a hatch that never committed must leave the old companion untouched, and old saves still open.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const NOW = new Date(2026, 5, 15, 12, 0, 0).getTime();
const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ configFile: false, root, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });

let store = new Map();
let completions = [];
let failGet = null;
let failSet = null;
let failRemove = null;
let wrote = false;

globalThis.nt = {
  context: { language: "zh" },
  storage: {
    async get(key) {
      if (failGet && failGet(key)) throw new Error("injected read failure");
      return store.get(key);
    },
    async set(key, value) {
      if (failSet && failSet(key, value)) throw new Error("injected write failure");
      wrote = true;
      store.set(key, value);
    },
    async remove(key) {
      if (failRemove && failRemove(key)) throw new Error("injected remove failure");
      wrote = true;
      store.delete(key);
    },
    async keys() { return [...store.keys()]; }
  },
  async data() { return { completions }; }
};

try {
  const core = await server.ssrLoadModule("/src/core.ts");
  const { SPECIES_IDS } = await server.ssrLoadModule("/src/species.ts");

  function seed(patch = {}) {
    store = new Map();
    completions = [];
    wrote = false;
    failGet = null;
    failSet = null;
    failRemove = null;
    const pet = {
      species: "sprout", name: "芽芽", hatchedAt: NOW - 86400_000, xpFloor: 0,
      baseCompletions: 0, seenStage: 1, evolvedAt: {}, ...patch
    };
    store.set(core.PET_KEY, pet);
    store.set(core.STATE_KEY, {
      satiety: 60, mood: 70, clean: 65, statsAt: NOW - 60_000,
      cooldown: { feed: 0, play: 0, clean: 0 }, lastVisitDate: "2026-06-15", knownCompletions: 0
    });
    return pet;
  }
  const clone = () => new Map([...store].map(([k, v]) => [k, structuredClone(v)]));

  // 1. A failed read refuses the whole snapshot and every dependent write — no "empty" save, no defaults written.
  {
    seed();
    store.set("care/2026-06-15", { feed: 1, play: 0, clean: 0 });
    const before = clone();
    failGet = (k) => k === core.PET_KEY;
    const r = await core.readSnapshot(NOW, "zh");
    assert.deepEqual(r, { ok: false, reason: "storage_unavailable" }, "readSnapshot reports the failure");
    const s = await core.settleOnOpen(NOW, "zh");
    assert.deepEqual(s, { ok: false, reason: "storage_unavailable" }, "settleOnOpen reports the failure");
    const care = await core.performCare("feed", NOW, { lang: "zh" });
    assert.deepEqual(care, { ok: false, reason: "storage_unavailable", action: "feed" }, "care is refused");
    await assert.rejects(() => core.hatchPet("aqua", "小水", NOW, "zh"), core.StorageUnavailableError, "hatch is refused");
    assert.equal(wrote, false, "nothing was written after failed reads");
    assert.deepEqual(store, before, "storage is byte-for-byte untouched");
    failGet = null;

    // keys() failing is just as fatal as a value read failing.
    seed();
    globalThis.nt.storage.keys = async () => { throw new Error("injected keys failure"); };
    assert.equal((await core.readSnapshot(NOW, "zh")).ok, false, "keys() failure fails the snapshot");
    globalThis.nt.storage.keys = async () => [...store.keys()];
  }

  // 2. Failure to even record the hatch leaves the old companion untouched and no pending record behind.
  {
    seed();
    failSet = (k) => k === core.PENDING_HATCH_KEY;
    await assert.rejects(() => core.hatchPet("aqua", "小水", NOW, "zh"), "record write failure surfaces");
    assert.equal(store.get(core.PET_KEY).species, "sprout", "old companion still current");
    assert.equal(store.has(core.PENDING_HATCH_KEY), false, "no pending record");
    assert.equal([...store.keys()].some((k) => k.startsWith("archive/")), false, "nothing archived yet");
  }

  // 3. After the pending record is written the hatch is committed: each interrupted step is finished on the next open.
  for (const [label, failingKey] of [["first pet write", core.PET_KEY], ["state write", core.STATE_KEY], ["pending removal", core.PENDING_HATCH_KEY]]) {
    seed();
    store.set("care/2026-06-15", { feed: 1, play: 0, clean: 0 });
    let failed = false;
    if (failingKey === core.PENDING_HATCH_KEY) {
      // Let every write through; only the final cleanup of the pending record fails.
      failRemove = (k) => k === core.PENDING_HATCH_KEY && !failed && (failed = true);
    } else {
      failSet = (k) => k === failingKey && !failed && (failed = true);
    }
    let threw = false;
    try { await core.hatchPet("aqua", "小水", NOW, "zh"); } catch { threw = true; }
    assert.equal(threw, true, label + ": injected failure surfaces");
    // Once the pending record is written the hatch is committed; the stored pet catches up on retry.
    assert.equal(store.get(core.PET_KEY).species, failingKey === core.PET_KEY ? "sprout" : "aqua", label + ": pending record is the commit point");
    assert.equal(store.has(core.PENDING_HATCH_KEY), true, label + ": pending record survives the crash");
    failSet = null;
    failRemove = null;
    const opened = await core.settleOnOpen(NOW + 1000, "zh");
    assert.equal(opened.ok, true, label + ": next open recovers");
    assert.equal(opened.snap.pet.species, "aqua", label + ": newcomer wins");
    assert.equal(store.has(core.PENDING_HATCH_KEY), false, label + ": pending record cleaned up");
    assert.equal(store.has("care/2026-06-15"), false, label + ": old care records cleared");
    assert.equal(opened.snap.derived.careTotal, 0, label + ": newcomer starts with zero care XP");
  }

  // 4. Welcoming a new pal archives a graduated outgoing companion and only that one.
  {
    const old = seed({ xpFloor: core.threshold(12), seenStage: 3, evolvedAt: { "2": NOW - 3000, "3": NOW - 2000 } });
    await core.hatchPet("aqua", "小水", NOW, "zh");
    const entries = [...store.entries()].filter(([k]) => k.startsWith("archive/"));
    assert.equal(entries.length, 1, "graduated pal archived once");
    assert.equal(entries[0][1].id, old.hatchedAt, "archive row belongs to the outgoing pal");
    assert.equal(entries[0][1].species, "sprout", "its species is kept");

    // A hatch that fails before the pending write must not have archived anything.
    const plain = seed();
    failSet = (k) => k === core.PENDING_HATCH_KEY;
    await assert.rejects(() => core.hatchPet("aqua", "小水", NOW, "zh"));
    failSet = null;
    assert.equal([...store.keys()].some((k) => k.startsWith("archive/")), false, "failed hatch archived nothing");
    assert.equal(store.get(core.PET_KEY).hatchedAt, plain.hatchedAt, "old pal untouched");
  }

  // 5. Backwards compatibility: a pre-xpFloor/pre-baseCompletions save (from the earliest version) still opens.
  {
    store = new Map();
    completions = [{ id: "t1", deleted: false, completedAt: NOW - 1000 }, { id: "t2", deleted: false, completedAt: NOW - 2000 }];
    wrote = false; failGet = null; failSet = null; failRemove = null;
    store.set(core.PET_KEY, { species: "sprout", name: "芽芽", hatchedAt: NOW - 86400_000, seenStage: 1, evolvedAt: {} });
    const opened = await core.settleOnOpen(NOW, "zh");
    assert.equal(opened.ok, true, "legacy save opens");
    assert.equal(opened.snap.pet.species, "sprout", "legacy pal still there");
    assert.equal(opened.snap.derived.completedCount, 2, "legacy completions counted");
    assert.equal(SPECIES_IDS.length >= 34, true, "whole roster still loads");
  }

  console.log("Storage safety passed: failed reads refuse writes; interrupted hatches finish forward without touching the old pal early; graduated pals are archived once; legacy saves still open.");
} finally {
  await server.close();
}
