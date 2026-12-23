// The content scripts in Chromium and Firefox, with a stand-in for the extension
// API, as Playwright cannot install an extension in Firefox.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, describe, test } from "node:test";
import { chromium, firefox } from "playwright";
import { BLOCKED, FREE, fixture, leftClick, rightClicks } from "./blockers.mjs";

const src = new URL("../src/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("manifest.json", src), "utf8"));
const scripts = await Promise.all(
  manifest.content_scripts[0].js.map((file) => readFile(new URL(file, src), "utf8")),
);

// Answers "get" with `tools`, and lets the test send messages to every frame.
const standIn = (tools) => `
  globalThis.browser = {
    runtime: {
      sendMessage: async () => (${JSON.stringify(tools)}),
      onMessage: { addListener: (listener) => (globalThis.tell = listener) },
    },
  };`;

for (const [name, engine] of Object.entries({ chromium, firefox })) {
  describe(name, { concurrency: true }, () => {
    let browser, context;
    before(async () => {
      browser = await engine.launch();
      context = await browser.newContext();
    });
    after(() => browser?.close());

    async function open(tools) {
      const page = await context.newPage();
      await page.addInitScript([standIn(tools), ...scripts].join("\n"));
      await page.route("https://blocked.example/", (route) =>
        route.fulfill({ contentType: "text/html", body: fixture }),
      );
      await page.goto("https://blocked.example/");
      return page;
    }
    const tell = async (page, message) => {
      for (const frame of page.frames()) await frame.evaluate((m) => void tell(m), message);
    };

    test("off: the page's blockers run", async () => {
      const page = await open({ rightClick: false });
      assert.deepEqual(await rightClicks(page), BLOCKED);
    });

    test("on: the page never hears of the right-click", async () => {
      const page = await open({ rightClick: true });
      assert.deepEqual(await rightClicks(page), FREE);
      assert.deepEqual(await leftClick(page), ["left mousedown"]);
    });

    test("switched on, then off, while the page is open", async () => {
      const page = await open({ rightClick: false });
      await tell(page, { type: "apply", tools: { rightClick: true } });
      assert.deepEqual(await rightClicks(page), FREE);
      await tell(page, { type: "apply", tools: { rightClick: false } });
      assert.deepEqual(await rightClicks(page), BLOCKED);
    });
  });
}
