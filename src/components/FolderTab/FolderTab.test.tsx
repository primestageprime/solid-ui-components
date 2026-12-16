import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { FolderTab } from "./index";

describe("FolderTab", () => {
	it("renders a tab with its label and its colour", () => {
		const { getByRole } = render(() => (
			<FolderTab label="Payroll" color="#2dd4bf" />
		));
		const tab = getByRole("tab");
		expect(tab.textContent).toBe("Payroll");
		expect(tab.getAttribute("aria-selected")).toBe("false");
		expect(tab.getAttribute("tabindex")).toBe("-1");
		expect(tab.style.getPropertyValue("--sui-folder-tab-color")).toBe(
			"#2dd4bf",
		);
	});

	it("marks the active tab selected and makes it the tab stop", () => {
		const { getByRole } = render(() => (
			<FolderTab label="Payroll" color="#2dd4bf" active />
		));
		const tab = getByRole("tab");
		expect(tab.getAttribute("aria-selected")).toBe("true");
		expect(tab.getAttribute("tabindex")).toBe("0");
		expect(tab.classList.contains("sui-folder-tab--active")).toBe(true);
	});
});

describe("FolderTab opens", () => {
	it("opens down by default and up on request", () => {
		const down = render(() => <FolderTab label="A" color="red" active />).getByRole("tab");
		const up = render(() => <FolderTab label="B" color="red" active opens="up" />).getByRole("tab");
		expect(down.classList.contains("sui-folder-tab--opens-up")).toBe(false);
		expect(up.classList.contains("sui-folder-tab--opens-up")).toBe(true);
	});
});
