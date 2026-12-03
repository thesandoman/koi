import { BTYPES } from "@/btypes";
import type { Lang } from "@/i18n";
import { QUIZ, type QQuestion } from "@/quizdata";

export type Code = string;
export type Story = "local" | "newcomer" | "international";
export const STORIES: Story[] = ["local", "newcomer", "international"];
export type Question = QQuestion;
export const ROUGH_START = 10;
export const NONE = -1;
export const MAX_FOLLOW_UPS = 2;
export const CLOSE = 0.2;
export const questionsOf = (story: Story) => QUIZ.sets[story].questions;
export const followUpsOf = (story: Story) => QUIZ.sets[story].followUps;

// ---- scoring: the blueprint's sections 1.4 to 1.6 ----
const AXES = [{ plus: "B", minus: "C" }, { plus: "D", minus: "F" }, { plus: "M", minus: "S" }, { plus: "N", minus: "H" }];
const Z = 1.96, VAR_FLOOR = 0.04, AFFINITY_WEIGHT = 0.4;
const marginOf = (p: number, n: number) => (n === 0 ? 1 : 2 * Z * Math.sqrt(Math.max(p * (1 - p), VAR_FLOOR) / n));
export const strengthOf = (x: number) => (Math.abs(x) >= 0.6 ? "strong" : Math.abs(x) >= 0.25 ? "leans" : "balanced");
export const ALL_CODES = Object.keys(BTYPES);
const flip = (code: Code, i: number) => code.split("").map((ch, j) => (j === i ? (ch === AXES[i].plus ? AXES[i].minus : AXES[i].plus) : ch)).join("");

/** One answered question: the four answers it showed (by type) and which one was picked, or NONE. */
export type Asked = { types: Code[]; pick: number };
export type Result = { vector: number[]; margin: number[]; unsure: number[]; close: number[]; picks: number; top: Code; range: Code[]; blend: Code[]; rough: boolean };

export function scoreQuiz(asked: Asked[]): Result {
  const plus = [0, 0, 0, 0], n = [0, 0, 0, 0];
  const last: number[][] = [[], [], [], []];
  const offered: Record<string, number> = {}, picked: Record<string, number> = {};
  let real = 0;
  for (const q of asked) {
    if (q.pick === NONE || q.pick == null || !q.types[q.pick]) continue; // "none of these are me" is answered but casts no vote
    real++;
    for (const t of q.types) offered[t] = (offered[t] ?? 0) + 1;
    const code = q.types[q.pick];
    picked[code] = (picked[code] ?? 0) + 1;
    AXES.forEach((ax, i) => { n[i]++; const pole = code[i] === ax.plus ? 1 : -1; if (pole === 1) plus[i]++; last[i].push(pole); });
  }
  const vector: number[] = [], margin: number[] = [], unsure: number[] = [], close: number[] = [];
  AXES.forEach((_, i) => {
    const p = n[i] === 0 ? 0.5 : plus[i] / n[i];
    const recent = last[i][last[i].length - 1 - i] ?? last[i][last[i].length - 1] ?? 0;
    vector[i] = 2 * p - 1 + 0 || recent * 1e-9; // an exact tie leans, by a hair, toward a recent pick
    margin[i] = Math.min(1, marginOf(p, n[i]));
    if (!(Math.abs(vector[i]) > margin[i])) unsure.push(i);
    if (Math.abs(vector[i]) < CLOSE) close.push(i);
  });
  const signCode = AXES.map((ax, i) => (vector[i] >= 0 ? ax.plus : ax.minus)).join("");
  const affinity: Record<string, number> = {};
  for (const [c, k] of Object.entries(offered)) affinity[c] = (picked[c] ?? 0) / k;
  const affVals = Object.values(affinity), meanAff = affVals.length ? affVals.reduce((a, b) => a + b, 0) / affVals.length : 0;
  const axisFit = (code: Code) => AXES.reduce((s, ax, i) => s + (1 + (code[i] === ax.plus ? 1 : -1) * Math.max(-1, Math.min(1, vector[i]))) / 2, 0) / 4;
  const away = (code: Code) => code.split("").filter((ch, i) => ch !== signCode[i]).length;
  const ranked = ALL_CODES.map((code) => {
    const ax = axisFit(code);
    return { code, raw: affVals.length ? (1 - AFFINITY_WEIGHT) * ax + AFFINITY_WEIGHT * (affinity[code] ?? meanAff) : ax };
  }).sort((a, b) => b.raw - a.raw || away(a.code) - away(b.code));
  // Headline: the best fit that matches the sign of every letter that leans at all.
  const top = ranked.find((r) => AXES.every((ax, i) => vector[i] === 0 || r.code[i] === (vector[i] > 0 ? ax.plus : ax.minus)))?.code ?? signCode;
  const blend = [top, ...ranked.filter((r) => r.code !== top).slice(0, 2).map((r) => r.code)];
  const range = unsure.length === 0 ? [top] : unsure.length === 1 ? [top, flip(top, unsure[0])] : blend;
  return { vector, margin, unsure, close, picks: real, top, range, blend, rough: real < ROUGH_START };
}

/** Follow-ups only when a letter is genuinely close: at most two, chosen by how well their answers separate the near types. */
export function pickFollowUps(story: Story, r: Result): number[] {
  const fus = followUpsOf(story);
  const need = r.unsure.filter((i) => r.close.includes(i)); // both close and inside the margin
  if (need.length === 0) return [];
  const count = Math.min(MAX_FOLLOW_UPS, Math.ceil(need.length / 2), fus.length);
  const likely = r.range;
  const score = (q: Question) => {
    const offered = q.answers.map((a) => a.type);
    let s = 0;
    for (const t of likely) { if (offered.includes(t)) s += 1; for (const i of need) if (offered.includes(flip(t, i))) s += 3; }
    return s;
  };
  return fus.map((q, k) => ({ k, s: score(q) })).sort((a, b) => b.s - a.s || a.k - b.k).slice(0, count).map((x) => x.k);
}

export const typeName = (code: Code, lang: Lang) => (BTYPES[code] ? (lang === "th" ? BTYPES[code].nameTh : BTYPES[code].nameEn) : code);

/** A tiny seeded random, so a quiz attempt keeps its order while you take it but every attempt is different. */
const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
/** The question order and each question's answer order for one attempt. Picks are kept by the answer's own index, so position never changes scoring. */
export function attempt(takes: number, story: Story = "local") {
  const r = rng(takes * 7919 + 101);
  const shuffle = <T,>(xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const qs = questionsOf(story);
  const order = shuffle(qs.map((_, i) => i));
  const answers: Record<number, number[]> = {};
  for (const i of order) answers[i] = shuffle([0, 1, 2, 3]);
  return { order, answers };
}

/** The kinds of place someone says they'd choose for a date, from the style questions. They never change the type. */
export const STYLE_KIND: Record<string, string> = { cafe: "coffee", walk: "walk", food: "streetfood", culture: "museum" };
export const styleKinds = (dateStyle: Record<string, string>) => Object.entries(dateStyle).filter(([id]) => id.startsWith("ds-place")).map(([, v]) => STYLE_KIND[v]).filter(Boolean);
