import { attrValue } from "../../internal/solid-compat";
// ============================================
// DialCardStrip — the shared name lines come from a MEASURE once the strip
// is laid out (nameFit.ts), and from the 14-character rule before that.
// The measure is stubbed here: jsdom lays nothing out.
// ============================================
import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nameLinesFor } from "../MutationSliders/stripRows";
import { DialCardStrip } from "./DialCardStrip";
import { nameFitIn } from "./nameFit";

/** 7px a character in a 116px row: 16 characters fit, 17 do not. */
vi.mock("./nameFit", () => ({
	nameFitIn: () => ({ measure: (t: string) => t.length * 7, room: 116 }),
}));

afterEach(cleanup);

const mount = (names: readonly string[]) => {
	const seen: number[] = [];
	render(() => (
		<DialCardStrip
			cards={names.map((name, i) => ({ id: `c${i}`, name }))}
			namesOf={(c) => [c.name]}
			scale={{ high: "$80k", low: "$40k" }}
			card={(card, view) => {
				const read = (): number => view.nameLines;
				seen.push(read());
				return <span data-lines={attrValue(read())}>{card().name}</span>;
			}}
		/>
	));
	const lines = (name: string): string | null =>
		screen.getByText(name).getAttribute("data-lines");
	return { lines };
};

describe("DialCardStrip measured name lines", () => {
	it("keeps one line for a 16-character name that fits the row", async () => {
		const { lines } = mount(["Alpha", "Field Technician"]);
		// Before the first frame: the length rule says two.
		expect(lines("Alpha")).toBe("2");
		await vi.waitFor(() => expect(lines("Alpha")).toBe("1"));
		expect(lines("Field Technician")).toBe("1");
	});

	it("gives every card two lines when one name is wider than the row", async () => {
		const { lines } = mount(["Alpha", "Senior Field Techs"]);
		await vi.waitFor(() => expect(lines("Alpha")).toBe("2"));
		expect(lines("Senior Field Techs")).toBe("2");
	});

	it("uses the stubbed measure", () => {
		expect(nameFitIn(document.body)?.room).toBe(116);
	});
});

describe("nameLinesFor", () => {
	const fit = { measure: (t: string) => t.length * 7, room: 116 };
	it("measures when it can", () => {
		expect(nameLinesFor(["Field Technician"], fit)).toBe(1);
		expect(nameLinesFor(["Field Technicians"], fit)).toBe(2);
	});
	it("falls back to the 14-character rule without a measure", () => {
		expect(nameLinesFor(["Field Technician"], null)).toBe(2);
		expect(nameLinesFor(["Apprentices"], null)).toBe(1);
	});
});
