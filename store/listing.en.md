# Store listing, English

The text pasted into the stores' dashboards. The name is the `name` in `src/manifest.json` and the summary the `extensionDescription` in `src/_locales/en/messages.json`: the Chrome Web Store reads them from each upload, while addons.mozilla.org keeps the copy typed on its listing page; `pnpm test` checks that the summary here is the extension's, within the Chrome Web Store's 132 characters. The description and the release notes are plain text, as the Chrome Web Store shows no markup. They name no sites or brands: the Chrome Web Store treats lists of them as keyword spam.

## Name

User First

## Summary

Puts you back in control of web pages. Enables right-click on sites that block it, in the tabs you choose.

## Description

Some sites block the right button of your mouse: nothing happens, or a message says that right-click is not available. User First gives it back. Your browser's own menu opens again, to save an image, copy a link, translate a sentence or do anything else it offers.

How to use it. Open User First from the toolbar on the page that blocks you, and switch on Enable right-click. It works at once. If the page was already open when you installed User First, reload it first.

What it undoes. Menus the page cancels, on an image, on a link or everywhere. Messages that jump up as soon as you press the right button. The same blocks inside frames, such as photo viewers and players embedded in a page.

It stays out of the way. Enable right-click is off by default. Once on, it stays on in that tab, from page to page, until you switch it off or close the tab. Your other tabs are not affected, and the choice is never saved. Left clicks, scrolling and the keyboard work as usual. Some web apps have a right-click menu of their own: while the switch is on, your browser's menu opens instead.

What it does not do. When a page covers an image with another element, or shows it as a background, the menu opens for what is on top, without the image's own options. User First does not unlock text selection or copying. Being able to save an image does not give you the rights to it: those of its author still apply.

Right-click is the first tool. User First is made to hold several, each with its own switch, for the browser functions that web pages take away. More will come with later releases.

Privacy. User First has no server, no analytics and no account, and sends nothing anywhere. It needs access to the sites you visit to undo the block before the page sets it up, and storage to remember, in memory only, the tabs where it is on. Privacy policy: https://sebastienguillon.github.io/user-first/privacy.html

User First is open source under the MIT License: https://github.com/sebastienguillon/user-first. It is in English and French, like its website, where you can try it on a made-up page: https://sebastienguillon.github.io/user-first/

User First is an independent project, not affiliated with the websites it runs on.

## Screenshots

Upload, in this order, the 1280x800 images in `store/screenshots/` (`pnpm screenshots` recreates them from the website's demo page, a made-up car dealer whose page blocks right-click):

1. `en-1-blocked-1280x800.jpg`: the page refusing a right-click, as a browser without User First shows it.
2. `en-2-user-first-1280x800.jpg`: the same right-click with User First, its popup switched on and the browser's menu open.

## Chrome Web Store: Store listing

The fields of the Store listing tab in the Chrome Developer Dashboard. Only the description, category, language, store icon and one screenshot are required.

- Description: the description above.
- Category: Functionality & UI, under Make Chrome Yours.
- Language: English, with French as a second language, as the extension has both (`src/_locales/`): its text is in `store/listing.fr.md`.
- Store icon: `src/icons/icon-128.png`.
- Screenshots: the two English images, in the order given above.
- Small promo tile, marquee promo tile and YouTube video: none; they are optional.
- Official URL: none; it needs a site verified in Google Search Console.
- Homepage URL: https://sebastienguillon.github.io/user-first/
- Support URL: https://sebastienguillon.github.io/user-first/support.html
- Mature content: off.

In the Distribution tab: free of charge, public, in all regions.

## Chrome Web Store: Privacy practices

These fields are entered separately in the Chrome Developer Dashboard, under Privacy practices. They are not supplied by the extension ZIP or the public description. Paste each paragraph into its matching field, then click Save Draft before submitting for review. See [Chrome's privacy fields guide](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy).

### Single purpose

User First has one purpose: giving back to the user the browser functions that web pages disable. In this version, that is the browser's right-click menu, on pages that block it, in the tabs where the user switches it on.

### storage justification

User First uses session storage, which stays in memory, to remember in which tabs the user switched a tool on, so that it stays on when the tab goes to another page. It holds the tab's number and the tool's name, and is erased when the tab or the browser closes. Nothing stored is sent anywhere; User First makes no network requests.

### Host permission justification

User First's content scripts run on every http and https page, and in its frames, because any site can block the right-click menu, and because the block can only be undone reliably by a script that is there before the page's own. They do nothing until the user switches the tool on for the tab. They then keep right-button events from the page's scripts, so that the browser opens its menu. They do not read the page's content, form input, cookies or browsing history, and send no page data anywhere.

### Remote code

Select “No, I am not using remote code.” All of User First's code is in the extension package: two content scripts, the popup and one background script, which keeps the state of each tab. It loads nothing from the network and runs no code from the pages it visits.

### Data usage

Leave every type of user data unchecked: User First collects none. Tick the three certifications: no data is sold or transferred to third parties, no data is used or transferred for purposes unrelated to the extension's single purpose, and no data is used or transferred to determine creditworthiness or for lending.

### Privacy policy URL

https://sebastienguillon.github.io/user-first/privacy.html

## addons.mozilla.org

Choose the listing's language at the top of Edit Product Page: English (US) takes the text of this file, Français the text of `store/listing.fr.md`.

- Summary: the summary above, on its own.
- Description: the description above.
- Category: Other, for Firefox and for Firefox for Android; none of the more specific ones fits.
- Homepage: https://sebastienguillon.github.io/user-first/
- Support site: https://sebastienguillon.github.io/user-first/support.html
- License: MIT License.
- Privacy policy: not required, as User First declares in its manifest that it collects no data.
- Source code: select **No** when asked “Do You Need to Submit Source Code?” — the code is not bundled or minified, so no source archive is needed.

## Release notes

Pasted into the Release notes of each new version on addons.mozilla.org; the Chrome Web Store has no such field.

### 2026.12.24

First release, with one tool: Enable right-click opens your browser's own menu on pages that block it. It is off by default, stays on in its tab from page to page until you close it, and is never saved.
