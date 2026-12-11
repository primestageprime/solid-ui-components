// The payroll strip screen (the approved prototype, owner 2026-12-02) mounts
// in each starting state, prints its figures, and its parts are wired:
// roll a group out, select two role cards and group them, open the details.
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	it,
	vi,
} from "vitest";
import { type FakeSizer, installFakeSizer } from "../../src/test-utils";
import {
	PayrollStripScreen,
	START_STATES,
	type StartCard,
} from "./dial-card-strip";

let sizer: FakeSizer;
beforeAll(() => {
	sizer = installFakeSizer();
});
afterAll(() => sizer.restore());
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const start = (i: number) => START_STATES[i]?.start ?? [];

describe("PayrollStripScreen", () => {
	it("opens a group of three as strips, with a count strip on each side", () => {
		vi.useFakeTimers();
		const { container } = render(() => <PayrollStripScreen start={start(4)} />);
		fireEvent.click(
			screen.getByRole("button", { name: "Roll out Field Technicians" }),
		);
		vi.advanceTimersByTime(1000);
		const strips = Array.from(container.querySelectorAll("[data-strip]")).map(
			(el) => el.getAttribute("data-strip"),
		);
		expect(strips).toEqual(["first", "next", "next"]);
		const side = (s: string) =>
			container.querySelector(`[data-strip-side="${s}"]`)?.textContent;
		expect(side("before")).toBe("1");
		expect(side("after")).toBe("2");
	});

	it("prints the summary and the axis for two groups of two roles", () => {
		const { container } = render(() => <PayrollStripScreen start={start(3)} />);
		const text = container.textContent ?? "";
		expect(text).toContain("$283k a year · 5 heads");
		expect(text).toContain("Field Technicians");
		expect(text).toContain("Apprentices");
		expect(text).toContain("$78k$57k$35k");
	});

	it("shows a 2-head role's total as the big figure", () => {
		const { container } = render(() => <PayrollStripScreen start={start(1)} />);
		expect(container.textContent).toContain("2 × $71k");
		const amount = container.querySelector<HTMLInputElement>(
			'input[aria-label="Senior tech amount"]',
		);
		expect(amount?.value).toBe("$142k");
	});

	it("rolls a group out and zooms the axis to it", () => {
		vi.useFakeTimers();
		const { container } = render(() => <PayrollStripScreen start={start(3)} />);
		fireEvent.click(
			screen.getByRole("button", { name: "Roll out Field Technicians" }),
		);
		vi.advanceTimersByTime(600);
		expect(container.textContent).toContain("$78k$67k$55k");
		expect(
			screen.getByRole("button", { name: "Roll up Field Technicians" }),
		).toBeTruthy();
	});

	it("groups two selected role cards", () => {
		const two = [
			...start(0),
			{ ...start(1)[0], id: "x" } as StartCard,
		];
		render(() => <PayrollStripScreen start={two} />);
		fireEvent.click(screen.getByRole("button", { name: "Select Field tech" }));
		fireEvent.click(screen.getByRole("button", { name: "Select Senior tech" }));
		fireEvent.click(screen.getByRole("button", { name: "Group 2 roles" }));
		expect(
			screen.getByRole("button", { name: "Roll out New group" }),
		).toBeTruthy();
	});

	it("opens the details dialog from the pencil", () => {
		render(() => <PayrollStripScreen start={start(0)} />);
		fireEvent.click(
			screen.getByRole("button", { name: "Details for Field tech" }),
		);
		expect(screen.getByRole("button", { name: "Remove role" })).toBeTruthy();
	});
	it("shows a group's head count as plain read-only text", () => {
		const { container } = render(() => <PayrollStripScreen start={start(3)} />);
		const count = screen.getByLabelText("Heads in Field Technicians");
		expect(count.tagName).toBe("SPAN");
		expect(count.textContent).toBe("3");
		expect(
			container.querySelector('input[aria-label="Heads in Field Technicians"]'),
		).toBeNull();
	});
	it("renames a role in place: Enter keeps, Escape cancels, empty keeps", () => {
		const { container } = render(() => <PayrollStripScreen start={start(0)} />);
		const rename = (text: string, key: string) => {
			fireEvent.click(screen.getByRole("button", { name: /^Rename / }));
			const field = screen.getByRole("textbox", { name: /^Rename / });
			fireEvent.input(field, { target: { value: text } });
			fireEvent.keyDown(field, { key });
			fireEvent.blur(field);
		};
		rename("Lead tech", "Enter");
		expect(container.textContent).toContain("Lead tech");
		rename("Nobody", "Escape");
		expect(container.textContent).not.toContain("Nobody");
		rename("   ", "Enter");
		expect(container.textContent).toContain("Lead tech");
	});

	it("adds a role card from the header and resets every change", () => {
		const { container } = render(() => <PayrollStripScreen start={start(0)} />);
		fireEvent.click(screen.getByRole("button", { name: "Add a role" }));
		expect(container.textContent).toContain("New role");
		fireEvent.click(screen.getByRole("button", { name: "Reset every change" }));
		expect(container.textContent).not.toContain("New role");
		expect(container.textContent).toContain("Field tech");
	});
});
