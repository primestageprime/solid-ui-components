// THE CHART'S LAYOUT. Pure.
//
// Per month, per category: a quiet revenue bar above $0 and a quiet expense
// bar below it, with the profit or loss slice sitting on $0. The figures come
// in as the caller states them; nothing here adds up money.
//
// Here: the y-domain for each mode, the ticks, a bar's pieces, the bar widths
// and the season lines. The average labels are `./averageLabels`.
import { filter, find, flatMap, map } from "../../fn";
import { ENGLISH, type SeasonNames } from "./labels";
import type { ProfitLossMode, ProfitLossMonth } from "./types";

/** How far the marks reach above and below $0, in cents (both positive). */
export interface Extent {
  readonly up: number;
  readonly down: number;
}

/** The axis never reads tighter than $1k either side. */
const LEAST_EXTENT = 1_000_00;

/**
 * What the marks ask of the axis. Full: the tallest revenue above, the
 * deepest expense below. P&L only: the range of the net figures.
 */
export const extentOf = (
  cells: readonly ProfitLossMonth[],
  mode: ProfitLossMode,
): Extent => ({
  up: Math.max(
    LEAST_EXTENT,
    ...map(
      (c) =>
        mode === "pnl" ? c.netCents : Math.max(c.revenueCents, c.netCents),
      cells,
    ),
  ),
  down: Math.max(
    LEAST_EXTENT,
    ...map(
      (c) =>
        mode === "pnl" ? -c.netCents : Math.max(c.expenseCents, -c.netCents),
      cells,
    ),
  ),
});

/** A step of 1, 2, 2.5, 5 or 10 times a power of ten that cuts `span` into about `target` parts. */
export const niceStepOf = (span: number, target: number): number => {
  const raw = span / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  const f = raw / power;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * power;
};

export interface Domain {
  readonly lo: number;
  readonly hi: number;
  readonly step: number;
  /** Every gridline, `lo` to `hi`; $0 is always one of them. */
  readonly ticks: readonly number[];
}

/** The y-domain for an extent: both ends rounded out to one nice step, about six steps in all. */
export const domainOf = (extent: Extent): Domain => {
  const step = niceStepOf(extent.up + extent.down, 6);
  const below = Math.ceil(extent.down / step);
  const above = Math.ceil(extent.up / step);
  return {
    lo: -below * step,
    hi: above * step,
    step,
    ticks: Array.from(
      { length: below + above + 1 },
      (_, i) => (i - below) * step,
    ),
  };
};

/** A line of the y ticks' 10 px type. */
const TICK_LINE = 11;

/**
 * Write every how-many y ticks, on a plot `height` px tall: all of them while
 * they stand a line of type apart, fewer on a short plot. A chart counts the
 * step from $0, so $0 is always written. The gridlines are all drawn either
 * way.
 */
export const tickLabelStepOf = (domain: Domain, height: number): number => {
  const steps = Math.max(1, domain.ticks.length - 1);
  return height <= 0
    ? steps
    : Math.min(steps, Math.max(1, Math.ceil(TICK_LINE / (height / steps))));
};

export type SegmentKind = "profit" | "loss" | "revenue" | "expense";

/** One piece of a bar, in cents: `from` below `to`. */
export interface BarSegment {
  readonly kind: SegmentKind;
  readonly from: number;
  readonly to: number;
}

/**
 * A bar's pieces. The profit or loss slice always touches $0, so months
 * compare along the axis. A profit month: slice from $0 up to the net, grey
 * revenue above it, grey expense under $0. A loss month: grey revenue above
 * $0, the slice from $0 down to the net, grey expense under that. P&L only
 * keeps the slice and drops the grey.
 */
export const segmentsOf = (
  cell: Pick<ProfitLossMonth, "revenueCents" | "expenseCents" | "netCents">,
  mode: ProfitLossMode,
): readonly BarSegment[] => {
  const revenue = Math.max(0, cell.revenueCents);
  const expense = Math.max(0, cell.expenseCents);
  const net = cell.netCents;
  const all: readonly BarSegment[] =
    net >= 0
      ? [
          { kind: "profit", from: 0, to: net },
          { kind: "revenue", from: net, to: revenue },
          { kind: "expense", from: -expense, to: 0 },
        ]
      : [
          { kind: "revenue", from: 0, to: revenue },
          { kind: "loss", from: net, to: 0 },
          { kind: "expense", from: -expense, to: net },
        ];
  return filter(
    (s) =>
      s.to - s.from > 0 &&
      (mode === "full" || s.kind === "profit" || s.kind === "loss"),
    all,
  );
};

/** A season's label at a month's left edge, with or without the stronger line. */
export interface SeasonMark {
  readonly month: string;
  readonly label: string;
  /** False for the window's first month: the label stands, the plot's edge is the line. */
  readonly line: boolean;
}

/** Meteorological seasons by calendar month, January first: a place in `labels.seasons`. */
const SEASON = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0] as const;
/** The calendar months a season starts in (0 = January): Dec, Mar, Jun, Sep. */
const SEASON_STARTS: readonly number[] = [11, 2, 5, 8];

/**
 * Where the season lines and labels go: a stronger line where Dec, Mar, Jun
 * and Sep start, and the first month labelled with the season it falls in.
 */
export const seasonMarksOf = (
  months: readonly string[],
  seasons: SeasonNames = ENGLISH.seasons,
): readonly SeasonMark[] =>
  flatMap((month: string, i): readonly SeasonMark[] => {
    const calendar = Number(month.slice(5, 7)) - 1;
    const label = seasons[SEASON[calendar] ?? 0];
    if (i === 0) return [{ month, label, line: false }];
    return SEASON_STARTS.includes(calendar)
      ? [{ month, label, line: true }]
      : [];
  }, months);

export interface BarLayout {
  readonly barWidth: number;
  /** The space between two bars, and between a bar and the month's edge. */
  readonly margin: number;
  /** Each category's bar centre, from the month's left edge. */
  readonly centres: readonly number[];
}

/** The margins tried, widest first, with the least bar width each is worth keeping for. */
const MARGINS: readonly (readonly [margin: number, leastBar: number])[] = [
  [3, 4],
  [1, 1],
];

/**
 * One bar per category in a month `band` px wide. The bars share the whole month equally, less one margin between
 * each pair and one at each edge: 3 px, 1 px in a month too narrow for that
 * (a phone), none in one narrower still. So a bar always has width, never
 * leaves its month and never overlaps its neighbour.
 */
export const barLayoutOf = (band: number, count: number): BarLayout => {
  if (count <= 0) return { barWidth: 0, margin: 0, centres: [] };
  const widthWith = (margin: number): number =>
    (band - margin * (count + 1)) / count;
  const margin = find(([m, least]) => widthWith(m) >= least, MARGINS)?.[0] ?? 0;
  const barWidth = widthWith(margin);
  return {
    barWidth,
    margin,
    centres: Array.from(
      { length: count },
      (_, j) => margin + j * (barWidth + margin) + barWidth / 2,
    ),
  };
};

/** A month's three-letter name needs this much room (11 px type). */
const MONTH_NAME = 24;

/**
 * Name every how-many months, for a whole month `band` px wide: each one
 * while its name fits, every second or third on a phone, so names never run
 * together. `room` is what the widest name needs ("Jan '27" needs more).
 */
export const monthLabelStepOf = (
  band: number,
  room: number = MONTH_NAME,
): number =>
  band <= 0 ? 12 : Math.min(12, Math.max(1, Math.ceil(room / band)));
