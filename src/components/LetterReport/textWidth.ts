// ============================================
// textWidth — how wide a text of a LetterPage is (pure).
//
// The page is fixed and prints, so a part must know what fits before the
// browser lays it out. The table holds the character widths of the two report
// typefaces, Inter 400 ("text") and 600 ("strong") and Space Grotesk 600
// ("figures"), in hundredths of the type size, rounded up. So a stated width is never
// under the real one. A character outside the table counts as the widest.
// ============================================
import { findLast, flatMap, join, map, sum } from "../../fn";

type Face = "text" | "strong" | "figures";

type Rows = readonly (readonly [number, string])[];
const TEXT: Rows = [
  [25, "ijl"],
  [27, "I’"],
  [29, " !,.:"],
  [30, "'"],
  [31, ";"],
  [33, "`t"],
  [34, "|"],
  [37, "()/[\\]"],
  [38, "fr"],
  [41, "1"],
  [43, "{}"],
  [46, "-_"],
  [47, '"'],
  [48, "^"],
  [51, "*"],
  [52, "?"],
  [53, "s"],
  [55, "kx"],
  [56, "z"],
  [57, "7Lavy"],
  [58, "Jc"],
  [59, "e"],
  [60, "5Fhnou"],
  [61, "2E"],
  [62, "38bdgpq"],
  [63, "69Z"],
  [64, "#0P"],
  [65, "$&4RST"],
  [66, "B"],
  [67, "+<=>~−"],
  [68, "KY"],
  [69, "AVX"],
  [73, "D"],
  [74, "C"],
  [75, "GHU"],
  [76, "N"],
  [77, "OQ"],
  [82, "w"],
  [87, "…"],
  [88, "m"],
  [91, "M"],
  [97, "@"],
  [99, "%W"],
  [100, "—"],
];
const STRONG: Rows = [
  [26, " "],
  [27, "ijl"],
  [28, "I"],
  [30, "’"],
  [32, ",.:"],
  [33, "!';"],
  [36, "`t|"],
  [38, "()/[\\]"],
  [39, "f"],
  [40, "r"],
  [43, "1"],
  [46, "{}"],
  [47, "-_"],
  [49, "^"],
  [53, '"'],
  [54, "*"],
  [55, "?s"],
  [57, "Lkxz"],
  [58, "7Ja"],
  [59, "Fcvy"],
  [60, "e"],
  [61, "Eo"],
  [62, "5hnu"],
  [63, "2bdgpq"],
  [64, "369"],
  [65, "#8P"],
  [66, "$0BRSZ"],
  [67, "&4T"],
  [68, "+<=>~−"],
  [71, "K"],
  [72, "XY"],
  [73, "ADV"],
  [74, "CU"],
  [75, "GH"],
  [76, "N"],
  [77, "O"],
  [78, "Q"],
  [84, "w"],
  [91, "m"],
  [93, "M"],
  [96, "…"],
  [100, "@—"],
  [101, "%"],
  [103, "W"],
];
const FIGURES: Rows = [
  [26, " I|"],
  [27, "ijl"],
  [29, "!',.:;’"],
  [30, "`"],
  [36, "[]"],
  [39, ")/\\"],
  [40, "(r"],
  [44, "-f"],
  [45, "1"],
  [46, "t{}"],
  [50, '"'],
  [52, "z"],
  [53, "s"],
  [54, "*F"],
  [55, "Lv"],
  [56, "7Ek"],
  [58, "?Za"],
  [59, "Tce"],
  [60, "&25x"],
  [61, "$38JPS"],
  [62, "+69<=>V^_hnouy~−"],
  [63, "KY"],
  [64, "#4ARbdgpq"],
  [65, "0CX"],
  [66, "H"],
  [67, "BDGN"],
  [68, "OQU"],
  [77, "%…"],
  [79, "w"],
  [86, "m"],
  [88, "M"],
  [90, "W—"],
  [102, "@"],
];
const WIDEST = 104;

const tableOf = (rows: Rows) =>
  new Map(
    flatMap(
      ([w, chars]: Rows[number]) =>
        map((c: string) => [c, w] as const, [...chars]),
      rows,
    ),
  );
const WIDTHS: Readonly<Record<Face, ReadonlyMap<string, number>>> = {
  text: tableOf(TEXT),
  strong: tableOf(STRONG),
  figures: tableOf(FIGURES),
};

/** The width of `text` on one line at `size` px, never under the real one. */
export const textWidth = (
  text: string,
  size: number,
  face: Face = "text",
): number =>
  (sum(map((c: string) => WIDTHS[face].get(c) ?? WIDEST, [...text])) * size) /
  100;

/** The most items from the start that `fits` accepts, and never less than one. */
const longestOf = (
  items: readonly string[],
  fits: (count: number) => boolean,
): number =>
  findLast(
    fits,
    map((_: string, i: number) => i + 1, items),
  ) ?? 1;

/** `text` in at most `room` px: a wider one is cut at a letter and ends in an
 *  ellipsis. */
export const cutToWidth = (
  text: string,
  room: number,
  size: number,
): string => {
  if (textWidth(text, size) <= room) return text;
  const letters = [...text];
  const upTo = (n: number) =>
    `${join("", letters.slice(0, n)).trimEnd()}\u2026`;
  return upTo(longestOf(letters, (n) => textWidth(upTo(n), size) <= room));
};

export interface Wrapped {
  readonly text: string;
  /** The text takes two lines. */
  readonly wraps: boolean;
}

/** `text` on one line of at most `oneLine` px, else on two lines of `room` px.
 *  What two lines cannot hold is left out by whole words, so an amount is
 *  never cut. */
export const wrapTo = (
  text: string,
  room: number,
  oneLine: number,
  size: number,
): Wrapped => {
  if (textWidth(text, size) <= oneLine) return { text, wraps: false };
  const fits = (words: string) => textWidth(words, size) <= room;
  // The first line takes the words that fit, and the second must hold the rest.
  const fitsInTwo = (words: readonly string[]) =>
    fits(
      join(
        " ",
        words.slice(longestOf(words, (n) => fits(join(" ", words.slice(0, n))))),
      ),
    );
  const words = text.split(" ");
  if (fitsInTwo(words)) return { text, wraps: true };
  const cut = (n: number) => `${join(" ", words.slice(0, n))}\u2026`;
  const kept = longestOf(words, (n) => fitsInTwo(cut(n).split(" ")));
  return { text: cut(kept), wraps: true };
};
