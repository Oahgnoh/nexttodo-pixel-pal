// Exercise the built page with the phone API present and absent. The native drawer belongs to NextTodo.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const url = new URL("../dist/plugin/index.html", import.meta.url).href;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });

async function openPage(mode) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript((mode) => {
    const store = new Map();
    if (mode === "graduate") {
      store.set("pet/v1", { species: "sprout", name: "芽芽", hatchedAt: Date.now() - 86400000,
        baseCompletions: 0, xpFloor: 10000, seenStage: 3, evolvedAt: {} });
    }
    const back = [];
    const events = {};
    window.host = { back: () => back.pop()(), events };
    window.nt = {
      context: { language: "zh" },
      on: (event, handler) => { events[event] = handler; },
      data: async () => ({ tasks: [], completions: [] }),
      format: { date: async (date) => date },
      cards: { list: async () => [], set: async () => {} },
      notify: { list: async () => [], cancel: async () => {} },
      storage: {
        async get(key) {
          if (host.offline) throw new Error("storage unavailable");
          return structuredClone(store.get(key));
        },
        set: async (key, value) => { store.set(key, structuredClone(value)); },
        remove: async (key) => { store.delete(key); },
        keys: async () => [...store.keys()]
      },
      ui: {
        toast() {},
        dialog: () => new Promise((resolve, reject) => { host.dialog = { resolve, reject }; }),
        onBack(handler) {
          back.push(handler);
          return () => {
            const index = back.indexOf(handler);
            if (index >= 0) back.splice(index, 1);
          };
        }
      }
    };
    if (mode !== "legacy") nt.ui.sidebarSwipe = (on) => { host.swipe = on; };
  }, mode);
  await page.goto(url);
  async function expectLayer(selector, enabled) {
    await page.locator(selector).waitFor({ state: "visible" });
    assert.deepEqual(errors, []);
    assert.equal(await page.evaluate(() => host.swipe), mode === "legacy" ? undefined : enabled, selector);
  }
  return { page, expectLayer };
}

try {
  for (const mode of ["modern", "legacy"]) {
    const { page, expectLayer } = await openPage(mode);
    await expectLayer("#viewHatch", true);
    for (const action of ["resolve", "reject"]) {
      await page.tap("#worldOpen");
      await expectLayer('#worldOpen[aria-expanded="true"]', false);
      await page.evaluate((action) => host.dialog[action](null), action);
      await expectLayer('#worldOpen[aria-expanded="false"]', true);
    }
    await page.fill("#nameInput", "小芽");
    await page.tap("#hatchBtn");
    await expectLayer("#viewHome", true);
    await page.tap("#openArchive");
    await expectLayer("#viewArchive", false);
    await page.tap("#newPalBtn");
    await expectLayer("#newPalOverlay", false);
    await page.evaluate(() => host.back());
    assert.equal(await page.locator("#newPalOverlay").isHidden(), true);
    await expectLayer("#viewArchive", false);
    await page.evaluate(() => host.back());
    await expectLayer("#viewHome", true);
    await page.evaluate(() => { host.offline = true; host.events.data(); });
    await expectLayer("#storageNotice", false);
    await page.evaluate(() => { host.offline = false; });
    await page.tap("#storageRetry");
    await expectLayer("#viewHome", true);
    await page.tap("#openArchive");
    await page.tap("#newPalBtn");
    await page.locator("#confirmAck").evaluate((input) => input.click());
    await page.tap("#confirmGo");
    await expectLayer("#viewHatch", true);
    await page.tap("#hatchBtn");
    await expectLayer("#viewHome", true);

    // Chromium can suppress the next tap after a fling, so exercise the touch drag last.
    const stage = page.locator("#stage");
    assert.equal(await stage.evaluate((el) => getComputedStyle(el).touchAction), "none");
    const bubble = page.locator("#bubble");
    const greeting = await bubble.textContent();
    const { x, y, width, height } = await stage.boundingBox();
    const phone = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => phone.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", [{ x: x + width / 2, y: y + height * 0.7 }]);
    await touch("touchMove", [{ x: x + width * 0.75, y: y + height * 0.5 }]);
    await expectLayer("#bubble", true);
    const lifted = await bubble.textContent();
    assert.notEqual(lifted, greeting, "dragging must trigger the pickup response");
    await touch("touchEnd", []);
    await phone.detach();
    assert.notEqual(await bubble.textContent(), lifted, "releasing must trigger the drop response");
    await page.close();
  }

  const { page, expectLayer } = await openPage("graduate");
  await expectLayer("#gradOverlay", false);
  await page.evaluate(() => host.back());
  await expectLayer("#viewHome", true);
  await page.tap("#openArchive");
  await page.locator("#archTabs").evaluate((tabs) => {
    tabs.value = "dex";
    tabs.dispatchEvent(new Event("change"));
  });
  await page.tap('.codexItem[data-species="sprout"]');
  await expectLayer("#dexOverlay", false);
  await page.keyboard.press("Escape");
  await expectLayer("#paneDex", false);
  await page.evaluate(() => host.back());
  await expectLayer("#viewHome", true);
  console.log("Sidebar swipe passed: phone page, dialogs, back stack, drag, storage retry and legacy host.");
} finally {
  await browser.close();
}
