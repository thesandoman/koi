// Prototype data. The people are SAMPLE people for the on-device prototype, never real users.
import type { Venue as CoreVenue, Slot } from "@/rules/pinky-core";

export type AppVenue = CoreVenue & { nameEn: string; nameTh: string; x: number; y: number; lat: number; lng: number; precision: "exact" | "area"; featured: boolean };

// Koi picks: a hand-chosen starting set with real coordinates. They are not the limit: any public place on the map
// (park, café, museum, market, temple...) can be pinned too. x,y is only for the offline schematic fallback.
export const MAP_W = 800, MAP_H = 1100;
export const BANGKOK = { center: [100.5418, 13.7563] as [number, number], bounds: [[100.30, 13.50], [100.95, 14.05]] as [[number, number], [number, number]] };
export type Precision = "exact" | "area";
const V = (key: string, nameEn: string, nameTh: string, kind: string, area: string, outdoor: boolean, lat: number, lng: number, x: number, y: number, precision: Precision = "exact", backupKey: string | null = null): AppVenue =>
  ({ key, nameEn, nameTh, kind, area, isPublic: true, active: true, outdoor, backupKey, safe: false, lat, lng, x, y, precision, featured: true });
export const FEATURED: AppVenue[] = [
  V("rotfai", "Rot Fai Park", "สวนวชิรเบญจทัศ (สวนรถไฟ)", "walk", "chatuchak", true, 13.81182, 100.55367, 430, 70, "exact", "ortorkor"),
  V("chatuchak", "Chatuchak Weekend Market", "ตลาดนัดจตุจักร", "market", "chatuchak", true, 13.80027, 100.55112, 560, 120, "exact", "ari"),
  V("ortorkor", "Or Tor Kor Market", "ตลาด อ.ต.ก.", "market", "chatuchak", false, 13.79713, 100.54757, 680, 190),
  V("ari", "Soi Ari cafés", "คาเฟ่ซอยอารีย์", "coffee", "ari", false, 13.77971, 100.54462, 470, 260, "area"),
  V("queensirikit", "Queen Sirikit Park", "สวนสมเด็จพระนางเจ้าสิริกิติ์", "walk", "chatuchak", true, 13.8066, 100.55111, 610, 270, "exact", "ortorkor"),
  V("trainmarket", "Train Night Market Ratchada", "ตลาดรถไฟ รัชดา", "market", "sukhumvit", true, 13.76718, 100.56858, 700, 350, "exact", "thonglor"),
  V("jimthompson", "Jim Thompson House", "บ้านจิม ทอมป์สัน", "museum", "siam", false, 13.74923, 100.52828, 400, 400),
  V("bacc", "Bangkok Art and Culture Centre", "หอศิลปวัฒนธรรมกรุงเทพฯ", "museum", "siam", false, 13.74678, 100.53026, 480, 440),
  V("chulacentenary", "Chulalongkorn Centenary Park", "สวนจุฬาฯ 100 ปี", "walk", "silom", true, 13.7385, 100.5286, 540, 530, "exact", "bacc"),
  V("thonglor", "Thonglor cafés", "คาเฟ่ทองหล่อ", "coffee", "thonglor", false, 13.7242, 100.57857, 700, 480, "area"),
  V("lumphini", "Lumphini Park", "สวนลุมพินี", "walk", "silom", true, 13.7306, 100.54154, 520, 630, "exact", "bacc"),
  V("benjakitti", "Benjakitti Park", "สวนเบญจกิติ", "walk", "sukhumvit", true, 13.72922, 100.55852, 670, 670, "exact", "bacc"),
  V("phraarthit", "Phra Arthit riverside", "ริมน้ำถนนพระอาทิตย์", "walk", "old", true, 13.76283, 100.49439, 390, 600, "exact", "nationalmuseum"),
  V("nationalmuseum", "Bangkok National Museum", "พิพิธภัณฑสถานแห่งชาติ พระนคร", "museum", "old", false, 13.75818, 100.49148, 330, 670),
  V("watsaket", "Wat Saket (Golden Mount)", "วัดสระเกศ (ภูเขาทอง)", "temple", "old", true, 13.75385, 100.50669, 450, 710, "exact", "nationalmuseum"),
  V("watarun", "Wat Arun riverside", "ริมน้ำวัดอรุณ", "walk", "old", true, 13.7439, 100.48851, 210, 780, "exact", "yaowarat"),
  V("watpho", "Wat Pho", "วัดโพธิ์", "temple", "old", true, 13.74635, 100.49274, 350, 780, "exact", "nationalmuseum"),
  V("paklongtalat", "Pak Khlong Talat flower market", "ปากคลองตลาด", "market", "old", false, 13.74171, 100.49633, 410, 850),
  V("yaowarat", "Yaowarat street food", "อาหารริมทางเยาวราช", "streetfood", "yaowarat", false, 13.7444, 100.50387, 520, 890, "area"),
  V("talatnoi", "Talat Noi street art walk", "ตลาดน้อย", "walk", "yaowarat", true, 13.73345, 100.51297, 430, 960, "area", "yaowarat"),
  V("bangkrachao", "Bang Krachao green lung", "บางกระเจ้า (ปอดสีเขียว)", "walk", "silom", true, 13.69645, 100.56672, 240, 1030, "area", "bacc"),
];
/** Every place the app knows by key: the Koi picks plus any place the user pinned from the map. */
export const VENUES = FEATURED;

/** Kinds of public place Koi offers. Anything else on the map (homes, bars, hotels, offices) is never pinnable. */
export const KINDS = ["walk", "coffee", "market", "museum", "temple", "streetfood", "food", "books"] as const;
export type Kind = (typeof KINDS)[number];
export const kindLabel: Record<Kind, { en: string; th: string }> = {
  walk: { en: "Walks", th: "เดินเล่น" }, coffee: { en: "Coffee", th: "กาแฟ" }, market: { en: "Markets", th: "ตลาด" }, museum: { en: "Museums", th: "พิพิธภัณฑ์" },
  temple: { en: "Temples", th: "วัด" }, streetfood: { en: "Street food", th: "อาหารริมทาง" }, food: { en: "Dinner", th: "มื้อค่ำ" }, books: { en: "Books", th: "หนังสือ" },
};
/** Map a map-data class (OpenMapTiles `class`/`subclass`, or a Mapbox `maki` icon) to a Koi kind, or null when it isn't an allowed public place. */
export function kindFromPoi(cls: string | undefined, sub?: string | undefined): Kind | null {
  const c = (cls ?? "").toLowerCase(), u = (sub ?? "").toLowerCase();
  if (["park", "garden", "playground", "zoo", "aquarium", "viewpoint", "pier", "nature_reserve"].includes(c) || ["park", "garden", "viewpoint", "zoo", "aquarium", "pier"].includes(u)) return "walk";
  if (["cafe", "coffee"].includes(c) || ["cafe", "coffee_shop"].includes(u)) return "coffee";
  if (["marketplace", "market"].includes(c) || ["marketplace", "market"].includes(u)) return "market";
  if (["museum", "art-gallery", "gallery", "arts_centre"].includes(c) || ["museum", "gallery", "arts_centre", "art-gallery"].includes(u)) return "museum";
  if (["place_of_worship", "place-of-worship", "temple", "religious-buddhist"].includes(c) || ["buddhist", "temple", "place_of_worship"].includes(u)) return "temple";
  if (["fast_food", "food_court"].includes(c) || ["food_court", "street_food"].includes(u)) return "streetfood";
  if (["restaurant"].includes(c) || ["restaurant"].includes(u)) return "food";
  if (["library", "bookstore", "books"].includes(c) || ["library", "books", "bookshop"].includes(u)) return "books";
  return null; // bars, hotels, homes, offices, hospitals and the rest are deliberately not offered
}
export const KIND_OUTDOOR: Record<Kind, boolean> = { walk: true, coffee: false, market: true, museum: false, temple: true, streetfood: true, food: false, books: false };

/** A place from the map's own data that the user chose. It is registered here so pins, plans and chats can find it by key. */
export type Place = { key: string; nameEn: string; nameTh: string; kind: Kind; lat: number; lng: number };
export const placeKey = (name: string, lat: number, lng: number) => `p_${name.toLowerCase().replace(/[^a-z0-9ก-๙]+/g, "").slice(0, 24)}_${lat.toFixed(3)}_${lng.toFixed(3)}`;
export function registerPlace(pl: Place): AppVenue {
  const have = venueByKey.get(pl.key);
  if (have) return have;
  const v: AppVenue = { key: pl.key, nameEn: pl.nameEn, nameTh: pl.nameTh, kind: pl.kind, area: "bangkok", isPublic: true, active: true, outdoor: KIND_OUTDOOR[pl.kind], backupKey: null, safe: false, lat: pl.lat, lng: pl.lng, x: 0, y: 0, precision: "exact", featured: false };
  venueByKey.set(pl.key, v);
  return v;
}
export const venueByKey = new Map<string, AppVenue>(FEATURED.map((v) => [v.key, v]));
export const venueName = (v: AppVenue, lang: "en" | "th") => (lang === "th" ? v.nameTh : v.nameEn);

export const AREAS: { id: string; en: string; th: string }[] = [
  { id: "ari", en: "Ari", th: "อารีย์" }, { id: "siam", en: "Siam", th: "สยาม" }, { id: "sukhumvit", en: "Sukhumvit", th: "สุขุมวิท" },
  { id: "thonglor", en: "Thonglor", th: "ทองหล่อ" }, { id: "silom", en: "Silom", th: "สีลม" }, { id: "old", en: "Old Town", th: "เมืองเก่า" },
  { id: "yaowarat", en: "Yaowarat", th: "เยาวราช" }, { id: "chatuchak", en: "Chatuchak", th: "จตุจักร" },
];
export const areaName = (id: string, lang: "en" | "th") => { const a = AREAS.find((x) => x.id === id); return a ? (lang === "th" ? a.th : a.en) : id; };

// Open hours: "<weekday 0=Sun>-<part>" with parts m(09-12) a(13-17) e(18-22).
export const PARTS = ["m", "a", "e"] as const;
export type Part = (typeof PARTS)[number];
const PART_HOURS: Record<Part, [number, number]> = { m: [9, 12], a: [13, 17], e: [18, 22] };
export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export function toSlots(keys: string[]): Slot[] {
  return keys.map((k) => { const [d, p] = k.split("-"); const [s, e] = PART_HOURS[p as Part]; return { day: Number(d), startHour: s, endHour: e }; });
}

export type Gender = "woman" | "man" | "non_binary";
export type SamplePerson = {
  id: string; nameEn: string; nameTh: string; age: number; area: string; gender: Gender; openTo: Gender[];
  ageMin: number; ageMax: number; interests: string[];
  promptEn: string; promptTh: string; answerEn: string; answerTh: string;
  // Hidden from the user. Used only by the silent unlock check and the simulation.
  pins: string[]; hours: string[]; willHookBack: boolean; closeAnswer: "yes" | "no" | null;
};
const ALL: Gender[] = ["woman", "man", "non_binary"];
export const PEOPLE: SamplePerson[] = [
  { id: "mint", nameEn: "Mint", nameTh: "มิ้นท์", age: 28, area: "ari", gender: "woman", openTo: ALL, ageMin: 25, ageMax: 40, interests: ["Markets", "Slow walks", "Noodles"], promptEn: "A perfect Sunday", promptTh: "วันอาทิตย์ที่ดีที่สุด", answerEn: "Market in the morning, a long walk, noodles after.", answerTh: "ตลาดตอนเช้า เดินเล่นนาน ๆ แล้วปิดด้วยก๋วยเตี๋ยว", pins: ["lumphini", "ortorkor", "yaowarat", "bacc", "ari", "benjakitti", "chulacentenary", "rotfai"], hours: ["6-a", "6-e", "0-m", "0-a", "5-e"], willHookBack: true, closeAnswer: "yes" },
  { id: "nok", nameEn: "Nok", nameTh: "นก", age: 31, area: "thonglor", gender: "man", openTo: ["woman"], ageMin: 26, ageMax: 38, interests: ["Coffee", "Cinema", "Cycling"], promptEn: "Ask me about", promptTh: "ถามฉันเรื่อง", answerEn: "The best flat white within ten minutes of any BTS stop.", answerTh: "แฟลตไวท์ที่อร่อยที่สุดในระยะสิบนาทีจากสถานี BTS", pins: ["thonglor", "ari", "bacc", "lumphini", "chatuchak", "jimthompson"], hours: ["4-e", "5-e", "6-e"], willHookBack: false, closeAnswer: null },
  { id: "beam", nameEn: "Beam", nameTh: "บีม", age: 30, area: "silom", gender: "man", openTo: ALL, ageMin: 24, ageMax: 40, interests: ["Parks", "Street food", "Photography"], promptEn: "A perfect Sunday", promptTh: "วันอาทิตย์ที่ดีที่สุด", answerEn: "Lumphini at sunrise, then whatever smells good.", answerTh: "สวนลุมตอนเช้า แล้วเดินตามกลิ่นอาหาร", pins: ["lumphini", "yaowarat", "watarun", "ortorkor", "thonglor", "talatnoi", "watpho", "benjakitti"], hours: ["6-m", "6-a", "0-m", "3-e"], willHookBack: true, closeAnswer: "yes" },
  { id: "pim", nameEn: "Pim", nameTh: "พิม", age: 27, area: "siam", gender: "woman", openTo: ["man", "non_binary"], ageMin: 26, ageMax: 36, interests: ["Museums", "Books", "Tea"], promptEn: "I'm looking for", promptTh: "ฉันกำลังมองหา", answerEn: "Someone who'll wander a gallery with me and not check their phone.", answerTh: "คนที่เดินดูหอศิลป์กับฉันโดยไม่เช็กมือถือ", pins: ["bacc", "ari", "ortorkor", "lumphini", "thonglor", "jimthompson", "nationalmuseum"], hours: ["6-a", "6-e", "5-e", "0-a"], willHookBack: true, closeAnswer: "no" },
  { id: "ton", nameEn: "Ton", nameTh: "ต้น", age: 33, area: "old", gender: "man", openTo: ["woman", "non_binary"], ageMin: 27, ageMax: 38, interests: ["Temples", "Boats", "History"], promptEn: "Ask me about", promptTh: "ถามฉันเรื่อง", answerEn: "Why the river looks different at every hour.", answerTh: "ทำไมแม่น้ำถึงหน้าตาไม่เหมือนกันทุกชั่วโมง", pins: ["watarun", "yaowarat", "bacc", "watpho", "paklongtalat", "phraarthit"], hours: ["2-e", "3-e"], willHookBack: false, closeAnswer: null },
  { id: "fah", nameEn: "Fah", nameTh: "ฟ้า", age: 29, area: "chatuchak", gender: "woman", openTo: ["man", "woman"], ageMin: 25, ageMax: 38, interests: ["Plants", "Vintage", "Markets"], promptEn: "A perfect Sunday", promptTh: "วันอาทิตย์ที่ดีที่สุด", answerEn: "Chatuchak with an empty tote bag and no plan.", answerTh: "จตุจักรพร้อมถุงผ้าเปล่าและไม่มีแผน", pins: ["chatuchak", "ortorkor", "ari", "lumphini", "yaowarat", "rotfai", "queensirikit", "trainmarket"], hours: ["6-m", "6-a", "0-m", "5-e"], willHookBack: true, closeAnswer: null },
  { id: "ploy", nameEn: "Ploy", nameTh: "พลอย", age: 26, area: "ari", gender: "non_binary", openTo: ALL, ageMin: 24, ageMax: 35, interests: ["Music", "Coffee", "Zines"], promptEn: "I'm looking for", promptTh: "ฉันกำลังมองหา", answerEn: "A good listener and a better playlist.", answerTh: "คนฟังเก่ง กับเพลย์ลิสต์ที่เจ๋งกว่า", pins: ["ari", "thonglor", "bacc", "trainmarket", "jimthompson"], hours: ["4-e", "6-e"], willHookBack: false, closeAnswer: null },
  { id: "arm", nameEn: "Arm", nameTh: "อาร์ม", age: 35, area: "yaowarat", gender: "man", openTo: ALL, ageMin: 28, ageMax: 42, interests: ["Cooking", "Street food", "Night walks"], promptEn: "Ask me about", promptTh: "ถามฉันเรื่อง", answerEn: "The one stall on Yaowarat worth queueing for.", answerTh: "ร้านเดียวบนเยาวราชที่คุ้มกับการต่อคิว", pins: ["yaowarat", "watarun", "lumphini", "ortorkor", "bacc", "talatnoi", "paklongtalat", "watsaket"], hours: ["5-e", "6-e", "6-a"], willHookBack: true, closeAnswer: "yes" },
];
export const personById = new Map(PEOPLE.map((p) => [p.id, p]));
export const personName = (p: SamplePerson, lang: "en" | "th") => (lang === "th" ? p.nameTh : p.nameEn);

// Warm, plain, safe replies from sample people (no links, contact details or money).
export const REPLIES: { en: string; th: string }[] = [
  { en: "Hi! Glad we both picked the same kind of place.", th: "สวัสดี! ดีใจที่เราเลือกที่แนวเดียวกัน" },
  { en: "Honestly I'd rather just meet. Does the plan work for you?", th: "จริง ๆ อยากเจอกันเลยมากกว่า แผนนี้โอเคกับคุณไหม" },
  { en: "Ha, that's funny. Tell me more when we're there.", th: "ฮ่า ตลกดี ไว้เล่าต่อตอนเจอกันนะ" },
  { en: "I'm usually early, just so you know.", th: "ปกติฉันไปถึงก่อนเวลานะ บอกไว้ก่อน" },
  { en: "Sounds good to me.", th: "ฟังดีเลย" },
  { en: "See you soon!", th: "แล้วเจอกันเร็ว ๆ นี้!" },
];
