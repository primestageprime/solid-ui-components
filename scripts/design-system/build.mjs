#!/usr/bin/env node
// ============================================
// npm run design-system — regenerate design-system/ from the source.
//
// design-system/ is GENERATED. Never edit a file in it by hand: change the
// source named below and run this script again.
//
// One design system per theme registered in src/themes/manifest.ts:
//
//   README.md                         ← the theme list               (docs.mjs)
//   <theme>/tokens.json               ← src/themes/<theme>.css, Text/Text.css (tokens.mjs)
//   <theme>/README.md                 ← README.template.md + "This theme" + "Not synced"
//   <theme>/design-language.md        ← DESIGN_LANGUAGE.md
//   <theme>/components/bundle.css     ← _baseline.css + dist/index.css + the theme (themes.mjs)
//   <theme>/components/bundle.js      ← bundle-entry.tsx: live React wrappers (bundle.mjs)
//   <theme>/components/index.d.ts     ← the bundle's props, from src types   (props.mjs)
//   <theme>/components/<F>/<F>.d.ts   ← one family's props, so an agent reads only what it uses
//   <theme>/components.md             ← one line per family: what it is for, its exports
//   <theme>/components/<F>/preview.html, README.md ← previews.tsx + catalog.json
//   <theme>/gallery.html              ← every preview on one page, for local viewing
//   <theme>/design-system.json        ← the Design System artifact index
//   all/                              ← every theme in one system, switched by
//                                       data-theme on <html> (all-themes.mjs)
//
// Each <theme>/ follows the Claude "Design System" artifact type, so a person
// can publish it to their own Claude account. The repo is the only source; a
// published copy is disposable.
//
// Needs dist/index.css: the npm script runs build:client first.
// ============================================
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ensureCatalog } from "../catalog-ensure.mjs";
import {
  componentReadme,
  galleryHtml,
  indexReadme,
  notSyncedSection,
  previewHtml,
  themeSection,
} from "./docs.mjs";
import {
  describeTheme,
  overriddenRules,
  readThemes,
  themeBundleCss,
} from "./themes.mjs";
import { buildTokens } from "./tokens.mjs";
import { buildBundle } from "./bundle.mjs";
import { allThemesFiles } from "./all-themes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = join(ROOT, "design-system");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

const fail = (msg) => {
  console.error(`design-system: ${msg}`);
  process.exit(1);
};

const write = (rel, text) => {
  const path = join(OUT, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
};

/** Server-render previews.tsx with Vite, then load the result. */
const loadPreviews = async () => {
  const tmp = mkdtempSync(join(tmpdir(), "sui-ds-"));
  execFileSync(
    "npx",
    [
      "vite",
      "build",
      "--config",
      join(HERE, "vite.config.ts"),
      "--ssr",
      join(HERE, "previews.tsx"),
      "--outDir",
      tmp,
    ],
    { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] },
  );
  const mod = await import(pathToFileURL(join(tmp, "previews.js")).href);
  const rendered = mod.renderAll();
  rmSync(tmp, { recursive: true, force: true });
  return { entries: mod.PREVIEWS, rendered };
};

/** Keep createdOnFiles from an earlier run so a rebuild changes no bytes. */
const indexJson = (theme, previous) => ({
  v: 3,
  layout: "files",
  createdOnFiles: previous?.createdOnFiles ?? {
    v: 1,
    at: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
  },
  title: `Solid UI Components — ${theme.displayName}`,
  namespace: "SUI",
  // The previews and the design agent load React 18; bundle.js mounts the
  // Solid components inside React wrappers and carries Solid itself.
  libraries: [
    { name: "react", version: "18" },
    { name: "react-dom", version: "18" },
  ],
  sections: {},
  groups: [],
  assetGroups: {},
  blobs: {},
  docs: { readme: "project/README.md", sections: [] },
});

const readPrevious = (theme) => {
  const path = join(OUT, theme.id, "design-system.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : undefined;
};

const fillTemplate = (template, theme) =>
  template
    .replaceAll("{{THEME}}", theme.displayName)
    .replaceAll("{{THEME_ID}}", theme.id)
    .replaceAll("{{THEME_FILE}}", theme.file);

/** Everything one theme's folder holds, as { relativePath: text }. */
const themeFiles = ({ theme, themes, shared }) => {
  const themeCss = read(`src/themes/${theme.file}`);
  const { tokens, skipped } = buildTokens({
    theme,
    themeCss,
    textCss: shared.textCss,
  });
  const description = describeTheme(themeCss);
  const css = themeBundleCss({
    theme,
    themeCss,
    baselineCss: shared.baselineCss,
    componentCss: shared.componentCss,
  });
  if (/<\/style/i.test(css))
    fail(`${theme.id} bundle.css contains a literal </style.`);
  const { entries, rendered, catalog, familyCount } = shared;
  const readme = [
    fillTemplate(shared.template, theme),
    themeSection({
      theme,
      description,
      tokens,
      overrides: overriddenRules(themeCss),
      allThemes: themes,
    }),
    notSyncedSection({ theme, skipped, entries, familyCount }),
  ].join("");
  const components = entries.flatMap((e) => [
    [
      `components/${e.name}/preview.html`,
      previewHtml(e, rendered[e.name], theme),
    ],
    [`components/${e.name}/README.md`, componentReadme(e, catalog)],
  ]);
  return {
    tokens,
    themeCss,
    skipped,
    description,
    stats: `${theme.id}: ${tokens.color.tokens.length} colours, ${skipped.length} variables not in tokens.json`,
    files: Object.fromEntries([
      ["tokens.json", `${JSON.stringify(tokens, null, 2)}\n`],
      ["README.md", readme],
      ["design-language.md", shared.designLanguage],
      ["components/bundle.css", css],
      ["components/bundle.js", shared.bundle.js],
      ["components/index.d.ts", shared.bundle.dts],
      ["components.md", shared.bundle.componentsMd],
      ...[...shared.bundle.familyDts.entries()].map(([f, text]) => [
        `components/${f}/${f}.d.ts`,
        text,
      ]),
      ["gallery.html", galleryHtml(entries, theme)],
      [
        "design-system.json",
        `${JSON.stringify(indexJson(theme, readPrevious(theme)), null, 2)}\n`,
      ],
      ...components,
    ]),
  };
};

const main = async () => {
  if (!existsSync(join(ROOT, "dist/index.css")))
    fail("dist/index.css is missing. Run `npm run build:client` first.");
  const themes = readThemes(read("src/themes/manifest.ts"));
  ensureCatalog(ROOT);
  const catalog = JSON.parse(read("catalog.json"));
  const { entries, rendered } = await loadPreviews();
  const bundle = buildBundle({ root: ROOT, here: HERE, entries, catalog });
  const shared = {
    bundle,
    entries,
    rendered,
    catalog,
    familyCount: new Set(catalog.map((e) => e.family)).size,
    textCss: read("src/components/Text/Text.css"),
    baselineCss: read("src/themes/_baseline.css"),
    componentCss: read("dist/index.css"),
    template: read("scripts/design-system/README.template.md"),
    designLanguage: read("DESIGN_LANGUAGE.md"),
  };
  // Build everything in memory before the folder is cleared, so a failure
  // leaves the last good design-system/ in place.
  const built = themes.map((theme) => ({
    theme,
    ...themeFiles({ theme, themes, shared }),
  }));

  const all = allThemesFiles({
    built,
    themes,
    shared,
    readme: (theme) => fillTemplate(shared.template, theme),
    indexJson: (theme) => indexJson(theme, readPrevious({ id: "all" })),
  });

  rmSync(OUT, { recursive: true, force: true });
  built.forEach(({ theme, files }) => {
    Object.entries(files).forEach(([rel, text]) => {
      write(`${theme.id}/${rel}`, text);
    });
  });
  Object.entries(all).forEach(([rel, text]) => write(`all/${rel}`, text));
  write(
    "README.md",
    indexReadme(themes, new Map(built.map((b) => [b.theme.id, b.description]))),
  );

  console.log(
    `design-system: ${themes.length} themes plus all/, ${entries.length} component previews and ${bundle.names.length} live components each.`,
  );
  built.forEach((b) => {
    console.log(`  ${b.stats}`);
  });
};

main().catch((err) => fail(err.stack ?? String(err)));
