#!/usr/bin/env node
// ============================================
// SUI health check — measures adherence to the library vision
// (curried zero-config call sites, token-only theming, depth
// discipline, coverage) and RATCHETS: every metric may only get
// better. `scripts/health-baseline.json` records the current
// ceiling; CI fails if any metric regresses above it.
//
//   node scripts/health.mjs                     # report + ratchet check
//   node scripts/health.mjs --update-baseline   # lock in improvements ONLY
//   node scripts/health.mjs --update-baseline=dotChains,cssTypedProps
//                                               # ...and permit those to RISE
//
// The ratchet only holds if raising a ceiling is deliberate and narrow.
// It previously did not: `--update-baseline` rewrote every metric at once,
// so accepting one intended increase silently blessed every unrelated
// drift in the same command. That is not hypothetical — `dotChains` was
// burned 127 → 55 and `collectionMethodCalls` 362 → 225 by real work, then
// both drifted back up to 59 / 230 as side effects of commits about other
// things (e72db8f, 6cc7609). So:
//
//   • the bare flag can only LOWER a ceiling — it can never loosen one
//   • raising requires naming the metric, and only the named ones may rise
//   • an unnamed metric that rose still fails the run
//   • an improvement that is not locked in ALSO fails, so gains cannot
//     leak back later with CI green the whole way
//   • a metric with NO ceiling recorded fails for the same reason: it
//     enforces nothing, and the run used to report "every ceiling is
//     tight" regardless (observed when componentsNeverRendered was added)
//
// Metrics are deliberately mechanical (no judgment calls) so the
// numbers are reproducible. Sanctioned uses (var() fallbacks,
// doc-comment examples) are excluded by construction, not by
// allowlist.
// ============================================
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  run as runStyleRubric,
  runShowcases as runShowcaseRubric,
} from "./style-rubric.mjs";
import { run as runShowcaseCoverage } from "./showcase-coverage.mjs";
import { run as runRenderCoverage } from "./render-coverage.mjs";
import { run as runDocCoverage } from "./doc-coverage.mjs";
import { run as runAdherence } from "./adherence.mjs";
import { readChangelogWithFragments } from "./changelog-fragments.mjs";
import { run as runPropRubric } from "./prop-rubric.mjs";
import { buildExportSurface } from "./export-surface.mjs";
import { buildCatalog, loadTagVocabulary } from "./catalog.mjs";
import { length, mapValues } from "./fn.mjs";
import { classify, planBaselineUpdate } from "./health-ratchet.mjs";
import { findBareAccessors } from "./bare-accessor.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// `--baseline-path=<file>` points the ratchet at a different baseline. It exists
// so scripts/health-ratchet.test.ts can exercise the raise/lower/refuse paths
// against throwaway files instead of mutating the committed baseline — which a
// crashing test would otherwise leave behind as a wrong ceiling.
const baselinePathArg = process.argv
  .find((a) => a.startsWith("--baseline-path="))
  ?.split("=")
  .slice(1)
  .join("=");
const BASELINE_PATH = baselinePathArg
  ? resolve(baselinePathArg)
  : join(root, "scripts", "health-baseline.json");
const HISTORY_PATH = join(root, "scripts", "health-history.json");
// The history log is the real iteration record rendered by kpi-table.mjs; a
// test run must not append to it.
const writeHistory = baselinePathArg === undefined;

const walk = (dir, pred) => {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, pred));
    else if (pred(p)) out.push(p);
  }
  return out;
};

const lines = (file) => readFileSync(file, "utf8").split("\n");

const isCommentLine = (l) => {
  const t = l.trim();
  return t.startsWith("*") || t.startsWith("//") || t.startsWith("/*");
};

// A hex color that survives after removing every var(...) expression is
// "bare" — not a token fallback.
const bareHexIn = (l) =>
  /#[0-9a-fA-F]{3,8}\b/.test(l.replace(/var\([^)]*\)/g, ""));

// ── metric collectors ─────────────────────────────────────────────────

const hits = { bareHexCss: [], bareHexTsx: [], inlineStyleSrc: [] };

for (const f of walk(join(root, "src/components"), (p) => p.endsWith(".css"))) {
  lines(f).forEach((l, i) => {
    if (bareHexIn(l) && !isCommentLine(l))
      hits.bareHexCss.push(`${f.replace(root + "/", "")}:${i + 1}`);
  });
}

for (const f of walk(
  join(root, "src/components"),
  (p) => /\.tsx?$/.test(p) && !p.includes(".test.") && !p.endsWith(".d.ts"),
)) {
  lines(f).forEach((l, i) => {
    if (isCommentLine(l)) return;
    const rel = `${f.replace(root + "/", "")}:${i + 1}`;
    if (/["'`]#[0-9a-fA-F]{3,8}\b/.test(l.replace(/var\([^)]*\)/g, "")))
      hits.bareHexTsx.push(rel);
    if (f.endsWith(".tsx") && l.includes("style={{"))
      hits.inlineStyleSrc.push(rel);
  });
}

// Workshop benches count too (Peter ruling 2026-07-15): benches use the
// curried SUI vocabulary like any showcase — inline styles there are
// only for genuinely dynamic experiment geometry.
hits.inlineStyleShowcases = [];
for (const f of walk(join(root, "dev/showcases"), (p) => p.endsWith(".tsx")))
  lines(f).forEach((l, i) => {
    if (l.includes("style={{"))
      hits.inlineStyleShowcases.push(`${f.replace(root + "/", "")}:${i + 1}`);
  });

// Dot-operator chains (Peter ruling 2026-07-18): method chaining is
// antithetical to function composition — the fix is `fn.pipe` with named
// data-last steps. Mechanical definition: a chained collection-method call,
// i.e. `.map(`/`.filter(`/… whose RECEIVER is itself a call expression
// (`)` immediately before, across whitespace/newlines). Every link of
// `xs().map(f).filter(g)` counts; a lone `arr.map(f)` on an identifier does
// not — single calls were ruled acceptable where a pipe adds noise.
const CHAIN_METHODS =
  "map|filter|reduce|reduceRight|flatMap|forEach|some|every|find|findIndex|findLast|sort|toSorted|slice|join|concat|reverse|toReversed";
const CHAIN_LINK = new RegExp(`\\)\\s*\\.(?:${CHAIN_METHODS})\\(`, "g");

const stripComments = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .split("\n")
    .map((l) => (isCommentLine(l) ? "" : l))
    .join("\n");

// Every collection-method CALL SITE, chained or not (Peter ruling
// 2026-07-18: function-first `map(f, arr)` over `arr.map(f)` — the
// convention wins because humans aren't typing most of the code). The fix
// is the fn helper (direct form outside pipes, curried inside). `src/fn/`
// is excluded by construction — its thin wrappers are the one sanctioned
// home for the native calls. Restricted to the unambiguous array-iteration
// methods (join/slice/concat/reverse are common string ops and would be
// noise here; they still count as chain links above).
const ITERATION_METHODS =
  "map|filter|reduce|reduceRight|flatMap|forEach|some|every|find|findIndex|findLast|sort|toSorted";
// The negative lookbehind excludes SPREADS of a function-first call:
// `Math.max(...map(f, xs))` ends in `...map(`, whose third dot is not a
// member-access dot at all. Without it, this metric counted 10 sites that had
// ALREADY been converted to the style it exists to encourage — penalising the
// fix and making those files impossible to clean. `xs.map(`, `a.b.map(` and
// `xs?.map(` are all still matched; only a dot preceded by a dot is skipped.
const METHOD_CALL = new RegExp(`(?<!\\.)\\.(?:${ITERATION_METHODS})\\(`, "g");

hits.dotChains = [];
hits.collectionMethodCalls = [];
for (const f of walk(
  join(root, "src"),
  (p) => /\.tsx?$/.test(p) && !p.includes(".test.") && !p.endsWith(".d.ts"),
)) {
  const text = stripComments(readFileSync(f, "utf8"));
  const rel = f.replace(root + "/", "");
  for (const m of text.matchAll(CHAIN_LINK)) {
    const line = length(text.slice(0, m.index).split("\n"));
    hits.dotChains.push(`${rel}:${line}`);
  }
  if (rel.startsWith("src/fn/")) continue;
  for (const m of text.matchAll(METHOD_CALL)) {
    const line = length(text.slice(0, m.index).split("\n"));
    hits.collectionMethodCalls.push(`${rel}:${line}`);
  }
}

// Component modules no test ever mounts (scripts/render-coverage.mjs). This
// REPLACED `foldersWithoutTests`, which read 0 across all 145 folders and
// always had: a folder passed as soon as some file in it contained `.test.`,
// whatever that file tested. Combobox passed with 589 lines of component, zero
// `render()` calls, and a real disabled-state defect (dside sui#12528) sitting
// behind the green. Its replacement asks whether a test both SEES the module
// and MOUNTS it — see that script's header for why both halves are needed.
const { missing: componentsNeverRendered } = runRenderCoverage();

// Exported components and factories COMPONENTS.md never names
// (scripts/doc-coverage.mjs). This REPLACED `undocumentedComponents`, which
// read 0 across all 145 component DIRECTORIES because it asked only whether
// each directory name appeared somewhere in a 259KB file — `Chart` and `Badge`
// matched other components' prose, so 32 dirs passed with no section of their
// own, and a new curried variant added to an already-mentioned directory was
// never checked at all. Its replacement asks the same question of each of the
// 619 exported NAMES; see that script's header for what it deliberately does
// not ask, and why it counts factories where showcase coverage does not.
//
// `brokenDocImports` rides along from the same script and is a different kind
// of check: an `import { X } from "solid-ui-components"` in a fenced example
// either compiles or it does not, so it carries no judgment and is ratcheted
// at 0 rather than burned down. It found three on its first run, each a real
// bug — DailyDateAxis and dayCellContext were shipping in the tarball while
// unreachable from the root barrel, and a Row example taught an import the
// curried-only policy forbids.
// The TS Program build behind `buildExportSurface` is the expensive part of
// both `doc-coverage` and `catalog` (each several seconds). Building it ONCE
// here and handing it to both keeps `catalogSummaryGaps` below from paying
// for a second Program build inside an already-slow gate.
const exportSurface = buildExportSurface({ root });

const { missing: undocumentedExports, broken: brokenDocImports } =
  runDocCoverage({ root, surface: exportSurface });

// Catalog records (scripts/catalog.mjs) with `summary: null` — a curried
// variant or factory NEVER lands here (its baked overrides are synthesized
// into a summary by construction), so a non-zero count is exclusively a base
// primitive/composite with neither a COMPONENTS.md bullet nor a JSDoc
// comment above its export: real, undiscoverable doc debt for `npm run find`
// (AGENT_GUIDE.md § push-back protocol, step zero). Baselined 2026-09-25 at
// 62 (58 primitive, 4 composite) — see `scripts/catalog.test.ts` for the
// synthesis rule this counts around.
const catalogRecords = buildCatalog({
  surface: exportSurface,
  readSrc: (file) => readFileSync(join(root, file), "utf8"),
  componentsMd: readFileSync(join(root, "COMPONENTS.md"), "utf8"),
  changelogSrc: readChangelogWithFragments(root),
  mainTsxSrc: readFileSync(join(root, "dev/main.tsx"), "utf8"),
});
const catalogSummaryGaps = catalogRecords
  .filter((r) => r.summary === null)
  .map((r) => `${r.name} (${r.kind}) ${r.file}:${r.line}`);

// Component tags (2026-10-20): every base component file carries a `Tags:`
// header line from the closed vocabulary in scripts/tags-vocabulary.json —
// what `npm run find` ranks on first, so a new component without one is a
// component the finder cannot reach for. `untaggedComponents` counts base
// records (primitive / composite / factory — a curried variant inherits its
// factory's line) whose own file has no line; `unknownTags` counts words a
// line uses that the vocabulary does not list (add the word to the
// vocabulary first, then use it). Both baselined at 0.
const tagVocabulary = loadTagVocabulary(root);
const untaggedComponents = catalogRecords
  .filter((r) => r.kind !== "variant" && r.tagsSource !== "own")
  .map((r) => `${r.name} (${r.kind}) ${r.file}`);
const unknownTags = [];
for (const r of catalogRecords) {
  if (r.tagsSource !== "own" || !r.tags) continue;
  for (const t of r.tags)
    if (!tagVocabulary.has(t)) unknownTags.push(`${r.file}: ${t}`);
}
const unknownTagsUnique = [...new Set(unknownTags)];

// Bare-accessor table columns (Peter ruling 2026-10-16): every TableColumn
// goes through a value renderer — a column helper (dateTimeCol, intCol, …) or
// an explicit `accessor: (row) => <Cell …/>` — never `accessor: "key"`, which
// paints the raw value with no formatting, no width, and (for a date) a line
// break the moment the column is squeezed. Mechanical definition: an
// `accessor:` property whose value is a string literal (optionally `as const`),
// in any .ts/.tsx under dev/ or src/ (tests and .d.ts excluded, comments
// stripped) and in catalog.json's recorded snippets. Baselined at 0 after the
// 2026-10-16 showcase conversion (57 sites in 10 files, plus CensusView).
hits.bareAccessorColumns = [];
for (const f of [
  ...walk(
    join(root, "src"),
    (p) => /\.tsx?$/.test(p) && !p.includes(".test.") && !p.endsWith(".d.ts"),
  ),
  ...walk(
    join(root, "dev"),
    (p) => /\.tsx?$/.test(p) && !p.includes(".test.") && !p.endsWith(".d.ts"),
  ),
]) {
  const rel = f.replace(root + "/", "");
  for (const line of findBareAccessors(stripComments(readFileSync(f, "utf8"))))
    hits.bareAccessorColumns.push(`${rel}:${line}`);
}
if (existsSync(join(root, "catalog.json")))
  for (const line of findBareAccessors(
    readFileSync(join(root, "catalog.json"), "utf8"),
  ))
    hits.bareAccessorColumns.push(`catalog.json:${line}`);

const missingDepth = [];
for (const f of walk(
  join(root, "src/components"),
  (p) =>
    p.endsWith(".tsx") && !p.includes(".test.") && /\/[A-Z][^/]*\.tsx$/.test(p),
)) {
  if (!/Depth [0-9]/.test(readFileSync(f, "utf8")))
    missingDepth.push(f.replace(root + "/", ""));
}

// Rubric linter (scripts/style-rubric.mjs): count of a+b+c violations — a
// src/components inline style={{ that is un-manifested, uses a property outside
// its rubric categories, or carries a pure static-literal value. Expected 0.
const styleRubric = runStyleRubric();
const styleRubricHits = styleRubric.violations.map(
  (v) => `${v.file}:${v.line} [${v.kind}] ${v.prop} — ${v.detail}`,
);

// Prop rubric linter (scripts/prop-rubric.mjs): count of geometry/paint props
// whose declared type admits a raw CSS string (`width?: string`,
// `maxHeight?: string`, `height?: number | string`). This guards the public
// contract — a curried component's interface is specific typed properties,
// never raw CSS. Caller-owned identity paint is whitelisted in
// scripts/prop-rubric.json. Expected 0.
const propRubric = runPropRubric();
const propRubricHits = propRubric.violations.map(
  (v) => `${v.file}:${v.line} ${v.prop}: ${v.type}`,
);

// Showcase rubric linter (same engine over dev/showcases, `showcases` manifest
// section). dev/showcases is the teaching surface — agents copy what they see —
// so a static-literal inline style there is a violation just as in src/. Only
// genuinely-dynamic demo geometry/data is manifested. Expected 0.
const showcaseRubric = runShowcaseRubric();
const showcaseRubricHits = showcaseRubric.violations.map(
  (v) => `${v.file}:${v.line} [${v.kind}] ${v.prop} — ${v.detail}`,
);

// Showcase coverage: exported components with nothing to look at in the dev
// gallery. A variant nobody can see gets adopted by guessing from its type,
// which is how override props and hand-rolled geometry come back. Expected 0.
const { missing: componentsWithoutShowcase } = runShowcaseCoverage();

// The composition axiom, ratcheted (the owner's call, 2026-12-02 —
// docs/adr/0013-the-high-adherence-rules-are-ratcheted.md). These are the two
// HIGH rules of scripts/adherence.mjs: a Composite rendering a raw HTML element
// instead of a Primitive, and a Composite owning a CSS file. The report has
// computed them since 2026-09-17 and gated nothing, because githooks/post-commit
// discards its exit code — so SUI's two most-stated rules could not fail a build
// while a missing catalog regeneration could.
//
// It is a SECOND walk of src/ and a second export-surface collection: adherence
// takes its own `publicNames`, so it cannot reuse `exportSurface` above. Measured
// cost is about 1s on a 6s run, which is the price of the two rules being
// enforceable at all.
//
// NOT a drive-to-zero. docs/adr/0008 is the standing warning, and 82 items
// across 368 components looks far more like a task list than it is.
const adherence = runAdherence(root);
const highOf = (rule) =>
  adherence.items
    .filter((i) => i.severity === "high" && i.rule === rule)
    .map((i) => {
      // Lead with a repo-relative path where the finding has one, so the
      // regression printer can promote an offender in a file this diff touched
      // (it matches with `offender.startsWith(changedFile)`).
      const path = i.detail.find((d) => d.startsWith("src/"));
      return `${path ?? `src/components/${i.folder}`} — ${i.title}`;
    });

// ONE source of truth: metric name → offending-item list. `hits` spreads in
// wholesale (every collector pushes to a named key); the rubric and coverage
// sources merge alongside. Counts derive from it by iteration — adding a
// metric is adding a key here, nowhere else.
const detail = {
  ...hits,
  styleRubricViolations: styleRubricHits,
  showcaseStyleRubricViolations: showcaseRubricHits,
  cssTypedProps: propRubricHits,
  componentsNeverRendered,
  undocumentedExports,
  brokenDocImports,
  missingDepthHeaders: missingDepth,
  componentsWithoutShowcase,
  catalogSummaryGaps,
  untaggedComponents,
  unknownTags: unknownTagsUnique,
  compositesWithIntrinsicHtml: highOf("intrinsic"),
  compositesWithOwnCss: highOf("css"),
};

const metrics = mapValues(length, detail);

// ── report + ratchet ──────────────────────────────────────────────────

// `--update-baseline` on its own, or `--update-baseline=a,b` to also permit
// those metrics to rise. An empty list (`--update-baseline=`) is the bare form.
const baselineArg = process.argv.find((a) => a.startsWith("--update-baseline"));
const updateBaseline = baselineArg !== undefined;
const raisable = new Set(
  (baselineArg?.split("=")[1] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);
// Raising a ceiling requires a WRITTEN REASON, recorded in the baseline under
// `_raises`. Without this, the reason lives only in a commit message and is
// effectively lost: `67b89c7` ("bless TableColumn.minWidth") raised
// cssTypedProps 13 → 14 while never touching scripts/prop-rubric.json, whose
// whole purpose is to hold a justification string for exactly that exemption.
// The rubric's header says the manifest is the only way to grant one; the
// baseline was a second, silent way. Now every raise carries its own why.
const reasonArg = process.argv
  .find((a) => a.startsWith("--reason="))
  ?.split("=")
  .slice(1)
  .join("=")
  .trim();
const verbose = process.argv.includes("--verbose");
const baseline = existsSync(BASELINE_PATH)
  ? JSON.parse(readFileSync(BASELINE_PATH, "utf8"))
  : null;

// Every run whose metrics differ from the last recorded entry appends to
// health-history.json — the iteration log that scripts/kpi-table.mjs renders.
const history = existsSync(HISTORY_PATH)
  ? JSON.parse(readFileSync(HISTORY_PATH, "utf8"))
  : [];
const last = history[length(history) - 1];
if (writeHistory && JSON.stringify(last?.metrics) !== JSON.stringify(metrics)) {
  history.push({
    at: new Date().toISOString(),
    metrics,
    baseline: baseline ?? undefined,
  });
  writeFileSync(HISTORY_PATH, JSON.stringify(history, null, 2) + "\n");
}

console.log("SUI health check (lower is better; 0 is the goal)\n");
const { regressions, improvements, unbaselined } = classify(metrics, baseline);
for (const [k, v] of Object.entries(metrics)) {
  const base = baseline?.[k];
  const status =
    base === undefined
      ? "  ✗ NO CEILING (enforcing nothing)"
      : v > base
        ? `  ✗ REGRESSED (baseline ${base})`
        : v < base
          ? `  ✓ improved (baseline ${base})`
          : "  = at baseline";
  console.log(`  ${k.padEnd(24)} ${String(v).padStart(4)}${status}`);
}
// A regression the caller explicitly named is a deliberate ceiling raise, not
// a failure. Everything else still is — that split is the whole point.
const unblessed = regressions.filter(({ k }) => !raisable.has(k));
const regressed = length(unblessed) > 0;

if (verbose) {
  for (const [k, list] of Object.entries(detail)) {
    if (length(list) === 0) continue;
    console.log(`\n${k}:`);
    for (const item of list) console.log(`  ${item}`);
  }
}

if (updateBaseline) {
  // All rule decisions live in scripts/health-ratchet.mjs so they can be tested
  // without running a health check; this branch is only I/O and exit codes.
  const plan = planBaselineUpdate({
    metrics,
    baseline,
    raisable,
    reason: reasonArg,
  });
  if (plan.error) {
    const { kind, detail } = plan.error;
    if (kind === "unknown-metric") {
      console.error(
        `\n✗ --update-baseline names unknown metric(s): ${detail.join(", ")}`,
      );
      console.error(`  Known metrics: ${Object.keys(metrics).join(", ")}`);
    } else if (kind === "missing-reason") {
      console.error(
        `\n✗ Raising a ceiling requires --reason="…" explaining why.\n` +
          `  It is stored in the baseline under \`_raises\`, so it outlives the\n` +
          `  commit message. Example:\n` +
          `    npm run health -- --update-baseline=${detail.join(",")} --reason="TableColumn needs a raw CSS width until CssLength lands (#64)"`,
      );
    } else {
      // Refuse the WHOLE write rather than applying it partially: a run that
      // blessed the named metrics but left an unnamed rise unrecorded would
      // report success while the ceiling it failed to raise still fails CI.
      console.error("\n✗ Refusing to update the baseline.");
      console.error(
        "  These metrics rose but were not named, so they cannot be blessed:",
      );
      for (const { k, base, v } of detail)
        console.error(`    ${k}: ${base} → ${v} (+${v - base})`);
      console.error(
        `\n  Fix them, or state the intent explicitly:\n    npm run health -- --update-baseline=${detail
          .map(({ k }) => k)
          .join(",")} --reason="…"`,
      );
    }
    process.exit(1);
  }
  writeFileSync(BASELINE_PATH, JSON.stringify(plan.next, null, 2) + "\n");
  console.log(`\nBaseline updated: ${BASELINE_PATH}`);
  for (const [k, v] of plan.lowered)
    console.log(`  ↓ ${k}: ${baseline[k]} → ${v} (locked in)`);
  for (const [k, v] of plan.raised)
    console.log(`  ↑ ${k}: ${baseline[k]} → ${v} (raised, as named)`);
  if (length(plan.lowered) === 0 && length(plan.raised) === 0)
    console.log("  (no ceilings changed)");
} else if (regressed) {
  // Offenders in locally-changed files are almost always the culprits of a
  // regression, so surface those first; fall back to a capped full list.
  let changedFiles = [];
  try {
    const { execSync } = await import("node:child_process");
    changedFiles = execSync(
      "git diff --name-only @{upstream} 2>/dev/null || git diff --name-only HEAD",
      { cwd: root, encoding: "utf8", shell: "/bin/sh" },
    )
      .split("\n")
      .filter(Boolean);
  } catch {
    /* not a repo / no upstream — fall through to the capped list */
  }

  console.error("\n✗ Health regressed above baseline:");
  const CAP = 25;
  for (const { k, base, v } of regressions) {
    console.error(`\n  ${k}: ${base} → ${v} (+${v - base})`);
    const list = detail[k] ?? [];
    const inChanged = list.filter((item) =>
      changedFiles.some((f) => item.startsWith(f)),
    );
    const show = length(inChanged) ? inChanged : list.slice(0, CAP);
    if (length(inChanged))
      console.error(`  offending lines in files changed since upstream:`);
    for (const item of show) console.error(`    ${item}`);
    if (length(inChanged) === 0 && length(list) > CAP)
      console.error(`    …and ${length(list) - CAP} more (--verbose for all)`);
  }
  console.error(
    `\nFix the regression, or if the increase is deliberate and justified, name it:\n  npm run health -- --update-baseline=${unblessed
      .map(({ k }) => k)
      .join(
        ",",
      )}\nThen commit the result. The bare flag will NOT raise a ceiling.`,
  );
  process.exit(1);
} else if (length(improvements) > 0 || length(unbaselined) > 0) {
  // Two different ways to end a run with CI green and the ratchet not actually
  // holding, with one remedy between them.
  //
  // An improvement left unrecorded is an improvement that leaks back: the
  // ceiling stays high, so a later change can undo the gain with CI green.
  //
  // A metric with NO ceiling is worse — it never catches anything at all, and
  // the run used to congratulate itself anyway. `componentsNeverRendered` was
  // added, computed 50, and printed "every ceiling is tight" while enforcing
  // nothing; it was only harmless because the same change happened to run
  // `--update-baseline` straight after.
  //
  // Failing on both is what makes this a ratchet rather than a suggestion.
  console.error("\n✗ Ceilings are not locked in:");
  for (const { k, base, v } of improvements)
    console.error(`    ${k}: ${base} → ${v} (−${base - v}) — gain unrecorded`);
  for (const k of unbaselined)
    console.error(`    ${k}: currently ${metrics[k]} — NO ceiling recorded`);
  console.error(
    "\nRecord them so nothing can regress unnoticed:\n  npm run health -- --update-baseline\nThen commit scripts/health-baseline.json.",
  );
  process.exit(1);
} else {
  console.log("\n✓ No regressions, and every ceiling is tight.");
}
