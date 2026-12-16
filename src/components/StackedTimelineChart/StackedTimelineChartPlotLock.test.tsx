// StackedTimelineChart `plotLock` — the chart draws its plot at the lock's insets
// and draws the lead chart's ticks, so it lines up under a ScrubChart.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { StackedTimelineChart } from "./StackedTimelineChart";

const START = new Date("2026-11-16T00:00:00Z");
const END = new Date("2027-11-15T00:00:00Z");
const SERIES = [{ id: "a", points: [{ at: START, value: 10 }] }];

const plotOrigin = (container: HTMLElement): string | null =>
	container.querySelector("svg g[transform^='translate(']")?.getAttribute("transform") ?? null;

describe("StackedTimelineChart plotLock", () => {
	it("draws its plot at the lock's insets, not its own", () => {
		const lock = createPlotLock();
		const lead = lock.join();
		lead.report({ natural: { left: 140, right: 110 }, origin: 0, width: 640 });
		const { container } = render(() => (
			<StackedTimelineChart series={SERIES} xDomain={[START, END]} yDomain={[0, 20]} plotLock={lock} />
		));
		expect(plotOrigin(container)).toMatch(/^translate\(140,/);
	});

	it("draws the lead chart's ticks and labels", () => {
		const lock = createPlotLock();
		lock.join().publishTicks([
			{ at: Date.parse("2027-01-01T00:00:00Z"), label: "Jan '27" },
			{ at: Date.parse("2027-02-01T00:00:00Z"), label: "Feb" },
		]);
		const { container } = render(() => (
			<StackedTimelineChart series={SERIES} xDomain={[START, END]} yDomain={[0, 20]} plotLock={lock} />
		));
		const text = container.textContent ?? "";
		expect(text).toContain("Jan '27");
		expect(text).toContain("Feb");
	});

	it("without a lock draws at its own inset", () => {
		const { container } = render(() => (
			<StackedTimelineChart series={SERIES} xDomain={[START, END]} yDomain={[0, 20]} />
		));
		expect(plotOrigin(container)).not.toMatch(/^translate\(140,/);
	});
});
