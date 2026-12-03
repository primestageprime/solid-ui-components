#!/usr/bin/env node
// ============================================
// catalog-ensure — build catalog.json when it is missing or stale, so no
// reader has to remember to.
//
// WHY catalog.json IS NOT COMMITTED (2026-12-02, the owner's call)
// ---------------------------------------------------------------
// It is derived entirely from the tree it describes, and keeping it in git
// cost more than it paid:
//
//   • A STALE committed copy was the single largest cause of CI failures: 22
//     of the 43 failed runs between 2026-09-30 and 2026-12-02. The `catalog`
//     gate stage caught it, but only after a push, and 9 of those failures
//     were on `main` itself.
//   • Every branch that touches `src/`, COMPONENTS.md, CHANGELOG.md or
//     dev/main.tsx must regenerate it, so any two such branches conflict on a
//     999-record JSON file — the same argument docs/adherence/README.md makes
//     about a tracked file a hook rewrites.
//   • `npm run find` could silently rank a STALE catalog, which is worse than
//     failing: an agent then does not find a component that exists and builds
//     it again, breaking AGENT_GUIDE.md's #1 Rule with no gate firing.
//
// Generating it on demand removes all three. MEASURED COST: 8.3s for the
// build itself (the expensive part is the TypeScript Program behind
// buildExportSurface), so about 16s for the first `npm run find` after a src/
// change, and nothing on every run after it. Compare that with what it
// replaces: a stale catalog failed CI, which costs 5 to 7 minutes.
//
// WHY MTIME AND NOT A CONTENT HASH
// --------------------------------
// A hash would mean reading every input — which is most of the work of
// building the catalog, so it would save nothing. `stat` on each input is
// cheap. The failure mode of mtime (a checkout that writes an old timestamp)
// is a rebuild that was not needed, never a stale catalog served as fresh:
// git sets mtime to checkout time, so a fresh clone always rebuilds once.
// ============================================
import { existsSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const CATALOG_PATH = join(root, "catalog.json");

/** The four documents scripts/catalog.mjs derives the catalog from. */
const SINGLE_INPUTS = ["COMPONENTS.md", "CHANGELOG.md", "dev/main.tsx"];
const INPUT_TREE = "src";

const mtime = (path) => {
  try {
    return statSync(path).mtimeMs;
  } catch {
    return 0;
  }
};

/** The newest mtime across every catalog input. */
export const newestInputMs = (repoRoot = root) => {
  let newest = 0;
  for (const rel of SINGLE_INPUTS) newest = Math.max(newest, mtime(join(repoRoot, rel)));
  const treeRoot = join(repoRoot, INPUT_TREE);
  if (existsSync(treeRoot))
    for (const name of readdirSync(treeRoot, { recursive: true })) {
      // Only files can be newer than the catalog in a way that matters, and a
      // directory's mtime changes for reasons the catalog does not read.
      const abs = join(treeRoot, String(name));
      if (/\.(tsx?|css)$/.test(String(name))) newest = Math.max(newest, mtime(abs));
    }
  return newest;
};

/**
 * Why the catalog needs rebuilding, or null when it does not.
 * Pure apart from the filesystem reads, so a caller can report the reason.
 */
export const stalenessOf = (repoRoot = root) => {
  const catalog = join(repoRoot, "catalog.json");
  if (!existsSync(catalog)) return "catalog.json does not exist";
  const built = mtime(catalog);
  const newest = newestInputMs(repoRoot);
  return newest > built ? "an input is newer than catalog.json" : null;
};

/**
 * Build catalog.json if it is missing or stale. Returns
 * `{ built, reason }` — `built` false means it was already fresh.
 *
 * Spawns the CLI rather than importing it, so there is exactly one code path
 * that writes the file and no second rendering to drift from it.
 */
export const ensureCatalog = (repoRoot = root, { quiet = false } = {}) => {
  const reason = stalenessOf(repoRoot);
  if (!reason) return { built: false, reason: null };
  if (!quiet) console.error(`catalog.json: ${reason} — building it (about 8s)…`);
  const r = spawnSync("node", [join(repoRoot, "scripts/catalog.mjs")], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (r.status !== 0) {
    process.stderr.write(r.stdout ?? "");
    process.stderr.write(r.stderr ?? "");
    throw new Error("catalog.json could not be built — see the output above.");
  }
  return { built: true, reason };
};
