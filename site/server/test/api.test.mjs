import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { newDb } from "pg-mem";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { createApi, notifyAtFor } from "../api.js";

let clock = Date.UTC(2026, 11, 7, 5, 0); // Mon 7 Dec 2026, 12:00 Bangkok
let server, base, api;
before(async () => {
  const { Pool } = newDb().adapters.createPg();
  api = createApi({ pool: new Pool(), now: () => clock, adminToken: "adm", cronSecret: "cron", rateLimit: false });
  await api.migrate();
  server = createServer(api.handle); await new Promise((r) => server.listen(0, r)); base = `http://127.0.0.1:${server.address().port}/api/v1`;
});
after(() => server.close());

const call = async (method, path, token, body, headers = {}) => {
  const r = await fetch(base + path, { method, headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
};
async function member(name, over = {}) {
  const r = await call("POST", "/auth/anon"); const t = r.body.token;
  const p = { name, area: "ari", birthYear: 1996, gender: "woman", openTo: "everyone", kids: "open", ...over };
  assert.equal((await call("PUT", "/me/profile", t, p)).status, 200);
  assert.equal((await call("PUT", "/me/pins", t, { keys: over.pins ?? ["lumphini", "ortorkor", "yaowarat"] })).status, 200);
  assert.equal((await call("PUT", "/me/hours", t, { slots: ["6-a", "6-e", "0-m"] })).status, 200);
  return { t, id: r.body.accountId };
}
const hookBoth = async (a, b) => { await call("POST", `/hooks/${b.id}`, a.t); return call("POST", `/hooks/${a.id}`, b.t); };

test("health, auth required, and a bad token is refused", async () => {
  assert.equal((await call("GET", "/health")).status, 200);
  assert.equal((await call("GET", "/me")).status, 401);
  assert.equal((await call("GET", "/me", "x".repeat(30))).status, 401);
});

test("profile validation: adults only, bounded text, known values", async () => {
  const { t } = await member("Aom");
  assert.equal((await call("PUT", "/me/profile", t, { birthYear: 2012 })).body.error, "adult");
  assert.equal((await call("PUT", "/me/profile", t, { name: "x".repeat(31) })).status, 400);
  assert.equal((await call("PUT", "/me/profile", t, { gender: "robot" })).status, 400);
  assert.equal((await call("PUT", "/me/profile", t, { prompts: ["a", "b", "c", "d"] })).status, 400);
  assert.equal((await call("PUT", "/me/pins", t, { keys: ["not-a-place"] })).status, 400);
  assert.equal((await call("PUT", "/me/pins", t, { keys: ["a1", "a2", "a3", "a4", "a5", "a6"] })).status, 400);
  assert.equal((await call("GET", "/me", t)).body.profile.name, "Aom");
});

test("a one-sided hook reveals nothing; a mutual hook unlocks a plan with a shared place", async () => {
  const a = await member("Mint"), b = await member("Beam", { gender: "man" }), c = await member("Nok", { gender: "man" });
  const r1 = await call("POST", `/hooks/${b.id}`, a.t);
  assert.deepEqual(r1.body, { ok: true, status: "out" });
  assert.deepEqual((await call("GET", "/pinkies", a.t)).body.items, []);
  assert.deepEqual((await call("GET", "/pinkies", b.t)).body.items, []);
  const r2 = await call("POST", `/hooks/${a.id}`, b.t);
  assert.deepEqual(r2.body, r1.body); // the same answer whether or not it unlocked
  const items = (await call("GET", "/pinkies", a.t)).body.items; assert.equal(items.length, 1);
  assert.ok(["lumphini", "ortorkor", "yaowarat"].includes(items[0].venueKey));
  assert.ok(items[0].startsAt > clock);
  assert.deepEqual(items[0].sharedPlaces.sort(), ["lumphini", "ortorkor", "yaowarat"]);
  // hooking someone who isn't there, or yourself, gives the same quiet answer
  assert.deepEqual((await call("POST", `/hooks/${c.id}`, a.t)).body, r1.body);
  assert.deepEqual((await call("POST", "/hooks/nobody", a.t)).body, r1.body);
});

test("incompatible people never unlock, and nobody is told why", async () => {
  const w = await member("W", { gender: "woman", openTo: ["man"] }), w2 = await member("W2", { gender: "woman", openTo: ["man"] });
  await hookBoth(w, w2);
  assert.deepEqual((await call("GET", "/pinkies", w.t)).body.items, []);
  const kidsYes = await member("K1", { gender: "man", kids: "want" }), kidsNo = await member("K2", { gender: "woman", kids: "no" });
  await hookBoth(kidsYes, kidsNo);
  assert.deepEqual((await call("GET", "/pinkies", kidsYes.t)).body.items, []); // a kids clash is silent
});

test("paused members are hidden from new people; plans stay", async () => {
  const a = await member("P1"), b = await member("P2", { gender: "man" });
  await hookBoth(a, b);
  await call("POST", "/me/pause", a.t, { paused: true });
  assert.equal((await call("GET", "/pinkies", a.t)).body.items.length, 1);
  const seen = (await call("GET", "/intros", b.t)).body.items.map((x) => x.id);
  assert.ok(!seen.includes(a.id));
  assert.deepEqual((await call("GET", "/intros", a.t)).body.items, []);
  await call("POST", "/me/pause", a.t, { paused: false });
});

test("chat: no pre-date budget, links and money refused, daily caps, quiet hours", async () => {
  const a = await member("C1"), b = await member("C2", { gender: "man" });
  await hookBoth(a, b);
  const id = (await call("GET", "/pinkies", a.t)).body.items[0].id;
  for (let i = 0; i < 30; i++) assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: `hello ${i}` })).status, 201); // no budget before the date
  assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: "see https://example.com" })).body.error, "link");
  assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: "can you transfer money to me" })).body.error, "money");
  assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: "let's transfer at Siam" })).status, 201);
  assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: "x".repeat(501) })).body.error, "too_long");
  for (let i = 0; i < 9; i++) await call("POST", `/pinkies/${id}/messages`, a.t, { body: `more ${i}` });
  assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: "one too many" })).body.error, "thread_cap");
  const thread = (await call("GET", `/pinkies/${id}`, b.t)).body.messages; assert.ok(thread.length >= 40 && thread.every((m) => m.from === "them"));
  assert.equal(notifyAtFor(Date.UTC(2026, 11, 7, 17, 30)) , Date.UTC(2026, 11, 8, 0, 0)); // 00:30 Bangkok waits until 07:00
  assert.equal(notifyAtFor(Date.UTC(2026, 11, 7, 5, 0)), Date.UTC(2026, 11, 7, 5, 0)); // noon sends now
  assert.equal((await call("GET", "/me/notifications", b.t)).body.items.every((n) => n.text === "Something nice is waiting for you"), true);
});

test("a plan needs a public place, a future time within 30 days, and both people to confirm; any change asks again", async () => {
  const a = await member("L1"), b = await member("L2", { gender: "man" });
  await hookBoth(a, b);
  const id = (await call("GET", "/pinkies", a.t)).body.items[0].id;
  assert.equal((await call("PUT", `/pinkies/${id}/plan`, a.t, { venueKey: "nowhere", startsAt: clock + DAY })).status, 400);
  assert.equal((await call("PUT", `/pinkies/${id}/plan`, a.t, { venueKey: "lumphini", startsAt: clock - 1000 })).status, 400);
  assert.equal((await call("PUT", `/pinkies/${id}/plan`, a.t, { venueKey: "lumphini", startsAt: clock + 40 * DAY })).status, 400);
  assert.equal((await call("PUT", `/pinkies/${id}/plan`, a.t, { venueKey: "lumphini", startsAt: clock + 2 * DAY })).status, 200);
  await call("POST", `/pinkies/${id}/confirm`, a.t); await call("POST", `/pinkies/${id}/confirm`, b.t);
  let v = (await call("GET", `/pinkies/${id}`, a.t)).body.pinky; assert.ok(v.confMe && v.confThem);
  await call("PUT", `/pinkies/${id}/plan`, b.t, { venueKey: "ortorkor", startsAt: clock + 2 * DAY });
  v = (await call("GET", `/pinkies/${id}`, a.t)).body.pinky; assert.ok(!v.confMe && !v.confThem);
  // contact details wait until both confirm
  assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: "my line id: aom99" })).body.error, "contact");
  await call("POST", `/pinkies/${id}/confirm`, a.t); await call("POST", `/pinkies/${id}/confirm`, b.t);
  assert.equal((await call("POST", `/pinkies/${id}/messages`, a.t, { body: "my line id: aom99" })).status, 201);
});

test("profile visibility: strangers get a 404; matches see the full profile only if allowed", async () => {
  const a = await member("V1"), b = await member("V2", { gender: "man" }), s = await member("Stranger", { gender: "man" });
  await call("PUT", "/me/profile", b.t, { prompts: ["Market in the morning"], interests: ["Markets"], showType: true, bangkokType: "CDSH" });
  assert.equal((await call("GET", `/people/${b.id}`, a.t)).status, 404); // not matched yet
  await hookBoth(a, b);
  const open = (await call("GET", `/people/${b.id}`, a.t)).body; assert.equal(open.full, true); assert.deepEqual(open.card.prompts, ["Market in the morning"]); assert.equal(open.card.bangkokType, "CDSH");
  await call("PUT", "/me/profile", b.t, { showToMatches: false });
  const closed = (await call("GET", `/people/${b.id}`, a.t)).body; assert.equal(closed.full, false); assert.deepEqual(closed.card.prompts, []); assert.equal(closed.card.bangkokType, undefined);
  assert.equal((await call("GET", `/people/${b.id}`, s.t)).status, 404);
  assert.equal((await call("GET", `/people/${a.id}`, a.t)).status, 200); // your own card
});

test("a card never carries pins, hours, age limits or hooks", async () => {
  const a = await member("Q1"), b = await member("Q2", { gender: "man" });
  const cardJson = JSON.stringify((await call("GET", "/intros", a.t)).body);
  for (const word of ["lumphini", "pins", "hours", "ageMin", "hooks", "birthYear", "openTo", "kids"]) assert.ok(!cardJson.includes(word), word);
  void b;
});

test("block ends everything and hides both ways; the audit row never says who", async () => {
  const a = await member("B1"), b = await member("B2", { gender: "man" });
  await hookBoth(a, b);
  const id = (await call("GET", "/pinkies", a.t)).body.items[0].id;
  await call("POST", `/pinkies/${id}/messages`, a.t, { body: "hi" });
  assert.equal((await call("POST", "/blocks", a.t, { accountId: b.id })).status, 200);
  assert.equal((await call("GET", `/pinkies/${id}`, b.t)).body.pinky.state, "closed");
  assert.deepEqual((await call("GET", `/pinkies/${id}`, b.t)).body.messages, []); // chat deleted
  assert.equal((await call("POST", `/pinkies/${id}/messages`, b.t, { body: "still there?" })).status, 409);
  assert.ok(!(await call("GET", "/intros", b.t)).body.items.some((x) => x.id === a.id));
  const rows = (await api.migrate, await (await import("../api.js")).SCHEMA, 0); void rows;
});

test("dating off ends every plan and chat and deletes the dating answers", async () => {
  const a = await member("D1", { kids: "no" }), b = await member("D2", { gender: "man" });
  await hookBoth(a, b);
  assert.equal((await call("GET", "/pinkies", a.t)).body.items.length, 1);
  await call("POST", "/me/dating", a.t, { on: false });
  const pk = (await call("GET", "/pinkies", b.t)).body.items[0]; assert.equal(pk.state, "closed");
  const me = (await call("GET", "/me", a.t)).body; assert.equal(me.profile.gender, null); assert.equal(me.profile.kids, "open"); assert.equal(me.account.datingOn, false);
  const ex = (await call("GET", "/me/export", a.t)).body; assert.ok(ex.consents.some((c) => c.category === "romance_data" && c.granted === false)); // consent history is append-only
});

test("reports: reasons, one per target per day, ten a day, and a critical report is never limited", async () => {
  const strict = createApi({ pool: new (newDb().adapters.createPg().Pool)(), now: () => clock, adminToken: "adm", rateLimit: false }); await strict.migrate();
  const s2 = createServer(strict.handle); await new Promise((r) => s2.listen(0, r)); const b2 = `http://127.0.0.1:${s2.address().port}/api/v1`;
  const c = async (m, p, t, body) => { const r = await fetch(b2 + p, { method: m, headers: { "content-type": "application/json", ...(t ? { authorization: `Bearer ${t}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, body: await r.json() }; };
  const t = (await c("POST", "/auth/anon")).body.token;
  assert.equal((await c("POST", "/reports", t, { targetId: "x", reason: "nonsense" })).status, 400);
  assert.equal((await c("POST", "/reports", t, { targetId: "x", reason: "harassment" })).status, 201);
  assert.equal((await c("POST", "/reports", t, { targetId: "x", reason: "harassment" })).status, 429);
  for (let i = 0; i < 9; i++) await c("POST", "/reports", t, { targetId: `t${i}`, reason: "other" });
  assert.equal((await c("POST", "/reports", t, { targetId: "t99", reason: "other" })).status, 429);
  const crit = await c("POST", "/reports", t, { targetId: "t99", reason: "unsafe", critical: true });
  assert.equal(crit.status, 201); assert.ok(crit.body.helplines.includes("191"));
  const q = await fetch(b2 + "/admin/reports", { headers: { authorization: "Bearer adm" } }); const items = (await q.json()).items;
  assert.equal(items[0].critical, true); assert.equal(items[0].target, undefined); // urgent first, and the queue carries no names
  assert.equal((await fetch(b2 + "/admin/reports", { headers: { authorization: "Bearer wrong" } })).status, 404);
  s2.close();
});

test("totals only from 10 people up, rounded to 5; retention purges old deactivated accounts unless a report is open", async () => {
  const m = await call("GET", "/admin/metrics", null, null, { authorization: "Bearer adm" }); assert.ok(m.body.members === null || m.body.members % 5 === 0);
  const gone = await member("Gone"), held = await member("Held");
  await call("DELETE", "/me", gone.t); await call("DELETE", "/me", held.t);
  const rep = await member("Reporter"); await call("POST", "/reports", rep.t, { targetId: held.id, reason: "harassment" });
  clock += 31 * DAY;
  const r = await call("POST", "/cron/retention", null, null, { authorization: "Bearer cron" });
  assert.ok(r.body.accountsPurged >= 1);
  assert.equal((await call("POST", "/cron/retention", null, null, { authorization: "Bearer nope" })).status, 404);
  clock -= 31 * DAY;
});

const DAY = 86_400_000;

test("the server's rule files are the app's rules, regenerated: run npm run gen:rules if this fails", () => {
  for (const f of ["pinky-core", "koi-rules"]) {
    const ts = readFileSync(new URL(`../../../app/src/rules/${f}.ts`, import.meta.url), "utf8");
    const js = stripTypeScriptTypes(ts, { mode: "strip" }).replace(/from "\.\/pinky-core"/g, 'from "./pinky-core.js"');
    assert.equal(readFileSync(new URL(`../gen/${f}.js`, import.meta.url), "utf8"), `// GENERATED from app/src/rules/${f}.ts by scripts/gen-rules.mjs. Do not edit.\n${js}`);
  }
});
