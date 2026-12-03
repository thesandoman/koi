import type { Kind, Place } from "@/data";
import { placeKey } from "@/data";
import type { Lang } from "@/i18n";

/** First-date ideas: real, public Bangkok places that are easy to leave. From Koi's hand-checked list (recheck opening hours before launch). */
export type Idea = Place & { whenEn: string; whenTh: string };
const I = (nameEn: string, nameTh: string, kind: Kind, lat: number, lng: number, whenEn: string, whenTh: string): Idea => ({ key: placeKey(nameEn, lat, lng), nameEn, nameTh, kind, lat, lng, whenEn, whenTh });

export const IDEAS: Idea[] = [
  I("Lumphini Park", "สวนลุมพินี", "walk", 13.7314, 100.5418, "Late afternoon, as the heat breaks. Do one slow lap of the lake, then sit by the water and watch the monitor lizards mind their own business.", "บ่ายแก่ ๆ ตอนแดดเริ่มอ่อน เดินรอบบึงช้า ๆ สักรอบ แล้วนั่งริมน้ำดูตัวเงินตัวทองเดินผ่านไปแบบไม่แยแสใคร"),
  I("Benjakitti Forest Park", "สวนป่าเบญจกิติ", "walk", 13.7236, 100.5575, "Around 5 pm. The raised walkway is long enough to talk properly and green enough to forget the traffic for an hour.", "ราว ๆ ห้าโมงเย็น ทางเดินลอยฟ้ายาวพอให้คุยกันได้เต็มที่ และเขียวพอให้ลืมรถติดไปได้สักชั่วโมง"),
  I("Bangkok Art and Culture Centre (BACC)", "หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร (BACC)", "museum", 13.7467, 100.5303, "An afternoon, Tuesday to Sunday. Free, cool, and every floor gives you something to react to. If it goes well, find a coffee nearby after.", "ช่วงบ่าย วันอังคารถึงอาทิตย์ เข้าฟรี เย็นสบาย และทุกชั้นมีงานให้ชวนกันคุยต่อ ถ้าคุยกันถูกคอ ค่อยหากาแฟแถวนั้นนั่งต่อ"),
  I("Museum Siam", "มิวเซียมสยาม", "museum", 13.744, 100.4987, "A late morning, not Monday. A museum you're meant to touch and play with, so laughing together comes easily. The river is a short walk away after.", "ช่วงสาย ๆ (ปิดวันจันทร์) พิพิธภัณฑ์ที่ให้ลองจับลองเล่น หัวเราะด้วยกันได้ง่าย ออกมาแล้วเดินต่อไปริมน้ำได้ ไม่ไกล"),
  I("Talat Noi", "ตลาดน้อย", "coffee", 13.7336, 100.5124, "A weekend morning, after 10. Old shophouses, painted walls and riverside cafés hidden down the lanes. Get a little lost on purpose.", "สายวันหยุด หลังสิบโมง ตึกแถวเก่า ภาพวาดบนกำแพง และคาเฟ่ริมน้ำที่ซ่อนอยู่ตามซอย ลองตั้งใจหลงทางด้วยกันดูสักหน่อย"),
  I("Yaowarat Road", "ถนนเยาวราช", "streetfood", 13.74, 100.51, "After dark (some stalls rest on Mondays). Share three small dishes from three stalls instead of one big meal. Walking between them does half the talking for you.", "หลังฟ้ามืด (บางร้านหยุดวันจันทร์) ตระเวนกินสามร้าน ร้านละจานเล็ก ๆ แทนมื้อใหญ่มื้อเดียว เดินจากร้านไปร้าน เดี๋ยวเรื่องคุยก็มาเอง"),
  I("Wang Lang Market", "ตลาดวังหลัง", "streetfood", 13.7575, 100.4855, "Lunchtime on a weekday. Take the cross-river ferry from Tha Chang, snack your way through the market, and ferry back. The boat ride is half the date.", "มื้อกลางวันวันธรรมดา นั่งเรือข้ามฟากจากท่าช้าง เดินกินไปเรื่อย ๆ ในตลาด แล้วนั่งเรือกลับ แค่นั่งเรือก็สนุกไปครึ่งเดตแล้ว"),
  I("Pak Khlong Talat flower market", "ปากคลองตลาด", "market", 13.7415, 100.4975, "Late evening. The flower market is busiest at night: bright, fragrant, and nobody minds if you only look. One small bunch is plenty.", "ค่ำ ๆ ตลาดดอกไม้คึกคักที่สุดตอนกลางคืน สีสด กลิ่นหอม เดินดูเฉย ๆ ก็ไม่มีใครว่า ซื้อดอกไม้กำเล็ก ๆ สักกำก็พอ"),
  I("Chao Phraya Express Boat from Sathorn pier", "เรือด่วนเจ้าพระยา จากท่าสาทร", "walk", 13.7188, 100.5143, "A weekday at golden hour (last boat around 6 pm). Ride the orange-flag boat upriver for a few stops. It's cheap and breezy, and the city looks its best from the water. At weekends the yellow flag runs instead.", "วันธรรมดา ช่วงแดดเย็นสีทอง (เรือเที่ยวสุดท้ายราวหกโมงเย็น) นั่งเรือธงส้มทวนน้ำขึ้นไปสักสองสามท่า ค่าเรือไม่แพง ลมเย็น และมองกรุงเทพฯ จากแม่น้ำสวยที่สุดแล้ว วันหยุดใช้เรือธงเหลืองแทน"),
  I("Santichaiprakan Park, Phra Athit", "สวนสันติชัยปราการ ถนนพระอาทิตย์", "walk", 13.7627, 100.4964, "Sunset. Watch the sun go down behind Rama VIII Bridge from the lawn by the old fort, then wander Phra Athit Road while it's still warm.", "ตอนพระอาทิตย์ตก นั่งดูพระอาทิตย์ตกหลังสะพานพระราม 8 จากสนามหญ้าข้างป้อมพระสุเมรุ แล้วเดินเล่นถนนพระอาทิตย์ต่อตอนอากาศยังอุ่น ๆ"),
  I("Ari", "อารีย์", "coffee", 13.7794, 100.5448, "A weekend morning. Choose one small café. If the first coffee goes well, walk to a second one. If it doesn't, the BTS is right there.", "เช้าวันหยุด เลือกคาเฟ่เล็ก ๆ สักร้าน ถ้าแก้วแรกคุยกันถูกคอ ค่อยเดินไปร้านที่สอง ถ้าไม่ปัง BTS ก็อยู่แค่นี้เอง"),
  I("Chulalongkorn University Centenary Park", "อุทยาน 100 ปี จุฬาลงกรณ์มหาวิทยาลัย", "walk", 13.737, 100.529, "Early evening. A park built to catch the rain, with a gentle green slope to climb and the city all around you at the top.", "หัวค่ำ สวนที่ออกแบบมาให้รับน้ำฝน มีเนินหญ้าเขียว ๆ ให้เดินขึ้นไป ถึงข้างบนแล้วเห็นเมืองรอบตัว"),
  I("Galleries along Charoen Krung", "แกลเลอรีย่านเจริญกรุง", "museum", 13.723, 100.513, "Late afternoon, not Monday. Small galleries along the old road, most of them free. Let whoever spots the strangest poster choose where you go in.", "บ่ายแก่ ๆ (หลายที่ปิดวันจันทร์) แกลเลอรีเล็ก ๆ ตลอดถนนเก่า ส่วนใหญ่เข้าฟรี ใครเจอโปสเตอร์ที่แปลกที่สุด คนนั้นได้เลือกว่าจะเข้าแกลเลอรีไหน"),
  I("Bikes in Rot Fai Park", "ปั่นจักรยานในสวนรถไฟ", "walk", 13.8027, 100.5535, "Early morning. Rent bikes and ride the shady paths before the sun gets serious. It's easy to talk side by side.", "เช้าตรู่ เช่าจักรยานปั่นไปตามทางร่ม ๆ ก่อนแดดเริ่มแรง ปั่นเคียงกันไปคุยกันไปได้สบาย"),
  I("Nang Loeng Market", "ตลาดนางเลิ้ง", "streetfood", 13.7625, 100.5105, "Lunch, before 1 pm. One of the city's oldest markets, still full of old-style sweets. Go hungry and let the vendors choose for you.", "มื้อกลางวัน ก่อนบ่ายโมง ตลาดเก่าแก่ที่สุดแห่งหนึ่งของเมือง ยังมีขนมแบบโบราณให้เลือกเพียบ ไปตอนหิว ๆ แล้วให้ร้านช่วยเลือกให้"),
  I("Chatuchak Weekend Market", "ตลาดนัดจตุจักร", "market", 13.7999, 100.55, "A Saturday morning. Set a small budget each, split up for twenty minutes, and come back with one silly gift for each other.", "เช้าวันเสาร์ ตั้งงบคนละนิด แยกกันไปเดินยี่สิบนาที แล้วกลับมาพร้อมของขวัญขำ ๆ ให้กันคนละชิ้น"),
  I("Wat Arun riverside", "ริมน้ำวัดอรุณ", "walk", 13.7437, 100.4889, "Around 8 am, as it opens. Go early, while it's still quiet. The temple glows while the light is low, and the riverside is calmer before the day gets going.", "ราวแปดโมงเช้า ตอนวัดเพิ่งเปิด ไปแต่เช้าตอนยังเงียบ ๆ วัดจะดูเป็นประกายตอนแดดยังอ่อน และริมน้ำยังสงบก่อนคนจะเริ่มเยอะ"),
];
export const ideaWhen = (i: Idea, lang: Lang) => (lang === "th" ? i.whenTh : i.whenEn);

const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
/**
 * Three ideas at a time, up to nine a day, never with a counter. Ranked by the kinds of place the person already pinned,
 * but the reason is never shown, every set has one idea that isn't from preferences, and the order is shuffled,
 * so nobody can work out the other person's private answers.
 */
export function ideaSet(pinKinds: string[], set: number, day: number, planId: string): Idea[] | null {
  if (set >= 3) return null;
  const r = seeded(day * 131 + planId.length * 17 + planId.charCodeAt(planId.length - 1) + set * 7919);
  const liked = IDEAS.filter((i) => pinKinds.includes(i.kind));
  const other = IDEAS.filter((i) => !pinKinds.includes(i.kind));
  const pool = (xs: Idea[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const L = pool(liked), O = pool(other);
  const take = [...L.slice(set * 2, set * 2 + 2), O[set % Math.max(1, O.length)]].filter(Boolean) as Idea[];
  while (take.length < 3) { const x = pool(IDEAS).find((i) => !take.includes(i)); if (!x) break; take.push(x); }
  return pool(take).slice(0, 3);
}

export const SAFETY_TIPS: { en: string; th: string }[] = [
  { en: "Meet somewhere public and busy", th: "นัดในที่สาธารณะที่มีคนพลุกพล่าน" }, { en: "Get there and home on your own", th: "เดินทางไปและกลับเอง" },
  { en: "Share your plan with someone you trust", th: "แชร์แผนให้คนที่ไว้ใจ" }, { en: "Video call first if you haven't met", th: "วิดีโอคอลก่อน ถ้ายังไม่เคยเจอ" },
  { en: "Keep your drink and phone with you", th: "เก็บเครื่องดื่มและโทรศัพท์ไว้กับตัว" }, { en: "Never send money or codes", th: "อย่าโอนเงินหรือบอกรหัสใด ๆ เด็ดขาด" },
  { en: "Feel off? Leave. That's always OK", th: "รู้สึกไม่ดีเมื่อไหร่ ขอตัวกลับได้เสมอ" },
];
export const OPENERS: { en: string; th: string }[] = [
  { en: "A friend visits Bangkok. Where do you take them first?", th: "ถ้ามีเพื่อนต่างถิ่นมาเที่ยว จะพาไปที่ไหนเป็นที่แรก" },
  { en: "A free Sunday morning in Bangkok. Where do you go?", th: "เช้าวันอาทิตย์ว่าง ๆ ชอบไปไหนในกรุงเทพฯ" },
  { en: "Which neighbourhood did you visit for the first time and fall for?", th: "ย่านไหนที่เพิ่งไปครั้งแรกแล้วติดใจ" },
  { en: "Your favourite way around the city: boat, train or on foot?", th: "ชอบเดินทางในเมืองแบบไหนที่สุด เรือ รถไฟฟ้า หรือเดินเอา" },
  { en: "Where's your favourite place to watch the sunset in the city?", th: "ที่ดูพระอาทิตย์ตกที่ชอบที่สุดในเมืองคือที่ไหน" },
  { en: "Which market could you wander all day?", th: "ตลาดไหนที่เดินได้ทั้งวันไม่เบื่อ" },
  { en: "Where in Bangkok have you been meaning to go for ages?", th: "ที่ไหนในกรุงเทพฯ ที่อยากไปมานานแต่ยังไม่ได้ไป" },
  { en: "Where do you walk and think, this is Bangkok?", th: "เดินเล่นแถวไหนแล้วรู้สึกว่า นี่แหละกรุงเทพฯ" },
  { en: "Where's your quiet corner of the city to recharge?", th: "มุมสงบ ๆ ในเมืองที่ไว้นั่งพักใจคือที่ไหน" },
];
export const LEAVE_REASONS: { k: string; en: string; th: string }[] = [
  { k: "made_friends", en: "I made friends, I don't need it now", th: "ได้เพื่อนแล้ว ตอนนี้ยังไม่ต้องใช้" }, { k: "found_partner", en: "I found someone", th: "เจอคนที่ใช่แล้ว" },
  { k: "too_busy", en: "Too busy right now", th: "ช่วงนี้ยุ่งเกินไป" }, { k: "nothing_near", en: "Not enough near me", th: "ใกล้บ้านมีกิจกรรมน้อย" },
  { k: "cost", en: "Too expensive", th: "ค่าใช้จ่ายสูงไป" }, { k: "didnt_click", en: "Didn't click with people", th: "ไม่ค่อยคลิกกับใคร" },
  { k: "unsafe", en: "Didn't feel safe", th: "รู้สึกไม่ปลอดภัย" }, { k: "privacy", en: "Privacy worries", th: "กังวลเรื่องความเป็นส่วนตัว" },
  { k: "too_many", en: "Too many notifications", th: "แจ้งเตือนเยอะไป" }, { k: "other", en: "Something else", th: "อื่น ๆ" },
];
