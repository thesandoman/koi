import type { Lang } from "@/i18n";

export const fmtTime = (ms: number, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "th" ? "th-TH-u-ca-gregory" : "en-GB", { weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Bangkok" }).format(new Date(ms));

/** "in 2 days", "tomorrow", "today", "now": a countdown in plain words. */
export const fmtIn = (ms: number, now: number, lang: Lang): string => {
  const mins = Math.round((ms - now) / 60000);
  if (mins <= 0) return lang === "th" ? "ถึงเวลาแล้ว" : "now";
  if (mins < 60) return lang === "th" ? `อีก ${mins} นาที` : `in ${mins} min`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return lang === "th" ? `อีก ${hrs} ชั่วโมง` : `in ${hrs}h`;
  const days = Math.round(hrs / 24);
  if (days === 1) return lang === "th" ? "พรุ่งนี้" : "tomorrow";
  return lang === "th" ? `อีก ${days} วัน` : `in ${days} days`;
};
