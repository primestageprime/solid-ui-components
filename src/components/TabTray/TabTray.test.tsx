import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { TabTray } from "./index";

const lead = [{ id: "compare", label: "Compare", color: "#94a3b8" }];
const tabs = [
	{ id: "payroll", label: "Payroll", color: "#2dd4bf" },
	{ id: "hourly", label: "Hourly", color: "#a78bfa" },
];

const mount = (value: string, onChange = vi.fn()) =>
	render(() => (
		<TabTray
			lead={lead}
			label="Builders"
			tabs={tabs}
			value={value}
			onChange={onChange}
			aria-label="Builder"
		>
			tray body
		</TabTray>
	));

describe("TabTray", () => {
	it("marks only the active tab selected", () => {
		const { getAllByRole } = mount("payroll");
		const selected = getAllByRole("tab").map((tab) => [
			tab.textContent,
			tab.getAttribute("aria-selected"),
		]);
		expect(selected).toEqual([
			["Compare", "false"],
			["Payroll", "true"],
			["Hourly", "false"],
		]);
	});

	it("calls onChange with the clicked tab's id", () => {
		const onChange = vi.fn();
		const { getByRole } = mount("payroll", onChange);
		fireEvent.click(getByRole("tab", { name: "Hourly" }));
		expect(onChange).toHaveBeenCalledWith("hourly");
	});

	it("moves the focus with the arrow keys and picks with Enter", () => {
		const onChange = vi.fn();
		const { getByRole } = mount("payroll", onChange);
		const payroll = getByRole("tab", { name: "Payroll" });
		payroll.focus();
		fireEvent.keyDown(payroll, { key: "ArrowRight" });
		const hourly = getByRole("tab", { name: "Hourly" });
		expect(document.activeElement).toBe(hourly);
		fireEvent.keyDown(hourly, { key: "Enter" });
		expect(onChange).toHaveBeenCalledWith("hourly");
		// Lead and tabs are one list: ArrowRight from the last wraps to Compare.
		fireEvent.keyDown(hourly, { key: "ArrowRight" });
		expect(document.activeElement).toBe(getByRole("tab", { name: "Compare" }));
	});

	it("tints the tray with the active tab's colour", () => {
		const { getByRole } = mount("payroll");
		const tray = getByRole("tabpanel");
		expect(tray.textContent).toBe("tray body");
		expect(tray.style.background).toContain("#2dd4bf");
	});
});
