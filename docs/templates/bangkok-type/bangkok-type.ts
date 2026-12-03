/**
 * Bangkok Type: a portable, dependency-free quiz engine (TypeScript, no framework).
 * Source design: Jurrgun's vibe quiz v3. Drop this file and btypes.ts into any app.
 *
 * Six categories, each a pair of poles. Four of them make the 4-letter code (16 types);
 * two are "flavours" that add a badge but no letter.
 *   energy  B Buzz / C Chill            explore D Discover / F Familiar
 *   motion  M Move  / S Savour          culture N New-scene / H Heritage
 *   rhythm  Night owl / Early riser     plan    Spontaneous / Planner      (flavours)
 *
 * HARD RULES: items are about leisure only (no politics, religion, income, gender, identity);
 * the type never ranks, filters or hides anyone; showing it on a profile is the member's choice.
 */
export { BTYPES } from "./btypes.ts";

export type Category = "energy" | "explore" | "motion" | "culture" | "rhythm" | "plan";
export const CATEGORIES: Category[] = ["energy", "explore", "motion", "culture", "rhythm", "plan"];
export const CODE_CATEGORIES: Category[] = ["energy", "explore", "motion", "culture"];
export type Pole = 1 | -1;
/** letter -> category and pole. The first letter of each pair is the + pole. */
export const LETTERS: Record<string, { category: Category; pole: Pole }> = {
  B: { category: "energy", pole: 1 }, C: { category: "energy", pole: -1 },
  D: { category: "explore", pole: 1 }, F: { category: "explore", pole: -1 },
  M: { category: "motion", pole: 1 }, S: { category: "motion", pole: -1 },
  N: { category: "culture", pole: 1 }, H: { category: "culture", pole: -1 },
};
export const TYPE_CODES = ["BDMN", "BDMH", "BDSN", "BDSH", "BFMN", "BFMH", "BFSN", "BFSH", "CDMN", "CDMH", "CDSN", "CDSH", "CFMN", "CFMH", "CFSN", "CFSH"] as const;
const FLIP: Record<string, string> = { B: "C", C: "B", D: "F", F: "D", M: "S", S: "M", N: "H", H: "N" };
export const oppositeCode = (code: string) => code.split("").map((c) => FLIP[c]).join("");

// ---- deterministic randomness: the same seed rebuilds the same session, so nothing needs storing -------------
export const hashString = (s: string) => { let n = 2166136261; for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n; };
export const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---- items: every format scores to -1..+1 on one category ----------------------------------------------------
export type Text = { en: string; th: string };
export type Choice = { id: string; format: "choice"; category: Category; prompt: Text; a: Text; b: Text; aPole: Pole; reversed?: boolean };
export type Scale = { id: string; format: "scale"; category: Category; prompt: Text; pole: Pole };           // answer 1..5
export type Slider = { id: string; format: "slider"; category: Category; prompt: Text; rightPole: Pole };    // answer 0..100
export type Rank = { id: string; format: "rank"; category: Category; prompt: Text; items: { text: Text; pole: Pole }[] }; // 4 items, answer = ids in order
export type Item = Choice | Scale | Slider | Rank;
export type Answer = "a" | "b" | number | number[];

/** Score of one answered item, -1..+1, or null when skipped or invalid. */
export function itemScore(q: Item, answer: Answer | undefined): number | null {
  if (answer === undefined || answer === null) return null;
  if (q.format === "choice") { if (answer !== "a" && answer !== "b") return null; const pole = answer === "a" ? q.aPole : (-q.aPole as Pole); return q.reversed ? -pole : pole; }
  if (q.format === "scale") return typeof answer === "number" && answer >= 1 && answer <= 5 ? ((answer - 3) / 2) * q.pole : null;
  if (q.format === "slider") return typeof answer === "number" && answer >= 0 && answer <= 100 ? ((answer - 50) / 50) * q.rightPole : null;
  if (!Array.isArray(answer) || answer.length !== q.items.length || new Set(answer).size !== answer.length) return null;
  const w = [3, 1, -1, -3];
  return answer.reduce((t, idx, pos) => t + w[pos] * q.items[idx].pole, 0) / 8;
}

export type Strength = "strong" | "leans" | "balanced";
export const strengthOf = (score: number): Strength => (Math.abs(score) >= 0.6 ? "strong" : Math.abs(score) >= 0.25 ? "leans" : "balanced");

export type Result = { vector: Record<Category, number>; strength: Record<Category, Strength>; code: string; answered: number };
/** Mean of each category's item scores. The letter is the sign; an exact tie leans to the latest answer. */
export function scoreSession(items: Item[], answers: Record<string, Answer>): Result {
  const sums = Object.fromEntries(CATEGORIES.map((c) => [c, [] as number[]])) as Record<Category, number[]>;
  let answered = 0;
  for (const q of items) { const s = itemScore(q, answers[q.id]); if (s === null) continue; answered++; sums[q.category].push(s); }
  const vector = {} as Record<Category, number>, strength = {} as Record<Category, Strength>;
  for (const c of CATEGORIES) {
    const xs = sums[c];
    const mean = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
    vector[c] = mean === 0 && xs.length ? Math.sign(xs[xs.length - 1]) * 1e-9 : mean;
    strength[c] = strengthOf(vector[c]);
  }
  const letter = (c: Category, plus: string, minus: string) => (vector[c] >= 0 ? plus : minus);
  const code = letter("energy", "B", "C") + letter("explore", "D", "F") + letter("motion", "M", "S") + letter("culture", "N", "H");
  return { vector, strength, code, answered };
}

// ---- generation: balanced, seeded, no gaming ---------------------------------------------------------------------
export type Template = { category: Category; prompt: Text; plus: Text; minus: Text };
export type Statement = { category: Category; text: Text; pole: Pole };

/**
 * Build a session from a content bank. Guarantees (see self-test.ts):
 *  - `perCategory` items for every category, at least one scale each, one reversed "skip" item per category;
 *  - the + option sits on side A about half the time (so "always A" is not an extreme result);
 *  - the same category never twice in a row; ids never repeat; `seen` ids (retakes) are avoided;
 *  - fully determined by `seed` (use accountId + ":" + attemptCount so nobody gets the same quiz).
 */
export function generateSession(opts: { seed: string; templates: Template[]; statements: Statement[]; perCategory?: number; seen?: string[] }): Item[] {
  const r = rng(hashString(opts.seed));
  const per = opts.perCategory ?? 3;
  const seen = new Set(opts.seen ?? []);
  const shuffle = <T,>(xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const byCat: Item[][] = CATEGORIES.map((category) => {
    const items: Item[] = [];
    const stm = shuffle(opts.statements.filter((s) => s.category === category));
    const tpl = shuffle(opts.templates.filter((t) => t.category === category));
    const id = (kind: string, text: string) => `${kind}:${hashString(category + text).toString(36)}`;
    if (stm[0]) items.push({ id: id("scale", stm[0].text.en), format: "scale", category, prompt: stm[0].text, pole: stm[0].pole });
    tpl.slice(0, per - items.length).forEach((t, i) => {
      const plusOnA = r() < 0.5, reversed = i === 0 && per > 2; // the first choice per category is a reversed "which do you skip?"
      items.push({ id: id("choice", t.plus.en + t.minus.en), format: "choice", category, prompt: t.prompt, a: plusOnA ? t.plus : t.minus, b: plusOnA ? t.minus : t.plus, aPole: plusOnA ? 1 : -1, reversed });
    });
    return items.filter((q) => !seen.has(q.id)).slice(0, per);
  });
  const out: Item[] = [];
  const queues = byCat.map((q) => [...q]);
  while (queues.some((q) => q.length)) {
    const order = shuffle(queues.map((q, i) => i).filter((i) => queues[i].length));
    // take from the longest queue that isn't the category just used, so the end never has to repeat one
    const ok = order.filter((i) => queues[i][0].category !== out[out.length - 1]?.category);
    const pick = (ok.length ? ok : order).sort((x, y) => queues[y].length - queues[x].length)[0];
    out.push(queues[pick].shift()!);
  }
  return out;
}

/** What the browser may see: never the category or pole, so scoring can't be gamed. */
export const toPublic = (q: Item) => ({ id: q.id, format: q.format, prompt: q.prompt, ...(q.format === "choice" ? { a: q.a, b: q.b } : {}), ...(q.format === "rank" ? { items: q.items.map((i) => i.text) } : {}) });
