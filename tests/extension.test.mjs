// The unpacked extension in Chromium: its popup, and how long a switch lasts.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { chromium } from "playwright";
import { BLOCKED, FREE, fixture, rightClicks } from "./blockers.mjs";

const SRC = fileURLToPath(new URL("../src", import.meta.url));
let profile, context, worker;

before(async () => {
  profile = await mkdtemp(join(tmpdir(), "user-first-"));
  context = await chromium.launchPersistentContext(profile, {
    channel: "chromium",
    headless: true,
    locale: "en-US",
    args: [`--disable-extensions-except=${SRC}`, `--load-extension=${SRC}`, "--lang=en-US"],
    // The back/forward cache is off by default in Playwright.
    ignoreDefaultArgs: ["--disable-back-forward-cache"],
  });
  context.setDefaultTimeout(5000);
  await context.route(/^https:\/\/(?:one|two)\.example\//, (route) =>
    route.fulfill({ contentType: "text/html", body: fixture }),
  );
  worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
});
after(async () => {
  await context?.close();
  if (profile) await rm(profile, { recursive: true, force: true });
});

async function open(url) {
  const page = await context.newPage();
  await page.goto(url);
  return page;
}

// Opens the popup for `page`, in a tab of its own: only its question about which
// tab is active is answered by the test.
async function popupFor(page) {
  await page.bringToFront();
  const [tab] = await worker.evaluate(() =>
    chrome.tabs.query({ active: true, lastFocusedWindow: true }),
  );
  const popup = await context.newPage();
  await popup.addInitScript((id) => {
    chrome.tabs.query = async () => [{ id }];
  }, tab.id);
  await popup.goto(new URL("popup/popup.html", worker.url()).href);
  await popup.locator("body[data-ready]").waitFor();
  return popup;
}

const theSwitch = (popup) => popup.getByRole("switch", { name: "Enable right-click" });

async function flip(page) {
  const popup = await popupFor(page);
  const before = await theSwitch(popup).isChecked();
  await popup.locator(".switch").click();
  const stored = () =>
    worker.evaluate(async () => Object.keys(await chrome.storage.session.get()).length);
  for (let i = 0; i < 50 && (await stored()) > 0 === before; i++) await popup.waitForTimeout(20);
  // Reads the page's own state, once the page has it.
  await popup.reload();
  await popup.locator("body[data-ready]").waitFor();
  assert.equal(await theSwitch(popup).isChecked(), !before);
  await popup.close();
  await page.bringToFront(); // where a real popup leaves it
}

// A page learns what is on a few milliseconds after it opens.
async function assertRightClicks(page, expected) {
  const deadline = Date.now() + 3000;
  let ran = await rightClicks(page);
  while (!isDeepStrictEqual(ran, expected) && Date.now() < deadline) ran = await rightClicks(page);
  assert.deepEqual(ran, expected);
}

test("a switch lasts as long as its tab", async (t) => {
  const page = await open("https://one.example/");
  await t.test("off by default", async () => assertRightClicks(page, BLOCKED));

  await flip(page);
  await t.test("switched on, on the open page", async () => assertRightClicks(page, FREE));
  await t.test("still on after a reload", async () => {
    await page.reload();
    await assertRightClicks(page, FREE);
  });
  await t.test("still on at another site", async () => {
    await page.evaluate(() => void (window.kept = true));
    await page.goto("https://two.example/");
    await assertRightClicks(page, FREE);
  });
  await t.test("off in another tab", async () => {
    const other = await open("https://one.example/");
    await assertRightClicks(other, BLOCKED);
    await other.close();
  });

  await flip(page);
  await t.test("switched off", async () => assertRightClicks(page, BLOCKED));
  await t.test("off too on the previous page, back from the cache", async () => {
    // A page from the cache does not load again, and keeps its variables.
    await page.goBack({ waitUntil: "commit" });
    assert.equal(await page.evaluate(() => window.kept), true);
    await assertRightClicks(page, BLOCKED);
  });

  await flip(page);
  await t.test("forgotten when the tab closes, and never saved", async () => {
    await page.close();
    const kept = () =>
      worker.evaluate(async () => [
        await chrome.storage.session.get(),
        await chrome.storage.local.get(),
        await chrome.storage.sync.get(),
      ]);
    for (let i = 0; i < 50 && Object.keys((await kept())[0]).length; i++)
      await new Promise((done) => setTimeout(done, 20));
    assert.deepEqual(await kept(), [{}, {}, {}]);
    const next = await open("https://one.example/");
    await assertRightClicks(next, BLOCKED);
    await next.close();
  });
});

test("the popup says so where the extension cannot run", async () => {
  const page = await open("chrome://version/");
  const popup = await popupFor(page);
  assert.ok(await theSwitch(popup).isDisabled());
  assert.ok(await popup.getByRole("status").isVisible());
  await popup.close();
  await page.close();
});

// What the Errors button would list at chrome://extensions, where Chrome only
// collects errors in developer mode. Last, as it restarts the extension.
test("Chrome loads the extension without a warning", async () => {
  const page = await open("chrome://extensions");
  const errors = await page.evaluate(async () => {
    const api = chrome.developerPrivate;
    await api.updateProfileConfiguration({ inDeveloperMode: true });
    const [{ id }] = await api.getExtensionsInfo();
    // reload() resolves too soon: the manifest's errors come with INSTALLED.
    const installed = new Promise((resolve) => {
      api.onItemStateChanged.addListener((event) => {
        if (event.event_type === "INSTALLED") resolve();
      });
    });
    await api.reload(id, { failQuietly: true });
    await installed;
    const { manifestErrors, runtimeErrors } = await api.getExtensionInfo(id);
    return [...manifestErrors, ...runtimeErrors].map((error) => error.message);
  });
  assert.deepEqual(errors, []);
  await page.close();
});
