const api = globalThis.browser ?? globalThis.chrome;

// The markup holds the English text; the browser's language replaces it.
document.documentElement.lang = api.i18n.getMessage("languageTag");
for (const element of document.querySelectorAll("[data-i18n]"))
  element.textContent = api.i18n.getMessage(element.dataset.i18n);

const switches = document.querySelectorAll("[data-tool]");
const show = (tools) => {
  for (const input of switches) input.checked = tools?.[input.dataset.tool] === true;
};

const [tab] = await api.tabs.query({ active: true, currentWindow: true });
// What is on in the page itself; nothing answers where the extension cannot run.
const tools = await api.tabs
  .sendMessage(tab.id, { type: "state" }, { frameId: 0 })
  .catch(() => null);

show(tools);
document.querySelector("#unavailable").hidden = tools != null;
for (const input of switches) {
  input.disabled = tools == null;
  input.addEventListener("change", async () => {
    const { tool } = input.dataset;
    show(await api.runtime.sendMessage({ type: "set", tabId: tab.id, tool, on: input.checked }));
  });
}
requestAnimationFrame(() => requestAnimationFrame(() => (document.body.dataset.ready = "")));
