// ============================================
// tickLabels — WHICH x ticks keep their label, so no two labels collide.
//
// `xMaxTicks` caps the ticks by COUNT. Twelve months pass that cap on a phone,
// where a month is 20px wide and "Jan '27" is 34px, so the labels ran together
// (owner, 2026-12-21). This decides by WIDTH: the smallest calendar stride
// whose labels all clear each other by `X_LABEL_GAP`.
//
// The stride counts from the CALENDAR, not from the first tick: every second
// month is Jan, Mar, May…, whatever month the chart starts in. So January keeps
// its label and its year, and a pan does not reshuffle the labels.
//
// Only labels drop. Every tick mark stays, with an empty label, and the plot
// lock publishes the same list, so every chart on the lock draws these labels.
// ============================================
import { every, filter, find, map } from "../../fn";
import type { ResolvedXTickCadence } from "./types";

const DAY_MS = 86_400_000;

/** Clear air between two x labels, edge to edge, in px. */
export const X_LABEL_GAP = 6;

/** The strides each cadence may take, finest first. */
export const LABEL_STRIDES: Record<ResolvedXTickCadence, readonly number[]> = {
  week: [1, 2, 4],
  month: [1, 2, 3, 6, 12],
  quarter: [1, 2, 4],
  year: [1, 2, 5, 10],
};

/**
 * Where a tick's day sits on its cadence's calendar, as a whole number that
 * grows by one per tick. January, Q1 and year 0 are multiples of every stride.
 */
export const calendarPosition = (day: Date, cadence: ResolvedXTickCadence): number => {
  const year = day.getUTCFullYear();
  if (cadence === "year") return year;
  if (cadence === "quarter") return year * 4 + Math.floor(day.getUTCMonth() / 3);
  if (cadence === "month") return year * 12 + day.getUTCMonth();
  // 1970-01-01 was a Thursday, so +3 days starts each week on its Monday.
  return Math.floor((day.getTime() / DAY_MS + 3) / 7);
};

/** One tick as the picker reads it: its x, its label, its calendar position. */
export interface LabelledTick {
  readonly x: number;
  readonly label: string;
  readonly position: number;
}

/** Do the labels, each centred on its x, clear one another by `gap`? */
const clears = (
  ticks: readonly LabelledTick[],
  widthOf: (label: string) => number,
  gap: number,
): boolean =>
  every((tick: LabelledTick, i: number) => {
    const next = ticks[i + 1];
    return (
      next === undefined ||
      next.x - tick.x >= (widthOf(tick.label) + widthOf(next.label)) / 2 + gap
    );
  }, ticks);

/**
 * `ticks` (in x order) with the labels that do not fit made empty. A stride
 * that would leave no label at all is passed over, so a short span with no
 * January in it still names a month. When no stride fits, the widest one that
 * names a tick wins.
 */
export const fitTickLabels = <T extends LabelledTick>(
  ticks: readonly T[],
  strides: readonly number[],
  widthOf: (label: string) => number,
  gap: number = X_LABEL_GAP,
): readonly T[] => {
  const kept = (stride: number): readonly T[] =>
    filter((tick: T) => tick.label !== "" && tick.position % stride === 0, ticks);
  const naming = filter((stride: number) => kept(stride).length > 0, strides);
  const stride =
    find((one: number) => clears(kept(one), widthOf, gap), naming) ??
    naming[naming.length - 1];
  if (stride === undefined) return ticks;
  return map(
    (tick: T) => (tick.position % stride === 0 ? tick : { ...tick, label: "" }),
    ticks,
  );
};
