// widestRow — the widest text each part of the hover card can hold on this
// chart. The card keeps that width, so an amount that gains a digit, or a line
// that leaves the card, does not change it. Pure.
import { filter, flatMap, map } from "../../fn";
import { fmtBalanceDollars } from "../CashflowScrubChart/helpers";
import { type CentsRange, type DrawnLine, balancesOf } from "./comparedLines";
import { type DayRow, type RowText, rowText } from "./dayRows";

export interface WidestRow {
  /** Every name. A name's width is not known from its length. */
  readonly names: readonly string[];
  /** The longest amount. Its figures all have one width. */
  readonly amount: string;
  /** Every row that the page adds to a day (`dayRows.ts`). */
  readonly extra: readonly RowText[];
  /** The longest range, or null when the chart draws none. */
  readonly range: string | null;
}

export const rangeText = (low: string, high: string): string =>
  `range ${low} – ${high}`;

/** The longest amount is the highest or the lowest one: more digits need a
 *  greater size, and only a minus sign adds to them. */
const longestAmount = (cents: readonly number[]): string => {
  let [least, most] = [0, 0];
  for (const c of cents) {
    least = Math.min(least, c);
    most = Math.max(most, c);
  }
  const [low, high] = [fmtBalanceDollars(least), fmtBalanceDollars(most)];
  return low.length > high.length ? low : high;
};

/** For the lines that are selected and the rows that the page adds. */
export const widestRow = (
  lines: readonly DrawnLine[],
  extra: readonly DayRow[] = [],
): WidestRow => {
  const ranges = filter(
    (range): range is CentsRange => range !== null,
    flatMap(
      ({ line, withRange }: DrawnLine) =>
        withRange ? (line.rangeCents ?? []) : [],
      lines,
    ),
  );
  return {
    names: map(({ line }: DrawnLine) => line.name, lines),
    amount: longestAmount(
      flatMap(({ line }: DrawnLine) => balancesOf(line), lines),
    ),
    extra: map(rowText, extra),
    range:
      ranges.length === 0
        ? null
        : rangeText(
            longestAmount(map(({ low }: CentsRange) => low, ranges)),
            longestAmount(map(({ high }: CentsRange) => high, ranges)),
          ),
  };
};
