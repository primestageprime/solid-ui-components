#!/usr/bin/env node
// ============================================
// catalog-index.md — the whole component catalog as one compact page a model
// can read in one go (diddit #4161 round 2: "the builder is a model, so it
// may do better reading a compact index than calling a ranker").
// --------------------------------------------
// One line per base component (primitive / composite / factory record in
// catalog.json): name, depth, the `Tags:` words, the first sentence of its
// doc, and the count of its curried variants. Sized to stay under
// about 15k tokens (`--check` fails above MAX_CHARS).
//
// catalog-variants.md lists every variant by name, one line each, with its
// factory. The index line folds a factory's variants into "+49", so a search
// by a variant's name (CompactLabel) finds nothing there. The variants file
// has no size budget: a reader searches it, and does not read it whole.
//
//   node scripts/catalog-index.mjs            # write both files
//   node scripts/catalog-index.mjs --check    # exit 1 if stale or too big
// ============================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { ensureCatalog } from "./catalog-ensure.mjs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "catalog-index.md");
const VARIANTS_OUT = join(root, "catalog-variants.md");
// ~20k tokens at 4 chars per token. The 2026-10-20 search comparison
// (scripts/experiments/search-comparison-2026-10-20) measured Haiku reading
// the whole index at 35/44 top-1, the same as Sonnet reading the full
// COMPONENTS.md (~140k tokens), and far above keyword search (12/44). The
// budget keeps the index a small fraction of the full docs. It was 60k
// (15k tokens) at 2026-10 sizes; 497 components needed 61.6k on 2026-12-03.
const MAX_CHARS = 80_000;

const firstSentence = (s) =>
  (s ?? "")
    .replace(/\s+/g, " ")
    .replace(/`/g, "")
    .replace(/\*\*/g, "")
    .split(/(?<=[.;])\s/)[0]
    .slice(0, 80);

// "Composite (Depth 2)." says only what the line's own `(2)` says.
// "zero CSS" is a rule for who edits the component, not for who picks one.
const REPEATS_DEPTH = /^[A-Z][A-Za-z ]*\(Depth \d(?:, zero CSS)?\)(?:, zero CSS)?\.?$/;
// "Factory behind Grid's curried variants" says only what `createGrid … variants: N` says.
const REPEATS_FACTORY = /^Factory behind \w+'s curried variants[.;]$/;
const docOf = (r) => {
  const doc = firstSentence(r.useFor ?? r.summary ?? r.notes);
  return REPEATS_DEPTH.test(doc) || REPEATS_FACTORY.test(doc) ? "" : doc;
};

const shortTags = (tags) =>
  (tags ?? [])
    .map((t) => t.replace(/^shows:/, "").replace(/^does:/, "~").replace(/^data:/, "=").replace(/^role:/, "@"))
    .join(" ");

export function buildIndex(records) {
  const base = records.filter((r) => r.kind !== "variant");
  const variantsOf = new Map();
  for (const r of records) {
    if (r.kind !== "variant" || !r.variantOf) continue;
    const f = r.variantOf.factory;
    if (!variantsOf.has(f)) variantsOf.set(f, []);
    variantsOf.get(f).push(r.name);
  }
  const lines = [
    "# SUI component index",
    "",
    "One line per component: `Name (depth) tags — doc`. Tag facets: plain = what it shows, `~` = interaction, `=` = data shape, `@` = where it sits. Higher depth = more composed; reach for the highest depth that covers the need. `variants: N` counts the curried, data-only variants of the factory on that line; `catalog-variants.md` lists them by name.",
    "",
  ];
  for (const r of base.sort((a, b) => a.name.localeCompare(b.name))) {
    const doc = docOf(r);
    const vs = variantsOf.get(r.name) ?? [];
    // Only the count: catalog-variants.md lists each variant by name. Six names per factory put the index over MAX_CHARS.
    const vtext = vs.length ? ` variants: ${vs.length}` : "";
    const depth = r.depth ?? (/Depth\s*([0-9])/.exec(`${r.summary ?? ""} ${r.notes ?? ""}`)?.[1] ?? (r.kind === "composite" ? 2 : 1));
    lines.push(`${r.name} (${depth}) ${shortTags(r.tags)}${doc ? ` — ${doc}` : ""}${vtext}`);
  }
  return `${lines.join("\n")}\n`;
}

/** One line per variant: `Name → factory — doc`, sorted by name. */
export function buildVariantIndex(records) {
  const lines = [
    "# SUI variant index",
    "",
    "One line per curried variant: `Name → factory — doc`. Read the factory's line in `catalog-index.md` for its depth and tags.",
    "",
    ...records
      .filter((r) => r.kind === "variant" && r.variantOf)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((r) => {
        const doc = firstSentence(r.summary ?? r.useFor ?? r.notes);
        return `${r.name} → ${r.variantOf.factory}${doc ? ` — ${doc}` : ""}`;
      }),
  ];
  return `${lines.join("\n")}\n`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  // The index is derived from the catalog, which is itself generated.
  ensureCatalog(root);
  const records = JSON.parse(readFileSync(join(root, "catalog.json"), "utf8"));
  const text = buildIndex(records);
  const variants = buildVariantIndex(records);
  const tokens = Math.round(text.length / 4);
  if (process.argv.includes("--check")) {
    const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
    const currentVariants = existsSync(VARIANTS_OUT) ? readFileSync(VARIANTS_OUT, "utf8") : null;
    if (currentVariants !== variants) {
      console.error("catalog-variants.md is stale. Run `node scripts/catalog-index.mjs`.");
      process.exit(1);
    }
    if (current !== text || text.length > MAX_CHARS) {
      console.error(`catalog-index.md is ${current !== text ? "stale" : "too big"} (${text.length} chars, ~${tokens} tokens). Run \`npm run catalog:index\`.`);
      process.exit(1);
    }
    console.log(`catalog-index.md is fresh (~${tokens} tokens).`);
    process.exit(0);
  }
  writeFileSync(OUT, text);
  writeFileSync(VARIANTS_OUT, variants);
  console.log(`catalog-index.md written: ${text.split("\n").length - 5} lines, ${text.length} chars, ~${tokens} tokens${text.length > MAX_CHARS ? " (OVER BUDGET)" : ""}.`);
  // `npm run build` runs this script, so an index over budget fails the build and CI.
  if (text.length > MAX_CHARS) {
    console.error(`catalog-index.md is over its budget of ${MAX_CHARS} chars. Shorten docs or tags, or raise MAX_CHARS on purpose.`);
    process.exit(1);
  }
}
