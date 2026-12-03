// The 16 Bangkok Types, borrowed from Jurrgun: playful characters on four non-political axes. They never rank or hide anyone.
export type TypeCode = string;
export const BTYPES: Record<string, { nameEn: string; nameTh: string; tagEn: string; tagTh: string }> = {
  BDMN: {"nameEn": "The Street Explorer", "nameTh": "นักลุยสายสตรีท", "tagEn": "Out the door, into the new.", "tagTh": "ออกจากบ้าน ไปหาสิ่งใหม่"},
  BDMH: {"nameEn": "The Old-Town Adventurer", "nameTh": "นักผจญภัยเมืองเก่า", "tagEn": "Every alley has a story.", "tagTh": "ทุกตรอกมีเรื่องเล่า"},
  BDSN: {"nameEn": "The Scene Seeker", "nameTh": "นักล่าซีนครีเอทีฟ", "tagEn": "If it's opening, you're there.", "tagTh": "เปิดตัวที่ไหน ไปที่นั่น"},
  BDSH: {"nameEn": "The Food Hunter", "nameTh": "นักล่าของอร่อย", "tagEn": "First to the hidden stall.", "tagTh": "ร้านลับต้องไปก่อนใคร"},
  BFMN: {"nameEn": "The Team Player", "nameTh": "สายทีมเวิร์ก", "tagEn": "Shows up, plays every round.", "tagTh": "มาทุกนัด เล่นทุกเกม"},
  BFMH: {"nameEn": "The Festival Regular", "nameTh": "ขาประจำงานเทศกาล", "tagEn": "Never misses a festival.", "tagTh": "ทุกเทศกาลต้องไป"},
  BFSN: {"nameEn": "The Party Host", "nameTh": "เจ้าภาพสายปาร์ตี้", "tagEn": "Same spot, new friends every time.", "tagTh": "ร้านเดิม เพื่อนใหม่ทุกครั้ง"},
  BFSH: {"nameEn": "The Night-Market Regular", "nameTh": "ขาประจำตลาดกลางคืน", "tagEn": "Big table, usual stall, new stories.", "tagTh": "โต๊ะใหญ่ ร้านเดิม เรื่องใหม่"},
  CDMN: {"nameEn": "The Quiet Wanderer", "nameTh": "นักเดินเงียบสายสำรวจ", "tagEn": "There's always another corner.", "tagTh": "เมืองนี้ยังมีมุมให้ค้นหา"},
  CDMH: {"nameEn": "The Temple Walker", "nameTh": "สายเดินชมวัด", "tagEn": "Quiet mornings in the old town.", "tagTh": "เช้า ๆ เงียบ ๆ ในเมืองเก่า"},
  CDSN: {"nameEn": "The Café Curator", "nameTh": "นักคัดสรรคาเฟ่", "tagEn": "New café, good playlist, window seat.", "tagTh": "คาเฟ่ใหม่ เพลงดี ที่นั่งริมหน้าต่าง"},
  CDSH: {"nameEn": "The Story Collector", "nameTh": "นักสะสมเรื่องเล่า", "tagEn": "Every shophouse remembers.", "tagTh": "ทุกตึกแถวมีความทรงจำ"},
  CFMN: {"nameEn": "The Steady Mover", "nameTh": "สายขยับสม่ำเสมอ", "tagEn": "Same place, same time, every week.", "tagTh": "ทุกสัปดาห์ ที่เดิม เวลาเดิม"},
  CFMH: {"nameEn": "The Park Regular", "nameTh": "ขาประจำสวนสาธารณะ", "tagEn": "The usual lap, familiar faces.", "tagTh": "รอบสวนเดิม คนคุ้นหน้า"},
  CFSN: {"nameEn": "The Cosy Creative", "nameTh": "สายครีเอทีฟอบอุ่น", "tagEn": "Favourite spot, good book, a few friends.", "tagTh": "ร้านโปรด หนังสือดี เพื่อนไม่กี่คน"},
  CFSH: {"nameEn": "The Neighbourhood Keeper", "nameTh": "เจ้าถิ่นประจำย่าน", "tagEn": "My neighbourhood, my shops.", "tagTh": "ย่านของฉัน ร้านของฉัน"},
};
