// Prototype copy. Thai is machine-drafted and needs a native read before launch.
export type Lang = "en" | "th";
type Dict = Record<string, string>;

const en: Dict = {
 "quiz.q": "What's your Bangkok Type?", "quiz.intro": "{n} quick Bangkok moments, about 4 minutes. Only you see your answers.", "quiz.story": "Your Bangkok story", "quiz.start.btn": "Start", "story.local": "I live here", "story.newcomer": "New to Bangkok", "story.international": "Visiting from abroad", "quiz.styleNote": "How you date. This never changes your type.", "quiz.skipStyle": "Skip these",

 "me.preview": "See how others see you", "me.previewHide": "Hide the preview",
 "places.searchShort": "Search",
 "about.show": "About {name}", "about.hide": "Hide their profile", "priv.matchesOn": "People I've hooked pinkies with can see my full profile", "priv.matchesOff": "Only my name, age and area show to people I've hooked pinkies with", "priv.matchesNote": "Only people you both hooked pinkies with. Nobody else ever sees it.",

 "ideas.hide": "Hide ideas",
 "quiz.take": "Take the Bangkok Type quiz", "quiz.retake": "Retake the quiz", "quiz.sub": "Ten moments, tap what's most you. Just for fun: it never ranks or hides anyone.", "quiz.tap": "Tap what's most you", "quiz.none": "None of these are me", "quiz.how": "How you seem to enjoy Bangkok right now", "quiz.start": "A starting point, not a label. People change; retake it any time.", "quiz.rough": "A rough start: answer all ten for a steadier read.", "quiz.close": "Close to:", "quiz.save": "Save to my profile",

 "me.restNote": "Resting: new people can't find you. Your plans and chats stay.", "intros.paused": "Your koi is resting. Wake it up in Me to meet people again.",
 "priv.h": "Your data", "priv.export": "Download my data", "priv.off": "Turn dating off", "priv.offBody": "This ends every plan and chat and withdraws every hook. It can't be undone.", "priv.offGo": "Turn off and end everything", "priv.on": "Turn dating back on",
 "ob.q.goal": "What are you hoping for?", "ob.q.kids": "How do you feel about kids?", "ob.q.pace": "How fast do you like to go?",
 "goal.long_term": "A long-term partner", "goal.marriage": "A life partner, marriage minded", "goal.see": "Open, seeing where it goes", "goal.companion": "Companionship first",
 "kids.want": "I'd like kids someday", "kids.have_more": "Have kids, open to more", "kids.have_done": "Have kids, not planning more", "kids.no": "Don't want kids", "kids.open": "Not sure yet", "kids.note": "Private. Used only to check a match silently, never shown.",
 "pace.group_first": "Meet in a group a few times first", "pace.steady": "Steady, one step at a time", "pace.soon": "Happy to meet one to one soon",
 "chat.thread_cap": "That's enough for this chat today. Pick it up tomorrow.", "chat.day_cap": "You've hit today's message limit. Time for a screen break.", "chat.plan": "You've been chatting a while. Plan a date?",
 "report.h": "Report", "report.why": "What happened?", "report.unsafe": "I feel unsafe", "report.sent": "Report received. Our team will look at it.", "report.harassment": "Harassment", "report.inappropriate_romantic": "Inappropriate romantic messages", "report.misrepresented": "Misrepresented themselves", "report.impersonation": "Impersonation", "report.spam_scam": "Spam or scam", "report.unsafe_r": "Unsafe", "report.discrimination": "Discrimination", "report.outing": "Misgendering or outing", "report.other": "Something else",
 "safe.h": "Need help now?", "safe.tourist": "Tourist police", "safe.police": "Police", "safe.medical": "Medical emergency", "safe.mind": "Mental health", "safe.social": "Social help", "safe.verify": "Check these numbers before launch.",
 "home.q": "Home safe?", "home.safe": "Yes, home safe", "home.help": "I need help", "home.thanks": "Glad you're home.",

 "ob.q.name": "What should we call you?", "ob.q.area": "Where in Bangkok do you live near?", "ob.q.birth": "What year were you born?", "ob.q.gender": "How do you describe yourself?", "ob.q.open": "Who are you open to meeting?",

 "plans.quiet": "The water is calm.", "plans.go": "Meet today's people",

 "ob.consent.tap": "Three things to know. Tap to read.", "ob.c1h": "Your pins and your hooks are private", "ob.c1b": "Your pins, free times and who you hook pinkies with stay private. Others only ever see your name, age, rough area and a few lines you wrote.", "ob.c2h": "People are never on the map", "ob.c2b": "Only public places appear. Nobody can see where you are, and your location is never sent.", "ob.c3h": "Gender and who you are open to", "ob.c3b": "These are sensitive. Koi uses them only to check a match silently, never to show or rank anyone, and you can delete them any time.",

 "ideas.h": "Ideas for where to go", "ideas.use": "Use this place", "ideas.more": "Show other ideas", "safety.h": "Before you meet", "safety.show": "Safety tips", "openers.h": "Easy ways to start", "leave.h": "Leaving Koi?", "leave.why": "Why? One tap, or skip.", "leave.go": "Leave and delete my data", "leave.skip": "Skip and delete my data",

 "intros.more": "More about {name}", "intros.less": "Show less",

 "me.another": "Another question", "me.type": "Your Bangkok Type", "me.typeSub": "Four quick picks. Just for fun: it never ranks or hides anyone.", "me.typeShown": "Shown on your profile. Tap to hide.", "me.typeHidden": "Private. Tap to show it on your profile.",

 "intros.typeNote": "A playful Bangkok Type, never a score.", "intros.another": "Show other lines",

 "intros.read": "Read what {name} wrote", "intros.counter": "{n} of {total} today", "plans.s1": "Hooked", "plans.s2": "Place", "plans.s3": "Time", "plans.s4": "Both in", "places.shelf": "Your five", "places.slot": "Empty slot",

 "me.hello": "This is you", "me.noName": "You", "me.around": "Lives around {area}", "me.ripple": "Touch the water", "me.swimming": "Your koi is swimming. People can find you.", "me.resting": "Your koi is resting. No one can find you.", "me.koiHint": "Switches whether you can be found", "me.letRest": "Let it rest", "me.wake": "Wake it up", "me.colour": "Change its colour",
  "me.lines": "In your own words", "me.p1": "A perfect Sunday", "me.p2": "I'm looking for", "me.p3": "Ask me about", "me.write": "Write a line someone could smile at", "me.places": "Where you'd take someone", "me.noPlaces": "Pin a few places and they'll appear here.", "me.changePlaces": "Change them", "me.wander": "When you wander",
  "chat.hello": "You both chose {place}. Say hello, or ask about it.", "chat.startWith": "Ask about {place}", "chat.starter": "What's your favourite thing about {place}?",
 "places.search": "Search Bangkok", "places.searchHint": "A park, café, market, museum…", "places.noResults": "Nothing public matched. Try a park, café, market, museum or temple.", "places.all": "All", "places.duels": "Play duels",
  "places.notAllowed": "Koi offers public places like parks, cafés, markets, museums and temples.", "places.wander": "Tap any park, café, market, museum or temple.", "places.area": "An area, not one exact spot", "places.likes": "A few people like this spot",
  "sheet.pin": "Pin this place", "sheet.unpin": "Unpin", "sheet.been": "I've been here", "sheet.beenOn": "Been here, {month}", "sheet.close": "Close",
  "map.privacy": "Map tiles come from {provider}, which can see your IP address and the area you view. Koi never sends your location.",
  "duels.h": "Where would you rather go?", "duels.sub": "For a first date. Only you ever see your answers.", "duels.skip": "Neither", "duels.use": "Use my top places as pins", "duels.choose": "Choose {name}", "duels.count": "{n} chosen", "duels.empty": "No places to compare yet.",
  "tab.places": "Places", "tab.intros": "Intros", "tab.plans": "Plans", "tab.me": "Me",
  "common.next": "Next", "common.back": "Back", "common.cancel": "Cancel", "common.done": "Done", "common.ok": "OK",
  "ob.h": "Pick the place first.",
  "ob.p": "Koi matches people who'd both actually go somewhere. A match arrives as a plan: a place, a time, and a kind way out.",
  "ob.sample": "This prototype uses sample people and keeps everything on your phone.",
  "ob.start": "Get started",
  "ob.consent.h": "What's private, what isn't",
  "ob.consent.p1": "Your pins, free times and who you hook stay private. Others only ever see your name, age, rough area and a prompt.",
  "ob.consent.p2": "Gender and who you're open to are sensitive. Koi uses them only to check a match silently, never to show or rank anyone, and you can delete them any time.",
  "ob.consent.agree": "I agree",
  "ob.profile.h": "About you", "ob.name": "First name", "ob.area": "Area you live near", "ob.birth": "Birth year", "ob.adult": "Koi is for people 18 and over.",
  "ob.gender": "I am", "ob.openTo": "I'm open to",
  "ob.pins.h": "Pin 3 to 5 places", "ob.pins.p": "Places you'd happily go for a first date. Only you see them until you both hook pinkies.",
  "ob.hours.h": "When are you usually free?", "ob.hours.p": "Only the one time that works for you both is ever shown.",
  "ob.finish": "Start",
  "gender.woman": "Woman", "gender.man": "Man", "gender.non_binary": "Non-binary", "open.everyone": "Everyone", "open.woman": "Women", "open.man": "Men", "open.non_binary": "Non-binary people",
  "map.h": "Places you'd go", "map.count": "{n} of 5 pinned", "map.min": "Pin at least 3 to continue.", "map.limit": "5 pins is the limit. Unpin one to swap.",
  "map.fine": "Example places for this prototype. Drag the map to explore.", "map.surprise": "Surprise me", "hold.keep": "Keep holding…", "hold.tip": "Hold it down, or tap twice", "hold.a11y": "Press and hold, or double tap, to confirm.", "hold.hook": "Hold to hook", "hold.hooked": "Hooked!", "hold.seal": "Hold to seal the plan", "hold.sealed": "Sealed!", "map.pin": "Pin {name}", "map.unpin": "Unpin {name}",
  "intros.h": "Today's introductions", "intros.sample": "Sample people for this prototype.",
  "intros.empty": "That's today's set. Come back tomorrow.", "intros.off": "Dating is off. Turn it on in Me to see introductions.",
  "intros.hook": "Hook pinkies", "intros.private": "Private. They only find out if you both do.",
  "intros.out": "Your pinky is out.", "intros.outBody": "If they hook theirs too, you'll both know. If not, they never find out.", "intros.step": "Step back", "intros.stepNote": "You can step back anytime. Nobody is told.",
  "intros.mutual": "You and {name} both hooked pinkies.", "intros.openPlan": "Open our plan",
  "intros.cap": "You have 3 plans open. Close one to hook a new pinky.", "intros.ended": "This one's closed.",
  "plans.h": "Plans", "plans.empty": "No plans yet. When you both hook pinkies, your plan appears here.", "plans.with": "Plan with {name}",
  "plan.place": "Place", "plan.time": "Time", "plan.noTime": "No shared time yet. Mark more evenings or weekends in Me.", "plan.confirm": "Confirm this plan",
  "plan.you": "You confirmed", "plan.them": "{name} confirmed", "plan.both": "Both confirmed", "plan.cleared": "The plan changed, so both confirmations were cleared.",
  "plan.safety": "First time meeting? Choose somewhere public and tell someone you trust your plan.", "plan.share": "Share your plan", "plan.choose": "Choose a place",
  "plan.shared": "You both pinned {place}.", "plan.noShared": "You didn't pin any of the same places. Choose one from the list.", "plan.late": "Late plan: choose somewhere that's open late.",
  "chat.h": "Chat", "chat.placeholder": "Message", "chat.send": "Send", "chat.limit": "Make a plan first: pick a place and a time to keep chatting.",
  "chat.more": "A few more questions", "chat.nudge.link": "Links aren't sent in Koi.", "chat.nudge.contact": "You haven't met yet, so links, numbers and handles wait. When you both want to, use Share contact.",
  "chat.nudge.money": "Koi never asks for money, and neither should anyone you've just met.", "chat.long": "Messages can be up to 500 characters.", "chat.empty": "Write a message first.",
  "ways.h": "Ways out", "ways.friends": "Back to friends (no message is sent)", "ways.kindly": "End kindly", "ways.block": "Block", "ways.report": "Report", "ways.reported": "Thanks. We've noted it.",
  "ways.blockConfirm": "Block {name}? They won't be told.", "ways.pick": "Choose a message to send",
  "end.thanks": "Thank you for the date. I hope you find the right person.", "end.friends": "I'd rather we were friends.", "end.not_ready": "I'm not ready right now. I'm sorry.",
  "close.ask": "See {name} again?", "close.yes": "Yes", "close.no": "No", "close.didnt": "We didn't meet", "close.wait": "Waiting. You'll hear within 48 hours.",
  "close.closed": "This one's closed. Thank you both for showing up.", "close.second": "You both said yes. A new plan is open.",
  "me.h": "Me", "me.dating": "Dating", "me.datingOn": "Dating is on", "me.language": "Language", "me.pins": "Your pins", "me.hours": "Free times",
  "me.demo": "Prototype tools", "me.skip": "Skip ahead 1 day", "me.skipNote": "Moves this phone's clock forward so you can see the morning-after close.",
  "me.reset": "Delete everything on this phone", "me.resetConfirm": "This removes your profile, pins, plans and chats from this phone.", "me.sample": "Sample people, saved only on this phone.",
  "n.unlock": "Something nice is waiting for you", "n.plan": "Your plan was updated", "n.msg": "New message",
  "day.m": "Morning", "day.a": "Afternoon", "day.e": "Evening",
  "wd.0": "Sun", "wd.1": "Mon", "wd.2": "Tue", "wd.3": "Wed", "wd.4": "Thu", "wd.5": "Fri", "wd.6": "Sat",
};

const th: Dict = {
 "quiz.q": "Bangkok Type ของคุณคืออะไร", "quiz.intro": "{n} สถานการณ์สั้น ๆ ในกรุงเทพฯ ใช้เวลาราว 4 นาที มีแค่คุณที่เห็นคำตอบ", "quiz.story": "เรื่องราวของคุณกับกรุงเทพฯ", "quiz.start.btn": "เริ่ม", "story.local": "ฉันอยู่ที่นี่", "story.newcomer": "เพิ่งย้ายมากรุงเทพฯ", "story.international": "มาเยือนจากต่างประเทศ", "quiz.styleNote": "สไตล์การเดตของคุณ ข้อนี้ไม่เปลี่ยนชนิดของคุณ", "quiz.skipStyle": "ข้ามข้อเหล่านี้",

 "me.preview": "ดูว่าคนอื่นเห็นคุณอย่างไร", "me.previewHide": "ซ่อนตัวอย่าง",
 "places.searchShort": "ค้นหา",
 "about.show": "เกี่ยวกับ{name}", "about.hide": "ซ่อนโปรไฟล์ของเขา", "priv.matchesOn": "คนที่เกี่ยวก้อยกับฉันดูโปรไฟล์เต็มของฉันได้", "priv.matchesOff": "คนที่เกี่ยวก้อยกับฉันเห็นแค่ชื่อ อายุ และย่าน", "priv.matchesNote": "เฉพาะคนที่เกี่ยวก้อยกันทั้งคู่ คนอื่นไม่เห็นเลย",

 "ideas.hide": "ซ่อนไอเดีย",
 "quiz.take": "ทำควิซ Bangkok Type", "quiz.retake": "ทำควิซอีกครั้ง", "quiz.sub": "สิบสถานการณ์ แตะข้อที่เป็นตัวคุณที่สุด เพื่อความสนุก ไม่มีการจัดอันดับหรือซ่อนใคร", "quiz.tap": "แตะข้อที่เป็นตัวคุณที่สุด", "quiz.none": "ไม่มีข้อไหนเป็นฉันเลย", "quiz.how": "ตอนนี้คุณดูจะชอบกรุงเทพฯ แบบนี้", "quiz.start": "จุดเริ่มต้น ไม่ใช่ป้ายติดตัว คนเปลี่ยนได้ ทำใหม่ได้ทุกเมื่อ", "quiz.rough": "เป็นแค่จุดเริ่มต้น ตอบครบสิบข้อเพื่อผลที่นิ่งขึ้น", "quiz.close": "ใกล้เคียงกับ:", "quiz.save": "บันทึกในโปรไฟล์ของฉัน",

 "me.restNote": "กำลังพัก คนใหม่หาคุณไม่เจอ แผนและแชตยังอยู่", "intros.paused": "ปลาคาร์ฟของคุณกำลังพัก ปลุกได้ในแท็บ ฉัน เพื่อกลับมาเจอคนอีกครั้ง",
 "priv.h": "ข้อมูลของคุณ", "priv.export": "ดาวน์โหลดข้อมูลของฉัน", "priv.off": "ปิดการเดต", "priv.offBody": "การปิดจะจบทุกแผนและทุกแชต และถอนการเกี่ยวก้อยทั้งหมด ย้อนกลับไม่ได้", "priv.offGo": "ปิดและจบทุกอย่าง", "priv.on": "เปิดการเดตอีกครั้ง",
 "ob.q.goal": "คุณหวังอะไรจากที่นี่", "ob.q.kids": "คุณคิดอย่างไรกับการมีลูก", "ob.q.pace": "คุณชอบไปเร็วแค่ไหน",
 "goal.long_term": "แฟนระยะยาว", "goal.marriage": "คู่ชีวิต มองไปถึงการแต่งงาน", "goal.see": "เปิดใจ ดูว่าจะไปทางไหน", "goal.companion": "อยากมีเพื่อนคู่ใจก่อน",
 "kids.want": "อยากมีลูกสักวัน", "kids.have_more": "มีลูกแล้ว ถ้ามีเพิ่มก็ยินดี", "kids.have_done": "มีลูกแล้ว ไม่วางแผนมีเพิ่ม", "kids.no": "ไม่อยากมีลูก", "kids.open": "ยังไม่แน่ใจ", "kids.note": "เป็นส่วนตัว ใช้ตรวจการจับคู่แบบเงียบ ๆ เท่านั้น ไม่เคยแสดงให้ใครเห็น",
 "pace.group_first": "เจอกันเป็นกลุ่มสักพักก่อน", "pace.steady": "ค่อยเป็นค่อยไป", "pace.soon": "พร้อมนัดเจอกันสองคนในเร็ว ๆ นี้",
 "chat.thread_cap": "วันนี้คุยในห้องนี้พอแล้ว พรุ่งนี้ค่อยคุยต่อนะ", "chat.day_cap": "วันนี้ส่งข้อความครบแล้ว พักสายตาหน่อยนะ", "chat.plan": "คุยกันมาสักพักแล้ว นัดเจอกันดีไหม",
 "report.h": "รายงาน", "report.why": "เกิดอะไรขึ้น", "report.unsafe": "ฉันรู้สึกไม่ปลอดภัย", "report.sent": "ได้รับรายงานแล้ว ทีมงานจะตรวจสอบ", "report.harassment": "การคุกคาม", "report.inappropriate_romantic": "ข้อความเชิงโรแมนติกที่ไม่เหมาะสม", "report.misrepresented": "แนะนำตัวไม่ตรงความจริง", "report.impersonation": "แอบอ้างเป็นคนอื่น", "report.spam_scam": "สแปมหรือหลอกลวง", "report.unsafe_r": "ไม่ปลอดภัย", "report.discrimination": "การเลือกปฏิบัติ", "report.outing": "เรียกเพศผิดหรือเปิดเผยตัวตน", "report.other": "เรื่องอื่น ๆ",
 "safe.h": "ต้องการความช่วยเหลือตอนนี้", "safe.tourist": "ตำรวจท่องเที่ยว", "safe.police": "ตำรวจ", "safe.medical": "เหตุฉุกเฉินทางการแพทย์", "safe.mind": "สุขภาพจิต", "safe.social": "สายด่วนสังคม", "safe.verify": "ตรวจสอบเบอร์เหล่านี้ก่อนเปิดตัว",
 "home.q": "ถึงบ้านปลอดภัยไหม", "home.safe": "ถึงบ้านปลอดภัย", "home.help": "ฉันต้องการความช่วยเหลือ", "home.thanks": "ดีใจที่คุณถึงบ้าน",

 "ob.q.name": "ให้เรียกคุณว่าอะไรดี", "ob.q.area": "คุณอยู่ใกล้ย่านไหนในกรุงเทพฯ", "ob.q.birth": "คุณเกิดปีไหน", "ob.q.gender": "คุณอธิบายตัวเองว่าอย่างไร", "ob.q.open": "คุณเปิดใจให้ใครบ้าง",

 "plans.quiet": "ผิวน้ำยังนิ่งอยู่", "plans.go": "ไปทำความรู้จักคนวันนี้",

 "ob.consent.tap": "สามเรื่องที่ควรรู้ แตะเพื่ออ่าน", "ob.c1h": "หมุดและการเกี่ยวก้อยของคุณเป็นส่วนตัว", "ob.c1b": "หมุด เวลาว่าง และคนที่คุณเกี่ยวก้อยด้วยเป็นส่วนตัว คนอื่นเห็นแค่ชื่อ อายุ ย่านโดยประมาณ และประโยคไม่กี่บรรทัดที่คุณเขียน", "ob.c2h": "ไม่มีคนบนแผนที่", "ob.c2b": "มีแค่สถานที่สาธารณะ ไม่มีใครเห็นว่าคุณอยู่ที่ไหน และตำแหน่งของคุณไม่ถูกส่งออกไป", "ob.c3h": "เพศและคนที่คุณเปิดใจให้", "ob.c3b": "ข้อมูลนี้ละเอียดอ่อน Koi ใช้เพื่อตรวจการจับคู่แบบเงียบ ๆ เท่านั้น ไม่เคยใช้แสดงหรือจัดอันดับใคร และคุณลบได้ทุกเมื่อ",

 "ideas.h": "ไอเดียว่าจะไปที่ไหน", "ideas.use": "ใช้ที่นี่", "ideas.more": "ดูไอเดียอื่น", "safety.h": "ก่อนไปเจอกัน", "safety.show": "เคล็ดลับความปลอดภัย", "openers.h": "เริ่มคุยแบบง่าย ๆ", "leave.h": "จะออกจาก Koi ไหม", "leave.why": "เพราะอะไร แตะข้อเดียว หรือข้ามก็ได้", "leave.go": "ออกและลบข้อมูลของฉัน", "leave.skip": "ข้ามและลบข้อมูลของฉัน",

 "intros.more": "เรื่องอื่น ๆ ของ{name}", "intros.less": "ซ่อน",

 "me.another": "ถามข้ออื่น", "me.type": "Bangkok Type ของคุณ", "me.typeSub": "เลือกสี่ข้อสั้น ๆ เพื่อความสนุก ไม่มีการจัดอันดับหรือซ่อนใคร", "me.typeShown": "แสดงบนโปรไฟล์ แตะเพื่อซ่อน", "me.typeHidden": "เป็นส่วนตัว แตะเพื่อแสดงบนโปรไฟล์",

 "intros.typeNote": "ชนิดคนกรุงเทพฯ แบบสนุก ๆ ไม่ใช่คะแนน", "intros.another": "ดูประโยคอื่น",

 "intros.read": "อ่านสิ่งที่{name}เขียน", "intros.counter": "{n} จาก {total} วันนี้", "plans.s1": "เกี่ยวก้อย", "plans.s2": "สถานที่", "plans.s3": "เวลา", "plans.s4": "ครบคู่", "places.shelf": "ห้าที่ของคุณ", "places.slot": "ช่องว่าง",

 "me.hello": "นี่คือคุณ", "me.noName": "คุณ", "me.around": "อยู่แถว{area}", "me.ripple": "แตะผิวน้ำ", "me.swimming": "ปลาคาร์ฟของคุณกำลังว่ายน้ำ คนอื่นหาคุณเจอ", "me.resting": "ปลาคาร์ฟของคุณกำลังพัก ไม่มีใครหาคุณเจอ", "me.koiHint": "สลับว่าคนอื่นจะหาคุณเจอหรือไม่", "me.letRest": "ให้พักก่อน", "me.wake": "ปลุกให้ตื่น", "me.colour": "เปลี่ยนสี",
  "me.lines": "ด้วยคำของคุณเอง", "me.p1": "วันอาทิตย์ที่ดีที่สุด", "me.p2": "ฉันกำลังมองหา", "me.p3": "ถามฉันเรื่อง", "me.write": "เขียนสักประโยคที่ใครสักคนจะยิ้มให้", "me.places": "ที่ที่คุณอยากพาใครไป", "me.noPlaces": "ปักหมุดสักสองสามที่ แล้วจะขึ้นที่นี่", "me.changePlaces": "เปลี่ยน", "me.wander": "ตอนที่คุณว่าง",
  "chat.hello": "คุณทั้งคู่เลือก{place} ทักทายกัน หรือถามเรื่องที่นั่นได้เลย", "chat.startWith": "ถามเรื่อง{place}", "chat.starter": "สิ่งที่คุณชอบที่สุดเกี่ยวกับ{place}คืออะไร",
 "places.search": "ค้นหาในกรุงเทพฯ", "places.searchHint": "สวน คาเฟ่ ตลาด พิพิธภัณฑ์…", "places.noResults": "ไม่พบสถานที่สาธารณะที่ตรงกัน ลองสวน คาเฟ่ ตลาด พิพิธภัณฑ์ หรือวัด", "places.all": "ทั้งหมด", "places.duels": "เล่นเลือกที่",
  "places.notAllowed": "Koi เสนอเฉพาะสถานที่สาธารณะ เช่น สวน คาเฟ่ ตลาด พิพิธภัณฑ์ และวัด", "places.wander": "แตะสวน คาเฟ่ ตลาด พิพิธภัณฑ์ หรือวัดได้เลย", "places.area": "เป็นย่าน ไม่ใช่จุดเดียวที่แน่นอน", "places.likes": "มีคนไม่กี่คนที่ชอบที่นี่",
  "sheet.pin": "ปักหมุดที่นี่", "sheet.unpin": "ยกหมุดออก", "sheet.been": "ฉันเคยไปแล้ว", "sheet.beenOn": "เคยไปแล้ว {month}", "sheet.close": "ปิด",
  "map.privacy": "ภาพแผนที่มาจาก {provider} ซึ่งเห็นที่อยู่ IP ของคุณและพื้นที่ที่คุณดู Koi ไม่ส่งตำแหน่งของคุณ",
  "duels.h": "อยากไปที่ไหนมากกว่า", "duels.sub": "สำหรับเดตแรก มีแค่คุณที่เห็นคำตอบ", "duels.skip": "ไม่เลือกทั้งสอง", "duels.use": "ใช้ที่ที่ชอบที่สุดเป็นหมุด", "duels.choose": "เลือก {name}", "duels.count": "เลือกแล้ว {n} ครั้ง", "duels.empty": "ยังไม่มีสถานที่ให้เปรียบเทียบ",
  "tab.places": "สถานที่", "tab.intros": "แนะนำ", "tab.plans": "แผน", "tab.me": "ฉัน",
  "common.next": "ถัดไป", "common.back": "กลับ", "common.cancel": "ยกเลิก", "common.done": "เสร็จ", "common.ok": "ตกลง",
  "ob.h": "เลือกสถานที่ก่อน",
  "ob.p": "Koi จับคู่คนที่อยากไปที่เดียวกันจริง ๆ การจับคู่จึงมาในรูปแผนนัด มีทั้งสถานที่ เวลา และทางจบที่นุ่มนวล",
  "ob.sample": "ต้นแบบนี้ใช้คนตัวอย่าง และเก็บทุกอย่างไว้ในโทรศัพท์ของคุณ",
  "ob.start": "เริ่มต้น",
  "ob.consent.h": "อะไรเป็นความลับ อะไรไม่ใช่",
  "ob.consent.p1": "หมุด เวลาว่าง และคนที่คุณเกี่ยวก้อยเป็นความลับ คนอื่นเห็นแค่ชื่อ อายุ ย่านคร่าว ๆ และคำตอบหนึ่งข้อ",
  "ob.consent.p2": "เพศและคนที่คุณสนใจเป็นข้อมูลอ่อนไหว Koi ใช้เพื่อตรวจสอบการจับคู่แบบเงียบ ๆ เท่านั้น ไม่ใช้แสดงหรือจัดอันดับใคร และคุณลบได้ทุกเมื่อ",
  "ob.consent.agree": "ฉันยินยอม",
  "ob.profile.h": "เกี่ยวกับคุณ", "ob.name": "ชื่อเล่น", "ob.area": "ย่านที่คุณอยู่ใกล้", "ob.birth": "ปีเกิด", "ob.adult": "Koi สำหรับผู้ที่อายุ 18 ปีขึ้นไป",
  "ob.gender": "ฉันเป็น", "ob.openTo": "ฉันเปิดใจให้",
  "ob.pins.h": "ปักหมุด 3 ถึง 5 ที่", "ob.pins.p": "สถานที่ที่คุณยินดีไปเดตแรก มีแค่คุณที่เห็น จนกว่าทั้งคู่จะเกี่ยวก้อยกัน",
  "ob.hours.h": "ปกติคุณว่างตอนไหน", "ob.hours.p": "จะแสดงเฉพาะเวลาเดียวที่ทั้งคู่ว่างตรงกัน",
  "ob.finish": "เริ่มเลย",
  "gender.woman": "ผู้หญิง", "gender.man": "ผู้ชาย", "gender.non_binary": "นอนไบนารี", "open.everyone": "ทุกคน", "open.woman": "ผู้หญิง", "open.man": "ผู้ชาย", "open.non_binary": "นอนไบนารี",
  "map.h": "สถานที่ที่คุณอยากไป", "map.count": "ปักหมุดแล้ว {n} จาก 5", "map.min": "ปักอย่างน้อย 3 ที่เพื่อไปต่อ", "map.limit": "ปักได้สูงสุด 5 ที่ ยกหมุดหนึ่งออกก่อนถ้าอยากเปลี่ยน",
  "map.fine": "สถานที่ตัวอย่างสำหรับต้นแบบนี้ ลากแผนที่เพื่อสำรวจ", "map.surprise": "สุ่มให้หน่อย", "hold.keep": "กดค้างไว้…", "hold.tip": "กดค้างไว้ หรือแตะสองครั้ง", "hold.a11y": "กดค้างหรือแตะสองครั้งเพื่อยืนยัน", "hold.hook": "กดค้างเพื่อเกี่ยวก้อย", "hold.hooked": "เกี่ยวแล้ว!", "hold.seal": "กดค้างเพื่อปิดแผน", "hold.sealed": "ปิดแผนแล้ว!", "map.pin": "ปักหมุด {name}", "map.unpin": "ยกหมุด {name} ออก",
  "intros.h": "คนที่แนะนำวันนี้", "intros.sample": "คนตัวอย่างสำหรับต้นแบบนี้",
  "intros.empty": "หมดชุดของวันนี้แล้ว พรุ่งนี้มาใหม่นะ", "intros.off": "ปิดการเดตอยู่ เปิดได้ที่แท็บ ฉัน เพื่อดูคนที่แนะนำ",
  "intros.hook": "เกี่ยวก้อย", "intros.private": "เป็นความลับ เขาจะรู้ก็ต่อเมื่อคุณทั้งสองเกี่ยวก้อยกัน",
  "intros.out": "คุณยื่นก้อยไปแล้ว", "intros.outBody": "ถ้าเขายื่นก้อยมาด้วย ทั้งคู่จะรู้ ถ้าไม่ เขาจะไม่มีวันรู้", "intros.step": "ถอนก้อยคืน", "intros.stepNote": "ถอนคืนได้ทุกเมื่อ ไม่มีใครรู้",
  "intros.mutual": "คุณกับ{name}เกี่ยวก้อยกันทั้งคู่", "intros.openPlan": "เปิดแผนของเรา",
  "intros.cap": "คุณมีแผนค้างอยู่ 3 แผนแล้ว ปิดสักแผนก่อนจึงเกี่ยวก้อยใหม่ได้", "intros.ended": "เรื่องนี้ปิดแล้ว",
  "plans.h": "แผน", "plans.empty": "ยังไม่มีแผน เมื่อทั้งสองฝ่ายเกี่ยวก้อยกัน แผนของคุณจะขึ้นที่นี่", "plans.with": "แผนกับ{name}",
  "plan.place": "สถานที่", "plan.time": "เวลา", "plan.noTime": "ยังไม่มีเวลาที่ว่างตรงกัน ลองเพิ่มช่วงเย็นหรือสุดสัปดาห์ในแท็บ ฉัน", "plan.confirm": "ยืนยันแผนนี้",
  "plan.you": "คุณยืนยันแล้ว", "plan.them": "{name}ยืนยันแล้ว", "plan.both": "ยืนยันครบทั้งคู่", "plan.cleared": "แผนเปลี่ยน จึงล้างการยืนยันของทั้งสองฝ่าย",
  "plan.safety": "เจอกันครั้งแรก? เลือกที่สาธารณะ และบอกคนที่ไว้ใจเรื่องแผนของคุณ", "plan.share": "แชร์แผนของคุณ", "plan.choose": "เลือกสถานที่",
  "plan.shared": "คุณทั้งคู่ปักหมุด{place}ไว้", "plan.noShared": "คุณไม่ได้ปักหมุดที่เดียวกันเลย เลือกจากรายการได้เลย", "plan.late": "แผนช่วงดึก: เลือกที่ที่เปิดดึก",
  "chat.h": "แชต", "chat.placeholder": "ข้อความ", "chat.send": "ส่ง", "chat.limit": "วางแผนก่อน: เลือกสถานที่และเวลาเพื่อคุยต่อ",
  "chat.more": "ขอถามอีกนิดหน่อย", "chat.nudge.link": "Koi ไม่ส่งลิงก์", "chat.nudge.contact": "ยังไม่ได้เจอกัน เลยยังส่งลิงก์ เบอร์ หรือไอดีไม่ได้ อยากแลกช่องทางติดต่อ ใช้ปุ่มแชร์ช่องทางติดต่อเมื่อพร้อมทั้งสองคน",
  "chat.nudge.money": "Koi ไม่เคยขอเงิน และคนที่เพิ่งรู้จักก็ไม่ควรขอเช่นกัน", "chat.long": "ข้อความยาวได้ไม่เกิน 500 ตัวอักษร", "chat.empty": "พิมพ์ข้อความก่อนนะ",
  "ways.h": "ทางออก", "ways.friends": "กลับไปเป็นเพื่อน (ไม่มีข้อความถูกส่ง)", "ways.kindly": "จบอย่างนุ่มนวล", "ways.block": "บล็อก", "ways.report": "รายงาน", "ways.reported": "ขอบคุณ เราบันทึกไว้แล้ว",
  "ways.blockConfirm": "บล็อก{name}? เขาจะไม่ถูกแจ้ง", "ways.pick": "เลือกข้อความที่จะส่ง",
  "end.thanks": "ขอบคุณสำหรับการเจอกัน หวังว่าคุณจะเจอคนที่ใช่", "end.friends": "ฉันอยากเป็นเพื่อนกันมากกว่า", "end.not_ready": "ตอนนี้ฉันยังไม่พร้อม ขอโทษนะ",
  "close.ask": "อยากเจอ{name}อีกไหม", "close.yes": "อยาก", "close.no": "ไม่", "close.didnt": "เราไม่ได้เจอกัน", "close.wait": "กำลังรอ คุณจะได้ทราบภายใน 48 ชั่วโมง",
  "close.closed": "เรื่องนี้ปิดแล้ว ขอบคุณที่มาทั้งคู่", "close.second": "คุณทั้งคู่ตอบว่าอยาก แผนใหม่เปิดแล้ว",
  "me.h": "ฉัน", "me.dating": "การเดต", "me.datingOn": "เปิดการเดตอยู่", "me.language": "ภาษา", "me.pins": "หมุดของคุณ", "me.hours": "เวลาว่าง",
  "me.demo": "เครื่องมือต้นแบบ", "me.skip": "ข้ามไป 1 วัน", "me.skipNote": "เลื่อนนาฬิกาของเครื่องนี้ไปข้างหน้า เพื่อดูการปิดเรื่องในเช้าวันถัดไป",
  "me.reset": "ลบทุกอย่างในโทรศัพท์เครื่องนี้", "me.resetConfirm": "จะลบโปรไฟล์ หมุด แผน และแชตของคุณออกจากเครื่องนี้", "me.sample": "คนตัวอย่าง บันทึกเฉพาะในโทรศัพท์เครื่องนี้",
  "n.unlock": "มีเรื่องดี ๆ รอคุณอยู่", "n.plan": "แผนของคุณมีการอัปเดต", "n.msg": "ข้อความใหม่",
  "day.m": "เช้า", "day.a": "บ่าย", "day.e": "เย็น",
  "wd.0": "อา.", "wd.1": "จ.", "wd.2": "อ.", "wd.3": "พ.", "wd.4": "พฤ.", "wd.5": "ศ.", "wd.6": "ส.",
};

const STRINGS: Record<Lang, Dict> = { en, th };
export function translate(lang: Lang, key: string, vars: Record<string, string | number> = {}): string {
  const raw = STRINGS[lang][key] ?? en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
/** Notice texts across both languages, for the neutrality test. */
export const ALL_NOTICE_TEXTS = (["n.unlock", "n.plan", "n.msg"] as const).flatMap((k) => [en[k], th[k]]);
