// GENERATED from app/src/rules/koi-rules.ts by scripts/gen-rules.mjs. Do not edit.
// Koi-only pure rules that sit beside the unchanged pinky-core.ts.
                                          

export const MESSAGE_MAX = 500;
export const STALE_DAYS = 5;
/** Chat guards: per chat per day, across all chats per day, and when to nudge towards a plan. */
export const THREAD_PER_DAY = 40;
export const CHATS_PER_DAY = 120;
export const NUDGE_AFTER = 30;
                                                                      
/** A kids clash is a yes (want, have more) against a no (no, have done). Checked silently at unlock; never shown. */
export const kidsClash = (a      , b      )          => {
  const yes = (k      ) => k === "want" || k === "have_more";
  const no = (k      ) => k === "no" || k === "have_done";
  return (yes(a) && no(b)) || (no(a) && yes(b));
};
export const PLAN_HORIZON_DAYS = 30;

export const assertAdult = (birthYear        , now      )          => now.getUTCFullYear() - birthYear >= 18;

export const ageOk = (age        , range                              ) => age >= range.min && age <= range.max;

/** Each person's age range must contain the other's age. Checked silently at unlock, never used to pick who is shown. */
export function unlockOk(a                                                 , b                                                 )          {
  return ageOk(b.age, { min: a.ageMin, max: a.ageMax }) && ageOk(a.age, { min: b.ageMin, max: b.ageMax });
}

                                                                    

/** Held back with a gentle note to the sender only. Message text is never stored when refused. */
export function scanMessage(body        , planBothConfirmed         )       {
  if (body.length > MESSAGE_MAX) return "too_long";
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|co|me|io|th)\b)/i.test(body)) return "link";
  if (/(\bbaht\b|บาท|โอนเงิน|\btransfer (me |us |the )?(money|cash|funds|\d)|\b(send|lend|loan) (me )?(some )?(money|cash)|promptpay|พร้อมเพย์|bank account|เลขบัญชี|crypto|usdt|gift ?card|\b\d{3,}\s?(thb|฿))/i.test(body)) return "money";
  const contact = /(\+?\d[\d\s-]{7,}\d)|\b(line|whatsapp|telegram|instagram|ig|ไลน์)\s*(id)?\s*[:@]\s*\S+/i.test(body);
  return contact && !planBothConfirmed ? "contact" : "ok";
}

export function staleClosed(p                                                              )          {
  return !p.hasPlaceAndTime && p.now - p.createdAt >= STALE_DAYS * 86_400_000;
}

/** A plan place must be a listed, public, active venue; the time must be in the future and within 30 days. */
export function planPlaceOk(venue                   , startsAt        , now        )          {
  if (!venue || !venue.isPublic || !venue.active) return false;
  return startsAt > now && startsAt <= now + PLAN_HORIZON_DAYS * 86_400_000;
}

/** Grapheme-aware length (Thai combining marks count once). */
export function graphemes(s        )         {
  const Seg = (Intl                                                                                                                         ).Segmenter;
  return Seg ? [...new Seg(undefined, { granularity: "grapheme" }).segment(s)].length : [...s].length;
}
