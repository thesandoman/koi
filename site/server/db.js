// Connects to PostgreSQL when DATABASE_URL is set (Railway Postgres, Neon, Vercel Postgres: any standard connection string).
import pg from "pg";
import { createApi } from "./api.js";

let api = null, starting = null;
export async function getApi() {
  if (api) return api;
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  starting ??= (async () => {
    const pool = new pg.Pool({ connectionString: url, max: 5, ssl: /sslmode=disable|localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false } });
    const a = createApi({ pool });
    await a.migrate();
    api = a;
    return a;
  })();
  return starting;
}

/** A request handler for Node http and for Vercel functions. Without a database it says so plainly. */
export async function handleApi(req, res) {
  const a = await getApi().catch(() => null);
  if (!a) { res.statusCode = 503; res.setHeader("content-type", "application/json"); return res.end(JSON.stringify({ error: "backend_not_configured" })); }
  return a.handle(req, res);
}
