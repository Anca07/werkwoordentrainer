// Start-up: load the verbs, build both modes, wire the tabs.

import { loadVerbs } from "./api.js";
import { createStore, KEYS } from "./store.js";
import { createRecorder } from "./reviews.js";
import { createSpeech } from "./speech.js";
import { initQuiz } from "./quiz.js";
import { initFlashcards } from "./flashcards.js";
import { $ } from "./util.js";

const store = createStore();
let started = false;
const recorder = createRecorder({ store });
recorder.flush();
addEventListener("online", () => recorder.flush());

function showError() {
  $("app").hidden = true;
  $("stats").hidden = true;
  $("loadError").hidden = false;
}

async function start() {
  $("loadError").hidden = true;
  let verbs;
  try {
    verbs = await loadVerbs();
  } catch (e) {
    showError();
    return;
  }
  if (started) return;
  started = true;

  const speech = createSpeech({
    isSlow: () => $("fcSlow").checked,
    showMessage: t => { $("audioMsg").textContent = t; $("audioMsg").hidden = false; },
    hideMessage: () => { $("audioMsg").hidden = true; }
  });
  speech.init();

  $("app").hidden = false;
  $("stats").hidden = false;
  const quiz = initQuiz({ verbs, store, recorder });
  const flashcards = initFlashcards({ verbs, store, speech, recorder });

  function setMode(mode) {
    const flash = mode === "flash";
    $("modeQuiz").hidden = flash;
    $("modeFlash").hidden = !flash;
    $("stats").hidden = flash;
    $("tabQuiz").setAttribute("aria-selected", String(!flash));
    $("tabFlash").setAttribute("aria-selected", String(flash));
    store.write(KEYS.mode, mode);
    if (flash) flashcards.ensureDeck();
    else quiz.resume();
  }
  $("tabQuiz").addEventListener("click", () => setMode("quiz"));
  $("tabFlash").addEventListener("click", () => setMode("flash"));

  let startMode = store.read(KEYS.mode, "flash");
  if (location.hash === "#flashcards") startMode = "flash";
  if (location.hash === "#overhoren") startMode = "quiz";
  setMode(startMode === "quiz" ? "quiz" : "flash");
}

$("retryLoad").addEventListener("click", start);
start();
