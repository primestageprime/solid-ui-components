// ============================================
// LaneChart — Composite (Depth 2). UNSTABLE: exported from `/unstable` only.
// Tags: shows:chart, shows:timeline, does:hover, data:schedule, role:panel
// Promoted 2026-10-26 on the owner's word, pending Peter's review.
//
// Payments against configs: one lane per config under an Unmatched lane. A
// slot is a lozenge: its width is the slot's window, its height grows with
// the amount. Its fill stacks one layer per payment: on time is green, late
// is yellow dots. A missing slot is red hatch. A bar stands at each
// payment's arrival day. A dashed line links a catch-up payment to its slot.
// The Unmatched lane boxes each month that holds unmatched payments.
//
// No SUI mark draws this: SlotTrack has one height per track and three
// states, SpanLanes packs rows with one bar height, TickSeries has one tick
// length. So LaneMarks (Depth 1) draws the raw SVG. The consumer computes
// every position (see ./types.ts for the units) but one: a slot with no
// `bottom` is stacked over the earlier slots its window overlaps, and its
// lane grows to fit (./laneStack.ts). Then the chart fits the track to its
// panel: it measures the panel on mount and on resize (observeSize) and
// scales the x positions, so every month shows. A `replay` animates one
// config's marks (./laneReplay.ts).
//
// No CSS of its own: LaneChart.css belongs to LaneMarks. Composes Chart
// (Depth 1), HatchPattern (Depth 1) and LaneMarks (Depth 1).
// ============================================
import { effectOn, onMount } from "../../internal/solid-compat";
import { type Component, createMemo, createUniqueId } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { map } from "../../fn";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { useTimeDirection } from "../../internal/layout/useTimeDirection";
import { observeSize } from "../../internal/dom/observeSize";
import { Chart } from "../Chart";
import { HatchPattern } from "../SvgMarks";
import {
	LANE_DOWN_TRACK,
	LANE_NAME_WIDTH,
	LANE_RIGHT,
	laneChartHeight,
	laneDownLayout,
	laneRows,
	laneScale,
	scaleLanes,
} from "./laneGeometry";
import { LaneDotsPattern, LaneMarks } from "./LaneMarks";
import {
	type LaneRect,
	type LaneReplay,
	laneReplayPlan,
	laneUnmatchedRects,
	runLaneReplay,
} from "./laneReplay";
import { stackLanes } from "./laneStack";
import type { Lane, LaneChartData, LaneGhostSlot } from "./types";

export interface LaneChartProps {
	/** Which way time runs. Unset: down on a phone (640px and under), right
	 *  otherwise (the layout law). Down, the lanes stand as columns. */
	readonly direction?: TimeDirection;
	readonly data: LaneChartData;
	/** The key of the bar or layer to edge in accent (the hovered payment). */
	readonly hotKey?: string;
	/** Called with a mark's key on hover, and with null on leave. */
	readonly onHover?: (key: string | null) => void;
	/**
	 * Keys that stay lit while the rest dim (a hover preview). Unset: nothing
	 * dims. The `hotKey` mark stays lit and edged when both are set.
	 */
	readonly previewKeys?: ReadonlySet<string>;
	/**
	 * Preview slots drawn as dashed empty outlines, apart from Missing (red
	 * hatch). They take no room: the chart does not change height.
	 */
	readonly ghostSlots?: readonly LaneGhostSlot[];
	/**
	 * Replays one config. On each new value, the marks of `focus` move from
	 * their payment's old Unmatched bar (`origin`) into the config's windows,
	 * in arrival order; every other mark stays still. Pass a new object for
	 * each replay. Nothing moves under `prefers-reduced-motion`.
	 */
	readonly replay?: LaneReplay;
}

/** What an unmeasured downward chart draws at: a narrow phone. */
const LANE_DOWN_WIDTH = 328;

export const LaneChart: Component<LaneChartProps> = (props) => {
	const direction = useTimeDirection(() => props.direction);
	const hatchId = createUniqueId();
	const dotsId = createUniqueId();
	// A class names this chart's box: Chart takes no ref and no id.
	const boxClass = `sui-lane-chart-box-${createUniqueId().replace(/[^\w-]/g, "-")}`;
	const [boxWidth, setBoxWidth] = createSignal(0);
	onMount(() => {
		const box = document.querySelector(`.${boxClass}`);
		if (!box) return;
		const first = box.getBoundingClientRect().width;
		if (first > 0) setBoxWidth(first);
		onCleanup(
			observeSize(box, (size) => size.width > 0 && setBoxWidth(size.width)),
		);
	});
	const stacked = createMemo(() => stackLanes(props.data));
	/** Time px per track unit: the panel's width, or the downward length. */
	const scale = () =>
		direction() === "down"
			? LANE_DOWN_TRACK / (props.data.trackWidth || LANE_DOWN_TRACK)
			: laneScale(props.data.trackWidth, boxWidth());
	const data = createMemo(() => scaleLanes(stacked(), scale()));
	const ghosts = createMemo(() => {
		const k = scale();
		return map(
			(g: LaneGhostSlot): LaneGhostSlot => ({
				...g,
				x: g.x * k,
				width: g.kind === "bar" ? g.width : g.width * k,
			}),
			props.ghostSlots ?? [],
		);
	});
	const rows = createMemo(() => laneRows(data()));
	const height = () => laneChartHeight(rows());
	// The data drawn before the current data: a replay moves marks from its
	// Unmatched bars.
	const history = createMemo<{ prev?: LaneChartData; cur: LaneChartData }>(
		(h) => (h?.cur === props.data ? h : { prev: h?.cur, cur: props.data }),
	);
	let stop = (): void => {};
	onCleanup(() => stop());
	// Only a new `replay` starts one: the data, the scale and the history are
	// read untracked, so a resize never replays.
	effectOn(() => props.replay,
			(r) => {
				stop();
				if (!r) return;
				const box = document.querySelector(`.${boxClass}`);
				if (!box) return;
				const k = scale();
				const prev = history().prev;
				const prevData = prev ? scaleLanes(stackLanes(prev), k) : undefined;
				const from: ReadonlyMap<string, LaneRect> =
					r.from ??
					(prevData
						? laneUnmatchedRects(prevData, laneRows(prevData))
						: new Map());
				stop = runLaneReplay(
					box,
					laneReplayPlan(data(), rows(), r.focus, from),
				);
			},
		);
	const down = createMemo(() =>
		direction() === "down"
			? laneDownLayout(
					rows(),
					["Unmatched", ...map((l: Lane) => l.name, data().lanes)],
					boxWidth() || LANE_DOWN_WIDTH,
				)
			: undefined,
	);
	const size = () => {
		const d = down();
		return d
			? {
					width: boxWidth() || LANE_DOWN_WIDTH,
					height: d.y0 + data().trackWidth + LANE_RIGHT,
					margin: { top: 0, right: 0, bottom: 0, left: 0 },
				}
			: {
					width: LANE_NAME_WIDTH + data().trackWidth + LANE_RIGHT,
					height: height(),
					margin: { top: 0, right: LANE_RIGHT, bottom: 0, left: LANE_NAME_WIDTH },
				};
	};
	return (
		<Chart
			class={boxClass}
			responsive
			width={size().width}
			height={size().height}
			xDomain={[0, data().trackWidth]}
			yDomain={[0, height()]}
			margin={size().margin}
		>
			<defs>
				<HatchPattern id={hatchId} color="var(--sui-danger)" />
				<LaneDotsPattern id={dotsId} />
			</defs>
			<LaneMarks
				data={data()}
				rows={rows()}
				height={height()}
				hatchId={hatchId}
				dotsId={dotsId}
				hotKey={props.hotKey}
				previewKeys={props.previewKeys}
				ghosts={ghosts()}
				onHover={props.onHover}
				down={down()}
			/>
		</Chart>
	);
};
