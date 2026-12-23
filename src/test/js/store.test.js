import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../main/resources/static/js/store.js";

test("round-trips values through storage", () => {
  const data = {};
  const storage = { getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  const store = createStore(storage);
  store.write("ww-totals", { good: 3, bad: 1, best: 2 });
  assert.deepEqual(createStore(storage).read("ww-totals", {}), { good: 3, bad: 1, best: 2 });
});

test("reads the prototype's stored format", () => {
  const storage = { getItem: () => '["bakken","bidden"]', setItem() {} };
  assert.deepEqual(createStore(storage).read("ww-known", []), ["bakken", "bidden"]);
});

test("falls back to memory when storage throws", () => {
  const storage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const store = createStore(storage);
  assert.deepEqual(store.read("ww-known", []), []);
  store.write("ww-known", ["zijn"]);
  assert.deepEqual(store.read("ww-known", []), ["zijn"]);
});

test("returns the fallback for corrupt data", () => {
  const storage = { getItem: () => "{not json", setItem() {} };
  assert.deepEqual(createStore(storage).read("ww-totals", { good: 0 }), { good: 0 });
});

test("works with no storage at all", () => {
  const store = createStore(null);
  store.write("ww-mode", "quiz");
  assert.equal(store.read("ww-mode", "flash"), "quiz");
});
