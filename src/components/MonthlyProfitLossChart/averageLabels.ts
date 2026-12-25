// THE AVERAGE LINES' LABELS. Pure: the words at each length, and where they
// stand so that no two overlap.
import { every, find, map, sortBy } from "../../fn";
import { ENGLISH, type ProfitLossChartLabels } from "./labels";

type AverageWords = Pick<ProfitLossChartLabels, "averageShort" | "perMonth">;

const distinct = (words: readonly string[]): boolean =>
  every((w) => w.trim() !== "", words) && new Set(words).size === words.length;

/**
 * Each category's name at its shortest that still tells the categories apart:
 * its first word ("Deck Builds" reads "Deck"). When two share a first word,
 * or one has none, every name stays whole.
 */
export const shortNamesOf = (names: readonly string[]): readonly string[] => {
  const firsts = map((n) => n.trim().split(/\s+/)[0] ?? "", names);
  return distinct(firsts) ? firsts : names;
};

/**
 * The short names cut to four letters and a full stop ("Remodels" reads
 * "Remo."), for a label with almost no room. Falls back to the short names
 * when the cut would make two categories read alike.
 */
export const abbreviationsOf = (
  names: readonly string[],
): readonly string[] => {
  const shorts = shortNamesOf(names);
  const cut = map((s) => (s.length > 5 ? `${s.slice(0, 4)}.` : s), shorts);
  return distinct(cut) ? cut : shorts;
};

/** One category's name at each length a label may fall back to. */
export interface LabelNames {
  readonly name: string;
  readonly short: string;
  readonly abbreviation: string;
}

const firstFitting = (forms: readonly string[], room: number): string =>
  find((f) => f.length <= room, forms) ?? (forms.at(-1) as string);

/**
 * An average line's label. It names its category, so it never relies on the
 * colour or the shape alone, and it shortens to fit.
 *
 * `room` is how many characters a line holds. THE NAME IS NEVER DROPPED. The
 * fallbacks, in order:
 *
 *   | One line                 | Two lines (name over figure)        |
 *   |--------------------------|-------------------------------------|
 *   | Remodels avg $19.6k/mo   | name: whole, then short, then cut   |
 *   | (short name) ... /mo     | figure: "avg $19.6k/mo",            |
 *   | Remo. avg $19.6k/mo      |         then "avg $19.6k"           |
 *   | Remo. avg $19.6k         |                                     |
 *
 * With room for none of them, the last form is used as it is.
 */
export const averageLabelOf = (
  names: LabelNames,
  amount: string,
  room: number,
  lines: 1 | 2,
  words: AverageWords = ENGLISH,
): readonly string[] => {
  const figures = [
    `${words.averageShort} ${amount}${words.perMonth}`,
    `${words.averageShort} ${amount}`,
  ] as const;
  if (lines === 2)
    return [
      firstFitting([names.name, names.short, names.abbreviation], room),
      firstFitting(figures, room),
    ];
  return [
    firstFitting(
      [
        `${names.name} ${figures[0]}`,
        `${names.short} ${figures[0]}`,
        `${names.abbreviation} ${figures[0]}`,
        `${names.abbreviation} ${figures[1]}`,
      ],
      room,
    ),
  ];
};

/**
 * Whether a label was moved off its line: it stands more than 2 px from
 * where its line alone would put it (`natural`). The average labels are one
 * colour, so position ties a label to its line, and a
 * label that was moved gets a leader in the series colour.
 */
export const labelNudged = (natural: number, placed: number): boolean =>
  Math.abs(placed - natural) > 2;

/**
 * Labels pushed apart AND kept in view: as `spreadOf`, none above `lo`; a
 * run pushed past `hi` moves up together (never above `lo`), still apart.
 * So the labels of close averages never overlap.
 */
export const spreadWithin = (
  ys: readonly number[],
  least: number,
  lo: number,
  hi: number,
): readonly number[] => {
  if (ys.length === 0) return [];
  const spread = spreadOf(
    map((y) => Math.max(lo, y), ys),
    least,
  );
  const up = Math.max(
    0,
    Math.min(Math.max(...spread) - hi, Math.min(...spread) - lo),
  );
  return map((y) => y - up, spread);
};

/**
 * Labels pushed apart: each y in the order given, moved down just enough to
 * stand `least` px under the label above it. A label stays with its own line.
 */
export const spreadOf = (
  ys: readonly number[],
  least: number,
): readonly number[] => {
  const placed = [...ys];
  let last = -Infinity;
  const inOrder = sortBy(
    (one: { readonly y: number; readonly place: number }) => one.y,
    map((y, place) => ({ y, place }), ys),
  );
  for (const { y, place } of inOrder) {
    last = Math.max(y, last + least);
    placed[place] = last;
  }
  return placed;
};
