# masterdating.md audit against Koi (2026-12-04)

Read in full. Findings, and what was done.

| Finding | Severity | Done |
|---|---|---|
| "Let it rest" on the koi called dating-off, which ends every plan and chat. A casual toggle destroyed matches. | Glaring | Split: resting (pause) hides you from new people and keeps plans and chats; "Turn dating off" is separate, confirmed, and ends everything. |
| Money scan flagged any "transfer" ("transfer at Siam"). | Glaring | Narrowed to money phrases (baht, send money, PromptPay, bank account, crypto, gift cards, 3-digit THB). Unit-tested. |
| No per-chat or daily message caps. | Gap | 40 a day per chat and 120 a day overall, with the blueprint's copy; nudge to plan a date after 30 messages. |
| Message limit was 1000. | Gap | 500. |
| No kids, goal or pace answers; no silent clash check. | Gap | Three sign-up questions; a kids clash (yes against no) silently blocks an unlock. Unit-tested. |
| Report was one tap with no reason, no "I feel unsafe", no helplines. | Gap | Nine-reason report, critical flag, helplines (191, 1669, 1155, 1323, 1300; verify before launch). |
| No "home safe?" check after a date. | Gap | Opt-in after the plan time; "I need help" shows the helplines. |
| No data export. | Gap (PDPA) | "Download my data" in Me (JSON). |
| Bangkok Type was four manual picks, so the blueprint's maths had nothing to run on. | Gap | Ten-scenario quiz, scoring and type assignment copied from sections 1.4 and 1.5 (margins, twins excluded, affinity weight 0.4, range, rough start under 10). Unit-tested. |

## Not done (needs a decision or backend)

- Pre-date message budget: Koi keeps `pinky-core.ts`'s own cap rather than the blueprint's 25 each.
- Quiet hours (23:00 to 07:00), push notifications, per-pair "met in person" check-in (Koi has no events), moderation queue and admin roles, consent history, retention jobs, session lifetimes. These need the backend, which is not built.
- Twin pairs and follow-up questions in the quiz; the quiz has 10 scenarios, not 16, so a few members will see "a rough start".
- Blueprint says profiles are visible only to people you've met. Koi shows a daily set of strangers by design; this is a product difference, not a bug.
