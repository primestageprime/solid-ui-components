#!/usr/bin/env node
// ============================================
// changelog-fragments — one file per change, so two pull requests never
// contend for the same line.
//
// WHY THIS EXISTS
// ---------------
// `release.yml` cuts a version on EVERY merge to `main`, and each cut rewrites
// the three lines at the `## Unreleased` anchor. So every open pull request
// carrying an entry conflicts with every merge that follows it. On 2026-12-02
// four open PRs each needed the same mechanical CHANGELOG resolution three
// times in ninety minutes.
//
// Worse than the conflict: once a release rolls `## Unreleased` into a dated
// section, a branch whose bullets sit at that anchor can merge with NO
// conflict at all and have its entries folded INTO the published release. A
// conflict stops you; a clean merge does not. That happened to PR #347.
//
// A fragment is its own file, named by its author. Two branches add two
// different files. `release.yml` deletes them when it cuts, so merging `main`
// brings back nothing to collide with. The conflict class disappears rather
// than being re-resolved.
//
// THE FORMAT
// ----------
//   changelog.d/<slug>.<section>.md
//
// `<section>` is one of the Keep a Changelog headings, lowercased. `<slug>` is
// free text — the branch name reads well. The body is the bullet text, one or
// more `- ` lines:
//
//   changelog.d/health-push-tier.changed.md
//   - The health ratchet runs on push. It was the PR gate only …
//
// WHY A SYNTHETIC `## Unreleased` AND NOT A NEW FORMAT
// ----------------------------------------------------
// `CHANGELOG.md` is DATA, not only prose. `scripts/catalog.mjs`'s
// `changelogSectionsOf` treats `Unreleased` as a version token and `sinceOf`
// returns it as a new component's `since`. Drop the section and every new
// component's `since` becomes null — a real field changing meaning, and
// `catalog --check` failing.
//
// So nothing downstream changes shape. `withFragments` hands the SAME string
// those readers always got, with an `## Unreleased` section composed from the
// fragments. `release.mjs`'s `unreleasedBody`, `hasUnreleasedContent`,
// `rollChangelog` and `decideRelease` are untouched, which matters: that file
// cuts and tags published versions and is the one step with no cheap undo.
// ============================================
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Where fragments live, repo-relative. */
export const FRAGMENT_DIR = "changelog.d";

/**
 * The Keep a Changelog headings, in the order a released section prints them.
 * Closed on purpose, the way scripts/tags-vocabulary.json is closed: a typo in
 * a filename must fail loudly rather than invent a heading nobody reads.
 */
export const SECTIONS = ["Added", "Changed", "Deprecated", "Removed", "Fixed", "Security"];

const canonicalSection = (suffix) =>
  SECTIONS.find((s) => s.toLowerCase() === String(suffix).toLowerCase()) ?? null;

/**
 * `"health-push-tier.changed.md"` → `{ slug, section: "Changed" }`.
 * Returns null for anything else, so a stray README in the directory is
 * ignored rather than guessed at.
 */
export const parseFragmentName = (name) => {
  const m = /^(.+)\.([A-Za-z]+)\.md$/.exec(name);
  if (!m) return null;
  const section = canonicalSection(m[2]);
  return section ? { slug: m[1], section } : null;
};

/**
 * Every fragment on disk, sorted by filename so the composed output is
 * deterministic — two runs on the same tree must produce the same bytes, or
 * `catalog --check` churns for no reason.
 *
 * A file whose name does not parse is returned in `ignored`, never silently
 * dropped: a fragment that does not count is a release note that vanishes.
 */
export const readFragments = (root, { dir = FRAGMENT_DIR } = {}) => {
  const abs = join(root, dir);
  if (!existsSync(abs)) return { fragments: [], ignored: [] };
  const fragments = [];
  const ignored = [];
  for (const name of readdirSync(abs).sort()) {
    // Dotfiles and the directory's own README are furniture, not notes. They
    // must be SKIPPED rather than ignored: `release.mjs` refuses to cut when
    // `ignored` is non-empty, so a README would block every release.
    if (name.startsWith(".") || name === "README.md") continue;
    const parsed = parseFragmentName(name);
    if (!parsed) {
      ignored.push(name);
      continue;
    }
    const body = readFileSync(join(abs, name), "utf8").trim();
    if (!body) {
      ignored.push(name);
      continue;
    }
    fragments.push({ file: join(dir, name), name, ...parsed, body });
  }
  return { fragments, ignored };
};

/** `"### Added\n\n- x"` → `{ Added: "- x" }`, for merging a legacy body. */
const parseSectioned = (markdown) => {
  const out = new Map();
  let key = null;
  const loose = [];
  for (const line of markdown.split("\n")) {
    const m = /^###\s+(.+?)\s*$/.exec(line);
    if (m) {
      key = canonicalSection(m[1]) ?? m[1];
      if (!out.has(key)) out.set(key, []);
      continue;
    }
    if (key === null) loose.push(line);
    else out.get(key).push(line);
  }
  return { sections: out, loose: loose.join("\n").trim() };
};

const orderOf = (name) => {
  const i = SECTIONS.indexOf(name);
  return i < 0 ? SECTIONS.length : i;
};

/**
 * The `## Unreleased` body for these fragments, merged with `legacyBody` (the
 * text already under the heading). Both are supported for the migration: a
 * branch opened before fragments existed still carries an inline entry, and
 * losing it at the cut would lose a release note.
 */
export const composeUnreleased = (fragments, legacyBody = "") => {
  const { sections, loose } = parseSectioned(legacyBody);
  const merged = new Map();
  for (const [name, lines] of sections) {
    const body = lines.join("\n").trim();
    if (body) merged.set(name, [body]);
  }
  for (const f of fragments) {
    if (!merged.has(f.section)) merged.set(f.section, []);
    merged.get(f.section).push(f.body);
  }
  const names = [...merged.keys()].sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b));
  const blocks = names.map((n) => `### ${n}\n\n${merged.get(n).join("\n")}`);
  // `loose` is body text under `## Unreleased` with no `###` heading of its
  // own. It is not valid Keep a Changelog, but discarding it would discard a
  // human's note, so it leads.
  return [loose, ...blocks].filter(Boolean).join("\n\n");
};

const UNRELEASED_HEADING = /^##\s+\[?Unreleased\]?\s*$/im;
const NEXT_HEADING = /^##\s+/m;

/**
 * The changelog as every downstream reader expects it, with `## Unreleased`
 * holding the fragments. Pure, so it is testable without a repo.
 *
 * With no fragments and no inline body the input is returned unchanged, so a
 * tree with no pending change behaves exactly as before.
 */
export const withFragments = (changelogSrc, fragments) => {
  const heading = UNRELEASED_HEADING.exec(changelogSrc);
  if (!heading)
    throw new Error("CHANGELOG.md has no `## Unreleased` heading — refusing to guess where the fragments go.");

  const before = changelogSrc.slice(0, heading.index);
  const after = changelogSrc.slice(heading.index + heading[0].length);
  const next = NEXT_HEADING.exec(after);
  const legacyBody = (next ? after.slice(0, next.index) : after).trim();
  const rest = next ? after.slice(next.index) : "";

  const body = composeUnreleased(fragments, legacyBody);
  if (!body) return changelogSrc;
  return `${before}## Unreleased\n\n${body}\n\n${rest}`;
};

/**
 * What `health.mjs`, `catalog.mjs` and `release.mjs` call in place of
 * `readFileSync(CHANGELOG.md)`. One helper, so the three cannot drift.
 */
export const readChangelogWithFragments = (root, { changelogPath = "CHANGELOG.md" } = {}) => {
  const src = readFileSync(join(root, changelogPath), "utf8");
  const { fragments } = readFragments(root);
  return withFragments(src, fragments);
};
