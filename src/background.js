// Keeps which tools are switched on in which tab, and tells the pages.
const api = globalThis.browser ?? globalThis.chrome;

// The tools switched on for one tab only. Their state follows the tab from page
// to page and goes when the tab closes: it lives in storage.session, in memory,
// and is never saved. A tool whose choice should be remembered does not belong
// in this list.
const TAB_TOOLS = ["rightClick"];

// One key per tool and tab, so two switches flipped at once cannot overwrite
// each other.
const key = (tool, tabId) => `${tool}:${tabId}`;

async function toolsOf(tabId) {
  const stored = await api.storage.session.get(TAB_TOOLS.map((tool) => key(tool, tabId)));
  return Object.fromEntries(TAB_TOOLS.map((tool) => [tool, stored[key(tool, tabId)] === true]));
}

async function setTool({ tabId, tool, on }) {
  if (on) await api.storage.session.set({ [key(tool, tabId)]: true });
  else await api.storage.session.remove(key(tool, tabId));
  const tools = await toolsOf(tabId);
  // Every frame of the tab gets it.
  await api.tabs.sendMessage(tabId, { type: "apply", tools }).catch(() => {});
  return tools;
}

api.runtime.onMessage.addListener((message, sender, respond) => {
  let answer;
  if (message.type === "get" && sender.tab) answer = toolsOf(sender.tab.id);
  else if (message.type === "set") answer = setTool(message);
  else return undefined;
  answer.then(respond, () => respond(null));
  return true; // the answer comes later
});

api.tabs.onRemoved.addListener((tabId) =>
  api.storage.session.remove(TAB_TOOLS.map((tool) => key(tool, tabId))),
);
