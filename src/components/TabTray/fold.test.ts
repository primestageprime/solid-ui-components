import { describe, expect, it } from "vitest";
import { tabTrayVisible } from "./fold";

const w = [100, 100, 100, 100];
describe("tabTrayVisible", () => {
	it.each([
		{ room: 400, active: 0, want: [0, 1, 2, 3], why: "all fit, no menu" },
		{ room: 360, active: 0, want: [0, 1, 2], why: "three fit beside the reserve" },
		{ room: 360, active: 3, want: [0, 1, 3], why: "the open tab takes the last place" },
		{ room: 260, active: 2, want: [0, 2], why: "two places, the open tab second" },
		{ room: 120, active: 3, want: [3], why: "only the open tab" },
		{ room: 360, active: -1, want: [0, 1, 2], why: "a lead tab is open" },
		{ room: 40, active: -1, want: [], why: "no room: every tab folds" },
	])("$why", ({ room, active, want }) => {
		expect(tabTrayVisible({ room, widths: w, reserve: 56, active })).toEqual(want);
	});

	it("is null with no layout, and empty with no tabs", () => {
		expect(tabTrayVisible({ room: 0, widths: [0, 0], reserve: 56, active: 0 })).toBeNull();
		expect(tabTrayVisible({ room: 100, widths: [], reserve: 56, active: -1 })).toEqual([]);
	});
});
