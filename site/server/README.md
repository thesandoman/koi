# Koi backend

A Node API (`/api/v1/*`) on PostgreSQL. The same handler runs on Railway (`server.mjs`) and on Vercel (`api/v1/[...slug].js`).

**Turn it on:** set `DATABASE_URL` to any Postgres connection string. The schema is created on first request. Optional: `ADMIN_TOKEN` (moderation queue and totals) and `CRON_SECRET` (nightly retention at `/api/v1/cron/retention`; Vercel calls it from `vercel.json`). Without `DATABASE_URL` every route answers `503 backend_not_configured`.

**Rules** are not rewritten here: `gen/` is generated from `app/src/rules/*.ts` (`npm run gen:rules`), and a test fails if it drifts.

**Tests:** `npm run test:api` runs 14 integration tests against an in-memory Postgres (pg-mem): private one-sided hooks, silent compatibility, no pre-date budget, chat guards and daily caps, quiet hours, plan rules, profile visibility (404 for strangers, match-only full profile), blocks, reports and rate limits, dating-off deletion, append-only consents, totals from 10 rounded to 5, and retention with moderation holds.

**Not built yet:** the app still runs on local sample data; it does not call this API. Sign-in is an anonymous device account (no email provider is set up), and push delivery (Expo) is not wired: the server only records neutral notifications and their quiet-hours send time.
