// Records answers on the server. Unsent answers wait in an outbox and are sent later.

import { KEYS } from "./store.js";

export const OUTBOX_LIMIT = 1000;
const BATCH = 100;
const FORMS = { ev: "PAST_SINGULAR", mv: "PAST_PLURAL", pp: "PAST_PARTICIPLE", aux: "AUXILIARY" };

/** @param results [{ kind: "ev"|"mv"|"pp"|"aux", ok }] for the fields that were asked */
export function quizAnswers(verb, results, gaveUp, responseMs) {
  return results.map(r => ({ verb, form: FORMS[r.kind], quality: gaveUp ? 0 : r.ok ? 4 : 1, responseMs }));
}

export function cardAnswers(verb, isKnown, responseMs) {
  return [{ verb, form: "CARD", quality: isKnown ? 4 : 2, responseMs }];
}

// crypto.randomUUID is missing on plain-HTTP origins other than localhost.
function randomUuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function createRecorder({ store, fetchFn = (...a) => fetch(...a), now = () => new Date() }) {
  const outbox = () => store.read(KEYS.outbox, []);
  let running = null;

  const request = (url, options) => fetchFn(url, { ...options, method: "POST", signal: AbortSignal.timeout?.(10000) });

  async function learnerId() {
    const saved = store.read(KEYS.learner, null);
    if (saved) return saved;
    const res = await request("/api/learners", {});
    if (!res.ok) throw new Error("No learner: status " + res.status);
    const { id } = await res.json();
    store.write(KEYS.learner, id);
    return id;
  }

  async function send() {
    let renewed = false;
    for (;;) {
      const batch = outbox().slice(0, BATCH);
      if (!batch.length) return;
      const res = await request("/api/reviews", {
        headers: { "Content-Type": "application/json", "X-Learner-Id": await learnerId() },
        body: JSON.stringify(batch)
      });
      if (res.status === 401 && !renewed) {
        renewed = true;
        store.write(KEYS.learner, null);
        continue;
      }
      // A rejected batch (400) is dropped, or it would block everything behind it.
      if (!res.ok && res.status !== 400) return;
      const sent = new Set(batch.map(a => a.id));
      store.write(KEYS.outbox, outbox().filter(a => !sent.has(a.id)));
    }
  }

  /** Sends what is waiting; one run at a time. Never rejects. */
  function flush() {
    running ??= send()
      .catch(() => { /* offline: keep the outbox */ })
      .finally(() => { running = null; });
    return running;
  }

  function record(answers) {
    const answeredAt = now().toISOString();
    const added = answers.map(a => ({ id: randomUuid(), ...a, answeredAt }));
    store.write(KEYS.outbox, [...outbox(), ...added].slice(-OUTBOX_LIMIT));
    return flush();
  }

  return { record, flush };
}
