// What tests/fixtures/blocked.html runs on a right-click, and how to find out.
import { readFile } from "node:fs/promises";

export const fixture = await readFile(new URL("fixtures/blocked.html", import.meta.url), "utf8");

const everywhere = ["document", "document capture", "mousedown alert", "window capture"];
export const BLOCKED = {
  photo: [...everywhere, "photo alert"].sort(),
  text: [...everywhere, "attribute"].sort(),
  frame: ["frame"],
};
export const FREE = { photo: [], text: [], frame: [] };

// Right-clicks the photo, the text and the frame, and lists the blockers each
// click ran. None means that the browser's menu opens.
export async function rightClicks(page) {
  const ran = {};
  for (const id of Object.keys(BLOCKED)) {
    await page.evaluate(() => void (window.ran.length = 0));
    await page.locator(`#${id}`).click({ button: "right" });
    ran[id] = await page.evaluate(() => [...window.ran].sort());
  }
  return ran;
}

export async function leftClick(page) {
  await page.evaluate(() => void (window.ran.length = 0));
  await page.locator("#photo").click();
  return page.evaluate(() => [...window.ran]);
}
