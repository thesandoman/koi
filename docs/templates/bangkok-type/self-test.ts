import assert from "node:assert/strict";
import { BTYPES, CATEGORIES, TYPE_CODES, generateSession, itemScore, oppositeCode, scoreSession, strengthOf, type Statement, type Template } from "./bangkok-type.ts";

// A tiny demo bank: replace with your own (the real one has 168 activities and 72 statements).
const T = (category: Template["category"], plus: string, minus: string): Template => ({ category, prompt: { en: "Which sounds better?", th: "แบบไหนน่าสนใจกว่า" }, plus: { en: plus, th: plus }, minus: { en: minus, th: minus } });
const templates: Template[] = CATEGORIES.flatMap((c) => [1, 2, 3, 4].map((n) => T(c, `${c} plus ${n}`, `${c} minus ${n}`)));
const statements: Statement[] = CATEGORIES.flatMap((c) => [1, -1].flatMap((pole) => [1, 2].map((n) => ({ category: c, pole: pole as 1 | -1, text: { en: `${c} ${pole} ${n}`, th: "" } }))));

// 16 types, each with a name, and opposites are involutions.
assert.equal(Object.keys(BTYPES).length, 16);
for (const code of TYPE_CODES) { assert.ok(BTYPES[code]); assert.equal(oppositeCode(oppositeCode(code)), code); }

// Deterministic, balanced, and different per seed.
const a = generateSession({ seed: "acc1:0", templates, statements }), b = generateSession({ seed: "acc1:0", templates, statements }), c = generateSession({ seed: "acc2:0", templates, statements });
assert.deepEqual(a, b); assert.notDeepEqual(a.map((q) => q.id + (q as any).aPole), c.map((q) => q.id + (q as any).aPole));
for (const cat of CATEGORIES) assert.equal(a.filter((q) => q.category === cat).length, 3);
for (let i = 1; i < a.length; i++) assert.notEqual(a[i].category, a[i - 1].category);
assert.equal(new Set(a.map((q) => q.id)).size, a.length);

// "Always pick A" must not give an extreme result: the + pole is on side A about half the time.
let plusOnA = 0, total = 0;
for (let s = 0; s < 400; s++) for (const q of generateSession({ seed: `x${s}`, templates, statements })) if (q.format === "choice") { total++; if (q.aPole === 1) plusOnA++; }
assert.ok(plusOnA / total > 0.4 && plusOnA / total < 0.6, `+ on A ${plusOnA / total}`);

// Every one of the 16 types is reachable by answering to the poles you want.
for (const code of TYPE_CODES) {
  const want = new Map<string, 1 | -1>(); const L: Record<string, [string, 1 | -1]> = { B: ["energy", 1], C: ["energy", -1], D: ["explore", 1], F: ["explore", -1], M: ["motion", 1], S: ["motion", -1], N: ["culture", 1], H: ["culture", -1] };
  for (const ch of code) want.set(L[ch][0], L[ch][1]);
  const items = generateSession({ seed: `reach:${code}`, templates, statements });
  const answers: Record<string, any> = {};
  for (const q of items) {
    const pole = want.get(q.category) ?? 1;
    if (q.format === "choice") answers[q.id] = (q.aPole === pole) !== !!q.reversed ? "a" : "b";
    else if (q.format === "scale") answers[q.id] = q.pole === pole ? 5 : 1;
  }
  assert.equal(scoreSession(items, answers).code, code);
}
// Thresholds and formats.
assert.equal(strengthOf(0.6), "strong"); assert.equal(strengthOf(-0.3), "leans"); assert.equal(strengthOf(0.1), "balanced");
assert.equal(itemScore({ id: "s", format: "slider", category: "energy", prompt: { en: "", th: "" }, rightPole: 1 }, 100), 1);
assert.equal(itemScore({ id: "r", format: "rank", category: "motion", prompt: { en: "", th: "" }, items: [1, 1, -1, -1].map((pole) => ({ text: { en: "", th: "" }, pole: pole as 1 | -1 })) }, [0, 1, 2, 3]), 1);
console.log("bangkok-type: all checks passed");
