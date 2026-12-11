import { describe, expect, it } from "vitest";
import { LANE_CHART_DATA } from "./fixtures";
import {
	LANE_SLOT_FLOOR,
	LANE_SLOT_GAP,
	LANE_TOP_ROOM,
	stackFloors,
	stackLane,
	stackLanes,
} from "./laneStack";
import type { Lane, LaneSlot } from "./types";

const slot = (x: number, width: number, height: number, extra: Partial<LaneSlot> = {}): LaneSlot => ({
	x,
	width,
	height,
	title: "",
	missing: false,
	parts: [],
	...extra,
});

describe("lane stacking", () => {
	it("stacks a window over the highest earlier window it overlaps; touching windows do not stack", () => {
		const floors = stackFloors([
			slot(0, 10, 20), // A on the floor
			slot(5, 10, 10), // B overlaps A
			slot(12, 10, 5), // C overlaps B only
			slot(22, 10, 8), // D touches C: on the floor
		]);
		const a = LANE_SLOT_FLOOR;
		const b = a + 20 + LANE_SLOT_GAP;
		const c = b + 10 + LANE_SLOT_GAP;
		expect(floors).toEqual([a, b, c, LANE_SLOT_FLOOR]);
	});

	it("keeps a slot's own bottom, and still stacks a later window over it", () => {
		expect(stackFloors([slot(0, 10, 20, { bottom: 7 }), slot(0, 10, 5)])).toEqual([
			7,
			7 + 20 + LANE_SLOT_GAP,
		]);
	});

	it("moves a slot's bars and links with it, in its group, and grows the lane", () => {
		const lane: Lane = {
			name: "Fixed",
			sub: "",
			height: 40,
			slots: [
				slot(0, 10, 30, { group: "a" }),
				slot(5, 10, 20, {
					group: "b",
					bars: [{ key: "t1#0", x: 8, width: 3, bottom: 0, height: 20, kind: "ontime" }],
					links: [{ x: 15, width: 4, bottom: 6 }],
				}),
			],
			bars: [],
			links: [],
		};
		const s = stackLane(lane);
		const floorB = LANE_SLOT_FLOOR + 30 + LANE_SLOT_GAP;
		expect(s.slots.map((x) => x.bottom)).toEqual([LANE_SLOT_FLOOR, floorB]);
		expect(s.slots[1]?.bars).toBeUndefined();
		expect(s.bars).toEqual([
			{ key: "t1#0", x: 8, width: 3, bottom: floorB, height: 20, kind: "ontime", group: "b" },
		]);
		expect(s.links).toEqual([{ x: 15, width: 4, bottom: floorB + 6 }]);
		expect(s.height).toBe(floorB + 20 + LANE_TOP_ROOM);
	});

	it("leaves data whose slots all have a bottom as it was", () => {
		const s = stackLanes(LANE_CHART_DATA);
		expect(s.lanes[0]?.height).toBe(48);
		expect(s.lanes[0]?.slots.map((x) => x.bottom)).toEqual([4, 4]);
		expect(s.lanes[0]?.bars).toEqual(LANE_CHART_DATA.lanes[0]?.bars);
	});
});
