# User First

User First is a Manifest V3 browser extension for Chrome and Firefox that gives the user back control of web pages, one tool at a time. It is plain JavaScript that is not bundled or minified: Chrome loads `src/` as it is, and Firefox the same files with its own manifest. Its popup is dark only, in English and French.

## Tools

- **Enable right-click** opens the browser's own menu (save image, copy link…) on pages that block it. It is off by default. Switched on, it stays on in that tab, from page to page, until it is switched off or the tab is closed. The choice is never saved, and other tabs are not affected.

It does not reach an image that a page covers with another element, or uses as a background: the menu opens, but for what is on top.

## Install locally in Chrome

User First is not in the stores yet; these steps load it from this repository, in Chrome 121 or later.

1. Open Chrome and enter `chrome://extensions` in the address bar.
2. Enable **Developer mode** using the switch in the upper-right corner.
3. Click **Load unpacked**.
4. Select this repository's `src/` directory, the directory containing `manifest.json`.
5. Reload the tabs that were already open: Chrome does not run a new extension in them.

## Install locally in Firefox

In Firefox 140 or later. Firefox needs its own manifest, so its copy of the extension is put together first, with Node.js 24 or later:

```sh
node scripts/firefox.mjs
```

1. Open Firefox and enter `about:debugging` in the address bar.
2. Select **This Firefox**.
3. Click **Load Temporary Add-on…**.
4. Select `dist-firefox/manifest.json` in this repository.

Firefox removes temporarily loaded extensions when the browser restarts.

## How it works

| Path                         | Purpose                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| `src/content/right-click.js` | The tool, in every frame of every page                                                    |
| `src/content/main.js`        | Asks the background script what is on in this tab, and switches the tools                 |
| `src/background.js`          | Keeps what is on in each tab, in `storage.session`, until the tab closes                  |
| `src/popup/`                 | The popup, with one switch per tool                                                       |
| `src/_locales/`              | The texts, one `messages.json` per language                                               |
| `src/manifest.json`          | Chrome's manifest                                                                         |
| `firefox/manifest.json`      | Firefox's manifest, which `pnpm firefox` puts with the rest of `src/` in `dist-firefox/`  |
| `tests/`                     | Tests of the tool in Chromium and Firefox, of the extension, its manifest and its website |
| `assets/icon.svg`            | The icon's source; `pnpm icons` exports it to `src/icons/` and `docs/icon.png`            |
| `docs/`                      | The public website, with its French pages in `docs/fr/`                                   |
| `store/`                     | The store listing's text and release notes, one file per language, and screenshots        |
| `.github/`                   | The CI workflow, which runs `pnpm check`                                                  |

The manifests differ because Chrome only takes `background.service_worker` and Firefox only `background.scripts`, and each browser warns about the other's. Everything else they share has to be the same in both; `pnpm test` fails if it is not.

The only permission is `storage`. The content scripts run on every http and https page, and do nothing there until a tool is switched on.

### Add a tool

1. Write `src/content/<tool>.js`, which adds a function to `userFirstTools` that switches the tool on or off, and list it in `src/manifest.json` and `firefox/manifest.json` before `content/main.js`.
2. Add its row to `src/popup/popup.html`, with its name in `data-tool`, and its texts to each `messages.json`.
3. Add its name to `TAB_TOOLS` in `src/background.js` if, like **Enable right-click**, it lasts as long as the tab. A tool whose choice is remembered needs its state read from and written to `storage.local` in `toolsOf()` and `setTool()`.
4. Describe it on the website, its privacy policy included, and in both files of `store/`, where it has to fit the single purpose declared to the Chrome Web Store.

## Development

Node.js 24 or later and pnpm 12 or later, for the tests and tools only:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox
```

| Command              | Purpose                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `pnpm check`         | Lint, verify formatting, test, and run Mozilla's add-on linter   |
| `pnpm test`          | Run the tests                                                    |
| `pnpm format`        | Format the project                                               |
| `pnpm start:chrome`  | Run Chromium with the extension, reloading it on source changes  |
| `pnpm start:firefox` | Run Firefox with the extension, reloading it on source changes   |
| `pnpm firefox`       | Put the Firefox extension together in `dist-firefox/`            |
| `pnpm icons`         | Export the icon                                                  |
| `pnpm site`          | Copy the tool into the website's demo                            |
| `pnpm site:serve`    | Serve `docs/` at <http://127.0.0.1:8767/> to preview the website |
| `pnpm screenshots`   | Recreate the store screenshots                                   |
| `pnpm package`       | Run `pnpm check`, then write both ZIPs into `web-ext-artifacts/` |

### Continuous integration

`.github/workflows/ci.yml` runs `pnpm check` on every push to `master` and on every pull request, on Node.js 24, after installing Chromium and Firefox for Playwright. It installs with the lockfile frozen, uses the exact pnpm version that `pnpm-lock.yaml` pins, and only has read access to the repository. The actions are pinned to a commit rather than a tag, with the version in a trailing comment.

### Versions

Versions are dates, in the [Calendar Versioning](https://calver.org/) form `YYYY.M.D`, with a fourth number for a second release on the same day, such as `2026.12.23.1`. Set `version` in `src/manifest.json`, `firefox/manifest.json` and `package.json`; `pnpm test` fails if they differ.

### Release to the stores

The listing's text, the Chrome Web Store's privacy practices and the release notes are kept in [`store/listing.en.md`](store/listing.en.md) and [`store/listing.fr.md`](store/listing.fr.md), and pasted into each store's dashboard.

1. Set the release's date as `version` in `src/manifest.json`, `firefox/manifest.json` and `package.json`, and add its notes to both listing files.
2. Run `pnpm package`, which checks everything and writes two ZIPs into `web-ext-artifacts/`: `user-first-<version>.zip` for Chrome and `user-first-firefox-<version>.zip` for Firefox.
3. Chrome Web Store: in the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole/), upload `user-first-<version>.zip`, paste the descriptions, upload the screenshots from `store/screenshots/`, and fill in **Privacy practices** from the listing. Save the draft, then submit for review.
4. addons.mozilla.org: upload `user-first-firefox-<version>.zip` at the [Developer Hub](https://addons.mozilla.org/developers/), select **No** when asked “Do You Need to Submit Source Code?” (the code is not bundled, minified or generated, and `pnpm firefox` only copies files, so no source archive is needed), and paste the release notes. When the listing's text or screenshots changed, update them under Edit Product Page, in both languages.
5. Once a store publishes User First, point the website's install buttons at it, in `docs/index.html` and `docs/fr/index.html`, and drop the note about store releases beside them.

## Public website

The homepage, privacy policy and support page are static files in `docs/`, with their French versions in `docs/fr/`, for <https://sebastienguillon.github.io/user-first/>. GitHub Pages serves the `master` branch's `/docs` folder; `docs/.nojekyll` makes it publish the files as they are.

- The homepage's demo runs the extension's own script on a made-up page (`docs/demo/`). After changing `src/content/right-click.js`, run `pnpm site`; `pnpm test` fails until the copies match.
- Update `docs/privacy.html` and `docs/fr/confidentialite.html` whenever what the extension reads, keeps or sends changes.

## License

[MIT](LICENSE)
