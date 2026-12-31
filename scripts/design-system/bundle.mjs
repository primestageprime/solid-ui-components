// components/bundle.js and components/index.d.ts for every theme.
//
// vite.bundle.config.ts builds bundle-entry.tsx to one IIFE that assigns
// `window.SUI`: a React wrapper per component that mounts the Solid one.
// The bundle carries every public component export (props.mjs finds them).
// Each export a preview shows must be one of them, or the build fails.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { indexDts, readComponents } from "./props.mjs";

// Read whole, index.d.ts costs an agent about 100k tokens. So each family
// also gets its own types file, and components.md lists every family in
// one short line, so an agent reads the list and then only the families
// it uses.
const familyOf = (catalog) => new Map(catalog.map((e) => [e.name, e.family]));

const groupByFamily = (names, catalog) => {
  const fam = familyOf(catalog);
  return names.reduce((acc, n) => {
    const f = fam.get(n) ?? n;
    acc.set(f, [...(acc.get(f) ?? []), n]);
    return acc;
  }, new Map());
};

const firstSentence = (text) => {
  // The catalog gives null for an entry with no summary.
  const s = (text ?? "").replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s/)[0];
  return s.length > 110 ? `${s.slice(0, 107)}...` : s;
};

// Some summaries are only a depth label ("Composite (Depth 3)"). The
// catalog's shows:/does: tags then say more about what the family is for.
const DEPTH_LABEL = /\(depth \d|^alias for /i;

const describe = (entries) => {
  const summary = firstSentence(entries[0]?.summary);
  if (summary && !DEPTH_LABEL.test(summary)) return summary.replace(/[.\s]+$/, "");
  const tags = [...new Set(entries.flatMap((e) => e.tags ?? []))];
  const pick = (prefix) =>
    tags.filter((t) => t.startsWith(prefix)).map((t) => t.slice(prefix.length));
  const shows = pick("shows:");
  const does = pick("does:");
  return [shows.length ? `shows ${shows.join(", ")}` : "", does.length ? `does ${does.join(", ")}` : ""]
    .filter(Boolean)
    .join("; ") || summary;
};

/** components.md: one line per family, sorted by name. */
const componentsMd = (families, catalog, dtsBytes) => {
  const byName = new Map(catalog.map((e) => [e.name, e]));
  const lines = [...families.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([family, names]) => {
      const lead = names.find((n) => byName.get(n)?.kind !== "variant") ?? names[0];
      const entries = [lead, ...names.filter((n) => n !== lead)].map((n) => byName.get(n)).filter(Boolean);
      return `- **${family}** - ${describe(entries)}. \`${names.join("`, `")}\``;
    });
  return [
    "# Components",
    "",
    `Every SUI component in \`components/bundle.js\`: ${[...families.values()].flat().length} exports in ${families.size} families. Each line gives the family, what it is for, and its exports.`,
    "",
    "Pick the families a screen needs from this list. Then read only their props files, `components/<Family>/<Family>.d.ts`. " +
      `Do not read \`components/index.d.ts\` whole: it holds every family and is ${Math.round(dtsBytes / 1024)} KB.`,
    "",
    ...lines,
    "",
  ].join("\n");
};

/** { js, dts, names, familyDts, componentsMd } - the same for every theme. */
export const buildBundle = ({ root, here, entries, catalog }) => {
  const components = readComponents(root);
  const names = Object.keys(components);
  const missing = entries.flatMap((e) => e.names).filter((n) => !names.includes(n));
  if (missing.length)
    throw new Error(`previews.tsx shows exports that are not components: ${missing.join(", ")}.`);

  const tmp = mkdtempSync(join(tmpdir(), "sui-ds-bundle-"));
  const exportsFile = join(tmp, "exports.json");
  writeFileSync(exportsFile, JSON.stringify(names));
  const out = join(tmp, "out");
  execFileSync(
    "npx",
    ["vite", "build", "--config", join(here, "vite.bundle.config.ts"), "--outDir", out],
    {
      cwd: root,
      stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, SUI_BUNDLE_EXPORTS: exportsFile },
    },
  );
  const body = readFileSync(join(out, "bundle.js"), "utf8");
  rmSync(tmp, { recursive: true, force: true });

  const header = {
    format: 4,
    namespace: "SUI",
    components: names.map((name) => ({ name })),
  };
  const js = `/* @ds-bundle: ${JSON.stringify(header)} */\n${body}`;
  if (/<\/script|<!--/i.test(js))
    throw new Error("bundle.js contains a literal </script or <!--.");
  const families = groupByFamily(names, catalog);
  const dts = indexDts(components);
  return {
    js,
    dts,
    names,
    familyDts: new Map(
      [...families.entries()].map(([f, ns]) => [
        f,
        indexDts(Object.fromEntries(ns.map((n) => [n, components[n]]))),
      ]),
    ),
    componentsMd: componentsMd(families, catalog, dts.length),
  };
};
