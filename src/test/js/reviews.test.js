import test from "node:test";
import assert from "node:assert/strict";
import { createStore, KEYS } from "../../main/resources/static/js/store.js";
import { createRecorder, quizAnswers, cardAnswers, OUTBOX_LIMIT } from "../../main/resources/static/js/reviews.js";

// A fake server: `status` decides the answer to each review request; null means offline.
function fakeServer(status = () => 204) {
  const server = { learners: 0, batches: [], online: true };
  server.fetch = async (url, options) => {
    if (!server.online) throw new TypeError("offline");
    if (url === "/api/learners") {
      const id = "learner-" + ++server.learners;
      return { ok: true, status: 201, json: async () => ({ id }) };
    }
    const code = status(server.batches.length);
    server.batches.push({ learner: options.headers["X-Learner-Id"], answers: JSON.parse(options.body) });
    return { ok: code < 300, status: code };
  };
  return server;
}

const answer = cardAnswers("bakken", true, 10);
const waiting = store => store.read(KEYS.outbox, []);

test("maps quiz results to one answer per asked field", () => {
  const results = [{ kind: "ev", ok: true }, { kind: "pp", ok: false }, { kind: "aux", ok: true }];
  assert.deepEqual(quizAnswers("bakken", results, false, 8000).map(a => [a.form, a.quality, a.responseMs]),
    [["PAST_SINGULAR", 4, 8000], ["PAST_PARTICIPLE", 1, 8000], ["AUXILIARY", 4, 8000]]);
  assert.deepEqual(quizAnswers("bakken", results, true, 1).map(a => a.quality), [0, 0, 0]);
});

test("maps card marks", () => {
  assert.equal(cardAnswers("bakken", true, 1)[0].quality, 4);
  assert.deepEqual(cardAnswers("bakken", false, 1)[0], { verb: "bakken", form: "CARD", quality: 2, responseMs: 1 });
});

test("creates a learner on the first answer and reuses it", async () => {
  const store = createStore(null), server = fakeServer();
  const recorder = createRecorder({ store, fetchFn: server.fetch });
  await recorder.flush();
  assert.equal(server.learners, 0);
  await recorder.record(answer);
  await recorder.record(answer);
  assert.equal(server.learners, 1);
  assert.deepEqual(server.batches.map(b => b.learner), ["learner-1", "learner-1"]);
  assert.match(server.batches[0].answers[0].id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.deepEqual(waiting(store), []);
});

test("keeps answers while offline and sends them later with their own times", async () => {
  const store = createStore(null), server = fakeServer();
  let time = new Date("2026-01-01T10:00:00Z");
  const recorder = createRecorder({ store, fetchFn: server.fetch, now: () => time });
  server.online = false;
  await recorder.record(answer);
  assert.equal(waiting(store).length, 1);
  server.online = true;
  time = new Date("2026-01-02T10:00:00Z");
  await createRecorder({ store, fetchFn: server.fetch }).flush();
  assert.equal(server.batches[0].answers[0].answeredAt, "2026-01-01T10:00:00.000Z");
  assert.deepEqual(waiting(store), []);
});

test("keeps the batch on a server error and drops it on 400", async () => {
  for (const [status, left] of [[503, 1], [400, 0]]) {
    const store = createStore(null);
    await createRecorder({ store, fetchFn: fakeServer(() => status).fetch }).record(answer);
    assert.equal(waiting(store).length, left, "status " + status);
  }
});

test("replaces an unknown learner once", async () => {
  const store = createStore(null);
  store.write(KEYS.learner, "gone");
  const server = fakeServer(n => n === 0 ? 401 : 204);
  await createRecorder({ store, fetchFn: server.fetch }).record(answer);
  assert.deepEqual(server.batches.map(b => b.learner), ["gone", "learner-1"]);
  assert.deepEqual(waiting(store), []);

  const always = fakeServer(() => 401);
  await createRecorder({ store, fetchFn: always.fetch }).record(answer);
  assert.equal(always.batches.length, 2);
  assert.equal(waiting(store).length, 1);
});

test("caps the outbox at the newest answers and sends in batches of 100", async () => {
  const store = createStore(null), server = fakeServer();
  const recorder = createRecorder({ store, fetchFn: server.fetch });
  server.online = false;
  await recorder.record(Array.from({ length: OUTBOX_LIMIT + 5 }, (_, i) => ({ ...answer[0], responseMs: i })));
  assert.equal(waiting(store).length, OUTBOX_LIMIT);
  assert.equal(waiting(store)[0].responseMs, 5);
  server.online = true;
  await recorder.flush();
  assert.deepEqual(server.batches.map(b => b.answers.length), Array(10).fill(100));
});

test("an answer given during a send is sent too", async () => {
  const store = createStore(null), server = fakeServer();
  const recorder = createRecorder({ store, fetchFn: server.fetch });
  const first = recorder.record(answer);
  recorder.record(answer);
  await first;
  assert.equal(server.batches.flatMap(b => b.answers).length, 2);
  assert.deepEqual(waiting(store), []);
});
