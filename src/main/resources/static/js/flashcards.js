// Flashcard mode: flip cards, mark them known or to practise again, hear them in Dutch.

import { KEYS } from "./store.js";
import { cardAnswers } from "./reviews.js";
import { $, shuffle, inRange, AUX_WORD } from "./util.js";

const AUX_SAY = { h: "heb", b: "ben", hb: "heb of ben" };
const say = s => s.replace(/\//g, " of ");

export function initFlashcards({ verbs, store, speech, recorder }) {
  let shownAt = 0;
  const known = new Set(store.read(KEYS.known, []));
  const again = new Set(store.read(KEYS.again, []));
  const fc = { deck: [], i: 0, flipped: false, range: "all" };

  const rangeList = () => verbs.filter(v => inRange(v, fc.range));
  const againList = () => rangeList().filter(v => again.has(v.inf));
  const saveMarks = () => { store.write(KEYS.known, [...known]); store.write(KEYS.again, [...again]); };
  const isActive = () => !$("modeFlash").hidden;

  function build(only) {
    const retry = Array.isArray(only);
    let list = retry ? only.slice() : rangeList();
    if (!retry && $("fcSkip").checked) list = list.filter(v => !known.has(v.inf));
    fc.deck = shuffle(list); fc.i = 0;
    $("fcDone").hidden = true;
    if (!list.length) return finish(true);
    $("fcCardArea").hidden = false;
    showCard(false);
  }

  function setFaces() {
    $("faceFront").setAttribute("aria-hidden", String(fc.flipped));
    $("faceBack").setAttribute("aria-hidden", String(!fc.flipped));
  }

  function updateCounts() {
    const all = rangeList();
    $("fcKnown").textContent = `${all.filter(v => known.has(v.inf)).length} van ${all.length} ken ik`;
    const a = againList().length;
    $("fcOnlyAgain").hidden = !a;
    $("fcOnlyAgain").textContent = `Alleen ‘nog oefenen’ (${a})`;
  }

  function setForm(labelId, valueId, form) {
    const dd = $(valueId).closest("dd") || $(valueId);
    dd.hidden = !form;
    $(labelId).hidden = !form;
    if (form) $(valueId).textContent = form.text;
  }

  function showCard(auto) {
    const v = fc.deck[fc.i];
    shownAt = performance.now();
    fc.flipped = false; $("flip").classList.remove("flipped"); setFaces();
    $("fcInf").textContent = v.inf;
    $("fcNote").textContent = v.note;
    $("fcBackNote").textContent = v.note;
    $("fcTag").hidden = !known.has(v.inf);
    $("fcBackInf").textContent = v.inf;
    setForm("fcEvLabel", "fcEv", v.ev);
    setForm("fcMvLabel", "fcMv", v.mv);
    setForm("fcPpLabel", "fcPp", v.pp);
    $("fcAux").textContent = v.aux !== "-" ? AUX_WORD[v.aux] : "";
    $("fcAux").hidden = v.aux === "-" || !v.pp;
    $("fcPrev").disabled = fc.i === 0;
    const n = fc.deck.length;
    $("fcBar").style.width = (fc.i / n * 100) + "%";
    $("fcCount").textContent = `${fc.i + 1} / ${n}`;
    updateCounts();
    if (auto && $("fcAuto").checked) speech.speak(v.inf);
  }

  function backText(v) {
    const parts = [v.inf];
    if (v.ev) parts.push(say(v.ev.text));
    if (v.mv) parts.push(say(v.mv.text));
    if (v.pp) parts.push((v.aux !== "-" ? AUX_SAY[v.aux] + " " : "") + v.pp.text);
    return parts.join(", ");
  }

  function flip() {
    if (!fc.deck.length || $("fcCardArea").hidden) return;
    fc.flipped = !fc.flipped;
    $("flip").classList.toggle("flipped", fc.flipped);
    setFaces();
    if (fc.flipped && $("fcAuto").checked) speech.speak(backText(fc.deck[fc.i]));
  }

  function mark(isKnown) {
    if ($("fcCardArea").hidden) return;
    const v = fc.deck[fc.i];
    if (isKnown) { known.add(v.inf); again.delete(v.inf); }
    else { known.delete(v.inf); again.add(v.inf); }
    saveMarks();
    recorder.record(cardAnswers(v.inf, isKnown, Math.round(performance.now() - shownAt)));
    next();
  }

  function next() { if (fc.i + 1 >= fc.deck.length) return finish(false); fc.i++; showCard(true); }
  function prev() { if (fc.i > 0) { fc.i--; showCard(true); } }

  function finish(empty) {
    $("fcCardArea").hidden = true; $("fcDone").hidden = false;
    const all = rangeList(), k = all.filter(v => known.has(v.inf)).length;
    const nAgain = againList().length;
    $("fcDoneText").textContent = empty
      ? "Je kent alle werkwoorden in dit deel. Zet ‘Sla ken ik over’ uit om ze toch te herhalen, of wis je ‘ken ik’-kaarten."
      : `Je hebt alle ${fc.deck.length} kaarten gehad. Je kent er nu ${k} van de ${all.length}.` +
        (nAgain ? ` ${nAgain} kaarten staan op ‘nog oefenen’.` : " Er staan geen kaarten op ‘nog oefenen’.");
    updateCounts();
    $("fcRetryAgain").hidden = !nAgain;
    $("fcRetryAgain").textContent = `Oefen alleen ‘nog oefenen’ (${nAgain})`;
    (nAgain ? $("fcRetryAgain") : $("fcRestart")).focus();
  }

  $("flipInner").addEventListener("click", flip);
  $("spkFront").addEventListener("click", e => { e.stopPropagation(); speech.speak(fc.deck[fc.i].inf); });
  $("spkBack").addEventListener("click", e => { e.stopPropagation(); speech.speak(backText(fc.deck[fc.i])); });
  $("fcKnow").addEventListener("click", () => mark(true));
  $("fcAgain").addEventListener("click", () => mark(false));
  $("fcPrev").addEventListener("click", prev);
  $("fcShuffle").addEventListener("click", () => build());
  $("fcRestart").addEventListener("click", () => build());
  $("fcRetryAgain").addEventListener("click", () => build(againList()));
  $("fcOnlyAgain").addEventListener("click", () => build(againList()));
  $("fcSkip").addEventListener("change", () => build());
  $("fcResetKnown").addEventListener("click", () => {
    rangeList().forEach(v => known.delete(v.inf));
    saveMarks(); build();
  });
  document.querySelectorAll("#fcRange button").forEach(b => b.addEventListener("click", () => {
    fc.range = b.dataset.r;
    document.querySelectorAll("#fcRange button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    build();
  }));
  document.addEventListener("keydown", e => {
    if (!isActive() || $("fcCardArea").hidden || e.target.tagName === "INPUT") return;
    const onButton = e.target.tagName === "BUTTON";
    if ((e.key === " " && !onButton) || (e.key === "Enter" && e.target === $("flipInner"))) { e.preventDefault(); flip(); }
    else if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === "1") mark(false);
    else if (e.key === "2") mark(true);
  });

  build();
  return { ensureDeck() { if (!fc.deck.length) build(); else shownAt = performance.now(); } };
}
