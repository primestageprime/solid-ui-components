// LaneChart replay — after the user adds or edits one config, the chart
// replays ONLY that config: each of its payment marks moves from the payment's
// old Unmatched bar into the config's window, in arrival order, and the
// config's windows fade in. Every other mark stays still. The plan is pure
// (`laneReplayPlan`); `runLaneReplay` plays it with the Web Animations API.
// Timing follows the prototype board (thorcasting ProdManual, 2026-12-11):
// a 350ms lead, windows fade in 260ms with a 22ms stagger, then one payment
// every 200ms, each move 360ms in-out. Without `Element.animate` (jsdom) or
// under `prefers-reduced-motion`, nothing moves: the marks are already at
// their end state, which the DOM always holds.
import { filter, flatMap, map, sortBy } from "../../fn";
import { type LaneRow, laneY } from "./laneGeometry";
import { LANE_SLOT_FLOOR } from "./laneStack";
import type { Lane, LaneBar, LaneChartData, LaneSlot } from "./types";

/** A mark's box in the chart's plot coordinates, in px. */
export interface LaneRect {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

/** What to replay: the config `focus`, from the Unmatched bars in `from`. */
export interface LaneReplay {
	/** The `group` (config key) whose marks move. */
	readonly focus: string;
	/**
	 * The rects of the Unmatched bars the marks move from, by bar key. Omit it
	 * and the chart uses the Unmatched bars of the data it drew before.
	 */
	readonly from?: ReadonlyMap<string, LaneRect>;
}

/** One animated mark. `select` finds its element under the chart root. */
export interface LaneReplayStep {
	readonly select: string;
	/** "move": a FLIP from `start` to `end`. "fade": opacity 0 to 1. */
	readonly kind: "move" | "fade";
	readonly start: LaneRect;
	readonly end: LaneRect;
	/** ms from the replay start. */
	readonly delay: number;
	readonly duration: number;
	readonly easing: string;
}

export const REPLAY_LEAD_MS = 350;
export const REPLAY_FADE_MS = 260;
export const REPLAY_FADE_DELAY_MS = 200;
export const REPLAY_FADE_STAGGER_MS = 22;
export const REPLAY_FADE_STAGGER_CAP_MS = 400;
/** The pause after the windows fade in, before the first payment moves. */
export const REPLAY_SETUP_MS = 620;
/** The same pause when no window fades in. */
export const REPLAY_NO_SETUP_MS = 300;
export const REPLAY_STEP_MS = 200;
export const REPLAY_MOVE_MS = 360;
const IN_OUT = "cubic-bezier(0.45, 0, 0.55, 1)";
const OUT = "ease-out";

const barRect = (row: LaneRow, b: LaneBar): LaneRect => ({
	x: b.x,
	y: laneY(row, b.bottom, b.height),
	width: b.width,
	height: Math.max(1, b.height),
});

/** The rects of the Unmatched bars by key, of stacked and scaled data. */
export const laneUnmatchedRects = (
	data: LaneChartData,
	rows: readonly LaneRow[],
): Map<string, LaneRect> => {
	const row = rows[0];
	return new Map(
		row && row.height > 0
			? map((b: LaneBar) => [b.key, barRect(row, b)] as const, data.unmatched.bars)
			: [],
	);
};

/** A CSS attribute selector value, quoted. */
const quoted = (v: string): string => `"${v.replace(/["\\]/g, "\\$&")}"`;

interface Moving {
	readonly select: string;
	readonly key: string;
	readonly origin?: string;
	readonly end: LaneRect;
}

/** The start of a mark with no Unmatched bar to come from: its own floor, 0 high. */
const floorOf = (r: LaneRect): LaneRect => ({ ...r, y: r.y + r.height, height: 0 });

/**
 * The steps that replay config `focus`, of stacked and scaled data. A mark
 * moves from the rect of its `origin` in `from`, or grows from its floor
 * when `from` has none. Payments step in the order of their first mark's x;
 * a payment's layer and bar (same key) move together.
 */
export const laneReplayPlan = (
	data: LaneChartData,
	rows: readonly LaneRow[],
	focus: string,
	from: ReadonlyMap<string, LaneRect>,
): LaneReplayStep[] => {
	const lanes = map((l: Lane, i: number) => ({ l, row: rows[i + 1] }), data.lanes);
	const slots = flatMap(
		({ l, row }: (typeof lanes)[number], i: number) =>
			row
				? flatMap(
						(s: LaneSlot, j: number) =>
							s.group === focus ? [{ s, row, select: `[data-slot=${quoted(`${i}:${j}`)}]` }] : [],
						l.slots,
					)
				: [],
		lanes,
	);
	const fades = map(({ s, row, select }: (typeof slots)[number], n: number): LaneReplayStep => {
		const end = {
			x: s.x,
			y: laneY(row, s.bottom ?? LANE_SLOT_FLOOR, s.height),
			width: s.width,
			height: s.height,
		};
		return {
			select,
			kind: "fade",
			start: end,
			end,
			delay:
				REPLAY_LEAD_MS +
				REPLAY_FADE_DELAY_MS +
				Math.min(REPLAY_FADE_STAGGER_CAP_MS, n * REPLAY_FADE_STAGGER_MS),
			duration: REPLAY_FADE_MS,
			easing: OUT,
		};
	}, slots);
	const parts = flatMap(({ s, row }: (typeof slots)[number]) =>
		map(
			(p): Moving => ({
				select: `.sui-lane-chart__lane .sui-lane-chart__part[data-key=${quoted(p.key)}]`,
				key: p.key,
				origin: p.origin,
				end: {
					x: s.x,
					y: laneY(row, (s.bottom ?? LANE_SLOT_FLOOR) + p.bottom, p.height),
					width: s.width,
					height: p.height,
				},
			}),
			s.parts,
		),
	slots);
	const bars = flatMap(({ l, row }: (typeof lanes)[number]) =>
		row
			? map(
					(b: LaneBar): Moving => ({
						select: `.sui-lane-chart__lane .sui-lane-chart__bar[data-key=${quoted(b.key)}]`,
						key: b.key,
						origin: b.origin,
						end: barRect(row, b),
					}),
					filter((b: LaneBar) => b.group === focus, l.bars),
				)
			: [],
	lanes);
	const moving = filter(
		(m: Moving) => m.end.width > 0 && m.end.height > 0,
		[...parts, ...bars],
	);
	// One step per payment key, ordered by its leftmost mark.
	const firstX = new Map<string, number>();
	for (const m of moving) {
		firstX.set(m.key, Math.min(firstX.get(m.key) ?? Number.POSITIVE_INFINITY, m.end.x));
	}
	// sortBy is stable: sort by key, then by x, so equal x keeps key order.
	const byKey = sortBy(([k]: [string, number]) => k, [...firstX.entries()]);
	const order = map(([k]: [string, number]) => k, sortBy(([, x]: [string, number]) => x, byKey));
	const stepOf = new Map(map((k: string, i: number) => [k, i] as const, order));
	const setupEnd =
		REPLAY_LEAD_MS + (fades.length > 0 ? REPLAY_SETUP_MS : REPLAY_NO_SETUP_MS);
	const moves = map(
		(m: Moving): LaneReplayStep => ({
			select: m.select,
			kind: "move",
			start: (m.origin !== undefined ? from.get(m.origin) : undefined) ?? floorOf(m.end),
			end: m.end,
			delay: setupEnd + (stepOf.get(m.key) ?? 0) * REPLAY_STEP_MS,
			duration: REPLAY_MOVE_MS,
			easing: IN_OUT,
		}),
		moving,
	);
	return [...fades, ...moves];
};

/** The FLIP transform that draws a mark at `end` over `start`. The mark's CSS
 *  sets `transform-box: fill-box; transform-origin: 0 0`. */
export const flipTransform = (start: LaneRect, end: LaneRect): string =>
	`translate(${start.x - end.x}px, ${start.y - end.y}px) scale(${start.width / end.width}, ${start.height / end.height})`;

const keyframesOf = (s: LaneReplayStep): Keyframe[] =>
	s.kind === "fade"
		? [{ opacity: 0 }, { opacity: 1 }]
		: [{ transform: flipTransform(s.start, s.end) }, { transform: "none" }];

/** True when the reader asks for reduced motion. */
export const prefersReducedMotion = (): boolean =>
	typeof window !== "undefined" &&
	typeof window.matchMedia === "function" &&
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays `steps` under `root`. Returns a function that stops them; a stopped
 *  replay leaves every mark at its end state. */
export const runLaneReplay = (
	root: Element,
	steps: readonly LaneReplayStep[],
): (() => void) => {
	if (prefersReducedMotion()) return () => {};
	const animations: Animation[] = [];
	for (const s of steps) {
		for (const el of root.querySelectorAll(s.select)) {
			if (typeof (el as Element & { animate?: unknown }).animate === "function") {
				animations.push(
					el.animate(keyframesOf(s), {
						duration: s.duration,
						delay: s.delay,
						easing: s.easing,
						fill: "backwards",
					}),
				);
			}
		}
	}
	return () => {
		for (const a of animations) a.cancel();
	};
};
