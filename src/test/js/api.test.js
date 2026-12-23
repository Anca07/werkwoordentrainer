import test from "node:test";
import assert from "node:assert/strict";
import { toVerb, loadVerbs } from "../../main/resources/static/js/api.js";

const dto = (o) => ({ infinitive: "bakken", pastSingular: "bakte", pastPlural: "bakten",
  pastParticiple: "gebakken", auxiliary: "HEBBEN", note: null, ...o });

test("maps a normal verb", () => {
  const v = toVerb(dto({}));
  assert.equal(v.inf, "bakken");
  assert.deepEqual(v.ev, { text: "bakte", accepted: ["bakte"] });
  assert.equal(v.aux, "h");
  assert.equal(v.note, "");
});

test("zullen has no participle and no auxiliary", () => {
  const v = toVerb(dto({ infinitive: "zullen", pastParticiple: null, auxiliary: "NONE", note: "Heeft geen voltooid deelwoord." }));
  assert.equal(v.pp, null);
  assert.equal(v.aux, "-");
  assert.equal(v.note, "Heeft geen voltooid deelwoord.");
});

test("spijten has no plural", () => {
  const v = toVerb(dto({ infinitive: "spijten", pastPlural: null }));
  assert.equal(v.mv, null);
  assert.notEqual(v.ev, null);
});

test("willen splits slash alternatives but keeps the display text", () => {
  const v = toVerb(dto({ infinitive: "willen", pastSingular: "wilde/wou", pastPlural: "wilden/wouden" }));
  assert.deepEqual(v.ev.accepted, ["wilde", "wou"]);
  assert.equal(v.ev.text, "wilde/wou");
  assert.deepEqual(v.mv.accepted, ["wilden", "wouden"]);
});

test("both auxiliaries map to hb", () => {
  assert.equal(toVerb(dto({ auxiliary: "BEIDE" })).aux, "hb");
  assert.equal(toVerb(dto({ auxiliary: "ZIJN" })).aux, "b");
});

test("loadVerbs rejects on HTTP errors and empty lists", async () => {
  await assert.rejects(loadVerbs(async () => ({ ok: false, status: 500 })));
  await assert.rejects(loadVerbs(async () => ({ ok: true, json: async () => [] })));
});

test("loadVerbs maps the response", async () => {
  const verbs = await loadVerbs(async () => ({ ok: true, json: async () => [dto({})] }));
  assert.equal(verbs.length, 1);
  assert.equal(verbs[0].inf, "bakken");
});
