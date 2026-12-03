// Generates the server's copies of the shared rules from the app's TypeScript (one source of truth).
// Run from site/: node scripts/gen-rules.mjs. The generated files are committed because Railway builds from site/ only.
import { readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
const src = new URL("../../app/src/rules/", import.meta.url);
for (const f of ["pinky-core", "koi-rules"]) {
  const ts = readFileSync(new URL(`${f}.ts`, src), "utf8");
  const js = stripTypeScriptTypes(ts, { mode: "strip" }).replace(/from "\.\/pinky-core"/g, 'from "./pinky-core.js"');
  writeFileSync(new URL(`../server/gen/${f}.js`, import.meta.url), `// GENERATED from app/src/rules/${f}.ts by scripts/gen-rules.mjs. Do not edit.\n${js}`);
}
console.log("rules generated");
