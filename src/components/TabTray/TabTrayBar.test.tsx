// TabTrayBar: the bottom bar of a TabTray by itself. The tabs of a page that draws
// only the bar must stand where the tabs of a `placement="bottom"` TabTray stand,
// so both must draw the same markup.
import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { TabTray, TabTrayBar } from "./index";

const lead = [{ id: "overview", label: "Overview", color: "rgb(148, 163, 184)" }];
const tabs = [
	{ id: "one", label: "One", color: "rgb(45, 212, 191)" },
	{ id: "two", label: "Two", color: "rgb(167, 139, 250)" },
];
const bar = { lead, label: "Views", tabs, "aria-label": "Pages", summary: "3 rows" };

describe("TabTrayBar", () => {
	it.each(["overview", "one", "two"])("draws the bar that a bottom TabTray draws, with %s open", (value) => {
		const alone = render(() => <TabTrayBar {...bar} value={value} onChange={vi.fn()} />);
		const tray = render(() => (
			<TabTray {...bar} value={value} onChange={vi.fn()} placement="bottom">
				body
			</TabTray>
		));
		const html = (r: typeof alone) => r.container.querySelector('[role="tablist"]')?.outerHTML;
		expect(html(alone)).toBeDefined();
		expect(html(alone)).toBe(html(tray));
	});

	it("draws no tray", () => {
		const { container } = render(() => <TabTrayBar {...bar} value="one" onChange={vi.fn()} />);
		expect(container.querySelector('[role="tabpanel"]')).toBeNull();
	});

	it("picks a tab by click and by key, and keeps the same tab elements", () => {
		const [value, setValue] = createSignal("one");
		const { getAllByRole } = render(() => <TabTrayBar {...bar} value={value()} onChange={setValue} />);
		const before = getAllByRole("tab");
		fireEvent.click(before[2]!);
		expect(value()).toBe("two");
		before[2]!.focus();
		fireEvent.keyDown(before[2]!, { key: "Home" });
		expect(document.activeElement).toBe(before[0]);
		fireEvent.keyDown(before[0]!, { key: "Enter" });
		expect(value()).toBe("overview");
		expect(getAllByRole("tab")).toEqual(before);
	});

	it("names its tablist Tabs when the caller gives no name", () => {
		const { getByRole } = render(() => <TabTrayBar tabs={tabs} value="one" onChange={vi.fn()} />);
		expect(getByRole("tablist", { name: "Tabs" })).toBeTruthy();
	});
});
