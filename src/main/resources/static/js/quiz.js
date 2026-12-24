// Quiz mode: type the forms of a verb, get feedback, repeat the mistakes.

import { judge, askableFields, askableVerbs } from "./matching.js";
import { KEYS } from "./store.js";
import { quizAnswers } from "./reviews.js";
import { $, shuffle, inRange, fullForms, escapeHtml } from "./util.js";

const FIELDS = { ev: ["fEv", "inEv"], mv: ["fMv", "inMv"], pp: ["fPp", "inPp"] };

export function initQuiz({ verbs, store, recorder }) {
  let totals = Object.assign({ good: 0, bad: 0, best: 0 }, store.read(KEYS.totals, {}));
  let queue = [], idx = 0, round = 0, roundGood = 0, roundMistakes = [];
  let good = 0, bad = 0, streak = 0;
  let checked = false, auxChoice = null, opts = {}, fields = [], shownAt = 0;

  const isActive = () => !$("modeQuiz").hidden;

  function readOpts() {
    opts = { ev: $("optEv").checked, mv: $("optMv").checked, pp: $("optPp").checked, aux: $("optAux").checked };
    if (!opts.ev && !opts.mv && !opts.pp && !opts.aux) { opts.ev = true; $("optEv").checked = true; }
  }

  const selectedRange = () => document.querySelector('input[name="range"]:checked').value;
  const rangeVerbs = () => verbs.filter(v => inRange(v, selectedRange()));

  function startRound(list) {
    readOpts();
    const askable = askableVerbs(list, opts);
    $("summary").hidden = true;
    if (askable.length === 0) {
      $("drill").hidden = true;
      $("quizEmpty").hidden = false;
      queue = []; idx = 0;
      updateProgress();
      return;
    }
    $("quizEmpty").hidden = true;
    $("drill").hidden = false;
    queue = shuffle(askable.slice());
    idx = 0; roundGood = 0; roundMistakes = []; round++;
    $("pRound").textContent = `Ronde ${round}`;
    show();
  }

  function show() {
    const v = queue[idx];
    checked = false; auxChoice = null; shownAt = performance.now();
    fields = askableFields(v, opts);
    $("inf").textContent = v.inf;
    $("note").textContent = v.note;
    for (const [kind, [fid, iid]] of Object.entries(FIELDS)) {
      const f = $(fid), inp = $(iid);
      f.className = "field";
      f.querySelector(".fix").textContent = "";
      inp.value = ""; inp.disabled = false;
      f.hidden = !fields.includes(kind);
    }
    $("auxWrap").hidden = !fields.includes("aux");
    document.querySelectorAll("#aux button").forEach(b => { b.className = ""; b.disabled = false; b.setAttribute("aria-pressed", "false"); });
    $("answer").hidden = true;
    $("mainBtn").textContent = "Controleer";
    $("skipBtn").hidden = false;
    const first = Object.values(FIELDS).map(([fid, iid]) => $(iid)).find(i => !i.closest(".field").hidden);
    (first || $("auxH")).focus();
    updateProgress();
  }

  function check(giveUp) {
    const v = queue[idx];
    let allOk = true;
    const results = [];
    for (const kind of fields) {
      if (kind === "aux") continue;
      const [fid, iid] = FIELDS[kind];
      const inp = $(iid), f = $(fid);
      const ok = !giveUp && judge(inp.value, v[kind].accepted, kind);
      results.push({ kind, ok });
      f.classList.add(ok ? "ok" : "no");
      if (!ok) { f.querySelector(".fix").textContent = v[kind].text; allOk = false; }
      inp.disabled = true;
    }
    if (fields.includes("aux")) {
      const ok = !giveUp && auxChoice === v.aux;
      results.push({ kind: "aux", ok });
      document.querySelectorAll("#aux button").forEach(b => {
        b.disabled = true;
        if (b.dataset.v === v.aux) b.classList.add("ok");
        else if (b.dataset.v === auxChoice) b.classList.add("no");
      });
      if (!ok) allOk = false;
    }
    recorder.record(quizAnswers(v.inf, results, giveUp, Math.round(performance.now() - shownAt)));
    if (allOk) { good++; roundGood++; streak++; totals.good++; }
    else { bad++; streak = 0; totals.bad++; roundMistakes.push(v); }
    totals.best = Math.max(totals.best, streak);
    store.write(KEYS.totals, totals);
    const a = $("answer");
    a.className = "answer " + (allOk ? "good" : "bad");
    a.innerHTML = `<span class="verdict">${allOk ? "Goed!" : giveUp ? "Zo gaat hij:" : "Niet helemaal."}</span>${escapeHtml(fullForms(v))}`;
    a.hidden = false;
    checked = true;
    $("mainBtn").textContent = idx + 1 < queue.length ? "Volgende" : "Bekijk resultaat";
    $("skipBtn").hidden = true;
    $("mainBtn").focus();
    updateStats();
  }

  function next() {
    idx++;
    if (idx >= queue.length) return finish();
    show();
  }

  function finish() {
    $("drill").hidden = true; $("summary").hidden = false;
    $("sumScore").textContent = roundGood;
    $("sumOf").textContent = `van de ${queue.length} werkwoorden helemaal goed`;
    const ul = $("sumMistakes"); ul.innerHTML = "";
    roundMistakes.forEach(v => {
      const li = document.createElement("li");
      li.innerHTML = `<b>${escapeHtml(v.inf)}</b> – ${escapeHtml(fullForms(v).split(" – ").slice(1).join(" – "))}`;
      ul.appendChild(li);
    });
    $("sumMistakesWrap").hidden = !roundMistakes.length;
    $("retryBtn").hidden = !roundMistakes.length;
    updateProgress(true);
    (roundMistakes.length ? $("retryBtn") : $("newBtn")).focus();
  }

  function updateProgress(done) {
    const n = queue.length, i = done ? n : idx;
    $("bar").style.width = n ? (i / n * 100) + "%" : "0";
    $("pLabel").textContent = `${Math.min(i + (done ? 0 : 1), n)} / ${n}`;
  }

  function updateStats() {
    $("sGood").textContent = good; $("sBad").textContent = bad; $("sStreak").textContent = streak;
    $("totals").textContent = `Totaal: ${totals.good} goed, ${totals.bad} fout · langste reeks ${totals.best}`;
  }

  const updateRangeCount = () => { $("rangeCount").textContent = `${rangeVerbs().length} werkwoorden`; };

  document.querySelectorAll("#aux button").forEach(b => b.addEventListener("click", () => {
    if (checked) return;
    auxChoice = b.dataset.v;
    document.querySelectorAll("#aux button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  }));
  $("mainBtn").addEventListener("click", () => checked ? next() : check(false));
  $("skipBtn").addEventListener("click", () => { if (!checked) check(true); });
  document.addEventListener("keydown", e => {
    if (!isActive() || $("drill").hidden) return;
    if (e.key === "Enter") {
      if (e.target.closest("details") || e.target.tagName === "BUTTON") return;
      e.preventDefault();
      checked ? next() : check(false);
    } else if (!checked && !$("auxWrap").hidden && e.target.tagName !== "INPUT") {
      const map = { "1": "auxH", "2": "auxB", "3": "auxHB" };
      if (map[e.key]) $(map[e.key]).click();
    }
  });
  $("applyBtn").addEventListener("click", () => {
    $("settingsBox").open = false;
    good = bad = streak = 0; updateStats();
    startRound(rangeVerbs());
  });
  $("retryBtn").addEventListener("click", () => startRound(roundMistakes));
  $("newBtn").addEventListener("click", () => startRound(rangeVerbs()));
  $("resetBtn").addEventListener("click", () => {
    totals = { good: 0, bad: 0, best: 0 };
    store.write(KEYS.totals, totals);
    updateStats();
  });
  document.querySelectorAll('input[name="range"]').forEach(r => r.addEventListener("change", updateRangeCount));

  updateRangeCount();
  updateStats();
  startRound(verbs);
  // Time spent in the other mode is not response time.
  return { resume() { shownAt = performance.now(); } };
}
