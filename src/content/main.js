// Runs in every frame, after the tools' own files. Each of those adds a function
// to userFirstTools that switches its tool on or off; this one calls them with
// what is on in this tab.
(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  let tools = {};

  const apply = (next) => {
    tools = next ?? {};
    for (const [name, set] of Object.entries(globalThis.userFirstTools)) set(tools[name] === true);
  };
  const ask = () => api.runtime.sendMessage({ type: "get" }).then(apply, () => {});

  let ready;
  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (message.type === "apply") apply(message.tools);
    if (message.type !== "state") return undefined;
    ready.then(() => respond(tools)); // for the popup
    return true;
  });
  ready = ask();

  // A page kept aside, by the back/forward cache or loaded ahead of a visit,
  // missed the switches flipped in the meantime.
  addEventListener("pageshow", (event) => {
    if (event.persisted) ready = ask();
  });
  document.addEventListener("prerenderingchange", () => {
    ready = ask();
  });
})();
