import assert from "node:assert/strict";
import { test } from "node:test";
import { compareToBaseline } from "../lib/evalcheck";

const base = { questions: 40, all: { keyFact: 19, refused: 7 }, test: { keyFact: 13 } };

test("equal counts pass", () => {
  assert.deepEqual(compareToBaseline(structuredClone(base), base), { drops: [], gains: [] });
});

test("a drop fails and a gain is only reported", () => {
  const r = compareToBaseline({ questions: 40, all: { keyFact: 18, refused: 8 }, test: { keyFact: 13 } }, base);
  assert.deepEqual(r.drops, ["all.keyFact: 19 -> 18"]);
  assert.deepEqual(r.gains, ["all.refused: 7 -> 8"]);
});

test("a count missing from the baseline fails", () => {
  const r = compareToBaseline({ questions: 40, all: { keyFact: 19, refused: 7, cited: 3 }, test: { keyFact: 13 } }, base);
  assert.deepEqual(r.drops, ["all.cited: missing from baseline"]);
});

test("a changed question set fails until the baseline is rewritten", () => {
  const r = compareToBaseline({ ...structuredClone(base), questions: 41 }, base);
  assert.equal(r.drops.length, 1);
  assert.match(r.drops[0], /question count 40 -> 41/);
});
