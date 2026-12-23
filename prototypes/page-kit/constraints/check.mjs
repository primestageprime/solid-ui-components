// The constraints check, run by `npm run push:staging` only when a push touches
// prototypes/ (so every other push gains no time):
// 1. every file in primestage/ is imported by index.ts, so no view or override is missed;
// 2. the files type-check strictly, with noUnusedLocals (a view not exported
//    fails), and refused.ts's lines are still refused;
// 3. the files load: a misplaced add or override, or the wrong override of a
//    law, throws there (overrides.mjs loads them and lists every override);
// 4. no prototype page formats a full date itself (datesCheck.mjs).
// `node prototypes/page-kit/constraints/check.mjs`; exit 0 when all pass.
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "primestage");
const index = readFileSync(join(dir, "index.ts"), "utf8");
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
const loose = files
  .filter((f) => f !== "index.ts" && f !== "refused.ts")
  .filter((f) => !index.includes(`from "./${f.replace(/\.ts$/, "")}"`));
const fail = (why) => { console.error(`✗ constraints: ${why}`); process.exit(1); };
if (loose.length > 0) fail(`index.ts doesn't import ${loose.join(", ")}, so its views and overrides would be missed.`);

const tsc = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx", [
  "tsc", "--ignoreConfig", "--noEmit", "--strict", "--noUnusedLocals", "--target", "es2022",
  "--module", "esnext", "--moduleResolution", "bundler", "--skipLibCheck", "--types", "node",
  ...files.map((f) => join(dir, f)),
], { stdio: "inherit" });
if (tsc.status !== 0) fail("the type check failed (above).");

const load = spawnSync(process.execPath, [join(here, "overrides.mjs")], { encoding: "utf8" });
if (load.status !== 0) fail(`the files don't load:\n${load.stderr.trim()}`);
const dates = spawnSync(process.execPath, [join(here, "..", "datesCheck.mjs")], { stdio: "inherit" });
if (dates.status !== 0) fail("a page formats a full date itself (above).");
console.log("✓ constraints: imported, type-checked and loaded");
