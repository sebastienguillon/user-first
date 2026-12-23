// The homepage's demo: a made-up page that blocks right-click, with the
// extension's own script (docs/demo/right-click.js, copied from src/ by
// `pnpm site`), and a panel that says what each right-click did.
"use strict";

const T = {
  en: {
    on: "On",
    off: "Off",
    idle: "It is off, as on any page. Right-click the photo: the made-up site refuses.",
    running: "It is on: this is the extension’s own code, on the made-up page. Right-click again.",
    refused: "The site kept the menu shut. Now switch on Enable right-click, and try again.",
    opened: "Your browser’s menu is back. On a real page, it stays so until you close the tab.",
    back: "It is off again, and the made-up site blocks the menu as before.",
    blockedVerb: "Blocked",
    openedVerb: "Opened",
    blockedWhy: "The page cancelled your browser’s menu.",
    openedWhy: "The page never heard of the click.",
    what: { photo: "Menu for the photo", link: "Menu for the link", text: "Menu for the text" },
    page: "Menu for the page",
  },
  fr: {
    on: "Activé",
    off: "Désactivé",
    idle: "Il est désactivé, comme sur n’importe quelle page. Faites un clic droit sur la photo : le site inventé refuse.",
    running:
      "Il est activé : c’est le code de l’extension, sur la page inventée. Refaites un clic droit.",
    refused:
      "Le site a gardé le menu fermé. Activez maintenant l’interrupteur, puis faites un nouvel essai.",
    opened:
      "Le menu de votre navigateur est revenu. Sur une vraie page, il le reste jusqu’à la fermeture de l’onglet.",
    back: "Il est de nouveau désactivé, et le site inventé bloque le menu comme avant.",
    blockedVerb: "Bloqué",
    openedVerb: "Ouvert",
    blockedWhy: "La page a annulé le menu de votre navigateur.",
    openedWhy: "La page n’a pas été prévenue du clic.",
    what: { photo: "Menu de la photo", link: "Menu du lien", text: "Menu du texte" },
    page: "Menu de la page",
  },
}[document.documentElement.lang];

const SHOWN = 5; // the panel keeps the last clicks only

const toggle = document.querySelector(".switch");
const frame = document.querySelector(".frame iframe");
const status = document.getElementById("readout-status");
const list = document.querySelector(".readout ol");
let on = false;

const applySwitch = () => frame.contentWindow.userFirstTools?.rightClick(on);

function report({ what, blocked }) {
  const item = document.createElement("li");
  const verb = document.createElement("b");
  verb.textContent = blocked ? T.blockedVerb : T.openedVerb;
  const why = document.createElement("small");
  why.textContent = blocked ? T.blockedWhy : T.openedWhy;
  item.append(verb, T.what[what] ?? T.page, why);
  item.className = blocked ? "fresh blocked" : "fresh";
  list.prepend(item);
  while (list.children.length > SHOWN) list.lastChild.remove();
  status.textContent = blocked ? T.refused : T.opened;
}

// Runs once the made-up page is there, and again if it reloads.
function connect() {
  frame.contentWindow.addEventListener("demo:right-click", (event) => report(event.detail));
  applySwitch();
  toggle.disabled = false;
}

toggle.addEventListener("click", () => {
  on = !on;
  toggle.setAttribute("aria-checked", String(on));
  toggle.querySelector(".state").textContent = on ? T.on : T.off;
  status.textContent = on ? T.running : T.back;
  frame.contentDocument.querySelector(".refusal").hidden = true; // from a click before
  applySwitch();
});

toggle.disabled = true;
toggle.hidden = false;
status.textContent = T.idle;
frame.addEventListener("load", connect);
if (frame.contentWindow.userFirstTools && frame.contentDocument.readyState === "complete")
  connect();
