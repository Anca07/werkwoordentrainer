// Theme switch: dark on or off. Follows the OS until the learner picks one.

import { KEYS } from "./store.js";

const THEMES = ["light", "dark"];

export function initTheme(store, doc = document, osDark = matchMedia("(prefers-color-scheme: dark)")) {
  const toggle = doc.getElementById("themeControl");
  let chosen = store.read(KEYS.theme, null);
  if (!THEMES.includes(chosen)) chosen = null;

  const active = () => chosen ?? (osDark.matches ? "dark" : "light");

  function show() {
    if (chosen) doc.documentElement.dataset.theme = chosen;
    const dark = active() === "dark";
    toggle.setAttribute("aria-checked", String(dark));
    toggle.textContent = dark ? "Donker" : "Licht";
  }

  toggle.addEventListener("click", () => {
    chosen = active() === "dark" ? "light" : "dark";
    store.write(KEYS.theme, chosen);
    show();
  });
  osDark.addEventListener("change", show);
  show();
}
