// differences — what each day did that the forecast did not, for the strip under
// the chart. Pure.
import { filter, map, some } from "../../fn";
import { fmtAxisDollars } from "../CashflowScrubChart/helpers";
import type { VarianceKind } from "../VarianceStrip";

/** One day's difference. A day has at most one, and a day without one has no bar. */
export interface DayDifference {
  /** The day, in UTC as the chart's days are. */
  readonly date: Date;
  /** In whole cents: over zero is more cash than expected. */
  readonly cents: number;
  /** What most of it is: revenue is filled, costs are striped, other is muted. */
  readonly kind: VarianceKind;
}

/** The strip and its title, such as "Difference from the forecast, by day". */
export interface DayDifferences {
  readonly title: string;
  readonly days: readonly DayDifference[];
}

const KINDS: readonly { readonly kind: VarianceKind; readonly label: string }[] =
  [
    { kind: "revenue", label: "Revenue" },
    { kind: "costs", label: "Costs" },
    { kind: "other", label: "Other" },
  ];

/** The kinds that have a bar, for the legend. */
export const kindsIn = (days: readonly DayDifference[]): typeof KINDS =>
  filter(
    ({ kind }) => some((day: DayDifference) => day.kind === kind, days),
    KINDS,
  );

/** A difference as the strip's axis shows it: "+$31k", "−$31k". */
export const fmtDifference = (cents: number): string =>
  `${cents > 0 ? "+" : ""}${fmtAxisDollars(cents)}`;

const utcDay = (date: Date): number =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/** Each bar on its day, as the time axis counts it. */
export const barsOf = (days: readonly DayDifference[]) =>
  map(
    ({ date, cents, kind }: DayDifference) => ({
      at: utcDay(date),
      cents,
      kind,
    }),
    days,
  );
