// Browser storage with the prototype's keys and an in-memory fallback.

export const KEYS = { totals: "ww-totals", known: "ww-known", again: "ww-again", mode: "ww-mode", learner: "ww-learner", outbox: "ww-outbox" };

function defaultStorage() {
  try { return globalThis.localStorage ?? null; } catch (e) { return null; }
}

export function createStore(storage = defaultStorage()) {
  const memory = new Map();
  return {
    read(key, fallback) {
      try {
        const raw = storage ? storage.getItem(key) : memory.get(key);
        if (raw === null || raw === undefined) return fallback;
        return JSON.parse(raw);
      } catch (e) {
        return memory.has(key) ? JSON.parse(memory.get(key)) : fallback;
      }
    },
    write(key, value) {
      const raw = JSON.stringify(value);
      memory.set(key, raw);
      try { if (storage) storage.setItem(key, raw); } catch (e) { /* keep the in-memory copy */ }
    }
  };
}
