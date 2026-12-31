import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LANE_CHART_DATA } from "./fixtures";
import { LaneChart } from "./LaneChart";
import type { LaneChartData } from "./types";

describe("LaneChart", () => {
	it("draws the lanes, the slots and the bars, and edges the hot mark", () => {
		const { container, getByText } = render(() => (
			<LaneChart data={LANE_CHART_DATA} hotKey="r0b0" />
		));
		expect(getByText("Unmatched")).toBeTruthy();
		expect(getByText("Rent")).toBeTruthy();
		expect(container.querySelectorAll(".sui-lane-chart__slot")).toHaveLength(2);
		expect(container.querySelectorAll(".sui-lane-chart__slot--missing")).toHaveLength(1);
		const hot = container.querySelector('[data-key="r0b0"]');
		expect(hot?.classList.contains("sui-lane-chart__hot")).toBe(true);
	});

	it("reports the hovered mark's key, and null on leave", () => {
		const seen: (string | null)[] = [];
		const { container } = render(() => (
			<LaneChart data={LANE_CHART_DATA} onHover={(k) => seen.push(k)} />
		));
		const part = container.querySelector('[data-key="r0p0"]');
		if (!part) throw new Error("no layer");
		fireEvent.mouseEnter(part);
		fireEvent.mouseLeave(part);
		expect(seen).toEqual(["r0p0", null]);
	});

	describe("preview", () => {
		const keys = (c: HTMLElement, cls: string): string[] =>
			[...c.querySelectorAll(`.${cls}`)].map((e) => e.getAttribute("data-key") ?? "");
		it("dims no mark when previewKeys is unset", () => {
			const { container } = render(() => <LaneChart data={LANE_CHART_DATA} />);
			expect(container.querySelectorAll(".sui-lane-chart__dim")).toHaveLength(0);
		});
		it("keeps the marks in previewKeys lit and dims the rest", () => {
			const { container } = render(() => (
				<LaneChart data={LANE_CHART_DATA} previewKeys={new Set(["r0p0"])} />
			));
			const dim = keys(container, "sui-lane-chart__dim");
			expect(dim.length).toBeGreaterThan(0);
			expect(dim).not.toContain("r0p0");
			expect(
				container.querySelector('[data-key="r0p0"]')?.classList.contains("sui-lane-chart__dim"),
			).toBe(false);
		});
		it("edges the marks in previewKeys as it edges the hot mark", () => {
			const { container } = render(() => (
				<LaneChart data={LANE_CHART_DATA} previewKeys={new Set(["r0p0"])} />
			));
			expect(keys(container, "sui-lane-chart__hot")).toEqual(["r0p0"]);
		});
		it("draws a ghost lane's name faint and keeps its row for ghost slots", () => {
			const data = {
				...LANE_CHART_DATA,
				lanes: [...LANE_CHART_DATA.lanes, { name: "One-time", sub: "", height: 40, slots: [], bars: [], links: [], ghost: true }],
			};
			const ghost = LANE_CHART_DATA.lanes.length;
			const { container } = render(() => (
				<LaneChart data={data} ghostSlots={[{ lane: ghost, kind: "bar", x: 4, width: 3, height: 10 }]} />
			));
			const names = [...container.querySelectorAll(".sui-lane-chart__name--ghost")].map((e) => e.textContent);
			expect(names).toEqual(["One-time"]);
			expect(container.querySelectorAll(".sui-lane-chart__lane--ghost .sui-lane-chart__name")).toHaveLength(1);
			expect(container.querySelectorAll(".sui-lane-chart__ghost--bar")).toHaveLength(1);
		});
		it("lets hotKey stay lit and edged outside previewKeys", () => {
			const { container } = render(() => (
				<LaneChart data={LANE_CHART_DATA} previewKeys={new Set(["r0p0"])} hotKey="r0b0" />
			));
			const hot = container.querySelector('[data-key="r0b0"]');
			expect(hot?.classList.contains("sui-lane-chart__hot")).toBe(true);
			expect(hot?.classList.contains("sui-lane-chart__dim")).toBe(false);
		});
		it("draws ghost slots as dashed outlines apart from missing slots", () => {
			const { container } = render(() => (
				<LaneChart
					data={LANE_CHART_DATA}
					ghostSlots={[{ lane: 0, x: 10, width: 20, height: 12 }, { lane: 9, x: 0, width: 1, height: 1 }]}
				/>
			));
			expect(container.querySelectorAll(".sui-lane-chart__ghost")).toHaveLength(1);
			expect(container.querySelectorAll(".sui-lane-chart__slot--missing")).toHaveLength(1);
		});
		it("stacks a ghost payment on a slot of the lane and drops one on a slot out of range", () => {
			const { container } = render(() => (
				<LaneChart
					data={LANE_CHART_DATA}
					ghostSlots={[
						{ lane: 0, kind: "part", slot: 0, x: 0, width: 5, bottom: 2, height: 4 },
						{ lane: 0, kind: "bar", slot: 0, x: 1, width: 3, bottom: 2, height: 4 },
						{ lane: 0, kind: "part", slot: 99, x: 0, width: 5, height: 4 },
					]}
				/>
			));
			expect(container.querySelectorAll(".sui-lane-chart__ghost--part")).toHaveLength(1);
			expect(container.querySelectorAll(".sui-lane-chart__ghost--bar")).toHaveLength(1);
		});
	});

	describe("replay", () => {
		const grouped: LaneChartData = {
			...LANE_CHART_DATA,
			lanes: [
				{
					...LANE_CHART_DATA.lanes[0]!,
					slots: LANE_CHART_DATA.lanes[0]!.slots.map((sl, i) =>
						i === 0 ? { ...sl, group: "rent" } : sl,
					),
				},
			],
		};
		const animated = (): Element[] => {
			const seen: Element[] = [];
			const proto = Element.prototype as unknown as { animate?: unknown };
			proto.animate = function (this: Element) {
				seen.push(this);
				return { cancel: () => {} };
			};
			return seen;
		};
		afterEach(() => {
			delete (Element.prototype as unknown as { animate?: unknown }).animate;
			vi.unstubAllGlobals();
		});

		it("animates only the focus config's marks, once per new replay", () => {
			const seen = animated();
			const [replay, setReplay] = createSignal<{ focus: string } | undefined>();
			render(() => <LaneChart data={grouped} replay={replay()} />);
			expect(seen).toHaveLength(0);
			setReplay({ focus: "rent" });
			const marks = seen.map((e) => e.getAttribute("data-key") ?? e.getAttribute("data-slot"));
			// The window fades in and its one layer moves; the bar has no group, so it stays.
			expect(marks).toEqual(["0:0", "r0p0"]);
		});

		it("moves nothing under prefers-reduced-motion", () => {
			const seen = animated();
			vi.stubGlobal("matchMedia", (query: string) => ({
				matches: query.includes("reduced-motion"),
				addEventListener: () => {},
				removeEventListener: () => {},
			}));
			render(() => <LaneChart data={grouped} replay={{ focus: "rent" }} />);
			expect(seen).toHaveLength(0);
		});
	});
});
