// Dutch text-to-speech through the browser, with clear messages when it is not available.

export function createSpeech({ isSlow, showMessage, hideMessage }) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  let nlVoice = null;

  function pickVoice() {
    try {
      const voices = speechSynthesis.getVoices();
      nlVoice = voices.find(v => /^nl[-_]nl/i.test(v.lang)) || voices.find(v => /^nl/i.test(v.lang)) || null;
      if (nlVoice) hideMessage();
      else if (voices.length) showMessage("Er is geen Nederlandse stem op dit apparaat gevonden. Het voorlezen kan daardoor met een buitenlands accent klinken.");
    } catch (e) { /* speech not usable; the cards still work */ }
  }

  function init() {
    if (!supported) return;
    pickVoice();
    try { speechSynthesis.addEventListener("voiceschanged", pickVoice); }
    catch (e) { speechSynthesis.onvoiceschanged = pickVoice; }
  }

  function speak(text) {
    if (!supported) { showMessage("Deze browser kan niet voorlezen. Probeer Chrome, Edge of Safari."); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "nl-NL";
      if (nlVoice) u.voice = nlVoice;
      u.rate = isSlow() ? 0.65 : 0.9;
      speechSynthesis.speak(u);
    } catch (e) { showMessage("Voorlezen lukt niet in deze weergave."); }
  }

  return { init, speak };
}
