// ============================================
// The fill-chain Layout variants the owner approved on 2026-12-09:
// ChartTitleRow, FillCenteredColumn, GrowStretchRow, ShrinkCardRow and
// FillMinHeightBox. Each test mounts the variant and reads the box it draws.
// ============================================
import { render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
	ChartTitleRow,
	FillCenteredColumn,
	FillMinHeightBox,
	FloorStretchRow,
	GrowStretchRow,
	ShrinkCardRow,
} from "./variants";

const mount = (node: () => JSX.Element): HTMLElement =>
	render(node).container.firstElementChild as HTMLElement;

describe("fill-chain Layout variants", () => {
	it("ChartTitleRow is 30px tall and carries the chart title marker", () => {
		const row = mount(() => <ChartTitleRow>title</ChartTitleRow>);
		expect(row.style.height).toBe("30px");
		expect(row.style.flexShrink).toBe("0");
		expect(row.hasAttribute("data-chart-title-row")).toBe(true);
		expect(row.classList.contains("row--justify-between")).toBe(true);
	});

	it("FillCenteredColumn takes its parent's whole height", () => {
		const column = mount(() => <FillCenteredColumn>dial</FillCenteredColumn>);
		expect(column.style.height).toBe("100%");
		expect(column.style.minHeight).toBe("0px");
	});

	it("FloorStretchRow fills its parent but never goes below its content", () => {
		const row = mount(() => <FloorStretchRow>dials</FloorStretchRow>);
		expect(row.style.height).toBe("100%");
		expect(row.style.minHeight).toBe("min-content");
	});

	it("GrowStretchRow grows into what its column leaves", () => {
		const row = mount(() => <GrowStretchRow>dials</GrowStretchRow>);
		// jsdom drops a `flex: 1 1 0` shorthand (a unitless basis), so only
		// the floor and the gap are visible here.
		expect(row.classList.contains("row--gap-sm")).toBe(true);
		expect(row.style.minHeight).toBe("0px");
	});

	it("ShrinkCardRow stretches its cards and scrolls sideways", () => {
		const row = mount(() => <ShrinkCardRow>cards</ShrinkCardRow>);
		expect(row.classList.contains("row--align-stretch")).toBe(true);
		expect(row.classList.contains("row--gap-sm")).toBe(true);
		expect(row.style.height).toBe("100%");
		expect(row.style.overflowX).toBe("auto");
		expect(row.style.overflowY).toBe("hidden");
	});

	it("FillMinHeightBox fills its parent and never goes below 160px", () => {
		const box = mount(() => <FillMinHeightBox>chart</FillMinHeightBox>);
		expect(box.style.height).toBe("100%");
		expect(box.style.minHeight).toBe("160px");
		expect(box.style.minWidth).toBe("0px");
	});
});
