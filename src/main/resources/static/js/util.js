// Small helpers shared by the quiz and flashcard modules.

export const $ = id => document.getElementById(id);

export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const AUX_WORD = { h: "heb", b: "ben", hb: "heb/ben" };

export function inRange(verb, range) {
  if (range === "all") return true;
  const [a, b] = range.split("-");
  return verb.inf[0] >= a && verb.inf[0] <= b;
}

const text = f => (f ? f.text : "–");

/** "bakken – bakte – bakten – gebakken (heb)" */
export function fullForms(v) {
  const aux = v.aux !== "-" ? ` (${AUX_WORD[v.aux]})` : "";
  return `${v.inf} – ${text(v.ev)} – ${text(v.mv)} – ${text(v.pp)}${aux}`;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
