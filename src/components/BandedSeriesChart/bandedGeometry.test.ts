import { describe, expect, it } from "vitest";
import { bandEdgesInside, fitYDomain, pointsWithin } from "./bandedGeometry";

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

describe("pointsWithin", () => {
	const line = [
		{ x: -10, y: 0 },
		{ x: 0, y: 10 },
		{ x: 10, y: 20 },
		{ x: 20, y: 30 },
	];
	it("cuts the line exactly at both edges", () => {
		expect(pointsWithin(line, 5, 15)).toEqual([
			{ x: 5, y: 15 },
			{ x: 10, y: 20 },
			{ x: 15, y: 25 },
		]);
	});
	it("keeps a point that sits on an edge once, with no interpolated twin", () => {
		expect(pointsWithin(line, 0, 10)).toEqual([
			{ x: 0, y: 10 },
			{ x: 10, y: 20 },
		]);
	});
	it("leaves an edge uncut where the line is broken", () => {
		const gappy = [
			{ x: 0, y: Number.NaN },
			{ x: 10, y: 20 },
		];
		expect(pointsWithin(gappy, 5, 10)).toEqual([{ x: 10, y: 20 }]);
	});
	it("gives nothing for a range the series never reaches", () => {
		expect(pointsWithin(line, 100, 200)).toEqual([]);
	});
});

describe("fitYDomain with levels", () => {
	it("takes in a band's edges, so both lie strictly inside and draw", () => {
		const pts = [
			{ x: 0, y: 2 },
			{ x: 10, y: 4 },
		];
		// Readings 2..4 against a 0..20 band: without the levels the top edge
		// would sit off the plot and the bottom one just under the lowest reading.
		const dom = fitYDomain([pts], [0, 10], [0, 20]);
		expect(dom).toEqual([-1.6, 21.6]);
		expect(bandEdgesInside({ min: 0, max: 20 }, dom)).toEqual([0, 20]);
	});
	it("ignores a non-finite level", () => {
		expect(fitYDomain([[{ x: 0, y: 5 }, { x: 1, y: 6 }]], [0, 1], [Number.NaN])).toEqual(
			fitYDomain([[{ x: 0, y: 5 }, { x: 1, y: 6 }]], [0, 1]),
		);
	});
});
