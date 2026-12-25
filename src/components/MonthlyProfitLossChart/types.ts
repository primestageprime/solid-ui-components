// The chart's data, as the page states it. Money is integer cents.
import type { CategoryLook } from "../CategoryMark";

/** What the bars show: revenue and expense with the slice, or the profit and loss slices alone. */
export type ProfitLossMode = "full" | "pnl";

/** One category's one month. The page states the net; the chart works out none of them. */
export interface ProfitLossMonth {
  /** `YYYY-MM`. */
  readonly month: string;
  readonly revenueCents: number;
  readonly expenseCents: number;
  readonly netCents: number;
  /** Switched off this month: the bar fades, and the readout says so. */
  readonly off?: boolean;
}

/** One category: its name, its mark and its months. Its place in the list is its place in each month. */
export interface ProfitLossCategory {
  readonly id: string;
  readonly label: string;
  /** The shape and colour of its marker, average line and series line (`categoryLookOf`). */
  readonly look: CategoryLook;
  readonly months: readonly ProfitLossMonth[];
  /** The net its average line stands at, or null for no line. The page states it. */
  readonly averageCents: number | null;
}

/** A window of whole days, ISO, both ends included: the lead chart's on the same lock. */
export type DaySpan = readonly [first: string, last: string];

/** A stretch of the timeline: `from` through the month before `until` (null: to the end). */
export interface MonthSegment {
  readonly from: string;
  readonly until: string | null;
}

/** A pin being dragged, and the month it has reached. */
export interface PinDrag {
  readonly from: string;
  readonly to: string;
}
