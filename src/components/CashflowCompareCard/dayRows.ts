// dayRows — what a page adds to the hover card for one day, such as why the cash
// differs. Pure.
import { filter, map } from "../../fn";
import { fmtSignedDollars } from "./readout";

/** One row under the lines in the hover card. */
export interface DayRow {
  /** The day, in UTC as the chart's days are. A day can have several rows. */
  readonly date: Date;
  /** What the amount is, in a few words: "Truck repair". */
  readonly label: string;
  /** In whole cents, shown with its sign: "−$12,500". */
  readonly cents: number;
}

/** A row as the card shows it. */
export interface RowText {
  readonly label: string;
  readonly amount: string;
}

export const rowText = ({ label, cents }: DayRow): RowText => ({
  label,
  amount: fmtSignedDollars(cents),
});

/** The rows of one day, in the order they were given. */
export const rowsOn = (
  rows: readonly DayRow[],
  day: { readonly start: Date; readonly end: Date } | undefined,
): readonly RowText[] =>
  day === undefined
    ? []
    : map(
        rowText,
        filter(
          ({ date }: DayRow) =>
            day.start.getTime() <= date.getTime() &&
            date.getTime() < day.end.getTime(),
          rows,
        ),
      );
