// TabTray `overflow`: tabs that do not fit go into a "+N" menu; the open tab stays.
import { render } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TabTray } from "./index";

const tabs = ["Payroll", "Hourly", "Licenses", "Divisions"].map((label) => ({
	id: label.toLowerCase(),
	label,
	color: "#2dd4bf",
}));

const barTabs = (root: HTMLElement) =>
	Array.from(root.querySelectorAll('[role="tablist"] [data-tab-tray-id]')).map(
		(el) => el.getAttribute("data-tab-tray-id"),
	);

describe("TabTray overflow", () => {
	// Layout stub: every tab is 100px; the tabs region is 280px (two tabs beside "+N").
	beforeEach(() => {
		vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
		vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(280);
		vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => cb(0));
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	const mount = (value: string) =>
		render(() => (
			<TabTray tabs={tabs} value={value} onChange={() => {}} overflow>
				body
			</TabTray>
		));

	it("keeps the leading tabs that fit and folds the rest into +N", () => {
		const { container, getByText } = mount("payroll");
		expect(barTabs(container)).toEqual(["payroll", "hourly"]);
		expect(getByText("+2")).toBeTruthy();
	});

	it("always shows the open tab", () => {
		const { container } = mount("divisions");
		expect(barTabs(container)).toEqual(["payroll", "divisions"]);
	});

	it("without overflow, every tab stays on the bar", () => {
		const { container } = render(() => (
			<TabTray tabs={tabs} value="payroll" onChange={() => {}}>
				body
			</TabTray>
		));
		expect(barTabs(container)).toEqual(["payroll", "hourly", "licenses", "divisions"]);
	});
});
