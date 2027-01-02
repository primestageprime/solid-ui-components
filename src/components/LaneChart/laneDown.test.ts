import { describe, expect, it } from "vitest";
import { laneDownLayout } from "./laneGeometry";

describe("laneDownLayout", () => {
	it("stands the lanes as columns across the box, with room for their names", () => {
		const rows = [{ top: 20, height: 40 }, { top: 60, height: 60 }];
		const d = laneDownLayout(rows, ["Unmatched", "Rent"], 342);
		expect(d).toEqual({ x0: 34, y0: 40, ky: 3, chars: [16, 25] });
	});
});
