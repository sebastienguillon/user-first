// Renders assets/icon.svg to the PNG sizes the manifest uses, in src/icons/.
//   pnpm icons
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const svg = await readFile(join(root, "assets/icon.svg"), "utf8");
const browser = await chromium.launch();
for (const size of [16, 32, 48, 128]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await page.screenshot({
    omitBackground: true,
    path: join(root, `src/icons/icon-${size}.png`),
  });
  await page.close();
}
await browser.close();
