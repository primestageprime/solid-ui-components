// A LOCKED TIME AXIS for the charts that draw through `Chart` (StackedTimelineChart,
// SlotStackChart), so they can stand under a ScrubChart on one plot lock
// (thorcasting, scenarios page: every builder's chart on the Cash Flow x-axis).
//
// The lock owns three things (see `plotLock.ts`): the plot's two ends, the
// day-to-pixel rule and the ticks. `Chart` owns a LINEAR scale from its domain to
// its plot. This module makes the two agree:
//
//   | Lock rule                         | What a `Chart` member does               |
//   |-----------------------------------|------------------------------------------|
//   | plot ends = the lock's insets     | `margin.left/right` = `insets.left/right` |
//   | a day sits at its CELL CENTRE     | domain widened half a day at each end     |
//   | the lead chart's ticks            | `XAxis tickValues` = the ticks' days      |
//
// Why half a day: `dayCellX` puts day `d` at `plotLeft + (d - first + ½) · pitch`
// with `pitch = width / days`. A linear scale over `[first - ½day, last + ½day]`
// puts it at exactly that place, so no member needs a scale of its own.
import { trackedEffect } from "../../internal/solid-compat";
import { type Accessor, createMemo } from "solid-js";
import { onCleanup } from "../../internal/solid-compat";
import { filter, find, length, map } from "../../fn";
import type { PlotInsets, PlotLock, PlotTick } from "./plotLock";

const MS_PER_DAY = 86_400_000;
const HALF_DAY = MS_PER_DAY / 2;

/**
 * The linear domain that draws every day of `[first, last]` (UTC midnights, both
 * included) at its day-cell centre: half a day wider at each end.
 */
export const dayCellDomain = (domain: readonly [Date, Date]): [Date, Date] => [
	new Date(domain[0].getTime() - HALF_DAY),
	new Date(domain[1].getTime() + HALF_DAY),
];

/** The lock's ticks as `XAxis` takes them: their days, and a formatter that names each one. */
export const lockedXTicks = (
	ticks: readonly PlotTick[],
	domain: readonly [Date, Date],
): {
	readonly values: readonly number[];
	readonly format: (value: number) => string;
} => {
	const first = domain[0].getTime();
	const last = domain[1].getTime();
	const inView = filter((tick: PlotTick) => tick.at >= first && tick.at <= last, ticks);
	return {
		values: map((tick: PlotTick) => tick.at, inView),
		format: (value) =>
			find((tick: PlotTick) => tick.at === value, inView)?.label ?? "",
	};
};

/**
 * Periods (consecutive whole numbers, one column each) placed on the calendar.
 * Period `periods[i]` starts on day `starts[i]` and runs to the day before the
 * next start; the last runs to `end`. A period's EDGE is the boundary between
 * two day cells, half a day before its first day, so under `dayCellDomain` a
 * column covers exactly the cells of its own days.
 *
 * `toTime` and `toPeriod` are piecewise linear and inverse to each other: a
 * month of 31 days is wider than one of 28, as on the cash chart above.
 */
export interface PeriodCalendar {
	/** A period-space value (`p - 0.5` is period p's left edge) → ms. */
	readonly toTime: (value: number) => number;
	/** Ms → period-space, the inverse of `toTime`. */
	readonly toPeriod: (time: number) => number;
}

export const periodCalendar = (
	periods: readonly number[],
	starts: readonly number[],
	end: number,
): PeriodCalendar => {
	const count = Math.max(1, Math.min(periods.length, starts.length));
	const firstEdge = (periods[0] ?? 0) - 0.5;
	// count + 1 boundaries, in ms.
	const edges = [
		...map((start: number) => start - HALF_DAY, starts.slice(0, count)),
		end + HALF_DAY,
	];
	const at = (k: number): number => edges[k] ?? 0;
	const clampK = (k: number): number => Math.max(0, Math.min(count - 1, k));
	return {
		toTime: (value) => {
			const position = value - firstEdge;
			const k = clampK(Math.floor(position));
			return at(k) + (position - k) * (at(k + 1) - at(k));
		},
		toPeriod: (time) => {
			const k = clampK(length(filter((edge: number) => edge <= time, edges)) - 1);
			return firstEdge + k + (time - at(k)) / (at(k + 1) - at(k) || 1);
		},
	};
};

/**
 * Join `lock` while the calling component lives. Report `natural` (the
 * member's own insets, never the lock's answer, so the answer cannot feed back)
 * whenever it or the box changes, and answer the insets to draw with: the
 * lock's once any member has reported, else `natural`. Without a lock, the
 * answer is always `natural`.
 */
export const joinLockedAxis = (
	lock: PlotLock | undefined,
	natural: Accessor<PlotInsets>,
	box: Accessor<{ readonly width: number }>,
	host: () => HTMLElement | undefined,
	/** Time runs down: the member's box starts at its top, and `box` is its
	 *  logical box, whose width lies along time. */
	down?: Accessor<boolean>,
): Accessor<PlotInsets> => {
	const member = lock?.join();
	if (member === undefined) return natural;
	onCleanup(() => member.leave());
	trackedEffect(() =>
		member.report({
			natural: natural(),
			origin: (down?.() ? host()?.getBoundingClientRect().top : host()?.getBoundingClientRect().left) ?? 0,
			stacked: down?.(),
			width: down?.() ? (host()?.getBoundingClientRect().height ?? box().width) : box().width,
		}),
	);
	return createMemo(() => member.insets() ?? natural());
};
