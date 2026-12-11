// LaneChart stacking — pure. A slot with no `bottom` is stacked by the chart:
// windows that overlap in time sit one on top of the other, and the lane
// grows to fit. The slot's own bars and links move with it.
import { flatMap, map } from "../../fn";
import type { Lane, LaneBar, LaneChartData, LaneLink, LaneSlot } from "./types";

/** The floor of the lowest stacked slot above the lane floor, in px. */
export const LANE_SLOT_FLOOR = 4;
/** The gap between two stacked slots, in px. */
export const LANE_SLOT_GAP = 2;
/** The room over the top stacked mark, in px. */
export const LANE_TOP_ROOM = 14;

/** True when two windows overlap in x. Windows that only touch do not. */
const overlaps = (a: LaneSlot, b: LaneSlot): boolean =>
	a.x < b.x + b.width && b.x < a.x + a.width;

/**
 * The floor of each slot, in order. A slot with `bottom` keeps it. A slot
 * without one sits on the lane floor, or on top of the highest earlier slot
 * whose window overlaps it.
 */
export const stackFloors = (slots: readonly LaneSlot[]): number[] => {
	const floors: number[] = [];
	for (const [i, s] of slots.entries()) {
		let floor = LANE_SLOT_FLOOR;
		for (let j = 0; j < i; j++) {
			const o = slots[j];
			if (o !== undefined && overlaps(o, s)) {
				floor = Math.max(floor, (floors[j] ?? 0) + o.height + LANE_SLOT_GAP);
			}
		}
		floors.push(s.bottom ?? floor);
	}
	return floors;
};

/** The top of a stacked slot and of the bars that move with it, in px. */
const slotTop = (s: LaneSlot, floor: number): number =>
	Math.max(
		floor + s.height,
		...map((b: LaneBar) => floor + b.bottom + b.height, s.bars ?? []),
	);

/**
 * The lane with every slot floor set, each slot's own bars and links moved
 * into the lane (measured from the lane floor, the bars in the slot's group),
 * and the height grown to fit the stacked slots.
 */
export const stackLane = (l: Lane): Lane => {
	const floors = stackFloors(l.slots);
	const floorOf = (i: number): number => floors[i] ?? LANE_SLOT_FLOOR;
	const tops = flatMap(
		(s: LaneSlot, i: number) =>
			s.bottom === undefined ? [slotTop(s, floorOf(i))] : [],
		l.slots,
	);
	const slotBars = flatMap(
		(s: LaneSlot, i: number) =>
			map(
				(b: LaneBar): LaneBar => ({
					...b,
					bottom: floorOf(i) + b.bottom,
					group: b.group ?? s.group,
				}),
				s.bars ?? [],
			),
		l.slots,
	);
	const slotLinks = flatMap(
		(s: LaneSlot, i: number) =>
			map(
				(k: LaneLink): LaneLink => ({ ...k, bottom: floorOf(i) + k.bottom }),
				s.links ?? [],
			),
		l.slots,
	);
	return {
		...l,
		height: Math.max(
			l.height ?? 0,
			...map((t: number) => t + LANE_TOP_ROOM, tops),
		),
		slots: map(
			({ bars: _bars, links: _links, ...s }: LaneSlot, i: number): LaneSlot => ({
				...s,
				bottom: floorOf(i),
			}),
			l.slots,
		),
		bars: [...l.bars, ...slotBars],
		links: [...l.links, ...slotLinks],
	};
};

/** The chart data with every lane stacked (see `stackLane`). */
export const stackLanes = (c: LaneChartData): LaneChartData => ({
	...c,
	lanes: map(stackLane, c.lanes),
});
