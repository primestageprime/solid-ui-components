// `highlightXAxis` — the two time charts that follow a page's horizon draw
// their x-axis labels in the accent while the horizon buttons are hovered.
// The mark is a class plus a `data-highlight` attribute on each x label; the
// y labels never carry it. Under a shared `plotLock` both charts still show it.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { dailyCells } from "../DateAxis";
import type { Level, TimeDomain } from "../LevelsTimeline";
import { createLevelsTimeline } from "../LevelsTimeline";
import {
	type CashflowCell,
	FramedCashflowScrubChart,
} from "./CashflowScrubChart";

const DOMAIN: TimeDomain = [new Date("2025-01-01"), new Date("2026-01-01")];
const LEVELS: readonly Level[] = [
	{
		id: "l5",
		label: "L5",
		value: 5000,
		points: [
			{ at: new Date("2025-01-01"), count: 3 },
			{ at: new Date("2025-07-01"), count: 4 },
		],
	},
];
const cells: CashflowCell[] = dailyCells(new Date("2025-01-01"), new Date("2026-01-01")).map(
	(cell, i) => ({
		...cell,
		cashflowCents: 100,
		balanceCents: 100 * (i + 1),
	}),
);

const PayLevels = createLevelsTimeline({ formatValue: (v) => String(v) });

/** Give every observed element a real box, so both charts lay out in jsdom. */
const withObservedBox = async (run: () => void) => {
	const original = globalThis.ResizeObserver;
	class Stub {
		constructor(private readonly cb: ResizeObserverCallback) {}
		observe(target: Element) {
			this.cb(
				[
					{
						target,
						contentRect: { width: 800, height: 240 },
						borderBoxSize: [{ inlineSize: 800, blockSize: 240 }],
						contentBoxSize: [{ inlineSize: 800, blockSize: 240 }],
						devicePixelContentBoxSize: [],
					} as unknown as ResizeObserverEntry,
				],
				this as unknown as ResizeObserver,
			);
		}
		unobserve() {}
		disconnect() {}
	}
	globalThis.ResizeObserver = Stub as unknown as typeof ResizeObserver;
	try {
		run();
		await new Promise((resolve) => requestAnimationFrame(resolve));
	} finally {
		globalThis.ResizeObserver = original;
	}
};

const marked = (els: NodeListOf<Element>) =>
	[...els].filter((el) => el.hasAttribute("data-highlight")).length;

const cashflowLabels = (c: HTMLElement) => ({
	x: c.querySelectorAll(".sui-scrub-chart__label--x"),
	y: c.querySelectorAll(".sui-scrub-chart__label--y"),
});
const levelsLabels = (c: HTMLElement) => ({
	x: c.querySelectorAll(".sui-levels-timeline__tick-label"),
	y: c.querySelectorAll(".sui-levels-timeline__y-tick-label"),
});

const mountCashflow = async (
	highlightXAxis: boolean,
	plotLock?: ReturnType<typeof createPlotLock>,
) => {
	let container!: HTMLElement;
	await withObservedBox(() => {
		container = render(() => (
			<FramedCashflowScrubChart
				cells={cells}
				scrub={false}
				plotLock={plotLock}
				highlightXAxis={highlightXAxis}
			/>
		)).container;
	});
	return container;
};

const mountLevels = async (
	highlightXAxis: boolean,
	plotLock?: ReturnType<typeof createPlotLock>,
) => {
	let container!: HTMLElement;
	await withObservedBox(() => {
		container = render(() => (
			<PayLevels
				levels={LEVELS}
				mutations={[]}
				domain={DOMAIN}
				plotLock={plotLock}
				highlightXAxis={highlightXAxis}
			/>
		)).container;
	});
	return container;
};

describe("highlightXAxis on FramedCashflowScrubChart", () => {
	it("marks every x label and no y label", async () => {
		const { x, y } = cashflowLabels(await mountCashflow(true));
		expect(x.length).toBeGreaterThan(0);
		expect(y.length).toBeGreaterThan(0);
		expect(marked(x)).toBe(x.length);
		expect(
			[...x].every((el) =>
				el.classList.contains("sui-scrub-chart__label--highlight"),
			),
		).toBe(true);
		expect(marked(y)).toBe(0);
	});

	it("marks nothing by default", async () => {
		const { x } = cashflowLabels(await mountCashflow(false));
		expect(x.length).toBeGreaterThan(0);
		expect(marked(x)).toBe(0);
	});
});

describe("highlightXAxis on a createLevelsTimeline chart", () => {
	it("marks every x label and no y label", async () => {
		const { x, y } = levelsLabels(await mountLevels(true));
		expect(x.length).toBeGreaterThan(0);
		expect(y.length).toBeGreaterThan(0);
		expect(marked(x)).toBe(x.length);
		expect(
			[...x].every((el) =>
				el.classList.contains("sui-levels-timeline__tick-label--highlight"),
			),
		).toBe(true);
		expect(marked(y)).toBe(0);
	});

	it("marks nothing by default", async () => {
		const { x } = levelsLabels(await mountLevels(false));
		expect(x.length).toBeGreaterThan(0);
		expect(marked(x)).toBe(0);
	});
});

describe("highlightXAxis under a shared plotLock", () => {
	it("shows on both charts: the one that publishes ticks and the one that draws them", async () => {
		const lock = createPlotLock();
		const cashflow = await mountCashflow(true, lock);
		const levels = await mountLevels(true, lock);
		expect(lock.ticks()?.length ?? 0).toBeGreaterThan(0);
		const c = cashflowLabels(cashflow);
		const l = levelsLabels(levels);
		expect(l.x.length).toBeGreaterThan(0);
		expect(marked(c.x)).toBe(c.x.length);
		expect(marked(l.x)).toBe(l.x.length);
		expect(marked(c.y)).toBe(0);
		expect(marked(l.y)).toBe(0);
	});
});
