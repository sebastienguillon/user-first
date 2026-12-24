# Agent instructions

## Releases

Follow `README.md` (“Versions” and “Release to the stores”) and the store copy rules in `store/listing.en.md` and `store/listing.fr.md` (plain text, no site or brand names).

Whenever preparing a release, writing a release PR description, or listing post-merge upload steps:

- **Two ZIPs:** `pnpm package` writes `user-first-<version>.zip` for the Chrome Web Store and `user-first-firefox-<version>.zip` for addons.mozilla.org. Name the right one in each upload step.
- **Firefox (addons.mozilla.org):** Always explicitly remind the user to select **No** at **“Do You Need to Submit Source Code?”** when uploading the new version — the package is the plain, unbundled, unminified JavaScript, HTML, and CSS of `src/` with the hand-written `firefox/manifest.json`. `scripts/firefox.mjs` only copies files; keep it that way, because Mozilla asks for the sources once a tool generates or processes a file.
- **New tools:** Check that the tool fits the single purpose declared to the Chrome Web Store, and update the descriptions, the privacy practices and the website’s privacy policy, in both languages.
