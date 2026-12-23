import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

const src = new URL("../src/", import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, src), "utf8"));
const manifest = await json("manifest.json");
const languages = await readdir(new URL("_locales/", src));

test("the version is a date, the same as in package.json", async () => {
  assert.equal(manifest.version, (await json("../package.json")).version);
  assert.match(
    manifest.version,
    /^20\d\d\.(?:[1-9]|1[0-2])\.(?:[1-9]|[12]\d|3[01])(?:\.[1-9]\d*)?$/,
  );
});

// Chrome reads service_worker and Firefox reads scripts, each ignoring the
// other; Chrome before 121 refuses a Manifest V3 extension with scripts.
test("Chrome 121+ and Firefox get the same background script", () => {
  assert.ok(Number(manifest.minimum_chrome_version) >= 121);
  assert.deepEqual(manifest.background.scripts, [manifest.background.service_worker]);
});

test("the files the manifest names exist", async () => {
  const files = [
    ...Object.values(manifest.icons),
    manifest.action.default_popup,
    manifest.background.service_worker,
    ...manifest.content_scripts[0].js,
  ];
  for (const file of files) await access(new URL(file, src));
});

test("every language has the messages the popup and the manifest use", async () => {
  const popup = await readFile(new URL("popup/popup.html", src), "utf8");
  const used = [
    "languageTag",
    "extensionDescription",
    ...[...popup.matchAll(/data-i18n="([^"]+)"/g)].map((match) => match[1]),
  ].sort();
  for (const language of languages) {
    const messages = await json(`_locales/${language}/messages.json`);
    assert.deepEqual(Object.keys(messages).sort(), used, language);
    // The summary: the Chrome Web Store's limit, and the text in store/.
    const summary = messages.extensionDescription.message;
    assert.ok(summary.length <= 132, language);
    const listing = await readFile(new URL(`../store/listing.${language}.md`, src), "utf8");
    assert.ok(listing.includes(`\n\n${summary}\n\n`), `the summary in listing.${language}.md`);
  }
});
