// Enable right-click: opens the browser's own menu where the page blocks it.
//
// Pages block it by cancelling `contextmenu`, or by reacting to the right button
// being pressed, often with an alert. The listeners below sit on the window, in
// the capture phase, and are added before any script of the page runs, so they
// always come first: when the tool is on, the page never hears of the
// right-click and the browser does what it would on any page.
(globalThis.userFirstTools ??= {}).rightClick = (() => {
  const EVENTS = ["pointerdown", "mousedown", "pointerup", "mouseup", "auxclick", "contextmenu"];
  const RIGHT_BUTTON = 2;
  let on = false;

  // `contextmenu` also comes from the keyboard, a long press or Ctrl+click on a
  // Mac, so its button is not checked.
  const keepFromPage = (event) => {
    if (on && (event.type === "contextmenu" || event.button === RIGHT_BUTTON))
      event.stopImmediatePropagation();
  };
  for (const type of EVENTS) addEventListener(type, keepFromPage, { capture: true });

  return (value) => {
    on = value;
  };
})();
