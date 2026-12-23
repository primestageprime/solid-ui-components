// Refuses a prototype page that formats a full date itself: a call to
// toLocaleDateString or Intl.DateTimeFormat whose options name both a day and
// a year. Pages write days with `dayText` (dayText.ts) instead. Weekday names,
// and month names on a chart's axis, are fine. This check and the DayText type
// are the named evidence for the `dates` rule on a needs page.
// `node prototypes/page-kit/datesCheck.mjs`; exit 0 when no page does it.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", "dist", "search.json"]);
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  if (SKIP.has(name) || name.startsWith("dist-") || name.startsWith(".")) return [];
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
});
/** The text of each call, up to its closing parenthesis. */
const calls = (src) => [...src.matchAll(/(toLocaleDateString|DateTimeFormat)\s*\(/g)].map((m) => {
  let depth = 0;
  for (let i = m.index + m[0].length - 1; i < src.length; i++) {
    if (src[i] === "(") depth++;
    else if (src[i] === ")" && --depth === 0) return { at: m.index, text: src.slice(m.index, i + 1) };
  }
  return { at: m.index, text: src.slice(m.index) };
});
const found = walk(root).flatMap((file) => {
  const src = readFileSync(file, "utf8");
  return calls(src)
    .filter((c) => /\bday\b/.test(c.text) && /\byear\b/.test(c.text))
    .map((c) => `${relative(root, file)}:${src.slice(0, c.at).split("\n").length}`);
});
if (found.length > 0) {
  console.error(`✗ dates: a page formats a full date itself; use dayText (page-kit/dayText.ts):\n  ${found.join("\n  ")}`);
  process.exit(1);
}
console.log("✓ dates: no page formats a full date itself");
