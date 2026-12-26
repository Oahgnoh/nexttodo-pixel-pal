// Guards the "never guess on a failed read, never leave half a hatch, never lose a care action" rules:
// fault-injected storage must refuse writes, a committed hatch must finish on the next open,
// a hatch that never committed must leave the old companion untouched, old saves still open and
// migrate their care ledger, and one care action commits in one rev-checked state/v1 set.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const NOW = new Date(2026, 5, 15, 12, 0, 0).getTime();
const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ configFile: false, root, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });

let store = new Map();
let completions = [];
let tasks = [];
let failGet = null;
let failSet = null;
let failRemove = null;
let wrote = false;
let setKeys = [];
let getKeys = [];
let stateHook = null; // { countdown, run(storedState) } simulates another document writing state/v1

globalThis.nt = {
  context: { language: "zh" },
  storage: {
    async get(key) {
      if (failGet && failGet(key)) throw new Error("injected read failure");
      getKeys.push(key);
      if (key === "state/v1" && stateHook) {
        stateHook.countdown -= 1;
        if (stateHook.countdown <= 0) {
          const hook = stateHook;
          stateHook = null;
          const changed = hook.run(structuredClone(store.get(key)));
          store.set(key, changed);
          return structuredClone(changed);
        }
      }
      return store.get(key);
    },
    async set(key, value) {
      if (failSet && failSet(key, value)) throw new Error("injected write failure");
      wrote = true;
      setKeys.push(key);
      store.set(key, value);
    },
    async remove(key) {
      if (failRemove && failRemove(key)) throw new Error("injected remove failure");
      wrote = true;
      store.delete(key);
    },
    async keys() { return [...store.keys()]; }
  },
  async data() { return { completions, tasks }; }
};

try {
  const core = await server.ssrLoadModule("/src/core.ts");
  const { SPECIES_IDS } = await server.ssrLoadModule("/src/species.ts");

  function seed(patch = {}) {
    store = new Map();
    completions = [];
    tasks = [];
    wrote = false;
    setKeys = [];
    getKeys = [];
    stateHook = null;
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

  // 6. Care lives in state/v1: one set commits stats, cooldown, today's counts and the lifetime total.
  {
    seed();
    const opened = await core.settleOnOpen(NOW, "zh");
    assert.equal(opened.ok, true, "open succeeds");
    let st = store.get(core.STATE_KEY);
    assert.deepEqual(st.care, { day: "2026-06-15", counts: { feed: 0, play: 0, clean: 0 }, total: 0 }, "open seeds an empty ledger");
    const revBefore = st.rev;
    setKeys = [];
    getKeys = [];
    const res = await core.performCare("feed", NOW, { lang: "zh", opId: "op-1" });
    assert.equal(res.ok, true, "care succeeds");
    assert.deepEqual(setKeys, [core.STATE_KEY], "exactly one set, on state/v1 only");
    assert.equal(getKeys.some((k) => k.startsWith("care/")), false, "no care/* document is written or read");
    st = store.get(core.STATE_KEY);
    assert.equal(st.rev, revBefore + 1, "rev bumps once per state write");
    assert.deepEqual(st.care, { day: "2026-06-15", counts: { feed: 1, play: 0, clean: 0 }, total: 1 });
    assert.equal(st.lastOpId, "op-1", "last op id is recorded");
    assert.equal(st.satiety, res.satiety, "stats and ledger commit together");
    assert.equal(res.satiety, 89.9);
    const snap = (await core.readSnapshot(NOW, "zh")).snap;
    assert.equal(snap.derived.today.feed, 1, "today's count comes from the ledger");
    assert.equal(snap.derived.careTotal, 1);
    assert.equal(snap.derived.careXp, 5);
    assert.equal(snap.derived.totalXp, 5, "care XP comes from the ledger");

    // Replaying the same opId returns the original outcome without writing or counting twice.
    setKeys = [];
    const replay = await core.performCare("feed", NOW + 1000, { lang: "zh", opId: "op-1" });
    assert.deepEqual(replay, res, "duplicate opId replays the original outcome");
    assert.deepEqual(setKeys, [], "duplicate opId writes nothing");
    // A fresh opId still meets the cooldown.
    const blocked = await core.performCare("feed", NOW + 1000, { lang: "zh", opId: "op-2" });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.reason, "cooldown");
    assert.deepEqual(setKeys, [], "refused care writes nothing");
    assert.equal(store.get(core.STATE_KEY).care.total, 1, "total did not move");
  }

  // 7. Legacy care/* saves still read the same numbers, then fold into state/v1 and stop being read.
  {
    seed();
    store.set("care/2026-06-14", { feed: 1, play: 1, clean: 0 });
    store.set("care/2026-06-15", { feed: 2, play: 0, clean: 1 });
    setKeys = [];
    const legacy = await core.readSnapshot(NOW, "zh");
    assert.equal(legacy.ok, true);
    assert.deepEqual(legacy.snap.derived.today, { feed: 2, play: 0, clean: 1 }, "legacy read sees today's counts");
    assert.equal(legacy.snap.derived.careTotal, 5, "legacy read sums care/*");
    assert.equal(legacy.snap.derived.careXp, 25);
    assert.deepEqual(setKeys, [], "readSnapshot still writes nothing");

    setKeys = [];
    const opened = await core.settleOnOpen(NOW, "zh");
    assert.equal(opened.ok, true);
    assert.equal(setKeys.filter((k) => k === core.STATE_KEY).length, 1, "settle folds the ledger into one state set");
    assert.equal(setKeys.some((k) => k.startsWith("care/")), false, "settle writes no care/* document");
    const st = store.get(core.STATE_KEY);
    assert.deepEqual(st.care, { day: "2026-06-15", counts: { feed: 2, play: 0, clean: 1 }, total: 5 });
    assert.equal([...store.keys()].some((k) => k.startsWith("care/")), false, "old care docs are retired");
    assert.equal(opened.snap.derived.careTotal, 5, "migration keeps the same total");
    assert.equal(opened.snap.derived.today.feed, 2, "migration keeps today's counts");

    // Even a stale care/* document left behind cannot override the ledger or gets read again.
    store.set("care/2026-06-15", { feed: 4, play: 4, clean: 2 });
    getKeys = [];
    const after = (await core.readSnapshot(NOW, "zh")).snap.derived;
    assert.equal(after.today.feed, 2, "the ledger wins over stale care/*");
    assert.equal(after.careTotal, 5);
    assert.equal(getKeys.some((k) => k.startsWith("care/")), false, "a ledger snapshot never touches care/*");
  }

  // 8. A legacy save cared for before any open still commits in one set and retires care/*.
  {
    seed();
    store.set("care/2026-06-14", { feed: 2, play: 0, clean: 1 });
    store.set("care/2026-06-15", { feed: 1, play: 0, clean: 0 });
    setKeys = [];
    const res = await core.performCare("play", NOW, { lang: "zh", opId: "legacy-1" });
    assert.equal(res.ok, true);
    assert.deepEqual(res.careToday, { feed: 1, play: 1, clean: 0 });
    assert.deepEqual(setKeys, [core.STATE_KEY], "legacy care action is one state set");
    assert.equal([...store.keys()].some((k) => k.startsWith("care/")), false, "old care docs are retired");
    const st = store.get(core.STATE_KEY);
    assert.equal(st.rev, 1);
    assert.deepEqual(st.care, { day: "2026-06-15", counts: { feed: 1, play: 1, clean: 0 }, total: 5 });
    assert.equal((await core.readSnapshot(NOW, "zh")).snap.derived.careTotal, 5);
  }

  // 9. A new day rolls today's counts back to zero but keeps the lifetime total; care works on a fresh allowance.
  {
    seed();
    await core.performCare("feed", NOW, { lang: "zh", opId: "day-1" });
    const NEXT = NOW + 86400_000;
    const rolled = (await core.readSnapshot(NEXT, "zh")).snap.derived;
    assert.deepEqual(rolled.today, { feed: 0, play: 0, clean: 0 }, "counts roll over on a new day");
    assert.equal(rolled.careTotal, 1, "lifetime total survives the day change");
    assert.equal(rolled.careXp, 5);
    const res = await core.performCare("feed", NEXT, { lang: "zh", opId: "day-2" });
    assert.equal(res.ok, true, "new day gives a fresh allowance");
    assert.deepEqual(res.careToday, { feed: 1, play: 0, clean: 0 });
    assert.deepEqual(store.get(core.STATE_KEY).care, { day: "2026-06-16", counts: { feed: 1, play: 0, clean: 0 }, total: 2 });
  }

  // 10. Pre-write re-read: another page's newer rev is never overwritten.
  {
    seed();
    await core.settleOnOpen(NOW, "zh");
    // 10a. The other writer already fed the pet: our write backs off and the fresh state refuses on cooldown.
    setKeys = [];
    stateHook = { countdown: 2, run: (st) => ({ ...st, rev: st.rev + 1, cooldown: { ...st.cooldown, feed: NOW + core.CARE.feed.cooldownMs } }) };
    const res = await core.performCare("feed", NOW, { lang: "zh", opId: "race-1" });
    assert.equal(stateHook, null, "hook fired on the pre-write re-read");
    assert.equal(res.ok, false);
    assert.equal(res.reason, "cooldown", "the fresh state decides");
    assert.deepEqual(setKeys, [], "no stale overwrite");
    let st = store.get(core.STATE_KEY);
    assert.equal(st.rev, 2, "the other writer's rev survives");
    assert.deepEqual(st.care.counts, { feed: 0, play: 0, clean: 0 }, "no care was applied from the stale read");

    // 10b. The other writer only changed mood: our retry reloads it and applies play on top.
    seed();
    await core.settleOnOpen(NOW, "zh");
    setKeys = [];
    stateHook = { countdown: 2, run: (s) => ({ ...s, rev: s.rev + 1, mood: 40 }) };
    const play = await core.performCare("play", NOW, { lang: "zh", opId: "race-2" });
    assert.equal(play.ok, true, "retry succeeds on the fresh state");
    assert.equal(play.mood, 65, "play is applied to the other writer's mood, not the stale one");
    assert.equal(stateHook, null, "hook fired on the pre-write re-read");
    assert.deepEqual(setKeys, [core.STATE_KEY], "exactly one committed set after the conflict");
    st = store.get(core.STATE_KEY);
    assert.equal(st.rev, 3, "the other writer's rev plus our retry");
    assert.equal(st.mood, 65, "the other writer's change was not clobbered");
    assert.deepEqual(st.care, { day: "2026-06-15", counts: { feed: 0, play: 1, clean: 0 }, total: 1 });
  }

  // 11. Task mood keeps the ledger; a new pal gets a fresh ledger; claiming tasks bumps rev.
  {
    seed();
    await core.performCare("feed", NOW, { lang: "zh", opId: "keep-1" });
    const cared = store.get(core.STATE_KEY);
    completions = [{ id: "t1", deleted: false, completedAt: NOW }];
    const claimed = await core.claimTaskMood(NOW + 1000);
    assert.equal(claimed.applied, 1, "pending task is claimed");
    const afterClaim = store.get(core.STATE_KEY);
    assert.equal(afterClaim.rev, cared.rev + 1, "claiming task mood bumps rev");
    assert.deepEqual(afterClaim.care, cared.care, "claiming task mood keeps the ledger");
    const elapsedDecay = core.DECAY_PER_HOUR.mood / 3600;
    assert.equal(afterClaim.mood, Math.min(100, cared.mood - elapsedDecay + 3), "one second of decay and the full task bonus are saved");

    await core.hatchPet("aqua", "小水", NOW + 2000, "zh");
    assert.deepEqual(store.get(core.STATE_KEY).care, { day: "2026-06-15", counts: { feed: 0, play: 0, clean: 0 }, total: 0 }, "new pal starts with an empty ledger");
    const snap = (await core.readSnapshot(NOW + 2000, "zh")).snap.derived;
    assert.equal(snap.careTotal, 0, "new pal starts with zero care XP");
    assert.equal(snap.careXp, 0);
  }

  // 12. A damaged ledger falls back to legacy care/* for reading, then heals on the next open.
  {
    seed();
    store.set(core.STATE_KEY, { ...store.get(core.STATE_KEY), rev: 4, care: "broken" });
    store.set("care/2026-06-15", { feed: 2, play: 0, clean: 0 });
    const broken = await core.readSnapshot(NOW, "zh");
    assert.equal(broken.snap.corrupt.care, true, "damaged ledger is reported");
    assert.equal(broken.snap.derived.today.feed, 2, "legacy care/* still answers while the ledger is damaged");
    const healed = await core.settleOnOpen(NOW, "zh");
    assert.equal(healed.ok, true);
    assert.equal(store.get(core.STATE_KEY).rev, 5, "healing bumps rev from the stored one");
    assert.deepEqual(store.get(core.STATE_KEY).care, { day: "2026-06-15", counts: { feed: 2, play: 0, clean: 0 }, total: 2 }, "ledger is rebuilt");
    assert.equal([...store.keys()].some((k) => k.startsWith("care/")), false, "rebuilt ledger retires the old docs");
  }

  // 13. Finished one-off tasks earn XP too; dropped tasks and a finished repeat's final record are not double-counted.
  {
    seed();
    completions = [
      { task_id: "r1", due: "2026-06-15", done: "2026-06-15", again: 0 },
      { task_id: "r1", due: "2026-06-15", done: "2026-06-15", again: 0, deleted: true }
    ];
    tasks = [
      { id: "single", done_at: NOW, dropped: false },
      { id: "dropped", done_at: NOW, dropped: true },
      { id: "open", done_at: null, dropped: false }
    ];
    let d = (await core.readSnapshot(NOW, "zh")).snap.derived;
    assert.equal(d.completedCount, 2, "one repeat record and one finished task");
    assert.equal(d.petXp, 20, "a finished one-off task is worth +10 XP");
    assert.equal(d.pendingTasks, 2, "a finished one-off task counts once in pending tasks");

    tasks.push({ id: "repeat-done", done_at: NOW, dropped: false, completions: { count: 1, last: "2026-06-15" } });
    completions.push({ task_id: "repeat-done", due: "2026-06-15", done: "2026-06-15", again: 0 });
    d = (await core.readSnapshot(NOW, "zh")).snap.derived;
    assert.equal(d.completedCount, 3, "the last repetition of a finished repeating task counts once");
    assert.equal(d.petXp, 30);

    tasks[0].done_at = null;
    d = (await core.readSnapshot(NOW, "zh")).snap.derived;
    assert.equal(d.completedCount, 2, "an unfinished task does not count");
    const claimed = await core.claimTaskMood(NOW + 1000);
    assert.equal(claimed.totalXp, 20, "claimed one-off XP reaches the HUD total");
  }

  // 14. Credits are per task/record, not a count that an unchecked task can lower: replacing an old task still pays,
  // while rechecking an already-credited task or resetting the hatch baseline never pays twice.
  {
    seed();
    tasks = [{ id: "a", done_at: NOW, dropped: false }];
    const first = await core.settleOnOpen(NOW, "zh");
    assert.equal(first.snap.derived.totalXp, 10, "first one-off task pays once");
    assert.deepEqual(store.get(core.STATE_KEY).creditedOnce, ["a"], "the credited task id is saved with the state");
    tasks[0].done_at = null;
    let d = (await core.readSnapshot(NOW, "zh")).snap.derived;
    assert.deepEqual([d.completedCount, d.totalXp], [1, 10], "unchecking does not revoke the earned XP");
    tasks.push({ id: "b", done_at: NOW, dropped: false });
    const next = await core.claimTaskMood(NOW + 1000);
    assert.equal(next.applied, 1, "a new task still pays after an old one was unchecked");
    assert.equal(next.totalXp, 20, "replacement task adds its own +10");
    tasks[0].done_at = NOW;
    assert.equal((await core.readSnapshot(NOW + 1000, "zh")).snap.derived.totalXp, 20, "rechecking an old task pays nothing");
    const again = await core.claimTaskMood(NOW + 2000);
    assert.equal(again.applied, 0, "a re-checked credited task is not pending again");

    seed();
    tasks = [{ id: "before-1", done_at: NOW, dropped: false }, { id: "before-2", done_at: NOW, dropped: false }];
    await core.hatchPet("aqua", "小水", NOW, "zh");
    assert.equal((await core.readSnapshot(NOW, "zh")).snap.derived.totalXp, 0, "tasks completed before hatching give the new pal nothing");
    for (const t of tasks) t.done_at = null;
    await core.settleOnOpen(NOW + 1000, "zh");
    for (const t of tasks) t.done_at = NOW;
    d = (await core.readSnapshot(NOW + 1000, "zh")).snap.derived;
    assert.deepEqual([d.baseCompletions, d.completedCount, d.totalXp], [2, 2, 0], "unchecking and rechecking old tasks cannot lower the baseline to farm XP");
    tasks.push({ id: "after", done_at: NOW, dropped: false });
    d = (await core.readSnapshot(NOW + 1000, "zh")).snap.derived;
    assert.deepEqual([d.pendingTasks, d.totalXp], [1, 10], "only the genuinely new task pays");

    seed();
    completions = [{ task_id: "repeat", due: "2026-06-15", done: "2026-06-15", again: 0 }];
    await core.settleOnOpen(NOW, "zh");
    completions[0].deleted = true;
    assert.equal((await core.readSnapshot(NOW, "zh")).snap.derived.totalXp, 10, "deleting a credited record keeps its XP");
    completions.push({ task_id: "repeat", due: "2026-06-16", done: "2026-06-16", again: 0 });
    d = (await core.readSnapshot(NOW, "zh")).snap.derived;
    assert.deepEqual([d.pendingTasks, d.totalXp], [1, 20], "a new repetition pays even after the old record was deleted");
  }

  // Independent bundles have separate in-memory queues, just like the room and a panel.
  const panel = await server.ssrLoadModule("/src/core.ts?panel");
  {
    seed();
    await core.settleOnOpen(NOW, "zh");
    const results = await Promise.all([core.performCare("feed", NOW), panel.performCare("play", NOW)]);
    assert.ok(results.every(r => r.ok));
    assert.deepEqual(store.get(core.STATE_KEY).care.counts, { feed: 1, play: 1, clean: 0 });
    assert.equal((await core.readSnapshot(NOW)).snap.derived.totalXp, 10);

    const old = seed();
    tasks = Array.from({ length: 28 }, (_, i) => ({ id: `old${i}`, done_at: NOW, dropped: false }));
    const original = nt.storage.set;
    let swapped = false;
    nt.storage.set = async (key, value) => {
      await original(key, value);
      if (!swapped && key === "met/sprout") {
        swapped = true;
        await panel.hatchPet("ember", "new", NOW + 1);
      }
    };
    try {
      assert.equal((await core.settleOnOpen(NOW)).ok, false, "a superseded snapshot is not shown");
    } finally { nt.storage.set = original; }
    assert.ok(swapped);
    assert.equal(store.get(core.PET_KEY).species, "ember", "a delayed settle cannot restore the previous pet");
    assert.equal(await core.updatePet({ hatchedAt: old.hatchedAt, seenStage: 2, evolvedAt: { 2: NOW } }), null);
    assert.equal((await core.performCare("feed", NOW + 2, { hatchedAt: old.hatchedAt })).ok, false);
    const fresh = (await core.readSnapshot(NOW + 2)).snap;
    assert.deepEqual([fresh.pet.seenStage, fresh.derived.totalXp], [1, 0]);
    assert.equal((await core.archiveGraduation(fresh)).newly, false, "no Lv.1 memory");
    assert.ok(fresh.met.sprout && !fresh.dex.sprout && fresh.archive.length === 0);
  }

  // An old floor is a starting balance, not a debt that absorbs the next task and care action.
  {
    seed({ xpFloor: 30, baseCompletions: 8 });
    store.get(core.STATE_KEY).knownCompletions = 11;
    await core.settleOnOpen(NOW);
    tasks = [{ id: "new", done_at: NOW + 1, dropped: false }];
    assert.equal((await core.claimTaskMood(NOW + 1)).totalXp, 40);
    assert.equal((await core.performCare("feed", NOW + 2)).xp, 45);
    assert.equal((await core.settleOnOpen(NOW + 3)).snap.derived.totalXp, 45);
    nt.context.task = "new";
    tasks[0].done_at = null;
    assert.equal((await core.readSnapshot(NOW + 4)).snap.derived.detailEligible, false);
    tasks[0].id = nt.context.task = "unclaimed";
    assert.equal((await core.readSnapshot(NOW + 4)).snap.derived.detailEligible, true);
    delete nt.context.task;

    seed();
    tasks = [{ id: "once", done_at: NOW, dropped: false }];
    failSet = k => k === core.STATE_KEY;
    await core.settleOnOpen(NOW);
    failSet = null;
    assert.equal((await core.settleOnOpen(NOW)).snap.derived.totalXp, 10, "failed credit commit is not paid twice");
  }

  {
    seed();
    store.get(core.STATE_KEY).lastVisitDate = "2026-06-14";
    tasks = Array.from({ length: 112 }, (_, i) => ({ id: String(i), done_at: NOW - 2 * 86400_000, dropped: false }));
    const preview = await panel.readPanelSnapshot(NOW);
    assert.equal(preview.snap.derived.totalXp, 1120, "existing historical catch-up is preserved");
    assert.equal(store.get(core.STATE_KEY).lastVisitDate, "2026-06-14");
    assert.equal(preview.snap.archive.length, 0);
    const room = await core.settleOnOpen(NOW);
    assert.deepEqual([room.missedDone, room.graduatedNow, room.snap.state.lastVisitDate], [112, "sprout", "2026-06-15"]);
    const again = await core.settleOnOpen(NOW);
    assert.deepEqual([again.missedDone, again.graduatedNow], [0, null]);

    seed();
    Object.assign(store.get(core.STATE_KEY), { satiety: 95, clean: 100, statsAt: NOW });
    tasks = [{ id: "before-care", done_at: NOW, dropped: false }];
    assert.equal((await panel.performCare("feed", NOW)).gain, 5);
    assert.equal((await panel.performCare("clean", NOW)).gain, 0);
    assert.equal((await core.settleOnOpen(NOW)).missedDone, 1, "panel care does not swallow task feedback");
    assert.equal((await core.settleOnOpen(NOW)).missedDone, 0);

    seed();
    const hour = NOW + 3600_000;
    const once = (await core.readSnapshot(hour)).snap.derived;
    for (let i = 1; i <= 60; i++) await core.settleOnOpen(NOW + i * 60000);
    const frequent = (await core.readSnapshot(hour)).snap.derived;
    for (const stat of core.STAT_KEYS) assert.equal(frequent[stat], once[stat], stat + " independent of open frequency");
  }

  {
    seed({ xpFloor: core.threshold(12) });
    const { SPECIES } = await server.ssrLoadModule("/src/species.ts");
    const long = SPECIES_IDS.filter(id => SPECIES[id].names.en[0].length > core.MAX_NAME_LEN);
    assert.ok(long.length > 0);
    for (const id of long) assert.ok(core.cleanName(SPECIES[id].names.en[0], id).ok);
    const name = SPECIES[long[0]].names.en[0];
    assert.equal(core.cleanName(name, "sprout").ok, false);
    failSet = k => k === core.STATE_KEY;
    await assert.rejects(() => core.hatchPet(long[0], name, NOW, "en"));
    assert.equal((await core.readSnapshot(NOW)).ok, false, "read-only consumers never see a mixed hatch");
    failSet = null;
    const result = await core.settleOnOpen(NOW + 1, "zh");
    assert.deepEqual(
      [result.snap.pet.name, result.snap.derived.level],
      [SPECIES[long[0]].names.zh[0], 1],
      "a generated English name follows the active language after recovery"
    );
    assert.equal(result.snap.pet.nameMode, "default");
    assert.ok(result.snap.dex.sprout && result.snap.met.sprout && result.snap.archive.length === 1);
  }

  console.log("Storage safety passed: recovery, independent writers, XP credits, visits, growth, decay and hatch names.");
} finally {
  await server.close();
}
