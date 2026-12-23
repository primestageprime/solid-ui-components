// The port check: the page in the app is the prototype's composition, copied.
//
//   node prototypes/page-kit/portCheck.mjs <prototype page dir> <app page dir>
//   node prototypes/page-kit/portCheck.mjs <prototype page dir>   (step 1 only)
//
// Every page build runs step 1 on the page's page/ folder (vite.page.ts), so a
// composition that reads its store directly fails from the first draft.
//
// A page keeps its composition in one folder (by convention `<page>/page/`):
// the SUI parts, how they nest and size, and the typed data and callbacks they
// take. Porting copies that folder into the app unchanged; only the data and
// actions behind it change, from the sample store to the app's. This check
// proves it, before the page goes to the app's staging:
//
// 1. the composition imports only SUI, solid-js and its own files, so it can
//    be copied (no sample store, no blueprint kit);
// 2. every file of it is in the app folder, the same once SUI's import path is
//    written as the package's;
// 3. the app folder adds no file of its own.
//
// Any difference fails, with a diff. A change the app needs goes into the
// prototype first, where the person sees it, and is copied again (Adlai,
// 2026-12-23: "once you have a page that's just composed SUI components ...
// the next step ... is basically just to copy it into Thorcasting").
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SUI = "@primestageprime/solid-ui-components";
const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : /\.(ts|tsx|css)$/.test(name) ? [relative(dir, path)] : [];
});
const specifiers = (src) => [...src.matchAll(/(?:import|export)[^"']*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']/g)].map((m) => m[1] ?? m[2]);
/** A relative path into SUI's own src, as a prototype in this repo imports it. */
const intoSui = (spec) => /^(\.\.\/)+src(\/index(\.ts)?)?$/.test(spec);
const allowed = (spec) => spec === SUI || spec.startsWith(`${SUI}/`) || intoSui(spec) || spec === "solid-js" || spec.startsWith("solid-js/") || /^\.\.?\/(?!\.\.)/.test(spec) && !spec.startsWith("../");
const asApp = (src) => src.replace(/(["'])((?:\.\.\/)+src(?:\/index(?:\.ts)?)?)\1/g, `$1${SUI}$1`);

/** Step 1: what in the composition can't be carried over as it is. */
export const importFaults = (from) => files(from).flatMap((f) =>
  specifiers(readFileSync(join(from, f), "utf8")).filter((s) => !allowed(s))
    .map((spec) => `${f}: imports "${spec}"; a composition takes its data and callbacks as typed props, so it imports only SUI, solid-js and its own files`));

/** Steps 1 to 3. */
export const portFaults = (from, to) => {
const faults = importFaults(from);
const ours = files(from);
for (const f of ours) {
  const src = readFileSync(join(from, f), "utf8");
  const there = join(to, f);
  if (!existsSync(there)) { faults.push(`${f}: missing from the app`); continue; }
  if (asApp(src) !== readFileSync(there, "utf8")) {
    const d = spawnSync("diff", ["-u", "--label", `prototype/${f}`, "--label", `app/${f}`, "-", there], { input: asApp(src), encoding: "utf8" });
    faults.push(`${f}: differs from the prototype\n${d.stdout}`);
  }
}
for (const f of existsSync(to) ? files(to) : []) if (!ours.includes(f)) faults.push(`${f}: in the app only; add it to the prototype first, where the person sees it`);
return faults;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [from, to] = process.argv.slice(2).map((p) => p && resolve(p));
  if (!from) {
    console.error("usage: node prototypes/page-kit/portCheck.mjs <prototype page dir> [<app page dir>]");
    process.exit(2);
  }
  const faults = to ? portFaults(from, to) : importFaults(from);
  const what = to ? "the app's page is the prototype's composition" : "the composition can be carried over as it is";
  if (faults.length) {
    console.error(`✗ port: not so that ${what} (${faults.length}):\n\n${faults.join("\n")}`);
    process.exit(1);
  }
  console.log(`✓ port: ${what}`);
}
