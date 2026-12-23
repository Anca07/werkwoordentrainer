import test from "node:test";
import assert from "node:assert/strict";
import { judge, askableFields, askableVerbs } from "../../main/resources/static/js/matching.js";
import { toVerb } from "../../main/resources/static/js/api.js";

const verb = (o) => toVerb({ infinitive: "bakken", pastSingular: "bakte", pastPlural: "bakten",
  pastParticiple: "gebakken", auxiliary: "HEBBEN", note: null, ...o });
const all = { ev: true, mv: true, pp: true, aux: false };

test("ignores case and spacing", () => {
  assert.equal(judge("  Bakte ", ["bakte"], "ev"), true);
});

test("wrong spelling is incorrect, empty is incorrect", () => {
  assert.equal(judge("bakkte", ["bakte"], "ev"), false);
  assert.equal(judge("   ", ["bakte"], "ev"), false);
});

test("optional pronoun is accepted but not required", () => {
  assert.equal(judge("ik bakte", ["bakte"], "ev"), true);
  assert.equal(judge("bakte", ["bakte"], "ev"), true);
  assert.equal(judge("wij bakten", ["bakten"], "mv"), true);
  assert.equal(judge("we bakten", ["bakten"], "mv"), true);
});

test("wrong pronoun is incorrect", () => {
  assert.equal(judge("ik bakten", ["bakten"], "mv"), false);
  assert.equal(judge("wij bakte", ["bakte"], "ev"), false);
});

test("pronoun is not accepted on the participle", () => {
  assert.equal(judge("ik gebakken", ["gebakken"], "pp"), false);
});

test("any listed alternative is accepted", () => {
  assert.equal(judge("wou", ["wilde", "wou"], "ev"), true);
  assert.equal(judge("ik wilde", ["wilde", "wou"], "ev"), true);
  assert.equal(judge("wil", ["wilde", "wou"], "ev"), false);
});

test("askable fields: normal verb gets all selected forms", () => {
  assert.deepEqual(askableFields(verb({}), all), ["ev", "mv", "pp"]);
});

test("askable fields: zullen has no participle", () => {
  const zullen = verb({ infinitive: "zullen", pastParticiple: null, auxiliary: "NONE" });
  assert.deepEqual(askableFields(zullen, all), ["ev", "mv"]);
  assert.deepEqual(askableFields(zullen, { ev: false, mv: false, pp: true, aux: false }), []);
  assert.deepEqual(askableFields(zullen, { ev: false, mv: false, pp: true, aux: true }), []);
});

test("askable fields: spijten is only asked for the singular", () => {
  const spijten = verb({ infinitive: "spijten", pastPlural: null });
  assert.deepEqual(askableFields(spijten, { ev: true, mv: true, pp: false, aux: false }), ["ev"]);
});

test("auxiliary is asked only when the verb has one", () => {
  assert.deepEqual(askableFields(verb({}), { ...all, aux: true }), ["ev", "mv", "pp", "aux"]);
});

test("askableVerbs drops verbs with nothing to ask", () => {
  const zullen = verb({ infinitive: "zullen", pastParticiple: null, auxiliary: "NONE" });
  const out = askableVerbs([verb({}), zullen], { ev: false, mv: false, pp: true, aux: false });
  assert.deepEqual(out.map(v => v.inf), ["bakken"]);
});
