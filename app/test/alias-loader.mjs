import { pathToFileURL, fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import path from "node:path";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
export async function resolve(spec, ctx, next) {
  if (spec.startsWith("@/")) { let p = path.join(root, spec.slice(2)); for (const e of [".ts", ".tsx", "/index.ts"]) if (existsSync(p + e)) { p += e; break; } return next(pathToFileURL(p).href, ctx); }
  return next(spec, ctx);
}
