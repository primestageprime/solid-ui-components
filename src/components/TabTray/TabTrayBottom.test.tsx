// TabTray `placement="bottom"`: the bar sits UNDER the tray, the tray is a card in
// the active tab's colour, and the open tab hangs from it (FolderTab opens up).
import { render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { TabTray } from "./index";

const tabs = [
	{ id: "payroll", label: "Payroll", color: "rgb(45, 212, 191)" },
	{ id: "hourly", label: "Hourly", color: "rgb(167, 139, 250)" },
];

const mount = (placement?: "top" | "bottom") =>
	render(() => (
		<TabTray tabs={tabs} value="hourly" onChange={vi.fn()} placement={placement}>
			tray body
		</TabTray>
	));

describe("TabTray placement", () => {
	it("bottom: the tray comes first, then the bar", () => {
		const { container } = mount("bottom");
		const panel = container.querySelector('[role="tabpanel"]')!;
		const list = container.querySelector('[role="tablist"]')!;
		expect(panel.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(container.querySelector("[data-tab-tray-placement]")?.getAttribute("data-tab-tray-placement")).toBe("bottom");
	});

	it("bottom: the tray card is bordered in the active tab's colour", () => {
		const { container } = mount("bottom");
		const panel = container.querySelector<HTMLElement>('[role="tabpanel"]')!;
		expect(panel.outerHTML).toContain("rgb(167, 139, 250)");
	});

	it("bottom: every tab opens up; top: none does", () => {
		const bottom = mount("bottom").getAllByRole("tab");
		expect(bottom.every((tab) => tab.classList.contains("sui-folder-tab--opens-up"))).toBe(true);
		const top = mount().getAllByRole("tab");
		expect(top.some((tab) => tab.classList.contains("sui-folder-tab--opens-up"))).toBe(false);
	});

	it("top (the default): the bar comes first", () => {
		const { container } = mount();
		const panel = container.querySelector('[role="tabpanel"]')!;
		const list = container.querySelector('[role="tablist"]')!;
		expect(list.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	// A theme may cut the card's bottom right corner (HUD). The open tab may stand there.
	it.each([
		["reaches the corner", 295, true],
		["stops before the corner", 200, false],
	])("bottom: the open tab %s", (_name, tabRight, marked) => {
		const rect = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
			const right = this.classList.contains("sui-folder-tab--active") ? tabRight : 300;
			return new DOMRect(0, 0, right, 40);
		});
		const { container } = mount("bottom");
		expect(container.querySelector('[role="tabpanel"]')?.hasAttribute("data-tab-at-corner")).toBe(marked);
		rect.mockRestore();
	});
});
