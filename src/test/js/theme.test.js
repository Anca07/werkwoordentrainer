import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createStore, KEYS } from "../../main/resources/static/js/store.js";
import { initTheme } from "../../main/resources/static/js/theme.js";

function fakeDocument() {
  const toggle = {
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(type, handler) { this[type] = handler; }
  };
  return { documentElement: { dataset: {} }, getElementById: () => toggle, toggle };
}

function fakeOs(dark) {
  return {
    matches: dark,
    addEventListener(type, handler) { this.listener = handler; },
    set(value) { this.matches = value; this.listener(); }
  };
}

const isOn = doc => doc.toggle.attributes["aria-checked"] === "true";

test("follows the OS until a choice is made", () => {
  const doc = fakeDocument(), os = fakeOs(false);
  initTheme(createStore(null), doc, os);
  assert.equal(isOn(doc), false);
  assert.equal(doc.toggle.textContent, "Licht");
  os.set(true);
  assert.equal(isOn(doc), true);
  assert.equal(doc.toggle.textContent, "Donker");
  assert.equal(doc.documentElement.dataset.theme, undefined);
});

test("a saved choice wins over the OS", () => {
  const store = createStore(null);
  store.write(KEYS.theme, "dark");
  const doc = fakeDocument(), os = fakeOs(false);
  initTheme(store, doc, os);
  os.set(false);
  assert.equal(doc.documentElement.dataset.theme, "dark");
  assert.equal(isOn(doc), true);
  assert.equal(doc.toggle.textContent, "Donker");
});

test("ignores an unknown saved value", () => {
  const store = createStore(null);
  store.write(KEYS.theme, "sepia");
  const doc = fakeDocument();
  initTheme(store, doc, fakeOs(true));
  assert.equal(doc.documentElement.dataset.theme, undefined);
  assert.equal(isOn(doc), true);
  assert.equal(doc.toggle.textContent, "Donker");
});

test("a click flips what is showing and saves it", () => {
  const store = createStore(null);
  const doc = fakeDocument();
  initTheme(store, doc, fakeOs(true));
  doc.toggle.click();
  assert.equal(doc.documentElement.dataset.theme, "light");
  assert.equal(store.read(KEYS.theme, null), "light");
  assert.equal(isOn(doc), false);
  assert.equal(doc.toggle.textContent, "Licht");
  doc.toggle.click();
  assert.equal(store.read(KEYS.theme, null), "dark");
  assert.equal(isOn(doc), true);
  assert.equal(doc.toggle.textContent, "Donker");
});

function runInit(getItem) {
  const document = { documentElement: { dataset: {} } };
  const source = readFileSync(new URL("../../main/resources/static/js/theme-init.js", import.meta.url), "utf8");
  vm.runInNewContext(source, { document, localStorage: { getItem } });
  return document.documentElement.dataset.theme;
}

test("the head script applies what the store wrote", () => {
  const data = {};
  const storage = { getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  createStore(storage).write(KEYS.theme, "dark");
  assert.equal(runInit(storage.getItem), "dark");
});

test("the head script leaves the OS theme for missing, corrupt or blocked storage", () => {
  assert.equal(runInit(() => null), undefined);
  assert.equal(runInit(() => "{not json"), undefined);
  assert.equal(runInit(() => { throw new Error("blocked"); }), undefined);
});
