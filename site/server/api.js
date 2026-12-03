// Koi API. Runs on Node's http (Railway) and as a Vercel function. Every rule lives in gen/ (generated from the app's own rules),
// so the server and the app can never disagree about who may see, hook, plan or say what.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { PLACE_SETTINGS, canTap, closeAskAt, closeDeadline, closeOutcome, coarseCount, nextSharedSlot, sharedPlace, unlocked } from "./gen/pinky-core.js";
import { CHATS_PER_DAY, MESSAGE_MAX, THREAD_PER_DAY, assertAdult, graphemes, kidsClash, planPlaceOk, scanMessage, unlockOk } from "./gen/koi-rules.js";

const SEED = JSON.parse(readFileSync(new URL("./venues.json", import.meta.url), "utf8"));
export const SCHEMA = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
const DAY = 86_400_000, HOUR = 3_600_000;
const AREAS = new Set(["ari", "siam", "sukhumvit", "thonglor", "silom", "old", "yaowarat", "chatuchak", "other"]);
const GENDERS = new Set(["woman", "man", "non_binary"]);
const GOALS = new Set(["long_term", "marriage", "see", "companion"]);
const KIDS = new Set(["want", "have_more", "have_done", "no", "open"]);
const PACES = new Set(["group_first", "steady", "soon"]);
const REPORT_REASONS = new Set(["harassment", "inappropriate_romantic", "misrepresented", "impersonation", "spam_scam", "unsafe", "discrimination", "outing", "other"]);
const SESSION_DAYS = 30, IDLE_DAYS = 14, DEACTIVATED_RETENTION_DAYS = 30, CHAT_RETENTION_DAYS = 180, READ_NOTE_DAYS = 90, UNREAD_NOTE_DAYS = 365;
const K_THRESHOLD = 10, ROUND_TO = 5, INTROS_PER_DAY = 8;
const BKK = { lat: [13.5, 14.05], lng: [100.3, 100.95] };
const PART_HOURS = { m: [9, 12], a: [13, 17], e: [18, 22] };
const NEUTRAL = "Something nice is waiting for you";

const sha = (s) => createHash("sha256").update(s).digest("hex");
const j = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
const toSlots = (keys) => keys.map((k) => { const [d, p] = k.split("-"); const [s, e] = PART_HOURS[p]; return { day: Number(d), startHour: s, endHour: e }; });
const dayIndex = (ms) => Math.floor((ms + 7 * HOUR) / DAY);
const bkkHour = (ms) => new Date(ms + 7 * HOUR).getUTCHours();
/** Quiet hours 23:00 to 07:00 Bangkok: messages still send, the notification waits until 07:00. */
export function notifyAtFor(ms) {
  const h = bkkHour(ms);
  if (h >= 7 && h < 23) return ms;
  const midnight = Math.floor((ms + 7 * HOUR) / DAY) * DAY - 7 * HOUR;
  return h >= 23 ? midnight + DAY + 7 * HOUR : midnight + 7 * HOUR;
}
const hashNum = (s) => { let n = 2166136261; for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n; };
class HttpError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const bad = (code = "invalid") => new HttpError(400, code);

export function createApi({ pool, now = () => Date.now(), adminToken = process.env.ADMIN_TOKEN, cronSecret = process.env.CRON_SECRET, rateLimit = true }) {
  const query = async (sql, params = []) => (await pool.query(sql, params)).rows;
  const one = async (sql, params) => (await query(sql, params))[0];
  const exec = (sql, params) => pool.query(sql, params);
  const note = async (accountId, at = now()) => exec("insert into notifications (id, account_id, notify_at, created_at) values ($1,$2,$3,$4)", [randomUUID(), accountId, notifyAtFor(at), at]);

  async function migrate() {
    for (const stmt of SCHEMA.split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await exec(stmt);
    for (const v of SEED.venues) {
      await exec("insert into venues (key,name_en,name_th,kind,area,lat,lng,pin_precision,outdoor,backup_key,safe,featured) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true) on conflict (key) do nothing",
        [v.key, v.nameEn, v.nameTh, v.kind, v.area, v.lat, v.lng, v.precision, !!v.outdoor, v.backupKey, !!v.safe]);
    }
  }

  // ---- sessions ---------------------------------------------------------------------------------------------
  const hits = new Map();
  const throttle = (key, max, windowMs) => {
    if (!rateLimit) return;
    const t = now(); const arr = (hits.get(key) ?? []).filter((x) => t - x < windowMs);
    if (arr.length >= max) throw new HttpError(429, "slow_down");
    arr.push(t); hits.set(key, arr);
  };
  async function auth(req) {
    const m = /^Bearer ([A-Za-z0-9_-]{20,})$/.exec(req.headers.authorization ?? "");
    if (!m) throw new HttpError(401, "sign_in");
    const hash = sha(m[1]);
    const s = await one("select * from sessions where token_hash=$1", [hash]);
    const t = now();
    if (!s || t - s.created_at > SESSION_DAYS * DAY || t - s.last_used_at > IDLE_DAYS * DAY) { if (s) await exec("delete from sessions where token_hash=$1", [hash]); throw new HttpError(401, "sign_in"); }
    const a = await one("select * from accounts where id=$1", [s.account_id]);
    if (!a || a.status !== "active") throw new HttpError(401, "sign_in");
    await exec("update sessions set last_used_at=$1 where token_hash=$2", [t, hash]);
    return a;
  }
  const staffOnly = (req, secret) => { if (!secret || req.headers.authorization !== `Bearer ${secret}`) throw new HttpError(404, "not_found"); };

  // ---- shared reads -----------------------------------------------------------------------------------------
  const profileOf = async (id) => one("select * from profiles where account_id=$1", [id]);
  const ageOf = (p, t = now()) => (p.birth_year ? new Date(t).getUTCFullYear() - p.birth_year : null);
  const ageRange = (age) => ({ min: Math.max(18, age - 8), max: age + 10 });
  const person = (a, p) => ({ relationship: "single", datingOn: a.dating_on && !a.paused, genderIdentity: p.gender, openTo: j(p.open_to, "everyone") });
  const complete = (p) => !!(p && p.name && p.gender && p.birth_year);
  const blocked = async (a, b) => !!(await one("select 1 as x from blocks where (blocker=$1 and blocked=$2) or (blocker=$2 and blocked=$1)", [a, b]));
  const pinsOf = async (id) => (await query("select venue_key from pins where account_id=$1", [id])).map((r) => r.venue_key);
  const hoursOf = async (id) => (await query("select slot from hours where account_id=$1", [id])).map((r) => r.slot);
  const venueMap = async () => new Map((await query("select * from venues")).map((v) => [v.key, { key: v.key, kind: v.kind, area: v.area, isPublic: v.is_public, active: v.active, safe: v.safe, outdoor: v.outdoor, backupKey: v.backup_key }]));
  const activePinky = (a, b) => one("select * from pinkies where state='active' and ((a_id=$1 and b_id=$2) or (a_id=$2 and b_id=$1))", [a, b]);
  const openCount = async (id) => (await one("select count(*) as n from pinkies where state='active' and (a_id=$1 or b_id=$1)", [id])).n * 1;
  // Hooks I sent that haven't become a plan yet (plain queries, so it runs on any Postgres).
  const outstanding = async (id) => {
    const sent = (await query("select to_id from hooks where from_id=$1", [id])).map((r) => r.to_id);
    const open = await query("select a_id, b_id from pinkies where state='active' and (a_id=$1 or b_id=$1)", [id]);
    const matched = new Set(open.map((p) => (p.a_id === id ? p.b_id : p.a_id)));
    return sent.filter((t) => !matched.has(t)).length;
  };

  /** The public card: the only thing a stranger ever gets. Never age preferences, pins, hours, hooks or anything sensitive. */
  const card = (a, p, { full = false } = {}) => {
    const base = { id: a.id, name: p.name, age: ageOf(p), area: p.area };
    if (p.show_type && p.bangkok_type) base.bangkokType = p.bangkok_type;
    base.prompts = j(p.prompts, []).filter(Boolean);
    base.interests = j(p.interests, []);
    if (full) { base.goal = p.goal; base.pace = p.pace; }
    return base;
  };

  async function endPinky(id, reason) {
    await exec("delete from messages where pinky_id=$1", [id]);
    await exec("update pinkies set state='closed', closed_at=$1, closed_reason=$2, venue_key=null, starts_at=null, conf_a=false, conf_b=false where id=$3", [now(), reason, id]);
  }
  async function endAllFor(id, reason) {
    for (const p of await query("select id from pinkies where state='active' and (a_id=$1 or b_id=$1)", [id])) await endPinky(p.id, reason);
    await exec("delete from hooks where from_id=$1 or to_id=$1", [id]);
  }
  async function deactivate(a, why) {
    await endAllFor(a.id, "account_deleted");
    await exec("delete from sessions where account_id=$1", [a.id]);
    await exec("update accounts set status='deactivated', deactivated_at=$1 where id=$2", [now(), a.id]);
    await exec("insert into audit_log (id, actor, action, target, created_at) values ($1,$2,'deactivate',null,$3)", [randomUUID(), a.id, now()]);
    if (why) await exec("insert into leave_reasons (id, reason, created_at) values ($1,$2,$3)", [randomUUID(), why, now()]);
  }

  // ---- unlock: every rule, checked silently, only at the moment of the second hook ------------------------------
  async function tryUnlock(meA, meP, otherId) {
    const other = await one("select * from accounts where id=$1", [otherId]);
    const otherP = await profileOf(otherId);
    if (!other || other.status !== "active" || !complete(otherP) || !complete(meP)) return null;
    if (await blocked(meA.id, otherId) || await activePinky(meA.id, otherId)) return null;
    if (await openCount(meA.id) >= PLACE_SETTINGS.maxOpen || await openCount(otherId) >= PLACE_SETTINGS.maxOpen) return null;
    const mine = !!(await one("select 1 as x from hooks where from_id=$1 and to_id=$2", [meA.id, otherId]));
    const theirs = !!(await one("select 1 as x from hooks where from_id=$1 and to_id=$2", [otherId, meA.id]));
    if (!mine || !theirs) return null;
    const ok = unlocked({ taps: [true, true], people: [person(meA, meP), person(other, otherP)], blocked: false, contextOk: true, sameWorld: true })
      && !kidsClash(meP.kids, otherP.kids)
      && unlockOk({ age: ageOf(meP), ...{ ageMin: ageRange(ageOf(meP)).min, ageMax: ageRange(ageOf(meP)).max } }, { age: ageOf(otherP), ageMin: ageRange(ageOf(otherP)).min, ageMax: ageRange(ageOf(otherP)).max });
    if (!ok) return null;
    const id = randomUUID();
    const [aId, bId] = [meA.id, otherId].sort();
    const venues = await venueMap();
    const aPins = await pinsOf(aId), bPins = await pinsOf(bId);
    const venueKey = sharedPlace(aPins, bPins, venues, id);
    const slot = nextSharedSlot(toSlots(await hoursOf(aId)), toSlots(await hoursOf(bId)), new Date(now()));
    await exec("insert into pinkies (id,a_id,b_id,venue_key,starts_at,created_at) values ($1,$2,$3,$4,$5,$6)", [id, aId, bId, venueKey, slot ? slot.getTime() : null, now()]);
    await note(meA.id); await note(otherId);
    return id;
  }

  const mineOf = (pk, me) => (pk.a_id === me ? { conf: pk.conf_a, theirConf: pk.conf_b, ans: pk.ans_a, theirAns: pk.ans_b, other: pk.b_id } : { conf: pk.conf_b, theirConf: pk.conf_a, ans: pk.ans_b, theirAns: pk.ans_a, other: pk.a_id });
  async function viewPinky(pk, me) {
    const m = mineOf(pk, me);
    const op = await profileOf(m.other);
    const starts = pk.starts_at ? new Date(Number(pk.starts_at)) : null;
    const view = starts && pk.state === "active" && now() >= closeAskAt(starts).getTime() ? closeOutcome({ mine: m.ans, theirs: m.theirAns, now: new Date(now()), deadline: closeDeadline(starts) }) : pk.state === "closed" ? "closed" : "open";
    const aPins = await pinsOf(pk.a_id), bPins = await pinsOf(pk.b_id);
    const shared = aPins.filter((k) => bPins.includes(k)).sort(); // the overlap only, never either full list
    return { id: pk.id, state: pk.state, other: { id: m.other, name: op?.name ?? "", age: op ? ageOf(op) : null, area: op?.area ?? "" }, venueKey: pk.venue_key, startsAt: pk.starts_at ? Number(pk.starts_at) : null,
      confMe: m.conf, confThem: m.theirConf, view, askAt: starts ? closeAskAt(starts).getTime() : null, sharedPlaces: shared, createdAt: Number(pk.created_at) };
  }
  async function mine(id, me) {
    const pk = await one("select * from pinkies where id=$1 and (a_id=$2 or b_id=$2)", [id, me]);
    if (!pk) throw new HttpError(404, "not_found"); // outsiders and missing plans look identical
    return pk;
  }

  // ---- routes -----------------------------------------------------------------------------------------------
  const routes = [];
  const route = (method, path, fn) => routes.push({ method, re: new RegExp(`^${path.replace(/:[a-z]+/g, "([^/]+)")}$`), fn });

  route("GET", "/health", async () => ({ ok: true }));

  route("POST", "/auth/anon", async (req) => {
    throttle(`anon:${req.ip}`, 20, HOUR);
    const id = randomUUID(), token = randomBytes(32).toString("base64url"), t = now();
    await exec("insert into accounts (id, created_at, last_seen) values ($1,$2,$2)", [id, t]);
    await exec("insert into profiles (account_id, updated_at) values ($1,$2)", [id, t]);
    await exec("insert into sessions (token_hash, account_id, created_at, last_used_at) values ($1,$2,$3,$3)", [sha(token), id, t]);
    for (const c of ["terms", "safety"]) await exec("insert into consents (id, account_id, category, granted, created_at) values ($1,$2,$3,true,$4)", [randomUUID(), id, c, t]);
    return { status: 201, body: { token, accountId: id } };
  });

  route("GET", "/me", async (_req, a) => {
    const p = await profileOf(a.id);
    return { account: { id: a.id, paused: a.paused, datingOn: a.dating_on }, profile: { name: p.name, area: p.area, birthYear: p.birth_year, gender: p.gender, openTo: j(p.open_to, "everyone"), prompts: j(p.prompts, []), qs: j(p.qs, []), bangkokType: p.bangkok_type,
      showType: p.show_type, showToMatches: p.show_to_matches, goal: p.goal, kids: p.kids, pace: p.pace, firstDate: j(p.first_date, []), interests: j(p.interests, []), lang: p.lang }, pins: await pinsOf(a.id), hours: await hoursOf(a.id) };
  });

  route("PUT", "/me/profile", async (req, a) => {
    const b = req.body ?? {}; const cur = await profileOf(a.id); const set = {};
    const str = (k, max) => { if (b[k] === undefined) return; if (typeof b[k] !== "string" || graphemes(b[k]) > max) throw bad(k); set[k] = b[k].trim(); };
    str("name", 30);
    if (b.area !== undefined) { if (!AREAS.has(b.area)) throw bad("area"); set.area = b.area; }
    if (b.birthYear !== undefined) { if (!Number.isInteger(b.birthYear) || b.birthYear < 1930) throw bad("birthYear"); if (!assertAdult(b.birthYear, new Date(now()))) throw bad("adult"); set.birth_year = b.birthYear; }
    if (b.gender !== undefined) { if (!GENDERS.has(b.gender)) throw bad("gender"); set.gender = b.gender; }
    if (b.openTo !== undefined) { if (b.openTo !== "everyone" && !(Array.isArray(b.openTo) && b.openTo.every((g) => GENDERS.has(g)))) throw bad("openTo"); set.open_to = JSON.stringify(b.openTo); }
    if (b.prompts !== undefined) { if (!Array.isArray(b.prompts) || b.prompts.length > 3 || b.prompts.some((x) => typeof x !== "string" || graphemes(x) > 150)) throw bad("prompts"); set.prompts = JSON.stringify(b.prompts); }
    if (b.qs !== undefined) { if (!Array.isArray(b.qs) || b.qs.length > 3 || b.qs.some((x) => typeof x !== "string" || x.length > 40)) throw bad("qs"); set.qs = JSON.stringify(b.qs); }
    if (b.interests !== undefined) { if (!Array.isArray(b.interests) || b.interests.length > 15 || b.interests.some((x) => typeof x !== "string" || x.length > 30)) throw bad("interests"); set.interests = JSON.stringify(b.interests); }
    if (b.bangkokType !== undefined) { if (b.bangkokType !== null && !/^[BC][DF][MS][NH]$/.test(b.bangkokType)) throw bad("bangkokType"); set.bangkok_type = b.bangkokType; }
    for (const [k, col] of [["showType", "show_type"], ["showToMatches", "show_to_matches"]]) if (b[k] !== undefined) { if (typeof b[k] !== "boolean") throw bad(k); set[col] = b[k]; }
    if (b.goal !== undefined) { if (!GOALS.has(b.goal)) throw bad("goal"); set.goal = b.goal; }
    if (b.kids !== undefined) { if (!KIDS.has(b.kids)) throw bad("kids"); set.kids = b.kids; }
    if (b.pace !== undefined) { if (!PACES.has(b.pace)) throw bad("pace"); set.pace = b.pace; }
    if (b.firstDate !== undefined) { if (!Array.isArray(b.firstDate) || b.firstDate.length > 3 || b.firstDate.some((x) => typeof x !== "string")) throw bad("firstDate"); set.first_date = JSON.stringify(b.firstDate); }
    if (b.lang !== undefined) { if (!["en", "th"].includes(b.lang)) throw bad("lang"); set.lang = b.lang; }
    const keys = Object.keys(set);
    if (keys.length) await exec(`update profiles set ${keys.map((k, i) => `${k}=$${i + 1}`).join(", ")}, updated_at=$${keys.length + 1} where account_id=$${keys.length + 2}`, [...keys.map((k) => set[k]), now(), a.id]);
    if (b.gender !== undefined || b.openTo !== undefined || b.kids !== undefined) await exec("insert into consents (id, account_id, category, granted, created_at) values ($1,$2,'gender_data',true,$3)", [randomUUID(), a.id, now()]);
    void cur; return { ok: true };
  });

  route("PUT", "/me/pins", async (req, a) => {
    const keys = req.body?.keys;
    if (!Array.isArray(keys) || keys.length > PLACE_SETTINGS.pinsPerPerson || new Set(keys).size !== keys.length) throw bad("keys");
    const venues = await venueMap();
    for (const k of keys) { const v = venues.get(k); if (!v || !v.isPublic || !v.active) throw bad("venue"); }
    await exec("delete from pins where account_id=$1", [a.id]);
    for (const k of keys) await exec("insert into pins (account_id, venue_key) values ($1,$2)", [a.id, k]);
    return { ok: true };
  });

  route("PUT", "/me/hours", async (req, a) => {
    const slots = req.body?.slots;
    if (!Array.isArray(slots) || slots.length > 21 || slots.some((s) => !/^[0-6]-[mae]$/.test(s))) throw bad("slots");
    await exec("delete from hours where account_id=$1", [a.id]);
    for (const s of new Set(slots)) await exec("insert into hours (account_id, slot) values ($1,$2)", [a.id, s]);
    return { ok: true };
  });

  route("POST", "/places", async (req, a) => {
    throttle(`place:${a.id}`, 30, HOUR);
    const b = req.body ?? {}; const kinds = new Set(SEED.kinds);
    if (typeof b.nameEn !== "string" || b.nameEn.length < 2 || b.nameEn.length > 80 || !kinds.has(b.kind)) throw bad("place");
    const lat = Number(b.lat), lng = Number(b.lng);
    if (!(lat >= BKK.lat[0] && lat <= BKK.lat[1] && lng >= BKK.lng[0] && lng <= BKK.lng[1])) throw bad("outside_bangkok");
    const key = `p_${b.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24)}_${lat.toFixed(3)}_${lng.toFixed(3)}`;
    await exec("insert into venues (key,name_en,name_th,kind,area,lat,lng,outdoor) values ($1,$2,$3,$4,'bangkok',$5,$6,$7) on conflict (key) do nothing", [key, b.nameEn, String(b.nameTh ?? b.nameEn).slice(0, 80), b.kind, lat, lng, ["walk", "market", "temple"].includes(b.kind)]);
    return { key };
  });

  route("POST", "/me/pause", async (req, a) => { if (typeof req.body?.paused !== "boolean") throw bad("paused"); await exec("update accounts set paused=$1 where id=$2", [req.body.paused, a.id]); return { ok: true }; });

  // Turning dating off ends every plan and chat, withdraws every hook and deletes the dating answers.
  route("POST", "/me/dating", async (req, a) => {
    if (typeof req.body?.on !== "boolean") throw bad("on");
    if (req.body.on) { await exec("update accounts set dating_on=true where id=$1", [a.id]); await exec("insert into consents (id, account_id, category, granted, created_at) values ($1,$2,'romance_data',true,$3)", [randomUUID(), a.id, now()]); return { ok: true }; }
    await endAllFor(a.id, "dating_off");
    await exec("update accounts set dating_on=false where id=$1", [a.id]);
    await exec("update profiles set gender=null, open_to='\"everyone\"', goal='see', kids='open', pace='steady', first_date='[]' where account_id=$1", [a.id]);
    await exec("insert into consents (id, account_id, category, granted, created_at) values ($1,$2,'romance_data',false,$3)", [randomUUID(), a.id, now()]);
    return { ok: true };
  });

  route("GET", "/me/export", async (_req, a) => ({
    exportedAt: now(), account: await one("select id, created_at, status, paused, dating_on from accounts where id=$1", [a.id]), profile: await profileOf(a.id), pins: await pinsOf(a.id), hours: await hoursOf(a.id),
    hooksISent: (await query("select to_id, created_at from hooks where from_id=$1", [a.id])), pinkies: await query("select * from pinkies where a_id=$1 or b_id=$1", [a.id]),
    messages: await query("select m.* from messages m join pinkies p on p.id=m.pinky_id where p.a_id=$1 or p.b_id=$1", [a.id]), reportsIFiled: await query("select id, target, reason, created_at from reports where reporter=$1", [a.id]),
    consents: await query("select category, granted, created_at from consents where account_id=$1 order by created_at", [a.id]) }));

  route("DELETE", "/me", async (_req, a) => { await deactivate(a, null); return { ok: true }; });
  route("POST", "/leave", async (req, a) => { const why = String(req.body?.reason ?? "").slice(0, 30) || null; await deactivate(a, why); return { ok: true }; });

  route("GET", "/me/notifications", async (_req, a) => ({ items: (await query("select id, notify_at from notifications where account_id=$1 and notify_at<=$2 and read_at is null order by notify_at desc limit 20", [a.id, now()])).map((n) => ({ id: n.id, text: NEUTRAL })) }));
  route("POST", "/me/notifications/read", async (_req, a) => { await exec("update notifications set read_at=$1 where account_id=$2 and read_at is null", [now(), a.id]); return { ok: true }; });

  // ---- discovery and hooks ------------------------------------------------------------------------------------
  route("GET", "/intros", async (_req, a) => {
    const me = await profileOf(a.id);
    if (!a.dating_on || a.paused || !complete(me)) return { items: [], paused: a.paused, datingOn: a.dating_on };
    const openTo = j(me.open_to, "everyone"), range = ageRange(ageOf(me)), day = dayIndex(now());
    const rows = await query("select a.id, p.* from accounts a join profiles p on p.account_id=a.id where a.status='active' and a.dating_on=true and a.paused=false and a.id<>$1", [a.id]);
    const out = [];
    for (const r of rows) {
      if (!complete(r)) continue;
      const age = ageOf(r);
      if (openTo !== "everyone" && !openTo.includes(r.gender)) continue; // only the viewer's own filters hide a card
      if (age < range.min || age > range.max) continue;
      if (await blocked(a.id, r.id) || await activePinky(a.id, r.id)) continue;
      if (await one("select 1 as x from hooks where from_id=$1 and to_id=$2", [a.id, r.id])) continue;
      out.push({ r, k: hashNum(`${a.id}:${r.id}:${day}`) });
    }
    out.sort((x, y) => x.k - y.k);
    return { items: out.slice(0, INTROS_PER_DAY).map(({ r }) => card({ id: r.id }, r)), total: out.length > 0 ? Math.min(out.length, INTROS_PER_DAY) : 0 };
  });

  route("POST", "/hooks/:id", async (req, a, [targetId]) => {
    throttle(`hook:${a.id}`, 60, HOUR);
    const me = await profileOf(a.id);
    // The answer is the same whatever the other person's status, so a hook reveals nothing about whether they hooked back or can match.
    const same = { ok: true, status: "out" };
    if (!a.dating_on || a.paused || !complete(me) || targetId === a.id) return same;
    const target = await one("select * from accounts where id=$1 and status='active' and dating_on=true", [targetId]);
    if (!target || await blocked(a.id, targetId)) return same;
    if (!(await one("select 1 as x from hooks where from_id=$1 and to_id=$2", [a.id, targetId]))) {
      if (!canTap({ pinkies: await openCount(a.id), outstandingTaps: await outstanding(a.id) })) throw new HttpError(409, "cap");
      await exec("insert into hooks (from_id, to_id, created_at) values ($1,$2,$3)", [a.id, targetId, now()]);
    }
    await tryUnlock(a, me, targetId);
    return same;
  });
  route("DELETE", "/hooks/:id", async (_req, a, [targetId]) => { await exec("delete from hooks where from_id=$1 and to_id=$2", [a.id, targetId]); return { ok: true }; });

  // ---- profiles -----------------------------------------------------------------------------------------------
  route("GET", "/people/:id", async (_req, a, [id]) => {
    if (id === a.id) return { card: card(a, await profileOf(a.id), { full: true }) };
    const target = await one("select * from accounts where id=$1 and status='active'", [id]);
    const p = target && (await profileOf(id));
    if (!p || await blocked(a.id, id)) throw new HttpError(404, "not_found");
    const pk = await activePinky(a.id, id);
    if (!pk) throw new HttpError(404, "not_found"); // strangers get a 404: nobody can tell whether the account exists
    const c = card(target, p, { full: !!p.show_to_matches });
    if (!p.show_to_matches) { c.prompts = []; c.interests = []; delete c.bangkokType; }
    return { card: c, full: !!p.show_to_matches };
  });

  // ---- plans and chat -----------------------------------------------------------------------------------------
  route("GET", "/pinkies", async (_req, a) => ({ items: await Promise.all((await query("select * from pinkies where (a_id=$1 or b_id=$1) and (state='active' or closed_at>$2) order by created_at desc", [a.id, now() - 7 * DAY])).map((pk) => viewPinky(pk, a.id))) }));
  route("GET", "/pinkies/:id", async (_req, a, [id]) => {
    const pk = await mine(id, a.id);
    const messages = (await query("select id, from_id, body, created_at from messages where pinky_id=$1 order by created_at", [id])).map((m) => ({ id: m.id, from: m.from_id === a.id ? "me" : "them", body: m.body, at: Number(m.created_at) }));
    return { pinky: await viewPinky(pk, a.id), messages };
  });
  route("PUT", "/pinkies/:id/plan", async (req, a, [id]) => {
    const pk = await mine(id, a.id);
    if (pk.state !== "active") throw new HttpError(409, "closed");
    const venues = await venueMap(); const b = req.body ?? {}; const startsAt = Number(b.startsAt);
    if (!planPlaceOk(venues.get(b.venueKey), startsAt, now())) throw bad("plan");
    await exec("update pinkies set venue_key=$1, starts_at=$2, conf_a=false, conf_b=false where id=$3", [b.venueKey, startsAt, id]); // any change asks both to confirm again
    return { ok: true };
  });
  route("POST", "/pinkies/:id/confirm", async (_req, a, [id]) => {
    const pk = await mine(id, a.id);
    if (pk.state !== "active" || !pk.venue_key || !pk.starts_at) throw new HttpError(409, "no_plan");
    await exec(`update pinkies set ${pk.a_id === a.id ? "conf_a" : "conf_b"}=true where id=$1`, [id]);
    const after = await one("select * from pinkies where id=$1", [id]);
    if (after.conf_a && after.conf_b) { await note(after.a_id); await note(after.b_id); }
    return { ok: true };
  });
  route("POST", "/pinkies/:id/messages", async (req, a, [id]) => {
    const pk = await mine(id, a.id);
    if (pk.state !== "active") throw new HttpError(409, "closed");
    const body = String(req.body?.body ?? "").trim();
    if (!body) throw bad("empty");
    const scan = scanMessage(body, pk.conf_a && pk.conf_b);
    if (scan !== "ok") throw new HttpError(422, scan); // refused and never stored
    const t = now(), day = dayIndex(t), since = day * DAY - 7 * HOUR;
    const inThread = (await one("select count(*) as n from messages where pinky_id=$1 and from_id=$2 and created_at>=$3", [id, a.id, since])).n * 1;
    if (inThread >= THREAD_PER_DAY) throw new HttpError(429, "thread_cap");
    const overall = (await one("select count(*) as n from messages where from_id=$1 and created_at>=$2", [a.id, since])).n * 1;
    if (overall >= CHATS_PER_DAY) throw new HttpError(429, "day_cap");
    // No message budget before the date: only the daily caps above apply.
    const mid = randomUUID();
    await exec("insert into messages (id, pinky_id, from_id, body, created_at) values ($1,$2,$3,$4,$5)", [mid, id, a.id, body, t]);
    await note(mine_other(pk, a.id), t); // one neutral, quiet-hours-aware notification
    return { status: 201, body: { id: mid, at: t } };
  });
  const mine_other = (pk, me) => (pk.a_id === me ? pk.b_id : pk.a_id);

  route("POST", "/pinkies/:id/answer", async (req, a, [id]) => {
    const pk = await mine(id, a.id); const ans = req.body?.answer;
    if (!["yes", "no", "didnt_meet"].includes(ans)) throw bad("answer");
    if (!pk.starts_at || now() < closeAskAt(new Date(Number(pk.starts_at))).getTime()) throw new HttpError(409, "too_early");
    await exec(`update pinkies set ${pk.a_id === a.id ? "ans_a" : "ans_b"}=$1 where id=$2`, [ans, id]);
    const after = await one("select * from pinkies where id=$1", [id]);
    if (after.ans_a === "yes" && after.ans_b === "yes") await endPinky(id, "second_date"); // both yes: the plan is done, a new one can start
    return { ok: true };
  });
  route("POST", "/pinkies/:id/end", async (req, a, [id]) => {
    await mine(id, a.id);
    if (!["friends", "kindly"].includes(req.body?.kind)) throw bad("kind");
    await endPinky(id, req.body.kind); // plan and chat are deleted like any ending; no free-typed message
    return { ok: true };
  });
  route("POST", "/pinkies/:id/safe", async (req, a, [id]) => {
    await mine(id, a.id);
    if (!["safe", "help"].includes(req.body?.answer)) throw bad("answer");
    await exec("insert into safe_arrivals (pinky_id, account_id, answer, created_at) values ($1,$2,$3,$4) on conflict (pinky_id, account_id) do update set answer=$3, created_at=$4", [id, a.id, req.body.answer, now()]);
    if (req.body.answer === "help") await exec("insert into reports (id, reporter, target, reason, details, critical, created_at) values ($1,$2,$3,'unsafe','home safe check: help',true,$4)", [randomUUID(), a.id, mine_other(await mine(id, a.id), a.id), now()]);
    return { ok: true, helplines: ["191", "1669", "1155", "1323", "1300"] };
  });

  // ---- safety -------------------------------------------------------------------------------------------------
  route("POST", "/blocks", async (req, a) => {
    const target = String(req.body?.accountId ?? "");
    if (!target || target === a.id) throw bad("target");
    await exec("insert into blocks (blocker, blocked, created_at) values ($1,$2,$3) on conflict (blocker, blocked) do nothing", [a.id, target, now()]);
    for (const pk of await query("select id from pinkies where state='active' and ((a_id=$1 and b_id=$2) or (a_id=$2 and b_id=$1))", [a.id, target])) await endPinky(pk.id, "blocked");
    await exec("delete from hooks where (from_id=$1 and to_id=$2) or (from_id=$2 and to_id=$1)", [a.id, target]);
    await exec("insert into audit_log (id, actor, action, target, created_at) values ($1,null,'block',null,$2)", [randomUUID(), now()]); // never says who
    return { ok: true };
  });
  route("POST", "/reports", async (req, a) => {
    const b = req.body ?? {};
    if (!REPORT_REASONS.has(b.reason) || typeof b.targetId !== "string") throw bad("report");
    const details = b.details == null ? null : String(b.details).slice(0, 1000);
    const critical = b.critical === true;
    if (!critical) { // a critical report is never rate limited
      const t = now() - DAY;
      if ((await one("select count(*) as n from reports where reporter=$1 and target=$2 and created_at>$3", [a.id, b.targetId, t])).n * 1 >= 1) throw new HttpError(429, "slow_down");
      if ((await one("select count(*) as n from reports where reporter=$1 and created_at>$2", [a.id, t])).n * 1 >= 10) throw new HttpError(429, "slow_down");
    }
    await exec("insert into reports (id, reporter, target, reason, details, critical, created_at) values ($1,$2,$3,$4,$5,$6,$7)", [randomUUID(), a.id, b.targetId, b.reason, details, critical, now()]);
    return { status: 201, body: { ok: true, helplines: critical ? ["191", "1669", "1155", "1323", "1300"] : [] } };
  });

  // ---- staff: totals only, and the moderation queue --------------------------------------------------------------
  route("GET", "/admin/reports", async (req) => {
    staffOnly(req, adminToken);
    return { items: await query("select id, reason, critical, status, created_at from reports order by critical desc, created_at asc limit 50") }; // no names, no message text
  });
  route("POST", "/admin/reports/:id", async (req, _a, [id]) => {
    staffOnly(req, adminToken);
    if (!["in_review", "actioned", "dismissed"].includes(req.body?.status)) throw bad("status");
    await exec("update reports set status=$1 where id=$2", [req.body.status, id]);
    await exec("insert into audit_log (id, actor, action, target, created_at) values ($1,'staff',$2,$3,$4)", [randomUUID(), `report_${req.body.status}`, id, now()]);
    return { ok: true };
  });
  route("GET", "/admin/metrics", async (req) => {
    staffOnly(req, adminToken);
    const total = async (sql) => { const n = (await one(sql)).n * 1; return n < K_THRESHOLD ? null : Math.floor(n / ROUND_TO) * ROUND_TO; }; // totals from 10 up, rounded to 5
    return { members: await total("select count(*) as n from accounts where status='active'"), activePlans: await total("select count(*) as n from pinkies where state='active'"), reportsOpen: await total("select count(*) as n from reports where status='open'") };
  });

  // ---- retention --------------------------------------------------------------------------------------------
  async function retention() {
    const t = now(), r = {};
    const old = await query("select id from accounts where status='deactivated' and deactivated_at<$1", [t - DEACTIVATED_RETENTION_DAYS * DAY]);
    const gone = [];
    for (const { id } of old) if (!(await one("select 1 as x from reports where target=$1 and status in ('open','in_review')", [id]))) gone.push({ id }); // a moderation hold keeps the data
    for (const { id } of gone) for (const tbl of [["profiles", "account_id"], ["pins", "account_id"], ["hours", "account_id"], ["consents", "account_id"], ["notifications", "account_id"], ["sessions", "account_id"], ["hooks", "from_id"], ["hooks", "to_id"], ["safe_arrivals", "account_id"], ["accounts", "id"]]) await exec(`delete from ${tbl[0]} where ${tbl[1]}=$1`, [id]);
    r.accountsPurged = gone.length;
    await exec("delete from messages where created_at<$1", [t - CHAT_RETENTION_DAYS * DAY]);
    await exec("delete from notifications where (read_at is not null and read_at<$1) or created_at<$2", [t - READ_NOTE_DAYS * DAY, t - UNREAD_NOTE_DAYS * DAY]);
    await exec("delete from sessions where last_used_at<$1 or created_at<$2", [t - IDLE_DAYS * DAY, t - SESSION_DAYS * DAY]);
    return r;
  }
  route("POST", "/cron/retention", async (req) => { staffOnly(req, cronSecret); return retention(); });

  // ---- http -----------------------------------------------------------------------------------------------
  async function handle(req, res) {
    const send = (status, body) => { res.statusCode = status; res.setHeader("content-type", "application/json"); res.setHeader("cache-control", "no-store"); res.end(JSON.stringify(body)); };
    try {
      const url = new URL(req.url, "http://x");
      // On Vercel every /api/v1/* is rewritten to one function with the original path in ?path=.
      const path = url.pathname === "/api/v1/index" ? "/" + (url.searchParams.get("path") ?? "") : url.pathname.replace(/^\/api\/v1/, "") || "/";
      req.ip = String(req.headers["x-forwarded-for"] ?? req.socket?.remoteAddress ?? "").split(",")[0].trim();
      const origin = req.headers.origin;
      if (origin && req.method !== "GET" && new URL(origin).host !== req.headers.host) return send(403, { error: "origin" });
      const hit = routes.find((r) => r.method === req.method && r.re.test(path));
      if (!hit) return send(404, { error: "not_found" });
      if (["POST", "PUT"].includes(req.method)) {
        let raw = req.body;
        if (raw === undefined) { const chunks = []; let n = 0; for await (const c of req) { n += c.length; if (n > 65_536) return send(413, { error: "too_large" }); chunks.push(c); } raw = Buffer.concat(chunks).toString("utf8"); }
        req.body = typeof raw === "string" ? (raw ? j(raw, null) : {}) : raw;
        if (req.body === null) return send(400, { error: "body" });
      }
      const pub = ["/health", "/auth/anon"].includes(path) || path.startsWith("/admin") || path.startsWith("/cron");
      const account = pub ? null : await auth(req);
      const out = await hit.fn(req, account, hit.re.exec(path).slice(1));
      if (out && out.status && out.body) return send(out.status, out.body);
      return send(200, out ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return send(e.status, { error: e.code });
      if (process.env.KOI_DEBUG) console.error(e);
      return send(500, { error: "server" }); // never echo internals
    }
  }
  return { handle, migrate, retention };
}
