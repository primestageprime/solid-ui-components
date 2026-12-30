import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { type RuleOnDay, createLinkedRule } from ".";

type Key = "date" | "weekday" | "week" | "out";
const facts: RuleOnDay<Key>["facts"] = [
	{ key: "date", label: "Date", value: "2027-03-05" },
	{ key: "weekday", label: "Weekday", value: "Friday" },
	{ key: "week", label: "Week", value: "Odd week" },
	{ key: "out", label: "Out", value: "$0" },
];
const hires: RuleOnDay<Key> = {
	facts,
	rule: {
		kind: "clauses",
		fires: false,
		clauses: [
			{ text: "every other Friday", reads: ["week", "weekday"], met: true },
			{ text: "from 2027-04-02", reads: ["date"], met: false },
			{ text: "of every month", reads: [], met: null },
		],
	},
};
const mount = (first: RuleOnDay<Key> = hires) => {
	const [on, setOn] = createSignal(first);
	const pair = createLinkedRule(on);
	const view = render(() => (
		<>
			<section><pair.Rule /></section>
			<aside><pair.Facts /></aside>
		</>
	));
	const lit = () => [...view.container.querySelectorAll(".linked-text--lit")].map((e) => e.textContent);
	const litRows = () => view.container.querySelectorAll(".linked-row--lit").length;
	const mouse = (text: string, kind: "pointerEnter" | "pointerLeave", pointerType = "mouse") => {
		const event = new MouseEvent(kind.toLowerCase(), { bubbles: false });
		Object.defineProperty(event, "pointerType", { value: pointerType });
		fireEvent(view.getByText(text), event);
	};
	return { ...view, setOn, lit, litRows, mouse };
};

describe("LinkedRule", () => {
	it("lights every fact a clause reads, and lets go", () => {
		const v = mount();
		v.mouse("every other Friday", "pointerEnter");
		expect(v.lit()).toEqual(["every other Friday", "Weekday", "Week"]);
		expect(v.litRows()).toBe(2);
		v.mouse("every other Friday", "pointerLeave");
		expect(v.lit()).toEqual([]);
	});

	it("lights the clause that reads a fact", () => {
		const v = mount();
		v.mouse("Date", "pointerEnter");
		expect(v.lit()).toEqual(["from 2027-04-02", "Date"]);
	});

	it("lights on focus and on a tap, and not on a finger passing over", () => {
		const v = mount();
		v.mouse("Date", "pointerEnter", "touch");
		expect(v.lit()).toEqual([]);
		fireEvent.click(v.getByText("Date"));
		expect(v.lit()).toEqual(["from 2027-04-02", "Date"]);
		v.getByText("Date").blur();
		expect(v.lit()).toEqual([]);
	});

	it("gives no cue to a fact no clause reads, or a clause that reads none", () => {
		const v = mount();
		expect(v.getByText("Out").closest(".linked-text")).toBeNull();
		expect(v.getByText("of every month").closest(".linked-text")).toBeNull();
	});

	it("says what the day is beside each clause, and marks it", () => {
		const v = mount();
		const rows = [...v.container.querySelectorAll("section tr")];
		expect(rows.map((r) => r.lastElementChild?.textContent)).toEqual(["Friday, Odd week", "2027-03-05", ""]);
		expect(rows.map((r) => r.querySelector("[aria-label]")?.getAttribute("aria-label"))).toEqual(["met", "not met", "can't tell"]);
	});

	it("shows the engine's verdict, not one of its own", () => {
		const v = mount({ facts, rule: { kind: "clauses", fires: null, clauses: [{ text: "on Friday", reads: ["weekday"], met: true }], note: "Read 30 days earlier." } });
		expect(v.getByText("The day alone can't tell")).toBeTruthy();
		expect(v.getByText("Read 30 days earlier.")).toBeTruthy();
	});

	it("says why there is no rule, and lights nothing left over from the last one", () => {
		const v = mount();
		v.mouse("from 2027-04-02", "pointerEnter");
		v.setOn({ facts, rule: { kind: "none", why: "Due on a set date." } });
		expect(v.getByText("Due on a set date.")).toBeTruthy();
		expect(v.lit()).toEqual([]);
		expect(v.litRows()).toBe(0);
		expect(v.queryByText(/on this day/)).toBeNull();
	});

	it("keeps two pairs apart", () => {
		const a = mount();
		const b = createLinkedRule(() => hires);
		const other = render(() => <b.Facts />);
		a.mouse("Date", "pointerEnter");
		expect(other.container.querySelectorAll(".linked-text--lit").length).toBe(0);
	});
});
