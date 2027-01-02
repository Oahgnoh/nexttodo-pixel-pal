// Exercise the shipped renderer without requiring a browser in the release job.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { createServer } from "vite";

// SHA-256 over the 200 consecutive native RGBA frames of each v2.56.0 street.
const reference = {
  dawn: "f69bccad940d96abdf33af5878686630554b8efd53c38083a625a0b51c51907c",
  morning: "8588bbd895ee8e18511477c97337ae868ae1b6b4b3dee9e3a61015762ab66a7b",
  afternoon: "789da48efda1c1df506c1f5374d1dbb4c0a8ac0592ab8a084c7a15682015c7c0",
  dusk: "abe4877821dc2fe4ee8ab4cf3a111b30acd6158edf3b05ef029145e42c73075d",
  twilight: "faccc0d6e5c15268d6230f8202f24799f0b6ba837c4593fba4b9f56c56665fbe",
  night: "858df637ccd1ce663f5a8f583a9e2a284ca1994999f45f23348d96c52fa83673"
};
const parts = Object.keys(reference);
const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ configFile: false, root, server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
const images = [];

// Both checked-in strips are opaque 8-bit RGB, using only None/Sub scanlines.
// Decode this narrow format here so CI tests actual inlined pixels with no new dependencies.
function decodeStrip(url) {
  assert.ok(url.startsWith("data:image/png;base64,"));
  const png = Buffer.from(url.split(",")[1], "base64");
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  assert.deepEqual([...png.subarray(24, 29)], [8, 2, 0, 0, 0]);
  const chunks = [];
  for (let i = 8; i < png.length;) {
    const end = i + 8 + png.readUInt32BE(i);
    if (png.toString("ascii", i+4, i+8) === "IDAT") chunks.push(png.subarray(i+8, end));
    i = end + 4;
  }
  const raw = inflateSync(Buffer.concat(chunks));
  assert.equal(raw.length, (width * 3 + 1) * height);
  const data = new Uint8ClampedArray(width * height * 4);
  let p = 0, q = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++];
    assert.ok(filter === 0 || filter === 1);
    for (let x = 0; x < width; x++) {
      for (let c = 0; c < 3; c++) {
        data[q] = (raw[p++] + (filter && x ? data[q-4] : 0)) & 255;
        q++;
      }
      data[q++] = 255;
    }
  }
  return { naturalWidth: width, naturalHeight: height, data };
}

class TestImage {
  constructor() { images.push(this); }
  async decode() {
    Object.assign(this, decodeStrip(this.src));
    if (this.naturalHeight !== 600) await new Promise((resolve, reject) => {
      this.finish = resolve;
      this.fail = reject;
    });
  }
}

let blocked = false;
function canvas() {
  let source;
  return { getContext: () => ({
    drawImage(image) { source = image; },
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w*h*4) }),
    getImageData() {
      if (blocked) throw new Error("no canvas readback");
      return source;
    }
  }) };
}
const flush = () => new Promise((resolve) => setImmediate(resolve));
try {
  globalThis.Image = TestImage;
  globalThis.document = { createElement: canvas };
  const { drawChainsawBackdrop, preloadChainsawBackdrop, releaseChainsawMotion } = await server.ssrLoadModule("/src/chainsaw-backdrop.ts");
  const draw = (part, ms) => {
    const draws = [];
    const ctx = {
      imageSmoothingEnabled: true,
      drawImage(image, ...rect) {
        assert.equal(image, images[0]);
        assert.deepEqual(rect, [0, parts.indexOf(part)*100, 160, 100, 0, 0, 160, 100]);
        draws.push(null);
      },
      putImageData(frame, x, y) {
        assert.deepEqual([x, y, frame.data.length], [0, 0, 64000]);
        draws.push(frame.data);
      }
    };
    assert.equal(drawChainsawBackdrop(ctx, part, ms), true);
    assert.equal(ctx.imageSmoothingEnabled, false);
    assert.equal(draws.length, 1);
    return draws[0];
  };
  assert.equal(drawChainsawBackdrop({}, "dawn", 10), false);
  await preloadChainsawBackdrop();
  for (const part of parts) assert.equal(draw(part, 0), null);
  assert.equal(images.length, 1, "reduced motion must not load any animation");
  assert.equal(draw("night", 2010), null);
  assert.equal(draw("morning", 2010), null);
  assert.equal(images.length, 2);
  images[1].finish();
  await flush();
  for (const [row, part] of parts.entries()) {
    const hash = createHash("sha256");
    const still = images[0].data.subarray(row * 64000, (row+1) * 64000);
    for (let i = 0; i < 200; i++) {
      const frame = draw(part, i * 50 + 1).slice();
      if (!i) assert.deepEqual(frame, still);
      hash.update(frame);
      assert.deepEqual(draw(part, i * 50 + 49.9), frame);
      assert.deepEqual(draw(part, i * 50 + 10000), frame);
    }
    assert.equal(hash.digest("hex"), reference[part], `v2.56.0 pixel parity: ${part}`);
    assert.deepEqual(draw(part, 20000), still);
  }
  assert.equal(images.length, 2, "all six scenes share a single atlas");
  assert.equal(draw("night", 0), null);
  draw("dusk", 1200);
  const late = images.at(-1);
  releaseChainsawMotion();
  draw("night", 1210);
  late.finish();
  await flush();
  assert.equal(draw("night", 1220), null, "late load cannot revive a released renderer");
  const failed = images.at(-1);
  failed.fail(new Error("decode failed"));
  await flush();
  assert.equal(draw("night", 1230), null);
  assert.equal(images.at(-1), failed, "no decode retry per frame");
  releaseChainsawMotion();
  blocked = true;
  draw("dawn", 1400);
  images.at(-1).finish();
  await flush();
  assert.equal(draw("dawn", 1500), null, "blocked readback falls back to the current still");
  console.log("After Hours passed: all 1,200 v2.56.0 frames identical, 20 fps, 10 s wrap, reduced motion, late/failed loads and blocked readback.");
} finally {
  delete globalThis.document;
  delete globalThis.Image;
  await server.close();
}
