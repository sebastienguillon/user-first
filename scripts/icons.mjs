// Renders assets/icon.svg to the PNG sizes the manifest uses, in src/icons/,
// and to the website's icon, docs/icon.png.
//   pnpm icons
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const svg = await readFile(join(root, "assets/icon.svg"), "utf8");
const browser = await chromium.launch();
const outputs = [
  ...[16, 32, 48, 128].map((size) => [size, `src/icons/icon-${size}.png`]),
  [256, "docs/icon.png"],
];
for (const [size, path] of outputs) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await page.screenshot({ omitBackground: true, path: join(root, path) });
  await page.close();
}
await browser.close();
