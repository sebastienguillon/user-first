// The website: its demo runs the code the extension ships, and its links lead
// somewhere.
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { extname } from "node:path";
import { after, before, describe, test } from "node:test";
import { chromium } from "playwright";

const root = new URL("../", import.meta.url);
const SITE = "https://sebastienguillon.github.io/user-first/";
const PAGES = [
  "index.html",
  "privacy.html",
  "support.html",
  "fr/index.html",
  "fr/confidentialite.html",
  "fr/aide.html",
  "demo/en.html",
  "demo/fr.html",
];
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };

test("docs/demo/right-click.js is the shipped tool (run `pnpm site` after changing it)", async () => {
  const [shipped, copy] = await Promise.all(
    ["src/content/right-click.js", "docs/demo/right-click.js"].map((file) =>
      readFile(new URL(file, root), "utf8"),
    ),
  );
  assert.ok(copy === shipped, "docs/demo/right-click.js is out of date");
});

test("the pages link to files and headings that exist", async () => {
  // GitHub makes a heading's anchor from its text.
  const readme = await readFile(new URL("README.md", root), "utf8");
  const headings = [...readme.matchAll(/^#+ (.+)$/gm)].map((match) =>
    match[1].toLowerCase().replaceAll(" ", "-"),
  );
  for (const page of PAGES) {
    const html = await readFile(new URL(`docs/${page}`, root), "utf8");
    for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(link, SITE + page);
      if (url.href.startsWith("https://github.com/sebastienguillon/user-first#"))
        assert.ok(headings.includes(url.hash.slice(1)), `${page}: ${link}`);
      if (!url.href.startsWith(SITE)) continue;
      const path = url.pathname
        .slice(new URL(SITE).pathname.length)
        .replace(/(^|\/)$/, "$1index.html");
      await access(new URL(`docs/${path}`, root)).catch(() => assert.fail(`${page}: ${link}`));
    }
  }
});

describe("the homepage's demo", () => {
  let browser;
  before(async () => {
    browser = await chromium.launch();
  });
  after(() => browser?.close());

  for (const [home, on, off] of [
    ["", "Opened", "Blocked"],
    ["fr/", "Ouvert", "Bloqué"],
  ])
    test(`${home || "en/"}: refuses right-clicks until switched on`, async () => {
      const page = await browser.newPage();
      await page.route(`${SITE}**`, async (route) => {
        const path = new URL(route.request().url()).pathname.replace(/\/$/, "/index.html");
        const file = path.slice(new URL(SITE).pathname.length);
        await route.fulfill({
          contentType:
            TYPES[extname(file)] ?? (file.endsWith(".svg") ? "image/svg+xml" : "image/png"),
          body: await readFile(new URL(`docs/${file}`, root)),
        });
      });
      await page.goto(SITE + home);
      const demo = page.frameLocator(".frame iframe");
      const last = page.locator(".readout li b").first();
      const flip = page.getByRole("switch");
      const rightClick = async (selector, expected, count) => {
        await demo.locator(selector).click({ button: "right" });
        await page
          .locator(".readout li")
          .nth(count - 1)
          .waitFor();
        assert.equal(await last.textContent(), expected);
        assert.equal(await demo.locator(".refusal").isVisible(), expected === off);
      };
      await rightClick(".photo", off, 1);
      await flip.click();
      await rightClick(".photo", on, 2);
      await rightClick("a", on, 3);
      await flip.click();
      await rightClick(".photo", off, 4);
      await page.close();
    });
});
