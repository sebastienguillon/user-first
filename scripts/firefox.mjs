// Puts the Firefox extension together in dist-firefox/: the files of src/ as they
// are, with firefox/manifest.json in place of src/manifest.json, which is
// Chrome's. Each browser warns about the other's background key.
//   pnpm firefox
//   pnpm start:firefox (also runs it in Firefox, and copies again on changes)
import { watch } from "node:fs";
import { cp, rm } from "node:fs/promises";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

const path = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));
const out = path("dist-firefox");

async function copy() {
  await cp(path("src"), out, {
    recursive: true,
    filter: (from) => basename(from) !== "manifest.json",
  });
  await cp(path("firefox/manifest.json"), path("dist-firefox/manifest.json"));
}

await rm(out, { recursive: true, force: true });
await copy();

if (process.argv.includes("--run")) {
  let timer;
  const changed = () => {
    clearTimeout(timer);
    timer = setTimeout(() => copy().catch(console.error), 200);
  };
  const watchers = [path("src"), path("firefox")].map((folder) =>
    watch(folder, { recursive: true }, changed),
  );
  const { default: webExt } = await import("web-ext");
  const runner = await webExt.cmd.run({ sourceDir: out }, { shouldExitProgram: false });
  runner.registerCleanup(() => {
    clearTimeout(timer);
    for (const watcher of watchers) watcher.close();
  });
}
