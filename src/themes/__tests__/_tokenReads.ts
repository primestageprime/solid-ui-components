// Parses the `var(--name, fallback)` reads of a source text, and says where a
// read lands in a theme. Pure: text and names in, values out.
import { filter, flatMap } from "../../fn";

export interface TokenRead {
  readonly name: string;
  /** The text after the comma, or null when the read has no fallback. */
  readonly fallback: string | null;
}

/** CSS and TypeScript comments, less a `//` inside a URL. */
export const stripComments = (text: string): string =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");

/** The index of the `)` that closes the bracket opened just before `from`. */
const closeOf = (text: string, from: number): number => {
  let depth = 1;
  for (let i = from; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")" && --depth === 0) return i;
  }
  return text.length;
};

/**
 * The outermost reads of a text. A name built in code (`--sui-series-${i}`) has
 * no fixed spelling and is left out.
 */
export const readsOf = (text: string): readonly TokenRead[] => {
  let reads: readonly TokenRead[] = [];
  const open = /var\(\s*(--[\w-]+)(\$\{)?/g;
  for (let m = open.exec(text); m; m = open.exec(text)) {
    const start = m.index + "var(".length;
    const end = closeOf(text, start);
    open.lastIndex = end;
    if (m[2]) continue;
    const body = text.slice(start, end);
    const comma = body.indexOf(",");
    const fallback = comma === -1 ? null : body.slice(comma + 1).trim();
    reads = [...reads, { name: m[1] as string, fallback }];
  }
  return reads;
};

/** Every name a read can reach: its own, and those in its fallback. */
export const namesIn = (read: TokenRead): readonly string[] => [
  read.name,
  ...flatMap(namesIn, readsOf(read.fallback ?? "")),
];

const FIXED_COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\([^)]*\)/gi;
/** A wash this faint tints a ground. It never draws text or a line. */
const WASH_ALPHA = 0.2;

const isWash = (colour: string): boolean => {
  const alpha = colour.match(/[,/]\s*([\d.]+)\s*\)$/)?.[1];
  const parts = colour.split(/[,/]/).length;
  return parts === 4 && alpha !== undefined && Number(alpha) <= WASH_ALPHA;
};

/**
 * The fixed colours a read falls to when only `declared` names exist: colours
 * that do not follow the theme. Faint washes do not count.
 */
export const fixedColoursOf = (
  read: TokenRead,
  declared: ReadonlySet<string>,
): readonly string[] => {
  if (declared.has(read.name) || read.fallback === null) return [];
  const inner = readsOf(read.fallback);
  return inner.length > 0
    ? flatMap((r) => fixedColoursOf(r, declared), inner)
    : filter((c) => !isWash(c), read.fallback.match(FIXED_COLOUR) ?? []);
};
