import type { Lang } from "@/i18n";

export type L = { en: string; th: string };
const l = (en: string, th: string): L => ({ en, th });
export type Opt = { k: string } & L;
const o = (k: string, en: string, th: string): Opt => ({ k, en, th });

/** Prompt bank, from the Jurrgun profile spec. Kinds: text, slider, scale, choice, multi, rank. */
export type Prompt =
  | { id: string; kind: "text"; q: L }
  | { id: string; kind: "slider"; q: L; min: number; max: number; ends: [L, L] }
  | { id: string; kind: "scale"; q: L; ends: [L, L] }
  | { id: string; kind: "choice"; q: L; opts: Opt[] }
  | { id: string; kind: "multi"; q: L; opts: Opt[]; max: number }
  | { id: string; kind: "rank"; q: L; opts: Opt[] };

export const BANK: Prompt[] = [
  { id: "sunday", kind: "text", q: l("A perfect Sunday", "วันอาทิตย์ที่ดีที่สุด") }, { id: "looking", kind: "text", q: l("I'm looking for", "ฉันกำลังมองหา") },
  { id: "ask", kind: "text", q: l("Ask me about", "ถามฉันเรื่อง") }, { id: "hill", kind: "text", q: l("I'll happily argue about", "ฉันพร้อมเถียงเรื่อง") },
  { id: "place", kind: "text", q: l("You'll find me at", "เจอฉันได้ที่") }, { id: "small", kind: "text", q: l("A small thing I love", "เรื่องเล็ก ๆ ที่ฉันรัก") },
  { id: "learn", kind: "text", q: l("Lately I've been learning", "ช่วงนี้ฉันกำลังหัด") }, { id: "first", kind: "text", q: l("My ideal first hour", "ชั่วโมงแรกในอุดมคติของฉัน") },
  { id: "small_thing", kind: "text", q: l("A small thing that makes my week", "เรื่องเล็ก ๆ ที่ทำให้สัปดาห์ของฉันดีขึ้น") },
  { id: "weirdly_good", kind: "text", q: l("I'm weirdly good at", "เรื่องที่ฉันเก่งแบบแปลก ๆ") }, { id: "hidden_gem", kind: "text", q: l("A hidden gem that deserves more love", "ร้านลับที่อยากให้คนรู้จักมากกว่านี้") },
  { id: "rainy_day", kind: "text", q: l("On a rainy Bangkok day I…", "วันฝนตกในกรุงเทพฯ ฉันจะ…") }, { id: "story_in_six", kind: "text", q: l("My story in six words", "เล่าเรื่องตัวเองใน 6 คำ") },
  { id: "spice", kind: "slider", q: l("Spice tolerance", "ระดับความเผ็ดที่ไหว"), min: 0, max: 10, ends: [l("No chilli", "ไม่เผ็ดเลย"), l("Ten chillies", "พริก 10 เม็ด")] },
  { id: "early_late", kind: "slider", q: l("Morning person or night owl", "สายเช้าหรือสายดึก"), min: 0, max: 10, ends: [l("Sunrise", "คนตื่นเช้า"), l("Night owl", "นกฮูก")] },
  { id: "plan_spont", kind: "slider", q: l("Planner or spontaneous", "วางแผนหรือแล้วแต่ดวง"), min: 0, max: 10, ends: [l("Every minute planned", "วางแผนทุกนาที"), l("Let's just go", "ไปเลย")] },
  { id: "walk_km", kind: "slider", q: l("How far I'll walk before a sit-down (km)", "เดินได้กี่กิโลก่อนขอนั่งพัก"), min: 0, max: 15, ends: [l("Seat please", "ขอนั่งเลย"), l("All day", "เดินได้ทั้งวัน")] },
  { id: "coffee_cups", kind: "slider", q: l("Coffees a day", "กาแฟวันละกี่แก้ว"), min: 0, max: 6, ends: [l("None", "ไม่ดื่มเลย"), l("Refill please", "เติมไม่หยุด")] },
  { id: "aircon", kind: "slider", q: l("My ideal aircon temperature (°C)", "อุณหภูมิแอร์ที่ใช่"), min: 18, max: 30, ends: [l("Arctic", "ขั้วโลก"), l("Fan is fine", "พัดลมพอ")] },
  { id: "chatty_scale", kind: "scale", q: l("In a new group I talk", "เจอคนกลุ่มใหม่ ฉันพูดเยอะแค่ไหน"), ends: [l("Mostly listen", "ฟังมากกว่า"), l("Start the topic", "เปิดประเด็นเอง")] },
  { id: "adventure_food", kind: "scale", q: l("How adventurous I am with food", "กล้าลองอาหารแปลกใหม่แค่ไหน"), ends: [l("My usual, thanks", "ของเดิมดีแล้ว"), l("Try everything", "ลองหมด")] },
  { id: "deep_talk", kind: "scale", q: l("How much I like deep talks", "ชอบคุยเรื่องลึก ๆ แค่ไหน"), ends: [l("Keep it light", "เรื่องเบา ๆ ดีกว่า"), l("Until 2am", "คุยถึงตีสอง")] },
  { id: "karaoke_brave", kind: "scale", q: l("Karaoke courage", "ความกล้าร้องคาราโอเกะ"), ends: [l("Audience only", "ขอเป็นผู้ฟัง"), l("Hand me the mic", "ขอไมค์")] },
  { id: "reply_speed", kind: "scale", q: l("How fast I reply", "ตอบแชตเร็วแค่ไหน"), ends: [l("Next day", "วันถัดไป"), l("Instantly", "ทันที")] },
  { id: "date_pace", kind: "scale", q: l("My pace", "จังหวะที่ชอบ"), ends: [l("Slow and steady", "ค่อยเป็นค่อยไป"), l("I know quickly", "รู้ใจเร็ว")] },
  { id: "mango_sticky", kind: "choice", q: l("Mango sticky rice or bingsu", "ข้าวเหนียวมะม่วง หรือ บิงซู"), opts: [o("mango", "Mango sticky rice", "ข้าวเหนียวมะม่วง"), o("bingsu", "Bingsu", "บิงซู")] },
  { id: "bts_boat", kind: "choice", q: l("Skytrain or river boat", "รถไฟฟ้า หรือ เรือ"), opts: [o("bts", "Skytrain", "รถไฟฟ้า"), o("boat", "River boat", "เรือ"), o("moto", "Motorbike taxi", "วินมอเตอร์ไซค์")] },
  { id: "sunrise_sunset", kind: "choice", q: l("Sunrise or sunset", "พระอาทิตย์ขึ้น หรือ ตก"), opts: [o("sunrise", "Sunrise", "พระอาทิตย์ขึ้น"), o("sunset", "Sunset", "พระอาทิตย์ตก")] },
  { id: "mall_market", kind: "choice", q: l("Mall or market", "ห้าง หรือ ตลาดนัด"), opts: [o("mall", "Air-conditioned mall", "ห้างแอร์เย็น"), o("market", "Open-air market", "ตลาดนัด")] },
  { id: "cat_dog", kind: "choice", q: l("Team cat or team dog", "ทีมแมว หรือ ทีมหมา"), opts: [o("cat", "Team cat", "ทีมแมว"), o("dog", "Team dog", "ทีมหมา"), o("both", "Love them all", "รักหมด")] },
  { id: "call_text", kind: "choice", q: l("Call or text", "โทร หรือ พิมพ์"), opts: [o("call", "Call me", "โทรเลย"), o("text", "Text me", "พิมพ์ดีกว่า"), o("voice", "Voice note", "ส่งวอยซ์")] },
  { id: "rain_plan", kind: "choice", q: l("Heavy rain before plans", "ฝนตกหนักตอนนัด"), opts: [o("go", "Go anyway", "ไปต่อ เปียกก็ช่าง"), o("in", "Move it indoors", "ย้ายเข้าร่ม"), o("later", "Reschedule", "เลื่อนนัด")] },
  { id: "meet_where", kind: "choice", q: l("Best first meetup spot", "เจอกันครั้งแรกที่ไหนดี"), opts: [o("cafe", "A café", "คาเฟ่"), o("park", "A park", "สวน"), o("act", "An activity", "ทำกิจกรรม"), o("walk", "A food walk", "เดินกิน")] },
  { id: "date_view", kind: "choice", q: l("Rooftop dinner or riverside?", "ดินเนอร์บนรูฟท็อป หรือริมแม่น้ำ?"), opts: [o("roof", "Rooftop", "รูฟท็อป"), o("river", "Riverside", "ริมแม่น้ำ"), o("street", "Street food wins", "ข้างทางอร่อยกว่า")] },
  { id: "perfect_weekend", kind: "multi", max: 3, q: l("My perfect weekend has", "สุดสัปดาห์ในฝัน"), opts: [o("m", "A market", "ตลาดนัด"), o("b", "Brunch", "บรันช์"), o("mu", "A museum", "พิพิธภัณฑ์"), o("p", "A park", "สวนสาธารณะ"), o("n", "A nap", "งีบกลางวัน"), o("l", "Live music", "ดนตรีสด"), o("c", "Cooking", "ทำอาหาร"), o("f", "Friends", "เจอเพื่อน")] },
  { id: "friend_qualities", kind: "multi", max: 3, q: l("What I bring as a friend", "ถ้าเป็นเพื่อนกัน ฉันมี…"), opts: [o("e", "A good ear", "รับฟัง"), o("f", "Food recommendations", "ร้านอร่อย"), o("p", "Plans", "ชวนเที่ยว"), o("l", "Laughs", "เสียงหัวเราะ"), o("h", "Honesty", "ความจริงใจ"), o("c", "Calm", "ความใจเย็น")] },
  { id: "bkk_neighbourhoods", kind: "multi", max: 3, q: l("Neighbourhoods I love wandering", "ย่านที่ชอบไปเดินเล่น"), opts: [o("y", "Yaowarat", "เยาวราช"), o("a", "Ari", "อารีย์"), o("t", "Talat Noi", "ตลาดน้อย"), o("tl", "Thong Lo", "ทองหล่อ"), o("b", "Banglamphu", "บางลำพู"), o("k", "Bang Krachao", "บางกระเจ้า"), o("c", "Chatuchak", "จตุจักร"), o("th", "Thonburi", "ฝั่งธนฯ")] },
  { id: "feel_at_home", kind: "multi", max: 3, q: l("What makes a place feel like home", "สิ่งที่ทำให้รู้สึกเหมือนอยู่บ้าน"), opts: [o("s", "Food smells", "กลิ่นอาหาร"), o("p", "Plants", "ต้นไม้"), o("m", "Music", "เพลง"), o("h", "People saying hi", "คนทักทาย"), o("q", "Quiet", "ความเงียบ"), o("l", "Sunlight", "แสงแดด")] },
  { id: "rank_bkk_food", kind: "rank", q: l("Rank these Bangkok bites", "เรียงอาหารกรุงเทพฯ ที่ชอบ"), opts: [o("k", "Pad kra pao", "ผัดกะเพรา"), o("m", "Khao man gai", "ข้าวมันไก่"), o("b", "Boat noodles", "ก๋วยเตี๋ยวเรือ"), o("p", "Moo ping", "หมูปิ้ง")] },
  { id: "rank_weekend", kind: "rank", q: l("Rank your Saturday", "เรียงสิ่งที่อยากทำวันเสาร์"), opts: [o("s", "Sleep in", "นอนตื่นสาย"), o("e", "Explore somewhere", "ออกสำรวจ"), o("f", "See friends", "เจอเพื่อน"), o("h", "A hobby", "ทำงานอดิเรก")] },
];
export const bankById = new Map(BANK.map((p) => [p.id, p]));
export const TEXT_IDS = BANK.filter((p) => p.kind === "text").map((p) => p.id);

/** The "How I connect / My Bangkok / Out and about" option lists from the spec (labels only, no icons). */
export const COMM: Opt[] = [o("texter", "Texter", "สายพิมพ์"), o("voice", "Voice-noter", "สายวอยซ์"), o("caller", "Caller", "สายโทร"), o("meme", "Meme sender", "สายส่งมีม"), o("planner", "In-person planner", "สายนัดเจอ"), o("slow", "Slow but sure replier", "ตอบช้าแต่ตอบแน่"), o("long", "Long-message writer", "สายข้อความยาว"), o("meet", "Let's just meet", "เจอกันเลยดีกว่า")];
export const ENERGY: Opt[] = [o("chill", "Chill", "ชิล ๆ"), o("curious", "Curious", "ช่างสงสัย"), o("chatty", "Chatty", "ช่างคุย"), o("listener", "Good listener", "นักฟังที่ดี"), o("playful", "Playful", "ขี้เล่น"), o("warm", "Warms up slowly", "อุ่นเครื่องช้าหน่อย")];
export const STORY: Opt[] = [o("local", "Born and raised in Bangkok", "คนกรุงเทพฯ โดยกำเนิด"), o("province", "Moved here from another province", "ย้ายมาจากต่างจังหวัด"), o("returnee", "Thai, back from abroad", "คนไทยกลับจากต่างประเทศ"), o("expat", "Expat living in Bangkok", "ชาวต่างชาติที่อยู่กรุงเทพฯ")];
export const BKKTIME: Opt[] = [o("a", "Under 6 months", "ไม่ถึง 6 เดือน"), o("b", "1 to 3 years", "1 ถึง 3 ปี"), o("c", "3 to 10 years", "3 ถึง 10 ปี"), o("d", "Over 10 years", "มากกว่า 10 ปี"), o("e", "All my life", "ทั้งชีวิต")];
export const BILL: Opt[] = [o("split", "Split it evenly", "หารเท่ากัน"), o("own", "Pay for what I order", "ใครสั่งอะไรจ่ายอันนั้น"), o("turns", "Take turns treating", "ผลัดกันเลี้ยง"), o("flex", "Easy either way", "ได้หมด")];
export const PUNCTUAL: Opt[] = [o("early", "Usually early", "ไปถึงก่อนเวลา"), o("on", "Right on time", "ตรงเวลาเป๊ะ"), o("late", "A bit late, but I always text", "สายนิดหน่อย แต่ทักบอกเสมอ")];
export const TRAVEL: Opt[] = [o("rail", "BTS / MRT", "BTS / MRT"), o("bus", "Bus", "รถเมล์"), o("boat", "Boat", "เรือ"), o("moto", "Motorbike taxi", "วินมอเตอร์ไซค์"), o("walk", "Walk or cycle", "เดินหรือปั่นจักรยาน")];
export const optText = (x: L, lang: Lang) => (lang === "th" ? x.th : x.en);
