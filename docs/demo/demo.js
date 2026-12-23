// The made-up site: it blocks the right button the ways real ones do. The page
// loads this file first, then the extension's own right-click.js.
"use strict";

// Tells the homepage what became of each right-click. It listens before
// everything else, and looks once the page has had its say.
addEventListener(
  "contextmenu",
  (event) => {
    const { what } = event.target.closest("[data-what]")?.dataset ?? { what: "page" };
    setTimeout(() => {
      const detail = { what, blocked: event.defaultPrevented };
      dispatchEvent(new CustomEvent("demo:right-click", { detail }));
    });
  },
  true,
);

document.addEventListener("DOMContentLoaded", () => {
  const refusal = document.querySelector(".refusal");
  let timer = 0;
  const refuse = () => {
    refusal.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (refusal.hidden = true), 2200);
  };

  document.querySelector(".photo").oncontextmenu = () => {
    refuse();
    return false;
  };
  document.addEventListener("contextmenu", (event) => event.preventDefault());
  document.addEventListener("mousedown", (event) => {
    if (event.button === 2) refuse();
  });
});
