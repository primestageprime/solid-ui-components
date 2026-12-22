// SUI search for each section, rerun on every build (Adlai, 2026-12-22: "the
// workflow should watch for changes and re-do those searches").
//
// A page names each section's need in words in `needs.json` (section name ->
// need). On every build, `suiSearch()` asks SUI's own finder
// (`scripts/find.mjs`, the same ranking as `npm run find`) for each need on the
// SUI checkout being built, and writes `search.json` beside the page: the SUI
// commit it searched, each section's parts, and every deprecated part with
// its successor. The blueprint offers what the search found, never a part SUI
// marks deprecated, and marks a found part the page has no demo for as new.
// A consolidation that lands on staging reaches every page at its next build.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { find, loadLexicon, loadRecords } from "../../scripts/find.mjs";
import { loadTagVocabulary } from "../../scripts/catalog.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The parts a need may offer: those in the finder's band (as good as its
 *  best, biggest first), never a factory (a page wants the curried part) or
 *  a deprecated one. */
const TOP = 6;
const usable = (r) => !r.penalties.includes("factory") && !r.penalties.includes("deprecated");

/** As `find.mjs` reads it: "deprecated" early in a part's summary or notes. */
const isDeprecated = (r) => /deprecated/i.test(`${r.summary ?? ""} ${r.notes ?? ""}`.slice(0, 200));
/** The part a deprecation names ("Deprecated: use `Picker`", "@deprecated Use NavTabs"). */
const successorOf = (r) => /[Uu]se\s+`?([A-Z]\w+)/.exec(`${r.summary ?? ""} ${r.notes ?? ""}`)?.[1] ?? null;

const git = (...args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
};

/** Runs every section's search for the page in `pageDir`; returns what it wrote. */
export const searchPage = (pageDir) => {
  const needsPath = join(pageDir, "needs.json");
  const needs = existsSync(needsPath) ? JSON.parse(readFileSync(needsPath, "utf8")) : {};
  const records = loadRecords();
  const vocab = loadTagVocabulary(root);
  const lexicon = loadLexicon();
  const sections = Object.fromEntries(
    Object.entries(needs).map(([section, need]) => {
      const { results } = find(need, { records, vocab, lexicon, top: TOP * 2 });
      const parts = results
        .filter((r) => r.inBand && usable(r))
        .slice(0, TOP)
        .map((r) => ({ part: r.name, summary: r.summary ?? "" }));
      return [section, { need, parts }];
    }),
  );
  const deprecated = Object.fromEntries(
    records.filter(isDeprecated).map((r) => [r.name, successorOf(r)]),
  );
  const out = {
    sui: git("rev-parse", "--short", "HEAD"),
    staging: git("rev-parse", "--short", "origin/staging"),
    sections,
    deprecated,
  };
  writeFileSync(join(pageDir, "search.json"), `${JSON.stringify(out, null, 2)}\n`);
  return out;
};

/** Fetches SUI staging; returns a warning when this checkout is behind it. */
export const prepare = () => {
  git("fetch", "--quiet", "origin", "+refs/heads/staging:refs/remotes/origin/staging");
  const behind = git("rev-list", "--count", "HEAD..origin/staging");
  return behind !== null && behind !== "0"
    ? `SUI staging is ${behind} commit(s) ahead of this checkout: update it and build again, or the search misses them.`
    : null;
};
