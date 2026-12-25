// THE CHART'S TIME SCALE, ON THE PAGE'S PLOT LOCK. Pure.
//
// Charts on one lock draw the same instant at the same x. The lock owns the
// two ends of the plot (`member.insets()`) and the x ticks (`lock.ticks()`,
// the lead chart's, as dates and words). `dayCellX` turns a date into a pixel:
// a day sits at its cell's CENTRE. This module is the only place where this
// chart turns a date into a pixel, so a month's tick, its rule, its label and
// its column all start on the centre of that month's first day.
//
// The rule it prevents: a month ruled at the LEFT EDGE of its first day's
// cell stands half a day from the lead chart's tick.
import { filter, map } from "../../fn";
import { dayCellX, dayCount, type PlotTick } from "../Chart/plotLock";
import { ENGLISH, monthNameOf, type ProfitLossChartLabels } from "./labels";
import type { DaySpan, MonthSegment } from "./types";

const DAY_MS = 86_400_000;
const msOf = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const isoOf = (ms: number): string => {
  const at = new Date(ms).toISOString();
  return at.slice(0, 10);
};

/** A window of whole days drawn across a plot. */
export interface TimeScale {
  /** The plot's two ends, in the chart's own pixels (the lock's insets). */
  readonly left: number;
  readonly right: number;
  /** The window's first day, ms at UTC midnight, and how many days it holds. */
  readonly first: number;
  readonly days: number;
  /** A day's x: the centre of its cell. Not clamped. */
  readonly x: (iso: string) => number;
  /** A day's x, held inside the plot. */
  readonly clampedX: (iso: string) => number;
}

/**
 * @param span The window, ISO days, both ends included: the lead chart's.
 * @param left The plot's left end and
 * @param right its right end, from the lock's insets.
 */
export const timeScaleOf = (
  span: DaySpan,
  left: number,
  right: number,
): TimeScale => {
  const first = msOf(span[0]);
  const days = dayCount(first, msOf(span[1]));
  const x = (iso: string): number =>
    dayCellX(msOf(iso), first, days, left, right);
  return {
    left,
    right,
    first,
    days,
    x,
    clampedX: (iso) => Math.min(right, Math.max(left, x(iso))),
  };
};

/** The first day of month `ym` (`YYYY-MM`). */
export const monthStartOf = (ym: string): string => `${ym}-01`;

/** The first day of the month after `ym`. */
export const nextMonthStartOf = (ym: string): string => {
  const d = new Date(msOf(monthStartOf(ym)));
  return isoOf(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
};

/** The first of every month that falls inside the window, in order. */
export const monthStartsOf = (span: DaySpan): readonly string[] => {
  const out: string[] = [];
  const opens =
    span[0].slice(8) === "01" ? span[0] : nextMonthStartOf(span[0].slice(0, 7));
  for (let day = opens; day <= span[1]; day = nextMonthStartOf(day.slice(0, 7)))
    out.push(day);
  return out;
};

/** "Mar", for a first of a month. */
const shortMonthOf = (
  iso: string,
  words: Pick<ProfitLossChartLabels, "months">,
): string => {
  const name = monthNameOf(iso.slice(0, 7), words);
  return name.slice(0, 3);
};

/** One x tick: its day, where it stands, and the words under it (centred on `x`). */
export interface TimeTick {
  readonly iso: string;
  readonly x: number;
  readonly label: string;
}

/**
 * The ticks a chart draws. The lock's ticks when a chart has published them
 * (the lead chart's own, so both axes say the same thing at the same
 * places); the first of each month, at the same rule, when none has (the
 * lead chart is folded). A label is always centred on its tick.
 */
export const ticksOf = (
  scale: TimeScale,
  published: readonly PlotTick[] | undefined,
  words: Pick<ProfitLossChartLabels, "months"> = ENGLISH,
): readonly TimeTick[] => {
  const last = scale.first + (scale.days - 1) * DAY_MS;
  if (published !== undefined && published.length > 0)
    return map(
      (t: PlotTick) => ({
        iso: isoOf(t.at),
        x: scale.x(isoOf(t.at)),
        label: t.label,
      }),
      filter((t: PlotTick) => t.at >= scale.first && t.at <= last, published),
    );
  return map(
    (iso) => ({
      iso,
      x: scale.x(iso),
      label: shortMonthOf(iso, words),
    }),
    monthStartsOf([isoOf(scale.first), isoOf(last)]),
  );
};

/** A month's column: from its tick to the next month's, clipped to the window. */
export const monthSpanX = (
  ym: string,
  span: DaySpan,
  left: number,
  right: number,
): { readonly x0: number; readonly x1: number } => {
  const scale = timeScaleOf(span, left, right);
  // A month the window opens or closes inside runs to the plot's own edge.
  const opensInside = monthStartOf(ym) < span[0];
  const closesInside = nextMonthStartOf(ym) > span[1];
  return {
    x0: opensInside ? left : scale.clampedX(monthStartOf(ym)),
    x1: closesInside ? right : scale.clampedX(nextMonthStartOf(ym)),
  };
};

/** A segment's run: from its flag's month tick to the next flag's, or to the plot's end. */
export const segmentSpanX = (
  seg: MonthSegment,
  span: DaySpan,
  left: number,
  right: number,
): { readonly x0: number; readonly x1: number } => ({
  x0: monthSpanX(seg.from, span, left, right).x0,
  x1: seg.until === null ? right : monthSpanX(seg.until, span, left, right).x0,
});
