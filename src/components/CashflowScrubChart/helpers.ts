// ============================================
// CashflowScrubChart — pure formatting + geometry helpers.
//
// The deterministic, DOM-free logic behind the cashflow ribbon: how a signed
// cent amount reads as a label, how a magnitude maps to a bar-fill fraction,
// and how a balance accessor becomes SVG polyline point strings. Splitting
// these out keeps the component module focused on the reactive render tree,
// and keeps the "same input → same output" arithmetic unit-testable in
// isolation (no Solid, no ScrubChart context).
//
// Nothing here is exported from the folder barrel — these are INTERNAL siblings
// consumed only by `CashflowScrubChart.tsx`. Every function is pure: given the
// same arguments it returns the same value and mutates nothing the caller owns.
// ============================================

import {
  formatCompactNumber,
  formatGroupedNumber,
} from "../../internal/format/number";
import { filter, flatMap, map } from "../../fn";
import type { FitDomain } from "../../hooks/createAxisWaterMarks";
import type {
  CashflowBalanceSeries,
  CashflowCell,
  CashflowChartMarker,
} from "./types";

/**
 * The marker's y value in cents, from whichever field the caller filled.
 *
 * `value` is the unit-free name inherited from `ScrubChartMarker`;
 * `valueCents` is this chart's own spelling of the same number. NEITHER is
 * deprecated — see the note on `CashflowChartMarker.valueCents`. This chart's
 * y-domain is ALREADY in cents, so the two hold the identical number and no
 * conversion happens.
 *
 * `valueCents` WINS when a caller sets both, because it is the more specific
 * name and it states its unit. The case that decides this: a caller adapting a
 * generic marker writes `{ ...m, valueCents: toCents(m.amount) }`, and the
 * spread carries `m.value` along in whatever unit that source used. Letting
 * `value` win there puts the dot at a raw number on a cents axis — off by
 * 100x, with no type error. Letting `valueCents` win reads the field the
 * caller wrote on purpose.
 *
 * Setting both is still a caller mistake; this only picks the safer loser.
 * Making it unrepresentable is dside task 45209.
 *
 * Returns `undefined` when the marker names neither, which every caller reads
 * as "no explicit y".
 */
export const markerValueCents = (
  marker: CashflowChartMarker,
): number | undefined => marker.valueCents ?? marker.value;

/** Signed dollar label — `+$1,234` / `−$1,234` — for the per-day amount row. */
export const fmtDollars = (cents: number): string => {
  const sign = cents < 0 ? "−" : "+";
  return `${sign}$${formatGroupedNumber(Math.abs(cents) / 100)}`;
};

// Y-axis labels — unsigned compact dollars ("$3.4k" / "$1.2M") with a `−`
// prefix for negatives (the minus the compact core emits is swapped for the
// typographic one used across the ribbon).
export const fmtAxisDollars = (cents: number): string => {
  const dollars = cents / 100;
  const compact = formatCompactNumber(dollars);
  return dollars < 0 ? `−$${compact.replace(/^-/, "")}` : `$${compact}`;
};

export const formatCornerLabel = (cell: CashflowCell): string => {
  const day = cell.start.getUTCDate();
  // First / last day of month gets a "Jun 30" / "Jul 1" style label so the
  // ribbon stays scannable across month boundaries.
  const isFirstOfMonth = day === 1;
  const next = new Date(cell.start.getTime() + 24 * 60 * 60 * 1000);
  const isLastOfMonth = next.getUTCMonth() !== cell.start.getUTCMonth();
  if (isFirstOfMonth || isLastOfMonth) {
    return `${cell.start.toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    })} ${day}`;
  }
  return String(day);
};

// Magnitude → bar fill fraction (0..1), LINEAR against the largest |cashflow|
// across the strip so bar heights are proportionate to their amounts (a fixed
// clamp made a $1.7k bar read as 80% of an $8.4k bar). Tiny non-zero days keep
// a 4% floor so they stay distinguishable from true-zero (bar-less) days.
export const BAR_MIN_FRACTION = 0.04;
export const barFraction = (cents: number, maxAbsCents: number): number => {
  if (cents === 0 || maxAbsCents <= 0) return 0;
  return Math.max(BAR_MIN_FRACTION, Math.abs(cents) / maxAbsCents);
};

// Map a balance accessor over the cells into one or more polyline point
// strings, splitting on every `null` so a gap breaks the line rather than
// connecting across it. Pure: same cells + accessor → same segments.
//
// `null` — not NaN — is the missing-value convention here, because these
// accessors are cell-indexed and a cell legitimately holds no value. `Chart`
// takes NaN plus `skipMissing` instead, because there the datum type is the
// caller's. The two are scoped, not competing; do NOT converge them. The full
// statement of the boundary lives in `Chart/Series.tsx`, above
// `isMissingPoint`.
export const buildLineSegments = (
  cells: readonly CashflowCell[],
  cellToX: (i: number) => number,
  yToPlot: (cents: number) => number,
  value: (cell: CashflowCell, index: number) => number | null,
  yDigits = 1,
): string[] => {
  const segments: string[] = [];
  let current: string[] = [];
  // A for-of loop, not forEach (no fn.forEach exists; the mutable
  // current/segments accumulation across the scan isn't expressible as a
  // map/filter).
  for (const [i, cell] of cells.entries()) {
    const v = value(cell, i);
    if (v == null) {
      if (current.length > 0) {
        segments.push(current.join(" "));
        current = [];
      }
      continue;
    }
    current.push(`${cellToX(i).toFixed(1)},${yToPlot(v).toFixed(yDigits)}`);
  }
  if (current.length > 0) segments.push(current.join(" "));
  return segments;
};

// ── Y-domain resolution ──────────────────────────────────────────────────
//
// Three props state the y-domain and they do not compose: `yMax`, `yMin` and
// `yPadFraction`. The order they resolve in lived only inside one `createMemo`
// branch and in three prop docs, and the docs drifted — `yMin`'s said tight
// mode beat `yMax` when the code says the reverse, and a consumer blocked real
// work on the constraint that doc invented. So the rule is a named function
// with a test per row, and every doc points here instead of restating it.

/** Which rule decided the y-domain. `"fixed"` = an explicit `yMax` pinned the
 *  top, `"tight"` = padded data extent, `"auto"` = data extent floored at 0. */
export type YDomainMode = "fixed" | "tight" | "auto";

/** The three y-domain props, as the resolver reads them. */
export interface YDomainBounds {
  yMax?: number | null;
  yMin?: number | null;
  yPadFraction?: number;
}

/**
 * Which row of the table applies. `yMax` alone picks the mode:
 *
 *   1. `yMax` set                        → "fixed" (`yPadFraction` ignored,
 *                                          `yMin` applies)
 *   2. `yMax` unset + `yPadFraction` set → "tight" (`yMin` IGNORED)
 *   3. neither                           → "auto"
 *
 * `hasValues` is the fourth input rather than a caller's precondition: tight
 * mode has nothing to pad when no line drew a value, so it falls back to auto
 * rather than returning an infinite extent.
 */
export const chartYDomainMode = (
  bounds: YDomainBounds,
  hasValues: boolean,
): YDomainMode => {
  if (bounds.yMax != null) return "fixed";
  if (bounds.yPadFraction != null && hasValues) return "tight";
  return "auto";
};

/** Lowest and highest of a non-empty series in ONE pass. A named step rather
 *  than a pair of `.reduce`s (function-first convention), and a loop rather
 *  than `Math.min(...values)` — a long range would blow the argument limit. */
export const extentOf = (values: readonly number[]): [number, number] => {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return [lo, hi];
};

/**
 * The y-domain for the drawn balance `values`, in cents.
 *
 * "auto" and "fixed" both floor the data extent at 0 so the zero-line stays
 * visible, and "fixed" then overrides whichever bound was stated. "tight" is
 * the zero-INDEPENDENT row: it frames the values with symmetric padding so a
 * line living in a narrow band uses the full height, and a flat series pads
 * around its own value (or ±1 at zero) rather than collapsing to no height.
 *
 * This is ONE of the repo's two y-domain rules, and it runs only when
 * `ScrubChart` has no fitted domain. `docs/adr/0009-two-y-domain-rules-stay-separate.md`
 * puts this order beside `ScrubChart`'s `fitYDomain` and lists the eight
 * differences. Read it before you reconcile the two.
 */
export const chartYDomain = (
  values: readonly number[],
  bounds: YDomainBounds,
): [number, number] => {
  if (chartYDomainMode(bounds, values.length > 0) === "tight") {
    const [dataLo, dataHi] = extentOf(values);
    const spread = dataHi - dataLo || Math.abs(dataHi) || 1;
    const pad = spread * (bounds.yPadFraction as number);
    return [dataLo - pad, dataHi + pad];
  }
  const [autoLo, autoHi] = extentOf([0, ...values]);
  return [bounds.yMin ?? autoLo, bounds.yMax ?? autoHi];
};

/** What the chart draws as lines: the props that decide the y extent. */
export interface DrawnLines {
  readonly cells: CashflowCell[];
  readonly balanceLineCells?: readonly (CashflowCell | null)[];
  readonly balanceSeries?: CashflowBalanceSeries[];
}

const onLine = (cell: CashflowCell | null | undefined): readonly number[] =>
  cell ? [cell.balanceCents] : [];

/**
 * Every balance the chart draws as a line, in cents: the primary line
 * (`balanceLineCells`, else `cells`) and each balance series. The chart's own
 * y-domain and `cashflowFitCents` read this one function, so a held axis and
 * the chart never disagree about what is on the plot.
 */
export const drawnBalances = (lines: DrawnLines): number[] => {
  const line = lines.balanceLineCells ?? lines.cells;
  const series = lines.balanceSeries ?? [];
  return flatMap(
    (c, i) => [
      ...onLine(line[i]),
      ...filter(
        (v): v is number => v != null,
        map((s) => s.balanceCents(c, i), series),
      ),
    ],
    lines.cells,
  );
};

/** How far the fitted axis goes past the highest line, as a share of what the
 *  axis spans. The highest line then stands clear of the plot's top edge, which
 *  would cut half its width. */
const HEADROOM = 0.04;

/** `max` and the headroom, in whole dollars, which the axis lock dialog shows. */
const withHeadroom = (min: number, max: number): number =>
  Math.ceil((max + (max - min) * HEADROOM) / 100) * 100;

/** The y extent that fits every drawn line, in cents, with zero in it unless
 *  `withZero` is false. Lines that are all one flat level keep zero, so the
 *  extent has a height. There is headroom above the highest line, and none above
 *  a zero that no line reaches. Null when there are no cells: nothing is drawn,
 *  so nothing is fitted. */
export const cashflowFitCents = (
  lines: DrawnLines,
  withZero = true,
): FitDomain | null => {
  if (lines.cells.length === 0) return null;
  const drawn = drawnBalances(lines);
  const [low, high] = extentOf(drawn);
  const [min, max] =
    withZero || low === high ? chartYDomain(drawn, {}) : [low, high];
  return { min, max: max > high ? max : withHeadroom(min, max) };
};

/**
 * A BALANCE in full dollars — `$148,204` / `−$1,234`.
 *
 * Not `fmtDollars`, which prefixes a `+` because it labels a day's signed
 * DELTA. A balance carries no sign when it is positive. Not `fmtAxisDollars`
 * either: the bar holds one number and has the room to state it in full,
 * while an axis label has 40px.
 */
export const fmtBalanceDollars = (cents: number): string => {
  const grouped = formatGroupedNumber(Math.abs(cents) / 100);
  return cents < 0 ? `−$${grouped}` : `$${grouped}`;
};

/**
 * The line the minimized bar shows: the CLOSING balance and the date span.
 *
 * ScrubChart derives the span on its own — it sees the cells. It cannot
 * derive a value, because `renderChart` is a slot and the component never
 * reads one. This chart does read one, so it fills the slot.
 *
 * The CLOSING balance and not the opening one, and not the selected day's:
 * the chart is a forecast, and the number a reader wants from a folded
 * forecast is where it ends up. A selected day would also make the bar move
 * under a scrub the reader can no longer see.
 *
 * @param cells The whole cell range, in order.
 * @param summary The date span ScrubChart derived.
 * @returns The one line, or the span alone when there are no cells.
 */
export const minimizedCashflowLine = (
  cells: readonly CashflowCell[],
  summary: string,
): string => {
  const last = cells[cells.length - 1];
  if (!last) return summary;
  return `${fmtBalanceDollars(last.balanceCents)} · ${summary}`;
};
