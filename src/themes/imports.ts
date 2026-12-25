import { filter, map } from "../fn";

/** An `@import` that starts a line. The address is read up to its own closing
 *  quote, because a Google Fonts address can hold a semicolon. */
const IMPORT = /^@import\s+(?:url\(\s*)?(["'])(.*?)\1[^;]*;[ \t]*\n?/gm;

export interface SplitCss {
  /** The `@import` statements of absolute addresses, such as a web font. */
  readonly remote: readonly string[];
  /** The sheet without any `@import`. */
  readonly rules: string;
}

/** Parts a theme's sheet from what it imports. A relative import is dropped. */
export const splitImports = (css: string): SplitCss => ({
  remote: map(
    (m: RegExpMatchArray) => m[0].trim(),
    filter(
      (m: RegExpMatchArray) => /^(https?:)?\/\//.test(m[2] ?? ""),
      [...css.matchAll(IMPORT)],
    ),
  ),
  rules: css.replace(IMPORT, ""),
});
