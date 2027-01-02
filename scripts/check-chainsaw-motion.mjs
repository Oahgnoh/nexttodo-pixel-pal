// Run the actual stage renderer against the inlined assets, without a browser or a timer.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ configFile: false, root, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
const parts = ["dawn", "morning", "afternoon", "dusk", "twilight", "night"];
const images = [];

// Control when a sheet finishes loading, including loads that finish out of order.
class TestImage {
  complete = false;
  constructor() { images.push(this); }
  async decode() {
    const data = Buffer.from(this.src.split(",")[1], "base64");
    if (this.src.startsWith("data:image/png;")) {
      this.naturalWidth = data.readUInt32BE(16);
      this.naturalHeight = data.readUInt32BE(20);
    } else {
      assert.equal(data.toString("ascii", 8, 16), "WEBPVP8L", "use lossless WebP");
      const size = data.readUInt32LE(21);
      this.naturalWidth = (size & 0x3fff) + 1;
      this.naturalHeight = ((size >>> 14) & 0x3fff) + 1;
    }
    this.complete = true;
  }
}

try {
  globalThis.Image = TestImage;
  const { drawChainsawBackdrop, preloadChainsawBackdrop, releaseChainsawMotion } = await server.ssrLoadModule("/src/chainsaw-backdrop.ts");
  const render = (part, ms) => {
    const draws = [];
    const ctx = { imageSmoothingEnabled: true, drawImage: (image, ...rect) => draws.push({ image, rect }) };
    assert.equal(drawChainsawBackdrop(ctx, part, ms), true);
    assert.equal(ctx.imageSmoothingEnabled, false);
    assert.equal(draws[0].image, images[0]);
    assert.deepEqual(draws[0].rect, [0, parts.indexOf(part) * 100, 160, 100, 0, 0, 160, 100]);
    return draws.slice(1);
  };
  await preloadChainsawBackdrop();
  for (const part of parts) assert.deepEqual(render(part, 0), []);
  assert.equal(images.length, 1, "reduced motion must not load a film");

  for (const part of parts) {
    assert.deepEqual(render(part, 1250), [], "show the correct still during load");
    const film = images.at(-1);
    const bytes = await readFile(new URL(`../src/chainsaw-street/${part}.webp`, import.meta.url));
    assert.ok(film.src === `data:image/webp;base64,${bytes.toString("base64")}`, `wrong film for ${part}`);
    await film.decode();
    for (let i = 0; i < 200; i++) {
      for (const ms of [i * 50 + 1, i * 50 + 49.9, 10000 + i * 50]) {
        const draws = render(part, ms);
        assert.equal(draws.length, 1);
        assert.equal(draws[0].image, film);
        assert.deepEqual(draws[0].rect, [(i % 10) * 160, Math.floor(i / 10) * 100, 160, 100, 0, 0, 160, 100]);
      }
    }
    assert.deepEqual(render(part, 0), [], "switching to reduced motion must clear the animation");
  }
  assert.equal(images.length, 7, "one sheet per part, not one per frame");
  render("dusk", 1200);
  const late = images.at(-1);
  assert.deepEqual(render("night", 1210), []);
  await late.decode();
  assert.deepEqual(render("night", 1220), [], "late dusk sheet must not bleed into night");
  const failed = images.at(-1);
  failed.complete = true;
  failed.naturalWidth = 0;
  assert.deepEqual(render("night", 1230), [], "failed load keeps the still");
  assert.equal(images.at(-1), failed, "do not retry on every frame");
  releaseChainsawMotion();
  render("night", 1240);
  assert.notEqual(images.at(-1), failed, "re-entering the world can load a fresh sheet");
  console.log("After Hours passed: six stills, 1,200 frames, 50 ms pacing, 10 s wrap, reduced motion and late/failed loads.");
} finally {
  delete globalThis.Image;
  await server.close();
}
