#!/usr/bin/env node
// sui-check-styling: a styling ratchet for apps that use solid-ui-components
// (SUI). App code must not gain styling that belongs in SUI. See
// CONSUMER_AGENT_GUIDE.md next to this package's package.json.
//
// SUI ships this file; each app keeps only its own styling-baseline.json.
// The app root is $CLAUDE_PROJECT_DIR when set (the Claude Code hook), else
// the working directory (npm scripts and CI run from the app root).
//
// The check counts three metrics per file under src/ (tests excluded):
//   style  - inline `style={...}` props in .tsx files
//   colour - hard-coded colours (#hex, rgb(), rgba(), hsl(), hsla())
//   cssDecl - CSS property declarations in .css files
// It compares the counts with styling-baseline.json and fails when a count
// goes up, or when a .css file that the baseline does not list appears.
//
//   sui-check-styling           check the whole tree (CI)
//   sui-check-styling --update  lower the baseline to the
//                                            current counts; never raises it
//   sui-check-styling --init    write the baseline from scratch
//   sui-check-styling --hook    Claude Code PostToolUse hook:
//                                            read the hook JSON on stdin and
//                                            check only the edited file

import { readFileSync, writeFileSync, readdirSync, existsSync, realpathSync } from "node:fs";
import { join, relative, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
const BASELINE = join(ROOT, "styling-baseline.json");
const SCANNED = new Set([".ts", ".tsx", ".css"]);
const METRICS = ["style", "colour", "cssDecl"];

const isTest = (path) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(path) || path.endsWith("test-setup.ts");

const stripCssComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "");

const countMatches = (text, pattern) => (text.match(pattern) ?? []).length;

const COLOUR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?)\(/g;
const STYLE_PROP = /\bstyle=\{/g;
const CSS_DECL = /[a-z-]+\s*:\s*[^;{}]+;/g;

/** Metric counts for one file's text. Zero counts are left out. */
export const measure = (path, text) => {
  const ext = extname(path);
  const body = ext === ".css" ? stripCssComments(text) : text;
  const counts = {
    style: ext === ".tsx" ? countMatches(body, STYLE_PROP) : 0,
    colour: countMatches(body, COLOUR),
    cssDecl: ext === ".css" ? countMatches(body, CSS_DECL) : 0,
  };
  return Object.fromEntries(Object.entries(counts).filter(([, n]) => n > 0));
};

/** Violations of `current` against `baseline` for one file. */
export const compareFile = (path, current, baseline) => {
  if (path.endsWith(".css") && baseline === undefined) {
    return [`${path}: new CSS file. Put styling in SUI, not in the app.`];
  }
  return METRICS.flatMap((m) => {
    const now = current[m] ?? 0;
    const was = baseline?.[m] ?? 0;
    return now > was ? [`${path}: ${m} went from ${was} to ${now}.`] : [];
  });
};

/** Files whose counts dropped below the baseline. */
export const improvements = (measured, baseline) =>
  Object.keys(baseline).filter((path) =>
    METRICS.some((m) => (measured[path]?.[m] ?? 0) < (baseline[path][m] ?? 0)),
  );

/** Lower each baseline count to the current count. Never raises one. */
export const lowered = (measured, baseline) =>
  Object.fromEntries(
    Object.entries(baseline)
      .map(([path, was]) => [
        path,
        Object.fromEntries(
          METRICS.map((m) => [m, Math.min(was[m] ?? 0, measured[path]?.[m] ?? 0)]).filter(([, n]) => n > 0),
        ),
      ])
      .filter(([path, counts]) => Object.keys(counts).length > 0 || (path.endsWith(".css") && measured[path])),
  );

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });

const measureTree = () =>
  Object.fromEntries(
    walk(join(ROOT, "src"))
      .map((full) => relative(ROOT, full))
      .filter((path) => SCANNED.has(extname(path)) && !isTest(path))
      .map((path) => [path, measure(path, readFileSync(join(ROOT, path), "utf8"))])
      .filter(([path, counts]) => Object.keys(counts).length > 0 || path.endsWith(".css")),
  );

const sortKeys = (obj) => Object.fromEntries(Object.keys(obj).sort().map((k) => [k, obj[k]]));
const writeBaseline = (data) => writeFileSync(BASELINE, `${JSON.stringify(sortKeys(data), null, 2)}\n`);
const readBaseline = () => JSON.parse(readFileSync(BASELINE, "utf8"));

const FIX_HINT =
  "Use a SUI component or curried variant instead. If SUI has none, stop and ask the user " +
  "(see CONSUMER_AGENT_GUIDE.md in the solid-ui-components package). Do not raise styling-baseline.json.";

const runCheck = () => {
  const measured = measureTree();
  const baseline = readBaseline();
  const violations = Object.entries(measured).flatMap(([path, counts]) => compareFile(path, counts, baseline[path]));
  const better = improvements(measured, baseline);
  if (better.length > 0) {
    console.log(`Styling went down in ${better.length} file(s). Run \`sui-check-styling --update\` and commit the baseline.`);
  }
  if (violations.length > 0) {
    console.error(["Styling check failed:", ...violations.map((v) => `  ${v}`), FIX_HINT].join("\n"));
    return 1;
  }
  console.log(`Styling check passed (${Object.keys(measured).length} files with styling, none above baseline).`);
  return 0;
};

const runHook = () => {
  const input = JSON.parse(readFileSync(0, "utf8") || "{}");
  if (!existsSync(BASELINE)) return 0;
  const filePath = input?.tool_input?.file_path;
  if (!filePath) return 0;
  const path = relative(ROOT, resolve(filePath));
  const inScope = path.startsWith("src/") && SCANNED.has(extname(path)) && !isTest(path);
  if (!inScope || !existsSync(join(ROOT, path))) return 0;
  const violations = compareFile(path, measure(path, readFileSync(join(ROOT, path), "utf8")), readBaseline()[path]);
  if (violations.length === 0) return 0;
  console.error(["Styling check failed on your edit:", ...violations.map((v) => `  ${v}`), FIX_HINT].join("\n"));
  return 2;
};

const main = (args) => {
  if (args.includes("--init")) {
    writeBaseline(measureTree());
    console.log(`Wrote ${relative(ROOT, BASELINE)}.`);
    return 0;
  }
  if (args.includes("--update")) {
    writeBaseline(lowered(measureTree(), readBaseline()));
    console.log(`Lowered ${relative(ROOT, BASELINE)} to the current counts.`);
    return runCheck();
  }
  if (args.includes("--hook")) return runHook();
  if (!existsSync(BASELINE)) {
    console.error(`No ${relative(process.cwd(), BASELINE) || BASELINE}. Run \`sui-check-styling --init\` once in the app root.`);
    return 1;
  }
  return runCheck();
};

// The bin runs through a node_modules/.bin symlink, so compare real paths.
const invokedDirectly = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (process.argv[1] && invokedDirectly()) {
  process.exit(main(process.argv.slice(2)));
}
