import { type SamplePerson } from "@/data";
import type { Lang } from "@/i18n";
import { bankById, BILL, BKKTIME, COMM, ENERGY, PUNCTUAL, STORY, TRAVEL, type Opt, type Prompt, optText } from "@/bank";

type L = { en: string; th: string };
const l = (en: string, th: string): L => ({ en, th });

/** The pool of questions a person can answer. Each profile shows a different few each day. */
export const QUESTIONS: Record<string, L> = {
  sunday: l("A perfect Sunday", "วันอาทิตย์ที่ดีที่สุด"), looking: l("I'm looking for", "ฉันกำลังมองหา"), ask: l("Ask me about", "ถามฉันเรื่อง"),
  hill: l("I'll happily argue about", "ฉันพร้อมเถียงเรื่อง"), place: l("You'll find me at", "เจอฉันได้ที่"), small: l("A small thing I love", "เรื่องเล็ก ๆ ที่ฉันรัก"),
  learn: l("Lately I've been learning", "ช่วงนี้ฉันกำลังหัด"), first: l("My ideal first hour", "ชั่วโมงแรกในอุดมคติของฉัน"),
};
export const QUESTION_IDS = Object.keys(QUESTIONS);

export type Facets = { type: string; rhythm: "night" | "early"; plan: "spont" | "planner"; facts: L[]; qa: { q: string; a: L }[] };

const F: Record<string, Facets> = {
  mint: { type: "CDSH", rhythm: "early", plan: "planner", facts: [l("Speaks Thai, English", "พูดไทย อังกฤษ"), l("Always early", "ไปก่อนเวลาเสมอ"), l("Mild spice", "เผ็ดน้อย"), l("Cat person", "ทาสแมว")], qa: [
    { q: "sunday", a: l("Market in the morning, a long walk, noodles after.", "ตลาดตอนเช้า เดินเล่นนาน ๆ แล้วปิดด้วยก๋วยเตี๋ยว") },
    { q: "small", a: l("The first cool morning of the year. You can smell it.", "เช้าแรกของปีที่อากาศเย็น ได้กลิ่นเลยล่ะ") },
    { q: "hill", a: l("Boat noodles taste better in tiny bowls. Fight me.", "ก๋วยเตี๋ยวเรืออร่อยกว่าในชามเล็ก ๆ เถียงได้เลย") },
    { q: "first", a: l("A walk, one snack to share, no phones out.", "เดินเล่น แบ่งขนมกันกินสักอย่าง ไม่เล่นมือถือ") }] },
  nok: { type: "CDMN", rhythm: "night", plan: "spont", facts: [l("Speaks Thai, English", "พูดไทย อังกฤษ"), l("Usually late, always texts", "มักมาสาย แต่บอกเสมอ"), l("Loves spice", "สายเผ็ด"), l("Dog person", "ทาสหมา")], qa: [
    { q: "ask", a: l("The best flat white within ten minutes of any BTS stop.", "แฟลตไวท์ที่อร่อยที่สุดในระยะสิบนาทีจากสถานี BTS") },
    { q: "place", a: l("A corner table at a café that's about to close.", "โต๊ะมุมของคาเฟ่ที่ใกล้ปิด") },
    { q: "learn", a: l("Riding without hands. Mostly it's going badly.", "ปั่นจักรยานปล่อยมือ ส่วนใหญ่ยังไม่ค่อยรอด") },
    { q: "looking", a: l("A co-pilot for terrible film recommendations.", "คู่หูสำหรับหนังที่ใครว่าแย่") }] },
  beam: { type: "BDMH", rhythm: "early", plan: "spont", facts: [l("Speaks Thai, English", "พูดไทย อังกฤษ"), l("Takes photos, not selfies", "ถ่ายรูปวิว ไม่ใช่เซลฟี่"), l("Eats anything", "กินได้หมด")], qa: [
    { q: "sunday", a: l("Lumphini at sunrise, then whatever smells good.", "สวนลุมตอนเช้า แล้วเดินตามกลิ่นอาหาร") },
    { q: "hill", a: l("The best street food is the stall with no sign.", "ร้านริมทางที่ดีที่สุดคือร้านที่ไม่มีป้าย") },
    { q: "small", a: l("Strangers nodding hello at the park at 6 a.m.", "คนแปลกหน้าพยักหน้าทักกันในสวนตอนหกโมงเช้า") },
    { q: "learn", a: l("Shooting film. Twelve frames left, no idea what's on them.", "ถ่ายฟิล์ม เหลือสิบสองช็อต ไม่รู้ว่าอะไรอยู่ในนั้น") }] },
  pim: { type: "CDSN", rhythm: "early", plan: "planner", facts: [l("Speaks Thai, English, a little Japanese", "พูดไทย อังกฤษ ญี่ปุ่นนิดหน่อย"), l("Reads on the train", "อ่านหนังสือบนรถไฟฟ้า"), l("Mild spice", "เผ็ดน้อย")], qa: [
    { q: "looking", a: l("Someone who'll wander a gallery with me and not check their phone.", "คนที่เดินดูหอศิลป์กับฉันโดยไม่เช็กมือถือ") },
    { q: "ask", a: l("Which small museum nobody visits is worth the trip.", "พิพิธภัณฑ์เล็ก ๆ ที่ไม่มีใครไปแต่คุ้มค่าเดินทาง") },
    { q: "small", a: l("A good bookmark someone left in a secondhand book.", "ที่คั่นหนังสือสวย ๆ ที่ใครสักคนลืมไว้ในหนังสือมือสอง") },
    { q: "first", a: l("Tea, one gallery room, then tell each other what we saw.", "ชา หนึ่งห้องแสดงงาน แล้วเล่าให้กันฟังว่าเห็นอะไร") }] },
  ton: { type: "CFSH", rhythm: "early", plan: "planner", facts: [l("Speaks Thai, English", "พูดไทย อังกฤษ"), l("Rides the river boat daily", "นั่งเรือข้ามฟากทุกวัน"), l("Loves spice", "สายเผ็ด")], qa: [
    { q: "ask", a: l("Why the river looks different at every hour.", "ทำไมแม่น้ำถึงหน้าตาไม่เหมือนกันทุกชั่วโมง") },
    { q: "place", a: l("The last boat home, window seat.", "เรือเที่ยวสุดท้ายกลับบ้าน ที่นั่งริมหน้าต่าง") },
    { q: "hill", a: l("Old shophouses should be repaired, not replaced.", "ตึกแถวเก่าควรซ่อม ไม่ใช่รื้อ") },
    { q: "sunday", a: l("Temple at dawn, then breakfast by the water.", "ไหว้พระตอนรุ่งสาง แล้วกินข้าวเช้าริมน้ำ") }] },
  fah: { type: "BDSH", rhythm: "early", plan: "spont", facts: [l("Speaks Thai, English", "พูดไทย อังกฤษ"), l("Collects plants", "สะสมต้นไม้"), l("Mild spice", "เผ็ดน้อย")], qa: [
    { q: "sunday", a: l("Chatuchak with an empty tote bag and no plan.", "จตุจักรพร้อมถุงผ้าเปล่าและไม่มีแผน") },
    { q: "small", a: l("A new leaf on a plant I'd given up on.", "ใบใหม่บนต้นไม้ที่เคยเกือบถอดใจ") },
    { q: "learn", a: l("Propagating cuttings. I now own forty-one.", "ปักชำกิ่ง ตอนนี้มีอยู่สี่สิบเอ็ดกระถางแล้ว") },
    { q: "looking", a: l("A friend first, and then whatever it becomes.", "เพื่อนก่อน แล้วค่อยดูว่ามันจะเป็นอะไร") }] },
  ploy: { type: "BDSN", rhythm: "night", plan: "spont", facts: [l("Speaks Thai, English", "พูดไทย อังกฤษ"), l("Makes zines", "ทำซีน"), l("Loves spice", "สายเผ็ด")], qa: [
    { q: "looking", a: l("A good listener and a better playlist.", "คนฟังเก่ง กับเพลย์ลิสต์ที่เจ๋งกว่า") },
    { q: "place", a: l("A tiny record shop with the fan on full.", "ร้านแผ่นเสียงเล็ก ๆ ที่เปิดพัดลมสุด") },
    { q: "hill", a: l("An album is a whole thing. Don't shuffle it.", "อัลบั้มคือเรื่องเดียวกันทั้งแผ่น อย่ากดสุ่ม") },
    { q: "first", a: l("Coffee, then swap one song each and watch the face.", "กาแฟ แล้วแลกเพลงกันคนละเพลง ดูสีหน้า") }] },
  arm: { type: "BFSH", rhythm: "night", plan: "planner", facts: [l("Speaks Thai, English, Teochew", "พูดไทย อังกฤษ แต้จิ๋ว"), l("Cooks for friends", "ชอบทำกับข้าวให้เพื่อน"), l("Loves spice", "สายเผ็ด")], qa: [
    { q: "ask", a: l("The one stall on Yaowarat worth queueing for.", "ร้านเดียวบนเยาวราชที่คุ้มกับการต่อคิว") },
    { q: "sunday", a: l("Market run, a slow lunch I cook, a nap with the door open.", "ไปตลาด ทำมื้อเที่ยงช้า ๆ แล้วงีบโดยเปิดประตูไว้") },
    { q: "small", a: l("The sound of a wok at full heat from down the street.", "เสียงกระทะไฟแรงดังมาจากปลายซอย") },
    { q: "looking", a: l("Someone to argue with about the best way to eat noodles.", "คนที่เถียงกันได้เรื่องวิธีกินก๋วยเตี๋ยวที่ดีที่สุด") }] },
};
export const facetsOf = (p: SamplePerson): Facets => F[p.id] ?? { type: "CDSN", rhythm: "early", plan: "planner", facts: [], qa: [{ q: "sunday", a: l(p.answerEn, p.answerTh) }] };

/** A tiny seeded random, so a person's lines change daily but stay steady while you read. */
const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
export const dayIndex = (ms: number) => Math.floor((ms + 7 * 3600_000) / 86400_000);

/** Which of a person's answers are showing today, shuffled by the day. Tapping "another line" steps through the rest. */
export function linesFor(p: SamplePerson, day: number, step: number, n = 2) {
  const qa = facetsOf(p).qa;
  const r = rng(day * 7919 + p.id.charCodeAt(0) * 31 + p.id.length);
  const order = qa.map((x, i) => [r(), i] as const).sort((a, b) => a[0] - b[0]).map((x) => qa[x[1]]);
  return Array.from({ length: Math.min(n, order.length) }, (_, i) => order[(i + step * n) % order.length]);
}
export const lText = (x: L, lang: Lang) => (lang === "th" ? x.th : x.en);
export const rhythmLabel = (f: Facets, lang: Lang) => (f.rhythm === "night" ? lText(l("Night owl", "นกฮูกกลางคืน"), lang) : lText(l("Early riser", "คนตื่นเช้า"), lang));
export const planLabel = (f: Facets, lang: Lang) => (f.plan === "spont" ? lText(l("Spontaneous", "ไปตามใจ"), lang) : lText(l("Planner", "นักวางแผน"), lang));

// ---- decks and sections -------------------------------------------------------------------------

/** A prompt in a person's deck, with their answer. Sample answers are seeded, so they stay the same each visit. */
export type Answered =
  | { p: Extract<Prompt, { kind: "text" }>; text: L }
  | { p: Extract<Prompt, { kind: "slider" }>; value: number }
  | { p: Extract<Prompt, { kind: "scale" }>; value: number }
  | { p: Extract<Prompt, { kind: "choice" }>; pick: string }
  | { p: Extract<Prompt, { kind: "multi" }>; picks: string[] }
  | { p: Extract<Prompt, { kind: "rank" }>; order: string[] };

const hash = (s: string) => { let n = 7; for (const c of s) n = (n * 33 + c.charCodeAt(0)) >>> 0; return n; };
const seeded = (key: string) => rng(hash(key));
const pick = <T,>(r: () => number, xs: T[]) => xs[Math.floor(r() * xs.length)];
const shuffle = <T,>(r: () => number, xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

const SLIDERS = ["spice", "early_late", "plan_spont", "walk_km", "coffee_cups", "aircon"];
const SCALES = ["chatty_scale", "adventure_food", "deep_talk", "karaoke_brave", "reply_speed", "date_pace"];
const CHOICES = ["mango_sticky", "bts_boat", "sunrise_sunset", "mall_market", "cat_dog", "call_text", "rain_plan", "meet_where", "date_view"];
const MULTIS = ["perfect_weekend", "friend_qualities", "bkk_neighbourhoods", "feel_at_home", "rank_bkk_food", "rank_weekend"];

function answer(p: SamplePerson, pr: Prompt, f: Facets): Answered {
  const r = seeded(p.id + pr.id);
  if (pr.kind === "slider") {
    let v = pr.min + Math.round(r() * (pr.max - pr.min));
    if (pr.id === "early_late") v = f.rhythm === "early" ? 1 + Math.floor(r() * 3) : 7 + Math.floor(r() * 3);
    if (pr.id === "plan_spont") v = f.plan === "planner" ? 1 + Math.floor(r() * 3) : 7 + Math.floor(r() * 3);
    return { p: pr, value: v };
  }
  if (pr.kind === "scale") return { p: pr, value: 1 + Math.floor(r() * 5) };
  if (pr.kind === "choice") return { p: pr, pick: pick(r, pr.opts).k };
  if (pr.kind === "multi") return { p: pr, picks: shuffle(r, pr.opts).slice(0, 1 + Math.floor(r() * pr.max)).map((x) => x.k) };
  if (pr.kind === "rank") return { p: pr, order: shuffle(r, pr.opts).map((x) => x.k) };
  const t = f.qa.find((x) => x.q === pr.id);
  return { p: pr as Extract<Prompt, { kind: "text" }>, text: t ? t.a : l("", "") };
}

/** Six prompts per member, mixed kinds: two they wrote, a slider, a scale, a this-or-that, and a pick-or-rank. The deck order turns daily. */
export function deckFor(p: SamplePerson, day: number): Answered[] {
  const f = facetsOf(p);
  const r = seeded(p.id + "deck");
  const texts = shuffle(r, f.qa.map((x) => x.q)).slice(0, 2);
  const ids = [...texts, pick(r, SLIDERS), pick(r, SCALES), pick(r, CHOICES), pick(r, MULTIS)];
  const deck = ids.map((id) => answer(p, bankById.get(id)!, f));
  const shift = day % deck.length;
  return [...deck.slice(shift), ...deck.slice(0, shift)];
}

export type Row = { k: L; v: string };
/** The "How I connect / My Bangkok / Out and about" rows, seeded per person. */
export function sectionsFor(p: SamplePerson, lang: Lang): { title: L; rows: { k: string; v: string }[] }[] {
  const f = facetsOf(p);
  const r = seeded(p.id + "sec");
  const t = (x: Opt) => optText(x, lang);
  const comm = shuffle(r, COMM).slice(0, 2).map(t).join(", ");
  const hint = (id: string) => p.id.length + id.length;
  return [
    { title: l("How I connect", "การสื่อสารของฉัน"), rows: [
      { k: lang === "th" ? "ติดต่อ" : "Style", v: comm }, { k: lang === "th" ? "พลังงาน" : "Energy", v: t(pick(r, ENERGY)) } ] },
    { title: l("My Bangkok", "กรุงเทพฯ ของฉัน"), rows: [
      { k: lang === "th" ? "เรื่องราว" : "Story", v: t(pick(r, STORY)) }, { k: lang === "th" ? "อยู่มา" : "Here for", v: t(pick(r, BKKTIME)) }, { k: lang === "th" ? "ย่าน" : "Area", v: p.area } ].map((x) => (x.k === "Area" || x.k === "ย่าน" ? { k: x.k, v: lang === "th" ? "" : "" } : x)).filter((x) => x.v) },
    { title: l("Out and about", "เวลาออกไปเจอกัน"), rows: [
      { k: lang === "th" ? "จ่ายบิล" : "The bill", v: t(pick(r, BILL)) }, { k: lang === "th" ? "เวลานัด" : "Punctuality", v: t(pick(r, PUNCTUAL)) }, { k: lang === "th" ? "เดินทาง" : "Getting around", v: shuffle(r, TRAVEL).slice(0, 2).map(t).join(", ") }, ...(hint("x") ? [] : []) ] },
  ];
}

/** Sample people's answers about kids. Used only by the silent unlock check, never shown. */
export const KIDS: Record<string, "want" | "have_more" | "have_done" | "no" | "open"> = { mint: "want", nok: "open", beam: "open", pim: "no", ton: "want", fah: "open", ploy: "no", arm: "have_done" };
