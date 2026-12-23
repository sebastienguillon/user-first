// Copies the tool into the website, so the homepage demo runs the code the
// extension ships. `pnpm test` fails when the copy is out of date.
//   pnpm site
import { copyFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
await copyFile(
  new URL("src/content/right-click.js", root),
  new URL("docs/demo/right-click.js", root),
);
