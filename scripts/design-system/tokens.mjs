// ============================================
// tokens.json from the theme CSS.
//
// Reads the :root block of one theme file (src/themes/<theme>.css) and the .text--* rules of
// src/components/Text/Text.css, and returns the tokens object in the Design
// System list format: every family a {tokens:[{name,value,usage}]} list,
// `type` as {fonts, families, groups}. Token names keep the CSS variable name
// minus its leading `--`, so `sui-accent` compiles back to `--sui-accent`.
//
// A variable the format cannot hold is returned in `skipped` with a reason.
// bundle.css still carries every variable, so nothing is lost at runtime.
// ============================================

const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COLOR_FN = /^(?:rgba?|hsla?|oklch|oklab|lab|lch)\([0-9.,%\s/]+\)$/i;
const VAR_REF = /^var\(--([A-Za-z0-9_-]+)\)$/;
const LENGTH = /^-?(?:0|[0-9.]+(?:px|rem|em|%))$/;
const PLAIN = /^[A-Za-z0-9 #%(),./+_-]{1,200}$/;

const isColorLiteral = (v) => HEX.test(v) || COLOR_FN.test(v);

/** First sentence of a comment, whitespace collapsed, at most 300 chars. */
const firstSentence = (text) => {
  const flat = text.replace(/\s+/g, " ").trim();
  const end = flat.search(/\.(\s|$)/);
  const sentence = end === -1 ? flat : flat.slice(0, end + 1);
  return sentence.length > 300 ? `${sentence.slice(0, 297)}...` : sentence;
};

/** The body of the first `<selector> {` block that starts a line, or "". */
const blockBody = (css, selector) => {
  const open = selector.exec(css);
  if (!open) return "";
  const start = open.index + open[0].length;
  return css.slice(start, css.indexOf("\n}", start));
};

/**
 * Split the :root body into declarations, each with the comment that sits
 * directly above it and the section header ("---- Accent / Primary ----")
 * that governs it.
 */
const parseRoot = (css) => {
  // Anchor on a `:root {` line: theme comments also mention ":root". A
  // `:where(:root) {` block holds the tokens that yield to a theme under this
  // one (colorblind.css: the radii).
  const body = `${blockBody(css, /^:root\s*\{/m)}\n${blockBody(css, /^:where\(:root\)\s*\{/m)}`;
  const tokenRe = /\/\*([\s\S]*?)\*\/|--([A-Za-z0-9_-]+)\s*:\s*([^;]+);/g;
  const items = [...body.matchAll(tokenRe)].map((m) =>
    m[1] !== undefined
      ? parseComment(m[1])
      : { kind: "decl", name: m[2], value: m[3].replace(/\s+/g, " ").trim() },
  );
  return items.flatMap((item, i) => {
    if (item.kind !== "decl") return [];
    const above = items[i - 1];
    const header = items.slice(0, i).findLast((x) => x.section !== undefined);
    return [
      {
        name: item.name,
        value: item.value,
        section: header?.section ?? "General",
        comment: above?.kind === "comment" ? above.comment : "",
      },
    ];
  });
};

/**
 * A section header is a first line shaped "---- Title ----". The title may
 * itself hold "--" (e.g. "--sui-dense-*"), so the match anchors on the dash
 * runs at both ends of that one line. A remark in brackets leaves the title.
 */
const parseComment = (text) => {
  const [firstLine, ...rest] = text.trim().split("\n");
  const header = /^-{2,}\s*(.*?)\s*-{2,}$/.exec(firstLine.trim());
  return header
    ? {
        kind: "comment",
        section: header[1].replace(/\s*\(.*\)\s*$/, ""),
        comment: firstSentence(rest.join(" ")),
      }
    : { kind: "comment", comment: firstSentence(text) };
};

const usageOf = (d) => d.comment || `${d.section} token.`;

/** Which family a declaration belongs to, or a skip reason. */
const classify = (d, colorNames) => {
  const ref = VAR_REF.exec(d.value);
  if (/-rgb$/.test(d.name))
    return {
      skip: "RGB channel triple; used as rgba(var(--x), a) in component CSS",
    };
  // --sui-font-family is the body stack; other --sui-font-<key> stacks
  // (mono, utility) keep their key.
  const font = /^sui-font-([a-z]+)$/.exec(d.name);
  if (font)
    return {
      family: "fontFamily",
      key: font[1] === "family" ? "body" : font[1],
    };
  if (isColorLiteral(d.value)) return { family: "color" };
  if (ref && colorNames.has(ref[1])) return { family: "color", alias: ref[1] };
  if (ref) return { skip: `references --${ref[1]}, which is not a colour` };
  if (/^sui-space-/.test(d.name) && LENGTH.test(d.value))
    return { family: "spacing" };
  if (/^sui-radius-/.test(d.name) && LENGTH.test(d.value))
    return { family: "radius" };
  if (/^sui-clip-/.test(d.name) && LENGTH.test(d.value))
    return { family: "clip" };
  if (/^sui-dense-/.test(d.name) && PLAIN.test(d.value))
    return { family: "density" };
  return { skip: "value has no place in the token format" };
};

/** .text--<style> { font-size; font-weight } rules → type styles. */
const parseTextStyles = (css) =>
  [...css.matchAll(/\.text--([a-z]+)\s*\{([^}]*)\}/g)].map((m) => {
    const prop = (p) =>
      new RegExp(`${p}\\s*:\\s*([^;]+);`).exec(m[2])?.[1].trim();
    const weight = prop("font-weight");
    return {
      name: m[1],
      fontSize: prop("font-size"),
      fontWeight: weight === "normal" ? 400 : Number(weight) || 400,
      usage: `Text${m[1][0].toUpperCase()}${m[1].slice(1)} (the .text--${m[1]} rule).`,
    };
  });

/**
 * `rgba(var(--sui-accent-rgb), 0.3)` → `rgba(0, 212, 255, 0.3)` when the
 * same :root block declares --sui-accent-rgb as a plain channel triple. The
 * token format refuses var() inside a colour; the substituted value is the
 * one the browser computes, so nothing is invented.
 */
const expandChannelRefs = (decls) => {
  const triples = new Map(
    decls
      .filter((d) => /-rgb$/.test(d.name) && /^[\d\s.,]+$/.test(d.value))
      .map((d) => [d.name, d.value]),
  );
  return decls.map((d) =>
    /^rgba?\(/.test(d.value)
      ? {
          ...d,
          value: d.value.replace(
            /var\(--([\w-]+-rgb)\)/g,
            (ref, name) => triples.get(name) ?? ref,
          ),
        }
      : d,
  );
};

/**
 * theme: { id, displayName, file } from src/themes/manifest.ts.
 * Returns the tokens object and the variables left out, with reasons.
 */
export const buildTokens = ({ theme, themeCss, textCss }) => {
  const decls = expandChannelRefs(parseRoot(themeCss));
  const colorNames = new Set(
    decls.filter((d) => isColorLiteral(d.value)).map((d) => d.name),
  );
  const classified = decls.map((d) => ({ d, c: classify(d, colorNames) }));
  const inFamily = (f) => classified.filter(({ c }) => c.family === f);
  const plainList = (f) =>
    inFamily(f).map(({ d }) => ({
      name: d.name,
      value: d.value,
      usage: usageOf(d),
    }));
  const families = Object.fromEntries(
    inFamily("fontFamily").map(({ d, c }) => [c.key, d.value]),
  );

  const tokens = {
    name: `Solid UI Components — ${theme.displayName}`,
    version: 1,
    meta: {
      source: "repo",
      generator: "scripts/design-system/build.mjs",
      paths: {
        tokens: [`src/themes/${theme.file}`],
        type: ["src/components/Text/Text.css"],
      },
    },
    color: {
      themes: [{ id: theme.id, name: theme.displayName }],
      tokens: inFamily("color").map(({ d, c }) => ({
        name: d.name,
        value: c.alias ? `{${c.alias}}` : d.value.toLowerCase(),
        usage: usageOf(d),
      })),
    },
    type: {
      fonts: [],
      families,
      groups: [
        { name: "Text", family: "body", styles: parseTextStyles(textCss) },
      ],
    },
    spacing: { tokens: plainList("spacing") },
    radius: { tokens: plainList("radius") },
    clip: {
      note: "Clip-path sizes for HUD-style themes.",
      tokens: plainList("clip"),
    },
    density: {
      note: "The optional dense-layout group; see src/themes/README.md.",
      tokens: plainList("density"),
    },
  };
  const skipped = classified
    .filter(({ c }) => c.skip)
    .map(({ d, c }) => ({ name: d.name, reason: c.skip }));
  return { tokens, skipped };
};
