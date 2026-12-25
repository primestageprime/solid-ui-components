// ============================================
// One design system that holds every theme: design-system/all/.
//
// A Claude Design canvas cannot switch SUI themes from its own Theme tab
// (that tab rewrites colour values in the artboard markup, and SUI
// components take their colours from bundle.css). So the combined system
// keys every theme to `data-theme` on <html>, and a prototype switches
// theme by setting that attribute itself.
//
// scopeThemeCss      — one theme file, every rule limited to its theme.
// combinedBundleCss  — baseline + component CSS once, then each scoped theme.
// combinedTokens     — one tokens.json: colours per theme, the rest from the
//                      first theme (the token format varies colours only).
// ============================================

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

// One @import per line. A font URL can hold semicolons
// (`wght@400;500`), so the statement ends at the line's last `;`.
const dropImports = (css) => css.replace(/^\s*@import\s[^\n]*;\s*$/gm, "");

/** Index of the `}` that closes the `{` at `open`. */
const closingBrace = (css, open) => {
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    else if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  throw new Error("combined.mjs: unbalanced braces in a theme file");
};

/** Top-level blocks: { head, body } for rules and at-rules with a block,
 *  { statement } for `@import …;` and other block-less at-rules. */
const blocks = (css) => {
  const out = [];
  let i = 0;
  while (i < css.length) {
    const rest = css.slice(i);
    const lead = /^\s*/.exec(rest)[0].length;
    i += lead;
    if (i >= css.length) break;
    const semi = css.indexOf(";", i);
    const open = css.indexOf("{", i);
    if (css[i] === "@" && semi !== -1 && (open === -1 || semi < open)) {
      out.push({ statement: css.slice(i, semi + 1).trim() });
      i = semi + 1;
    } else if (open !== -1) {
      const close = closingBrace(css, open);
      out.push({
        head: css.slice(i, open).trim(),
        body: css.slice(open + 1, close),
      });
      i = close + 1;
    } else break;
  }
  return out;
};

/** Split a selector list on top-level commas (not inside `:is(a, b)`). */
const splitSelectors = (list) => {
  const parts = [];
  let depth = 0;
  let start = 0;
  [...list].forEach((ch, i) => {
    if (ch === "(" || ch === "[") depth += 1;
    else if (ch === ")" || ch === "]") depth -= 1;
    else if (ch === "," && depth === 0) {
      parts.push(list.slice(start, i).trim());
      start = i + 1;
    }
  });
  parts.push(list.slice(start).trim());
  return parts.filter(Boolean);
};

/**
 * One selector limited to a theme. `:where()` adds no specificity, so a
 * scoped rule wins and loses exactly where the unscoped rule did.
 * The default theme also applies when <html> has no data-theme.
 */
const scopeSelector = (selector, themeId, isDefault) => {
  const when = isDefault
    ? `:where([data-theme="${themeId}"], :not([data-theme]))`
    : `:where([data-theme="${themeId}"])`;
  const root = /^(:root|html|:where\(:root\))(?=$|[\s.:#[>+~])/.exec(selector);
  if (root) return `${root[1]}${when}${selector.slice(root[1].length)}`;
  return `${when} ${selector}`;
};

const scopeRules = (css, themeId, isDefault, rename) =>
  blocks(css)
    .map((b) => {
      if (b.statement) return b.statement;
      if (/^@media|^@supports/.test(b.head))
        return `${b.head} {\n${scopeRules(b.body, themeId, isDefault, rename)}\n}`;
      if (/^@keyframes\s/.test(b.head)) {
        const name = b.head.replace(/^@keyframes\s+/, "").trim();
        return `@keyframes ${rename(name)} {${b.body}}`;
      }
      if (b.head.startsWith("@")) return `${b.head} {${b.body}}`;
      const selectors = splitSelectors(b.head)
        .map((s) => scopeSelector(s, themeId, isDefault))
        .join(",\n");
      return `${selectors} {${b.body}}`;
    })
    .join("\n");

/**
 * A theme file with every rule limited to `themeId`. Keyframes the theme
 * defines get a `--<id>` suffix, and the theme's own animation references
 * follow, so HUD's redefinition of a baseline animation stays in HUD.
 */
export const scopeThemeCss = (themeCss, themeId, isDefault) => {
  const css = dropImports(stripComments(themeCss));
  const names = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  const rename = (name) =>
    names.includes(name) ? `${name}--${themeId}` : name;
  const renamed = names.reduce(
    (text, name) =>
      text.replace(
        new RegExp(
          `(animation(?:-name)?\\s*:[^;{}]*?)\\b${name}\\b(?!--)`,
          "g",
        ),
        `$1${name}--${themeId}`,
      ),
    css,
  );
  return scopeRules(renamed, themeId, isDefault, rename);
};

/** Every rule in `css` (top level and inside @media) whose declarations
 *  name one of `animations`: [{ wrap, selector, decls }]. */
const rulesUsing = (css, animations, wrap = (x) => x) =>
  blocks(dropImports(stripComments(css))).flatMap((b) => {
    if (b.statement || /^@keyframes/.test(b.head ?? "")) return [];
    if (/^@media|^@supports/.test(b.head))
      return rulesUsing(b.body, animations, (x) => wrap(`${b.head} {\n${x}\n}`));
    if (b.head.startsWith("@")) return [];
    const decls = [...b.body.matchAll(/(animation(?:-name)?)\s*:([^;}]*)/g)]
      .filter((m) => animations.some((a) => new RegExp(`\\b${a}\\b`).test(m[2])))
      .map((m) => ({ prop: m[1], value: m[2].trim() }));
    return decls.length ? [{ wrap, selector: b.head, decls }] : [];
  });

/**
 * A theme that redefines a shared keyframes name (HUD redefines three of
 * the baseline's) changed that animation everywhere, baseline rules
 * included. Scoped, its keyframes are renamed, so each shared rule that
 * uses one gets a copy for that theme that points at the renamed version.
 */
const keyframeFollowers = (themeCss, themeId, isDefault, sharedCss) => {
  const names = [...stripComments(themeCss).matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  if (names.length === 0) return "";
  return rulesUsing(sharedCss, names)
    .map(({ wrap, selector, decls }) => {
      const scoped = splitSelectors(selector)
        .map((s) => scopeSelector(s, themeId, isDefault))
        .join(",\n");
      const body = decls
        .map(({ prop, value }) => `  ${prop}: ${names.reduce((v, n) => v.replace(new RegExp(`\\b${n}\\b(?!--)`, "g"), `${n}--${themeId}`), value)};`)
        .join("\n");
      return wrap(`${scoped} {\n${body}\n}`);
    })
    .join("\n");
};

/** Remote font @imports of every theme, deduplicated. */
const fontImports = (themeCssList) => [
  ...new Set(
    themeCssList.flatMap((css) =>
      [...css.matchAll(/^@import\s+url\([^)]*\)[^;]*;\s*$/gm)].map((m) =>
        m[0].trim(),
      ),
    ),
  ),
];

/**
 * The stylesheet of design-system/all/: font imports, the baseline and the
 * component CSS once, then each theme scoped to its data-theme value. The
 * first theme in the manifest is the default.
 */
export const combinedBundleCss = ({
  themes,
  themeCssById,
  baselineCss,
  componentCss,
}) =>
  [
    ...fontImports(themes.map((t) => themeCssById.get(t.id))),
    "/* Solid UI Components — every theme. Generated by scripts/design-system/build.mjs. Do not edit. */",
    `/* Switch theme with data-theme on <html>: ${themes.map((t) => `"${t.id}"`).join(", ")}. No attribute means "${themes[0].id}". */`,
    "/* 1. src/themes/_baseline.css */",
    baselineCss,
    "/* 2. dist/index.css (component styles) */",
    dropImports(componentCss),
    ...themes.flatMap((t, i) => [
      `/* 3.${i + 1}. src/themes/${t.file}, scoped to data-theme="${t.id}" */`,
      keyframeFollowers(themeCssById.get(t.id), t.id, i === 0, `${baselineCss}\n${componentCss}`),
      scopeThemeCss(themeCssById.get(t.id), t.id, i === 0),
    ]),
  ].join("\n");

/**
 * One tokens.json for every theme. Colours carry a value per theme (the
 * format's theme switch). Type, spacing, radius and the other families
 * come from the first theme: the format holds one value for those.
 */
export const combinedTokens = (themes, tokensById) => {
  const first = tokensById.get(themes[0].id);
  const names = [
    ...new Set(
      themes.flatMap((t) =>
        tokensById.get(t.id).color.tokens.map((c) => c.name),
      ),
    ),
  ];
  const lookup = (t) =>
    new Map(tokensById.get(t.id).color.tokens.map((c) => [c.name, c]));
  const maps = themes.map((t) => [t.id, lookup(t)]);
  const valueIn = (token, id) =>
    typeof token.value === "string"
      ? token.value
      : (token.value?.[id] ?? Object.values(token.value ?? {})[0]);
  const tokens = names.map((name) => {
    const owner = maps.find(([, m]) => m.has(name));
    return {
      name,
      value: Object.fromEntries(
        maps
          .filter(([, m]) => m.has(name))
          .map(([id, m]) => [id, valueIn(m.get(name), id)]),
      ),
      usage: owner[1].get(name).usage,
    };
  });
  return {
    ...first,
    name: "Solid UI Components — all themes",
    color: {
      ...first.color,
      themes: themes.map((t) => ({ id: t.id, name: t.displayName })),
      tokens,
    },
  };
};
