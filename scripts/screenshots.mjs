// The store screenshots (1280x800 JPEG), in English and French, of the made-up
// page of the website's demo, which blocks right-click: once as a browser
// without User First shows it, once with the real unpacked extension, its popup
// and the browser's menu.
//   pnpm screenshots
//
// A page screenshot shows neither an extension's popup nor the browser's menu,
// so both are placed where the browser opens them. The popup is the extension's
// own, switched on for the page. The menus in store/screenshots/menu/ are
// pictures of the ones Chromium opened on this photo, on Windows.
import { chromium } from "playwright";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(root, "src");
const OUT = join(root, "store/screenshots");
const SITE = "https://sebastienguillon.github.io/user-first/demo/";
const VIEWPORT = { width: 1280, height: 800 };
const CLICK = { x: 120, y: 90 }; // on the photo, from its corner
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };

const dataUrl = (png) => `data:image/png;base64,${png.toString("base64")}`;

// Opens the demo from docs/, at its public address, and right-clicks its photo.
async function openDemo(context, lang) {
  await context.route(`${SITE}*`, async (route) => {
    const file = basename(new URL(route.request().url()).pathname);
    await route.fulfill({
      contentType: TYPES[extname(file)] ?? "image/svg+xml",
      body: await readFile(join(root, "docs/demo", file)),
    });
  });
  const page = await context.newPage();
  await page.goto(`${SITE}${lang}.html`);
  return page;
}
async function rightClick(page, refused) {
  const photo = page.locator(".photo");
  await photo.click({ button: "right", position: CLICK });
  if ((await page.locator(".refusal").isVisible()) !== refused)
    throw new Error(`The demo page should ${refused ? "" : "not "}refuse the right-click`);
  const { x, y } = await photo.boundingBox();
  return { x: x + CLICK.x, y: y + CLICK.y };
}

async function shoot(lang) {
  const jpeg = (name) => ({ path: join(OUT, `${lang}-${name}.jpg`), type: "jpeg", quality: 90 });

  const browser = await chromium.launch();
  const plain = await openDemo(await browser.newContext({ viewport: VIEWPORT }), lang);
  await rightClick(plain, true);
  await plain.screenshot(jpeg("1-blocked-1280x800"));

  const profile = await mkdtemp(join(tmpdir(), "user-first-shots-"));
  const context = await chromium.launchPersistentContext(profile, {
    channel: "chromium",
    headless: true,
    viewport: VIEWPORT,
    env: { ...process.env, LANGUAGE: lang },
    args: [`--disable-extensions-except=${SRC}`, `--load-extension=${SRC}`, `--lang=${lang}`],
  });
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
  const page = await openDemo(context, lang);
  const [tab] = await worker.evaluate(() =>
    chrome.tabs.query({ active: true, lastFocusedWindow: true }),
  );
  const popup = await context.newPage();
  await popup.setViewportSize({ width: 320, height: 200 });
  await popup.addInitScript((id) => {
    chrome.tabs.query = async () => [{ id }];
  }, tab.id);
  await popup.goto(new URL("popup/popup.html", worker.url()).href);
  await popup.locator("body[data-ready]").waitFor();
  await popup.locator(".switch").click();
  await popup.waitForTimeout(400); // the switch slides
  const panel = await popup.locator("body").screenshot();
  await page.bringToFront();
  const { x, y } = await rightClick(page, false);
  const shown = await page.screenshot();
  await context.close();
  await rm(profile, { recursive: true, force: true });

  const menu = await readFile(join(OUT, `menu/${lang}.png`));
  const sheet = await browser.newPage({ viewport: VIEWPORT });
  await sheet.setContent(`<style>
    body { margin: 0; overflow: hidden; }
    img { position: absolute; top: 0; left: 0; }
    .over { box-shadow: 0 2px 6px rgb(0 0 0 / 22%), 0 12px 32px rgb(0 0 0 / 26%); }
    .popup { top: 8px; left: auto; right: 16px; border-radius: 8px; }
    .menu { top: ${y}px; left: ${x}px; border-radius: 12px; }
  </style><img src="${dataUrl(shown)}"><img class="over popup" src="${dataUrl(panel)}">
  <img class="over menu" src="${dataUrl(menu)}">`);
  await sheet.screenshot(jpeg("2-user-first-1280x800"));
  await browser.close();
}

await Promise.all(["en", "fr"].map(shoot));
