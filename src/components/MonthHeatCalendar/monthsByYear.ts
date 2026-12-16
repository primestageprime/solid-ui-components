// ============================================
// monthsByYear — pure grouping for MonthHeatCalendar. No Solid, no DOM.
// ============================================
import { join, map } from "../../fn";

/** One month of a heat calendar. */
export interface HeatMonth<D = unknown> {
  /** "YYYY-MM". */
  readonly month: string;
  /** Shown above the month, e.g. "MAR" or "Mar · 412 / 980". Defaults to the short month name. */
  readonly caption?: string;
  /** Per-day state keyed by ISO day, as MonthDayGrid's `days` (`fill` 0..1 is the density). */
  readonly days?: D;
  /** Fade the month (still waiting its turn). */
  readonly dimmed?: boolean;
  /** Accessible name for the month; defaults to e.g. "March 2026". */
  readonly label?: string;
}

/** Months in input order, split into runs of one year each. */
export interface HeatYear<M> {
  readonly year: string;
  readonly months: readonly M[];
}

/**
 * Consecutive months of the same year, in input order. The caller passes
 * months in date order; a year that reappears later starts a new run.
 */
export function monthsByYear<M extends { readonly month: string }>(
  months: readonly M[],
): HeatYear<M>[] {
  const out: { year: string; months: M[] }[] = [];
  for (const m of months) {
    const year = m.month.slice(0, 4);
    const last = out[out.length - 1];
    if (last !== undefined && last.year === year) last.months.push(m);
    else out.push({ year, months: [m] });
  }
  return out;
}

const shortName = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

/** "2026-03" -> "Mar". */
export const shortMonth = (month: string): string =>
  shortName.format(new Date(`${month}-01T00:00:00Z`));

const tileWords = (m: HeatMonth): string =>
  `${m.caption ?? shortMonth(m.month)}${m.dimmed ? "(dim)" : ""}`;

const yearLine = (y: HeatYear<HeatMonth>): string =>
  `${y.year}  ${join("  ", map(tileWords, y.months))}`;

/** Headless observation: one line per year, its months and captions. */
export function heatCalendarTable(months: readonly HeatMonth[]): string {
  return join("\n", map(yearLine, monthsByYear(months)));
}
