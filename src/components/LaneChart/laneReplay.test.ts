import { describe, expect, it } from "vitest";
import { laneRows } from "./laneGeometry";
import {
	flipTransform,
	laneReplayPlan,
	laneUnmatchedRects,
	REPLAY_LEAD_MS,
	REPLAY_NO_SETUP_MS,
	REPLAY_SETUP_MS,
	REPLAY_STEP_MS,
} from "./laneReplay";
import { stackLanes } from "./laneStack";
import type { LaneChartData } from "./types";

// Two configs in one lane: "a" was there, "b" was just added. Payment t2
// came from the Unmatched lane; t3 has no Unmatched bar.
const before: LaneChartData = {
	trackWidth: 100,
	heads: [],
	grid: [],
	unmatched: {
		height: 40,
		total: "$20",
		boxes: [],
		bars: [
			{ key: "t2#u", x: 50, width: 3, bottom: 2, height: 10, kind: "unmatched" },
			{ key: "t3#u", x: 30, width: 3, bottom: 2, height: 5, kind: "unmatched" },
		],
	},
	lanes: [],
};

const after: LaneChartData = {
	...before,
	unmatched: { ...before.unmatched, bars: [] },
	lanes: [
		{
			name: "Fixed",
			sub: "",
			slots: [
				{
					x: 0,
					width: 20,
					height: 10,
					title: "",
					missing: false,
					group: "a",
					parts: [{ key: "t1#0", bottom: 0, height: 10, kind: "ontime", origin: "t1#u" }],
					bars: [{ key: "t1#0", x: 2, width: 3, bottom: 0, height: 10, kind: "ontime" }],
				},
				{
					x: 40,
					width: 20,
					height: 10,
					title: "",
					missing: false,
					group: "b",
					parts: [{ key: "t2#0", bottom: 0, height: 10, kind: "ontime", origin: "t2#u" }],
					bars: [
						{ key: "t2#0", x: 50, width: 3, bottom: 0, height: 10, kind: "ontime", origin: "t2#u" },
					],
				},
				{
					x: 10,
					width: 20,
					height: 6,
					title: "",
					missing: false,
					group: "b",
					parts: [{ key: "t3#1", bottom: 0, height: 6, kind: "late" }],
				},
			],
			bars: [],
			links: [],
		},
	],
};

describe("lane replay plan", () => {
	const prev = stackLanes(before);
	const from = laneUnmatchedRects(prev, laneRows(prev));
	const data = stackLanes(after);
	const plan = laneReplayPlan(data, laneRows(data), "b", from);

	it("reads the Unmatched bar rects by key", () => {
		// Unmatched row: top 20, height 40. A bar 10 high at bottom 2: y = 60 - 2 - 10.
		expect(from.get("t2#u")).toEqual({ x: 50, y: 48, width: 3, height: 10 });
	});

	it("moves only the focus config's marks, and fades in only its windows", () => {
		expect(plan.filter((s) => s.kind === "fade").map((s) => s.select)).toEqual([
			'[data-slot="0:1"]',
			'[data-slot="0:2"]',
		]);
		const moved = plan.filter((s) => s.kind === "move").map((s) => s.select);
		expect(moved.some((m) => m.includes("t1#0"))).toBe(false);
		expect(moved).toHaveLength(3);
	});

	it("moves a mark from its payment's old Unmatched bar, and grows one with none from its floor", () => {
		const part = plan.find((s) => s.select.includes("part") && s.select.includes("t2#0"));
		expect(part?.start).toEqual(from.get("t2#u"));
		const lone = plan.find((s) => s.select.includes("t3#1"));
		expect(lone?.start).toEqual({ ...lone!.end, y: lone!.end.y + lone!.end.height, height: 0 });
	});

	it("steps the payments in arrival order, a payment's layer and bar together", () => {
		const delayOf = (k: string) =>
			plan.filter((s) => s.kind === "move" && s.select.includes(k)).map((s) => s.delay);
		const first = REPLAY_LEAD_MS + REPLAY_SETUP_MS;
		// t3's window starts at x 10, left of t2's at 40.
		expect(delayOf("t3#1")).toEqual([first]);
		expect(delayOf("t2#0")).toEqual([first + REPLAY_STEP_MS, first + REPLAY_STEP_MS]);
	});

	it("plans nothing for a config with no marks, and starts sooner with no window to fade", () => {
		expect(laneReplayPlan(data, laneRows(data), "zzz", from)).toEqual([]);
		const noSlots: LaneChartData = {
			...after,
			lanes: [
				{
					...after.lanes[0]!,
					slots: [],
					bars: [{ key: "t9#0", x: 5, width: 3, bottom: 4, height: 8, kind: "ontime", group: "c" }],
				},
			],
		};
		const d = stackLanes(noSlots);
		expect(laneReplayPlan(d, laneRows(d), "c", from)[0]?.delay).toBe(
			REPLAY_LEAD_MS + REPLAY_NO_SETUP_MS,
		);
	});

	it("builds the FLIP transform from the end rect to the start rect", () => {
		expect(
			flipTransform({ x: 50, y: 48, width: 3, height: 10 }, { x: 40, y: 100, width: 20, height: 10 }),
		).toBe("translate(10px, -52px) scale(0.15, 1)");
	});
});
