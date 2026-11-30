import { describe, expect, it } from "vitest";
import { bandEdgesInside, fitYDomain } from "./bandedGeometry";

describe("fitYDomain", () => {
	it("fits only the finite points inside the x window, padded by 8% of the spread", () => {
		const pts = [
			{ x: -10, y: 1000 }, // outside the window: ignored
			{ x: 0, y: 10 },
			{ x: 5, y: Number.NaN }, // a gap: ignored
			{ x: 10, y: 20 },
		];
		expect(fitYDomain([pts], [0, 10])).toEqual([9.2, 20.8]);
	});

	it("reads several series together and accepts a reversed window", () => {
		const a = [{ x: 1, y: 2 }];
		const b = [{ x: 2, y: 6 }];
		const [lo, hi] = fitYDomain([a, b], [10, 0]);
		expect(lo).toBeCloseTo(1.68);
		expect(hi).toBeCloseTo(6.32);
	});

	it("centres a flat series: ±10% of its value, or ±1 at zero", () => {
		expect(fitYDomain([[{ x: 0, y: 50 }, { x: 1, y: 50 }]], [0, 1])).toEqual([45, 55]);
		expect(fitYDomain([[{ x: 0, y: 0 }]], [0, 1])).toEqual([-1, 1]);
	});

	it("falls back to [0, 1] when nothing finite is in the window", () => {
		expect(fitYDomain([[{ x: 0, y: Number.NaN }]], [0, 1])).toEqual([0, 1]);
		expect(fitYDomain([], [0, 1])).toEqual([0, 1]);
	});
});

describe("bandEdgesInside", () => {
	it("keeps only the edges strictly inside the domain", () => {
		expect(bandEdgesInside({ min: 2, max: 8 }, [0, 10])).toEqual([2, 8]);
		expect(bandEdgesInside({ min: 2, max: 12 }, [0, 10])).toEqual([2]);
		expect(bandEdgesInside({ min: 0, max: 10 }, [0, 10])).toEqual([]);
	});
});
