// components/bundle.js and components/index.d.ts for every theme.
//
// vite.bundle.config.ts builds bundle-entry.tsx to one IIFE that assigns
// `window.SUI`: a React wrapper per component that mounts the Solid one.
// The bundle carries exactly the exports the previews show, so the export
// list in bundle-entry.tsx must match previews.tsx. A mismatch fails.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { indexDts, readProps } from "./props.mjs";

/** The names in bundle-entry.tsx's EXPORTS list, in order. */
const entryNames = (source) => {
  const block = /const EXPORTS = \[([\s\S]*?)\] as const/.exec(source);
  if (!block) throw new Error("bundle.mjs: no EXPORTS list in bundle-entry.tsx");
  return [...block[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
};

/** { js, dts, names } — the same text for every theme. */
export const buildBundle = ({ root, here, entries }) => {
  const names = entries.flatMap((e) => e.names);
  const listed = entryNames(readFileSync(join(here, "bundle-entry.tsx"), "utf8"));
  const missing = names.filter((n) => !listed.includes(n));
  const extra = listed.filter((n) => !names.includes(n));
  if (missing.length || extra.length)
    throw new Error(
      `bundle-entry.tsx EXPORTS must match previews.tsx. Missing: ${missing.join(", ") || "none"}. Extra: ${extra.join(", ") || "none"}.`,
    );

  const tmp = mkdtempSync(join(tmpdir(), "sui-ds-bundle-"));
  execFileSync(
    "npx",
    ["vite", "build", "--config", join(here, "vite.bundle.config.ts"), "--outDir", tmp],
    { cwd: root, stdio: ["ignore", "ignore", "inherit"] },
  );
  const body = readFileSync(join(tmp, "bundle.js"), "utf8");
  rmSync(tmp, { recursive: true, force: true });

  const header = {
    format: 4,
    namespace: "SUI",
    components: names.map((name) => ({ name })),
  };
  const js = `/* @ds-bundle: ${JSON.stringify(header)} */\n${body}`;
  if (/<\/script|<!--/i.test(js))
    throw new Error("bundle.js contains a literal </script or <!--.");
  return { js, dts: indexDts(readProps(root, names)), names };
};
