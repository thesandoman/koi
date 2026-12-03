import assert from "node:assert/strict";
import { assertAdult, kidsClash, scanMessage, unlockOk, MESSAGE_MAX, THREAD_PER_DAY, CHATS_PER_DAY, NUDGE_AFTER } from "../src/rules/koi-rules.ts";

// Money talk is caught, everyday words are not.
for (const m of ["can you transfer money to me", "ส่ง promptpay มาให้หน่อย", "send me some cash", "my bank account is", "buy a gift card", "โอนเงินมาก่อน", "give me 500 thb"]) assert.equal(scanMessage(m, false), "money", m);
for (const m of ["let's transfer at Siam", "I get on the BTS, then transfer to the MRT", "see you at Lumphini", "ขอโทษนะ มาสายนิดหน่อย"]) assert.equal(scanMessage(m, false), "ok", m);
// Links and contact details wait until the plan is confirmed by both.
assert.equal(scanMessage("see https://example.com", true), "link");
assert.equal(scanMessage("my line id: aom99", false), "contact");
assert.equal(scanMessage("my line id: aom99", true), "ok");
// Length, caps and constants from the blueprint.
assert.equal(scanMessage("x".repeat(MESSAGE_MAX + 1), false), "too_long");
assert.deepEqual([MESSAGE_MAX, THREAD_PER_DAY, CHATS_PER_DAY, NUDGE_AFTER], [500, 40, 120, 30]);
// Kids clash: a yes against a no, silently.
assert.ok(kidsClash("want", "no")); assert.ok(kidsClash("no", "have_more")); assert.ok(kidsClash("have_done", "want"));
assert.ok(!kidsClash("want", "open")); assert.ok(!kidsClash("no", "have_done")); assert.ok(!kidsClash("open", "open"));
// Adults only, and both age ranges must hold.
assert.ok(!assertAdult(2010, new Date("2026-12-04"))); assert.ok(assertAdult(2000, new Date("2026-12-04")));
assert.ok(unlockOk({ age: 30, ageMin: 25, ageMax: 40 }, { age: 28, ageMin: 26, ageMax: 38 }));
assert.ok(!unlockOk({ age: 30, ageMin: 25, ageMax: 40 }, { age: 45, ageMin: 26, ageMax: 50 }));
console.log("koi rules: all checks passed");
