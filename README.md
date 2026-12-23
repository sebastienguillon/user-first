# User First

User First is a Manifest V3 browser extension for Chrome and Firefox that gives the user back control of web pages, one tool at a time. It is plain JavaScript with no build step: the browsers load `src/` as it is. Its popup is dark only, in English and French.

## Tools

- **Enable right-click** opens the browser's own menu (save image, copy link…) on pages that block it. It is off by default. Switched on, it stays on in that tab, from page to page, until it is switched off or the tab is closed. The choice is never saved, and other tabs are not affected.

It does not reach an image that a page covers with another element, or uses as a background: the menu opens, but for what is on top.

## Install locally

Chrome 121 or later: open `chrome://extensions`, enable **Developer mode**, click **Load unpacked** and select `src/`.

Firefox 140 or later: open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and select `src/manifest.json`.

Chrome does not run a newly installed extension in the tabs already open: reload them first. It also lists a warning about the `browser_specific_settings` key, which only Firefox reads; it is harmless.

## How it works

| Path                         | Purpose                                                                      |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `src/content/right-click.js` | The tool, in every frame of every page                                       |
| `src/content/main.js`        | Asks the background script what is on in this tab, and switches the tools    |
| `src/background.js`          | Keeps what is on in each tab, in `storage.session`, until the tab closes     |
| `src/popup/`                 | The popup, with one switch per tool                                          |
| `src/_locales/`              | The texts, one `messages.json` per language                                  |
| `tests/`                     | Tests of the tool in Chromium and Firefox, of the extension, of the manifest |
| `assets/icon.svg`            | The icon's source; `pnpm icons` exports it to `src/icons/`                   |

The only permission is `storage`. The content scripts run on every http and https page, and do nothing there until a tool is switched on.

### Add a tool

1. Write `src/content/<tool>.js`, which adds a function to `userFirstTools` that switches the tool on or off, and list it in `src/manifest.json` before `content/main.js`.
2. Add its row to `src/popup/popup.html`, with its name in `data-tool`, and its texts to each `messages.json`.
3. Add its name to `TAB_TOOLS` in `src/background.js` if, like **Enable right-click**, it lasts as long as the tab. A tool whose choice is remembered needs its state read from and written to `storage.local` in `toolsOf()` and `setTool()`.

## Development

Node.js 24 or later and pnpm 12 or later, for the tests and tools only:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox
```

| Command              | Purpose                                                         |
| -------------------- | --------------------------------------------------------------- |
| `pnpm check`         | Lint, verify formatting, test, and run Mozilla's add-on linter  |
| `pnpm test`          | Run the tests                                                   |
| `pnpm format`        | Format the project                                              |
| `pnpm start:chrome`  | Run Chromium with the extension, reloading it on source changes |
| `pnpm start:firefox` | Run Firefox with the extension, reloading it on source changes  |
| `pnpm icons`         | Export the icon                                                 |
| `pnpm package`       | Run `pnpm check`, then zip `src/` into `web-ext-artifacts/`     |

Versions are dates, `YYYY.M.D`, set in both `src/manifest.json` and `package.json`. The same ZIP goes to both stores.

## License

[MIT](LICENSE)
