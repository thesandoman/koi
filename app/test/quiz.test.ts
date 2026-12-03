import assert from "node:assert/strict";
import { ALL_CODES, NONE, ROUGH_START, SCENARIOS, attempt, scoreQuiz } from "../src/quiz.ts";

// Every scenario shows two opposite pairs, so each letter has two answers on each side.
const flip = (c: string) => c.split("").map((ch) => ({ B: "C", C: "B", D: "F", F: "D", M: "S", S: "M", N: "H", H: "N" } as Record<string, string>)[ch]).join("");
for (const q of SCENARIOS) { assert.equal(q.answers.length, 4); const codes = q.answers.map((a) => a.type); for (const c of codes) assert.ok(codes.includes(flip(c)), `${q.id} has no opposite of ${c}`); }
// Every type is reachable, and each appears at least twice across the set.
const seen: Record<string, number> = {}; SCENARIOS.forEach((q) => q.answers.forEach((a) => (seen[a.type] = (seen[a.type] ?? 0) + 1)));
assert.equal(Object.keys(seen).length, 16); for (const c of ALL_CODES) assert.ok(seen[c] >= 2, c);
// Always choosing one type's answers when offered gives that type as the headline.
for (const code of ALL_CODES) {
  const picks = SCENARIOS.map((q) => { const i = q.answers.findIndex((a) => a.type === code); return i; });
  const have = picks.filter((i) => i >= 0).length;
  const r = scoreQuiz(picks.map((i) => (i >= 0 ? i : NONE)));
  assert.equal(r.picks, have);
  if (have >= 2) assert.equal(r.top, code, `${code} -> ${r.top}`);
}
// All "none": counts as answered, no votes, a rough start, no crash.
const none = scoreQuiz(SCENARIOS.map(() => NONE)); assert.equal(none.picks, 0); assert.ok(none.rough); assert.equal(none.top.length, 4);
// Fewer than ROUGH_START real picks is a rough start; answering all ten is not.
assert.equal(ROUGH_START, 10); assert.ok(scoreQuiz([0, 0, 0]).rough); assert.ok(!scoreQuiz(SCENARIOS.map(() => 0)).rough);
// A split result is flagged as unsure and offers a range.
const split = scoreQuiz(SCENARIOS.map((_, i) => i % 4)); assert.ok(split.range.length >= 1);
// Each attempt shuffles scenarios and answers, deterministically, and never loses or repeats one.
const a0 = attempt(0), a0b = attempt(0), a1 = attempt(1);
assert.deepEqual(a0, a0b); assert.notDeepEqual(a0.order, a1.order);
assert.deepEqual([...a1.order].sort((x, y) => x - y), SCENARIOS.map((_, i) => i));
for (const i of a1.order) assert.deepEqual([...a1.answers[i]].sort(), [0, 1, 2, 3]);
// Scoring uses the scenario each pick belongs to, so shuffling never changes the result for the same answers.
const code = "BDMN", pickIn = (order: number[]) => order.map((si) => SCENARIOS[si].answers.findIndex((x) => x.type === code));
const r0 = scoreQuiz(pickIn(a0.order).map((i) => (i >= 0 ? i : NONE)), a0.order), r1 = scoreQuiz(pickIn(a1.order).map((i) => (i >= 0 ? i : NONE)), a1.order);
assert.equal(r0.top, r1.top);
console.log("bangkok type quiz: all checks passed");
