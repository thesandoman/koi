import { BTYPES } from "@/btypes";
import type { Lang } from "@/i18n";

type T = { en: string; th: string };
const t = (en: string, th: string): T => ({ en, th });
export type Code = string;
export type Scenario = { id: string; prompt: T; answers: { type: Code; text: T }[] };

/** Ten scenarios, four answers each, written in the voice of four types (two opposite pairs). Every type appears 2 to 3 times in the set. */
export const SCENARIOS: Scenario[] = [
  { id: "sunday", prompt: t("A free Sunday with nothing booked.", "วันอาทิตย์ว่าง ๆ ไม่มีนัดอะไรเลย"), answers: [
    { type: "BDMN", text: t("Hop off at a random BTS stop and explore.", "ลงรถไฟฟ้าป้ายสุ่ม แล้วออกสำรวจ") },
    { type: "CFSH", text: t("Visit my usual shops, then a long chat with the owner.", "แวะร้านประจำ แล้วนั่งคุยกับเจ้าของร้านยาว ๆ") },
    { type: "BDSH", text: t("Chase a food stall everyone's whispering about.", "ตามหาร้านอร่อยที่ใคร ๆ ก็พูดถึง") },
    { type: "CFMN", text: t("My weekly class, same time, same room.", "คลาสประจำสัปดาห์ เวลาเดิม ห้องเดิม") } ] },
  { id: "old", prompt: t("A friend asks where to spend an afternoon.", "เพื่อนถามว่าบ่ายนี้ไปไหนดี"), answers: [
    { type: "BDMH", text: t("Lead a group walk through old-town alleys.", "พาเดินกลุ่มเข้าตรอกย่านเมืองเก่า") },
    { type: "CFSN", text: t("A window seat at my favourite café with a book.", "ที่นั่งริมหน้าต่างในคาเฟ่โปรดกับหนังสือสักเล่ม") },
    { type: "BFMN", text: t("Join the weekly game night and play every round.", "ไปคืนเล่นเกมประจำสัปดาห์ แล้วเล่นทุกรอบ") },
    { type: "CDSH", text: t("Find a shophouse with a story and ask about it.", "หาตึกแถวที่มีเรื่องเล่า แล้วลองถามดู") } ] },
  { id: "festival", prompt: t("It's a festival evening in the city.", "คืนนี้มีงานเทศกาลในเมือง"), answers: [
    { type: "BDSN", text: t("Go to the opening night everyone's talking about.", "ไปงานเปิดตัวที่ใคร ๆ ก็พูดถึง") },
    { type: "CFMH", text: t("My usual park lap, nodding at familiar faces.", "เดินรอบสวนประจำ พยักหน้าทักคนคุ้นหน้า") },
    { type: "BFMH", text: t("Join the festival crowd, same as every year.", "ไปปะปนในงานเทศกาลเหมือนทุกปี") },
    { type: "CDSN", text: t("Slip into a new café with a good playlist.", "แวบเข้าคาเฟ่ใหม่ที่เพลงดี") } ] },
  { id: "visit", prompt: t("Friends are visiting for the weekend.", "เพื่อนมาเยี่ยมสุดสัปดาห์นี้"), answers: [
    { type: "BDSH", text: t("A hidden stall and one big shared feast.", "ร้านลับ แล้วกินมื้อใหญ่ด้วยกัน") },
    { type: "CFMN", text: t("Our regular morning workout, then breakfast.", "ออกกำลังกายเช้าแบบประจำ แล้วกินข้าวเช้า") },
    { type: "BFSN", text: t("Everyone at our usual spot, new faces welcome.", "ทุกคนที่ร้านประจำของเรา ใครมาใหม่ก็ยินดี") },
    { type: "CDMH", text: t("Quiet temple lanes at dawn.", "เดินตรอกวัดเงียบ ๆ ตอนรุ่งเช้า") } ] },
  { id: "rain", prompt: t("A rainy Friday evening.", "เย็นวันศุกร์ฝนตก"), answers: [
    { type: "BFMN", text: t("Book a court, call the team, play anyway.", "จองสนาม ชวนทีม เล่นกันแม้ฝนตก") },
    { type: "CDSH", text: t("Duck into an old shop and chat with the owner.", "หลบเข้าร้านเก่า แล้วคุยกับเจ้าของ") },
    { type: "BFSH", text: t("Squeeze into the big table at the usual night market.", "เบียดนั่งโต๊ะใหญ่ที่ตลาดกลางคืนประจำ") },
    { type: "CDMN", text: t("Walk the covered lanes and find one more corner.", "เดินตามทางมีหลังคา แล้วหามุมใหม่อีกหนึ่งมุม") } ] },
  { id: "newhood", prompt: t("Your day off, in a neighbourhood you don't know.", "วันหยุดของคุณ ในย่านที่ไม่คุ้น"), answers: [
    { type: "BFMH", text: t("Go with the crowd to the local festival stalls.", "ไปกับฝูงชนที่แผงงานเทศกาลของย่าน") },
    { type: "CDSN", text: t("Find the new gallery café and sit with a playlist.", "หาคาเฟ่แกลเลอรีเปิดใหม่ แล้วนั่งฟังเพลง") },
    { type: "BDMN", text: t("Cycle every street I haven't seen.", "ปั่นจักรยานทุกถนนที่ยังไม่เคยเห็น") },
    { type: "CFSH", text: t("Find the one shop I'd make mine.", "หาร้านสักร้านที่จะเป็นร้านของฉัน") } ] },
  { id: "date", prompt: t("You're planning a first date.", "คุณกำลังวางแผนเดตแรก"), answers: [
    { type: "BFSN", text: t("A lively spot I know, friends nearby, easy to leave.", "ที่คึกคักที่รู้จัก มีเพื่อนอยู่ไม่ไกล ไปกลับง่าย") },
    { type: "CDMH", text: t("A quiet morning walk around a temple.", "เดินเล่นรอบวัดเงียบ ๆ ตอนเช้า") },
    { type: "BDMH", text: t("An old-town adventure with a map and no plan.", "ผจญภัยเมืองเก่า มีแผนที่ ไม่มีแผน") },
    { type: "CFSN", text: t("My favourite café, with a book to share.", "คาเฟ่โปรดของฉัน พร้อมหนังสือให้แบ่งกันอ่าน") } ] },
  { id: "evening", prompt: t("An evening in the city, no plans.", "ค่ำนี้ในเมือง ไม่มีแผน"), answers: [
    { type: "BFSH", text: t("The night market, the usual stall, a big table.", "ตลาดกลางคืน ร้านประจำ โต๊ะใหญ่") },
    { type: "CDMN", text: t("A long wander, finding one more corner.", "เดินเล่นยาว ๆ หามุมใหม่อีกหนึ่งมุม") },
    { type: "BDSN", text: t("A pop-up opening with new people.", "งานป๊อปอัปเปิดใหม่ กับผู้คนใหม่ ๆ") },
    { type: "CFMH", text: t("The park at dusk, the usual loop.", "สวนตอนพลบค่ำ รอบประจำ") } ] },
  { id: "colleague", prompt: t("A colleague just moved to Bangkok. Show them around.", "เพื่อนร่วมงานเพิ่งย้ายมากรุงเทพฯ พาเขาเที่ยว"), answers: [
    { type: "BDMN", text: t("Start somewhere new and let the day lead.", "เริ่มจากที่ใหม่ แล้วปล่อยให้วันนำทาง") },
    { type: "CFSH", text: t("Take them to my neighbourhood shops and introduce everyone.", "พาไปร้านในย่านของฉัน แล้วแนะนำให้รู้จักทุกคน") },
    { type: "BFMN", text: t("Bring the team for a game, then dinner.", "ชวนทีมมาเล่นเกม แล้วกินข้าวเย็นด้วยกัน") },
    { type: "CDSH", text: t("Tell them the story behind each old building.", "เล่าเรื่องของตึกเก่าแต่ละหลังให้ฟัง") } ] },
  { id: "weekend", prompt: t("A long weekend with friends.", "สุดสัปดาห์ยาวกับเพื่อน"), answers: [
    { type: "BDSN", text: t("Try the newest place on everyone's list.", "ลองที่ใหม่ที่สุดในลิสต์ของทุกคน") },
    { type: "CFMH", text: t("Our usual temple fair and park stroll.", "งานวัดประจำ แล้วเดินเล่นในสวน") },
    { type: "BFSN", text: t("Host dinner for the whole group at our spot.", "เลี้ยงมื้อค่ำทั้งกลุ่มที่ร้านของเรา") },
    { type: "CDMH", text: t("A dawn temple walk and a slow, quiet breakfast.", "เดินวัดตอนเช้ามืด แล้วกินข้าวเช้าช้า ๆ เงียบ ๆ") } ] },
];
export const ROUGH_START = 10;
export const NONE = -1;

// ---- scoring, copied from the blueprint (sections 1.4 and 1.5) ----
const AXES = [{ plus: "B", minus: "C" }, { plus: "D", minus: "F" }, { plus: "M", minus: "S" }, { plus: "N", minus: "H" }];
const Z = 1.96, VAR_FLOOR = 0.04, AFFINITY_WEIGHT = 0.4;
const marginOf = (p: number, n: number) => (n === 0 ? 1 : 2 * Z * Math.sqrt(Math.max(p * (1 - p), VAR_FLOOR) / n));
export const strengthOf = (x: number) => (Math.abs(x) >= 0.6 ? "strong" : Math.abs(x) >= 0.25 ? "leans" : "balanced");
export const ALL_CODES = Object.keys(BTYPES);

export type Result = { vector: number[]; margin: number[]; unsure: number[]; picks: number; top: Code; range: Code[]; blend: Code[]; rough: boolean };

/** picks: for each scenario, the chosen answer index or NONE. "None of these are me" counts as answered but casts no vote. */
export function scoreQuiz(picks: number[], order: number[] = picks.map((_, i) => i)): Result {
  const plus = [0, 0, 0, 0], n = [0, 0, 0, 0];
  const last: number[][] = [[], [], [], []];
  const offered: Record<string, number> = {}, picked: Record<string, number> = {};
  let real = 0;
  picks.forEach((pick, qi) => {
    const q = SCENARIOS[order[qi] ?? qi];
    if (!q || pick === NONE || pick == null || !q.answers[pick]) return;
    real++;
    for (const a of q.answers) offered[a.type] = (offered[a.type] ?? 0) + 1;
    const code = q.answers[pick].type;
    picked[code] = (picked[code] ?? 0) + 1;
    AXES.forEach((ax, i) => { n[i]++; const pole = code[i] === ax.plus ? 1 : -1; if (pole === 1) plus[i]++; last[i].push(pole); });
  });
  const vector: number[] = [], margin: number[] = [], unsure: number[] = [];
  AXES.forEach((_, i) => {
    const p = n[i] === 0 ? 0.5 : plus[i] / n[i];
    const recent = last[i][last[i].length - 1 - i] ?? last[i][last[i].length - 1] ?? 0;
    vector[i] = 2 * p - 1 + 0 || recent * 1e-9; // an exact tie leans, by a hair, toward a recent pick
    margin[i] = Math.min(1, marginOf(p, n[i]));
    if (!(Math.abs(vector[i]) > margin[i])) unsure.push(i);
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
  const top = ranked.find((r) => AXES.every((ax, i) => vector[i] === 0 || (r.code[i] === (vector[i] > 0 ? ax.plus : ax.minus))))?.code ?? signCode;
  const flip = (code: Code, i: number) => code.split("").map((ch, j) => (j === i ? (ch === AXES[i].plus ? AXES[i].minus : AXES[i].plus) : ch)).join("");
  const blend = [top, ...ranked.filter((r) => r.code !== top).slice(0, 2).map((r) => r.code)];
  const range = unsure.length === 0 ? [top] : unsure.length === 1 ? [top, flip(top, unsure[0])] : blend;
  return { vector, margin, unsure, picks: real, top, range, blend, rough: real < ROUGH_START };
}
export const typeName = (code: Code, lang: Lang) => (BTYPES[code] ? (lang === "th" ? BTYPES[code].nameTh : BTYPES[code].nameEn) : code);

/** A tiny seeded random, so a quiz attempt keeps its order while you take it but every attempt is different. */
const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
/** The scenario order and each scenario's answer order for one attempt. The answer to each scenario is kept by its original index, so scoring never depends on position. */
export function attempt(takes: number) {
  const r = rng(takes * 7919 + 101);
  const shuffle = <T,>(xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const order = shuffle(SCENARIOS.map((_, i) => i));
  const answers: Record<number, number[]> = {};
  for (const i of order) answers[i] = shuffle([0, 1, 2, 3]);
  return { order, answers };
}
