// lockedTimeAxis — a `Chart` member of a plot lock draws each day where the lock's
// `dayCellX` puts it, and its periods cover exactly their own days' cells.
import { describe, expect, it } from "vitest";
import { dayCellDomain, lockedXTicks, periodCalendar } from "./lockedTimeAxis";
import { dayCellX, dayCount } from "./plotLock";

const ms = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const linear = (domain: readonly [Date, Date], left: number, right: number) => (at: number) =>
	left + ((at - domain[0].getTime()) / (domain[1].getTime() - domain[0].getTime())) * (right - left);

describe("dayCellDomain", () => {
	it("puts every day where dayCellX puts it", () => {
		const first = ms("2026-11-16");
		const last = ms("2027-11-15");
		const x = linear(dayCellDomain([new Date(first), new Date(last)]), 60, 1260);
		const days = dayCount(first, last);
		for (const iso of ["2026-11-16", "2027-01-01", "2027-06-30", "2027-11-15"])
			expect(x(ms(iso))).toBeCloseTo(dayCellX(ms(iso), first, days, 60, 1260), 6);
	});
});

describe("periodCalendar", () => {
	// Feb (28 days) then Mar (31 days), periods 0 and 1.
	const calendar = periodCalendar([0, 1], [ms("2027-02-01"), ms("2027-03-01")], ms("2027-03-31"));
	const HALF = 43_200_000;

	it("puts each period's edges on its days' cell boundaries", () => {
		expect(calendar.toTime(-0.5)).toBe(ms("2027-02-01") - HALF);
		expect(calendar.toTime(0.5)).toBe(ms("2027-03-01") - HALF);
		expect(calendar.toTime(1.5)).toBe(ms("2027-03-31") + HALF);
	});

	it("draws a 31-day month wider than a 28-day one", () => {
		const feb = calendar.toTime(0.5) - calendar.toTime(-0.5);
		const mar = calendar.toTime(1.5) - calendar.toTime(0.5);
		expect(mar / feb).toBeCloseTo(31 / 28, 6);
	});

	it("inverts: toPeriod(toTime(v)) is v", () => {
		for (const v of [-0.5, -0.2, 0, 0.5, 0.9, 1, 1.4])
			expect(calendar.toPeriod(calendar.toTime(v))).toBeCloseTo(v, 9);
	});

	it("reads a day inside a month as that month", () => {
		expect(Math.round(calendar.toPeriod(ms("2027-02-27")))).toBe(0);
		expect(Math.round(calendar.toPeriod(ms("2027-03-02")))).toBe(1);
	});
});

describe("lockedXTicks", () => {
	it("keeps the ticks inside the domain and names each by its label", () => {
		const ticks = [
			{ at: ms("2026-10-01"), label: "Oct" },
			{ at: ms("2026-12-01"), label: "Dec" },
			{ at: ms("2027-01-01"), label: "Jan '27" },
		];
		const out = lockedXTicks(ticks, [new Date(ms("2026-11-16")), new Date(ms("2027-11-15"))]);
		expect(out.values).toEqual([ms("2026-12-01"), ms("2027-01-01")]);
		expect(out.format(ms("2027-01-01"))).toBe("Jan '27");
	});
});
