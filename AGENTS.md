# Agent instructions

## Releases

Follow `README.md` (“Versions” and “Release to the stores”) and the store copy rules in `store/listing.en.md` and `store/listing.fr.md` (plain text, no site or brand names).

Whenever preparing a release, writing a release PR description, or listing post-merge upload steps:

- **Firefox (addons.mozilla.org):** Always explicitly remind the user to select **No** at **“Do You Need to Submit Source Code?”** when uploading the new version — `src/` ships plain, unbundled, unminified JavaScript, HTML, and CSS with no build step, so no source archive is needed.
- **New tools:** Check that the tool fits the single purpose declared to the Chrome Web Store, and update the descriptions, the privacy practices and the website’s privacy policy, in both languages.
