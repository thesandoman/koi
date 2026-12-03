import assert from "node:assert/strict";
import { ALL_CODES, NONE, ROUGH_START, STORIES, attempt, followUpsOf, pickFollowUps, questionsOf, scoreQuiz, styleKinds, type Asked } from "../src/quiz.ts";
import { QUIZ } from "../src/quizdata.ts";

const flip = (c: string) => c.split("").map((ch) => ({ B: "C", C: "B", D: "F", F: "D", M: "S", S: "M", N: "H", H: "N" } as Record<string, string>)[ch]).join("");
const asAsked = (story: Parameters<typeof questionsOf>[0], pickType: (types: string[]) => number): Asked[] => questionsOf(story).map((q) => { const types = q.answers.map((a) => a.type); return { types, pick: pickType(types) }; });

for (const story of STORIES) {
  const qs = questionsOf(story);
  assert.equal(qs.length, 16, story);
  const seen: Record<string, number> = {};
  for (const q of qs) {
    assert.equal(q.answers.length, 4);
    const codes = q.answers.map((a) => a.type);
    for (const c of codes) assert.ok(codes.includes(flip(c)), `${story}: no opposite of ${c} in "${q.en}"`); // two opposite pairs, so every letter has two answers on each side
    for (const a of q.answers) { seen[a.type] = (seen[a.type] ?? 0) + 1; assert.ok(a.th && a.en); }
  }
  assert.equal(Object.keys(seen).length, 16); for (const c of ALL_CODES) assert.equal(seen[c], 4, `${story} ${c}`); // every type appears exactly 4 times
  assert.equal(followUpsOf(story).length, 4);
}
// Always choosing one type's answers when offered gives that type as the headline.
for (const story of STORIES) for (const code of ALL_CODES) {
  const r = scoreQuiz(asAsked(story, (types) => types.indexOf(code)));
  assert.equal(r.picks, 4); assert.equal(r.top, code, `${story}: ${code} -> ${r.top}`);
}
// "None of these are me": answered, no vote, no crash; a rough start.
const none = scoreQuiz(asAsked("local", () => NONE)); assert.equal(none.picks, 0); assert.ok(none.rough); assert.equal(none.top.length, 4);
assert.equal(ROUGH_START, 10); assert.ok(scoreQuiz(asAsked("local", (t) => t.length ? 0 : 0).slice(0, 3)).rough); assert.ok(!scoreQuiz(asAsked("local", () => 0)).rough);
// Follow-ups: none for a clear person; at most two for a split one, and only from the curated four.
const clear = scoreQuiz(asAsked("local", (t) => t.indexOf("CDSH"))); assert.deepEqual(pickFollowUps("local", clear), []);
const split = scoreQuiz(asAsked("local", (_t) => 0).map((q, i) => ({ ...q, pick: i % 2 }))); const fu = pickFollowUps("local", split);
assert.ok(fu.length <= 2); for (const k of fu) assert.ok(k >= 0 && k < 4);
// Each attempt shuffles questions and answers, deterministically, and never loses or repeats one.
const a0 = attempt(0, "local"), a0b = attempt(0, "local"), a1 = attempt(1, "local");
assert.deepEqual(a0, a0b); assert.notDeepEqual(a0.order, a1.order);
assert.deepEqual([...a1.order].sort((x, y) => x - y), Array.from({ length: 16 }, (_, i) => i));
for (const i of a1.order) assert.deepEqual([...a1.answers[i]].sort(), [0, 1, 2, 3]);
// Shuffling never changes the result for the same answers (picks are kept by the answer's own type).
const code = "BDMN", qsL = questionsOf("local");
const inOrder = (order: number[]): Asked[] => order.map((qi) => { const types = qsL[qi].answers.map((a) => a.type); return { types, pick: types.indexOf(code) }; });
assert.equal(scoreQuiz(inOrder(a0.order)).top, scoreQuiz(inOrder(a1.order)).top);
// Style questions: 4 place, pace, ease and ask groups from the file, none about events; place answers map to kinds of place.
assert.ok(QUIZ.style.length >= 15); for (const q of QUIZ.style) { assert.ok(q.options.length >= 3); assert.ok(!/table/i.test(q.en), q.id); }
assert.deepEqual(styleKinds({ "ds-place-saturday": "cafe", "ds-place-rain": "culture", "ds-ask-best": "x" }), ["coffee", "museum"]);
console.log("bangkok type quiz: all checks passed");
