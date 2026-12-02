import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { IconLabel } from "./IconLabel";

describe("IconLabel", () => {
	it("draws the icon then the name, the icon named for screen readers", () => {
		const { getByRole, getByText, container } = render(() => (
			<IconLabel icon={<svg />} iconLabel="Car carrier" class="extra">
				Morning Margareta
			</IconLabel>
		));
		const root = container.firstElementChild as HTMLElement;
		expect(root.className).toBe("sui-icon-label extra");
		expect(getByRole("img", { name: "Car carrier" }).className).toBe("sui-icon-label__icon");
		expect(getByText("Morning Margareta").className).toBe("sui-icon-label__text");
		expect(root.firstElementChild?.className).toBe("sui-icon-label__icon");
	});

	it("hides a decorative icon from screen readers", () => {
		const { container } = render(() => <IconLabel icon={<svg />}>Name</IconLabel>);
		expect(container.querySelector(".sui-icon-label__icon")?.getAttribute("aria-hidden")).toBe("true");
	});

	it("with a tooltip, the root is the tooltip's trigger and carries the class", () => {
		const { container } = render(() => (
			<IconLabel icon={<svg />} tooltip="Car carrier — Morning Margareta" class="cell-mark">
				Morning Margareta
			</IconLabel>
		));
		const root = container.querySelector(".sui-icon-label") as HTMLElement;
		expect(root.tagName).toBe("SPAN");
		expect(root.className).toContain("cell-mark");
		expect(root.querySelector(".sui-icon-label__text")?.textContent).toBe("Morning Margareta");
	});
});
