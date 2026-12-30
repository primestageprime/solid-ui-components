// ============================================
// MutationDial `mark` — the payroll change marks (owner, 2026-12-03). Every
// mark comes from the shared column, so each case runs on a role card, a
// closed group card and a role inside an open group card.
// ============================================

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { SlideReveal } from "../SlideReveal";
import { SelectableDialCardSurface, StripDialCardSurface } from "../Surface";
import { MutationDial, type MutationDialProps } from "./dial";
import { headsMarkText } from "./dialMarks";
import type { DialMark } from "./dialProps";
import { DEFAULT_LABELS } from "./labels";

let sizer: FakeSizer;
beforeAll(() => {
	sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const here = dirname(fileURLToPath(import.meta.url));
const surfaceCss = readFileSync(join(here, "../Surface/Surface.css"), "utf8");

const k = (v: number): string => `$${Math.round(v / 1000)}k`;
const MINUS = "−";

const column = (
	id: string,
	mark: DialMark | undefined,
	extra: Partial<MutationDialProps> = {},
): JSX.Element => (
	<MutationDial
		entity={{
			id,
			label: id,
			old: 70_000,
			value: 74_000,
			range: [60_000, 80_000],
		}}
		domain={[40_000, 160_000]}
		height={264}
		format={k}
		labels={DEFAULT_LABELS}
		readout="line"
		dragStep={1000}
		keyStep={1000}
		selected={false}
		fill
		subheader={<span data-testid={`heads-${id}`}>3</span>}
		onMeasure={() => {}}
		onMove={() => {}}
		onCommit={() => {}}
		mark={mark}
		{...extra}
	/>
);

/** The three places a column stands: the shared column must mark each. */
const roleCard = (mark: DialMark): JSX.Element => (
	<SelectableDialCardSurface data-testid="card">
		{column("Tech", mark)}
	</SelectableDialCardSurface>
);
const closedGroup = (mark: DialMark): JSX.Element => (
	<StripDialCardSurface data-testid="card">
		{column("Crew", mark)}
		<SlideReveal when={false}>{column("Tech", undefined)}</SlideReveal>
	</StripDialCardSurface>
);
const openGroupRole = (mark: DialMark): JSX.Element => (
	<StripDialCardSurface data-testid="card">
		{column("Crew", undefined)}
		<SlideReveal when={true}>{column("Tech", mark)}</SlideReveal>
	</StripDialCardSurface>
);

/** The dial column that holds the named count. */
const columnOf = (name: string): HTMLElement => {
	const count = screen.getByTestId(`heads-${name}`);
	return count.closest<HTMLElement>("[data-reveal-host]")!;
};

/** The card turns its border the change colour (Surface.css). */
const cardMarked = (card: HTMLElement): boolean =>
	Array.from(card.querySelectorAll(":scope > .row > *")).some(
		(child) => child.getAttribute("data-change-mark") === "card",
	);

describe("MutationDial mark.fresh", () => {
	const cases = [
		["a role card", roleCard, "Tech", "card"],
		["a closed group card", closedGroup, "Crew", "card"],
		["a role inside an open group", openGroupRole, "Tech", "strip"],
	] as const;
	for (const [where, layout, name, frame] of cases) {
		it(`puts the + on ${where} and marks the ${frame}`, () => {
			render(() => layout({ fresh: { tip: "New role on Jan 5", frame } }));
			expect(screen.getAllByText("+")).toHaveLength(1);
			expect(columnOf(name).dataset.changeMark).toBe(frame);
		});
	}

	it("turns the border of the card the column stands in", () => {
		render(() => roleCard({ fresh: { tip: "New", frame: "card" } }));
		expect(cardMarked(screen.getByTestId("card"))).toBe(true);
		expect(surfaceCss).toMatch(
			/\.surface:has\(> \.row > \[data-change-mark="card"\]\) \{\s*border-color: transparent;\s*outline: 2px solid var\(--sui-change\);/,
		);
	});

	it("frames a role in an open group without marking the group card", () => {
		render(() => openGroupRole({ fresh: { tip: "New", frame: "strip" } }));
		expect(cardMarked(screen.getByTestId("card"))).toBe(false);
		expect(surfaceCss).toMatch(
			/\.surface \[data-change-mark="strip"\]::after \{[^}]*inset: -5px -1px;[^}]*border: 2px solid var\(--sui-change\);/,
		);
	});

	it("marks nothing without a mark", () => {
		render(() => roleCard({}));
		expect(screen.queryByText("+")).toBeNull();
		expect(columnOf("Tech").dataset.changeMark).toBeUndefined();
	});
});

describe("MutationDial mark.reshaped", () => {
	it("turns a closed group card's border with no +", () => {
		render(() => closedGroup({ reshaped: { tip: "Split into a group on Jan 5" } }));
		expect(screen.queryByText("+")).toBeNull();
		expect(cardMarked(screen.getByTestId("card"))).toBe(true);
		expect(columnOf("Crew").getAttribute("aria-description")).toBe("Split into a group on Jan 5");
	});

	it("gives way to fresh when both are given", () => {
		render(() =>
			closedGroup({ fresh: { tip: "New group", frame: "card" }, reshaped: { tip: "Split" } }),
		);
		expect(screen.getAllByText("+")).toHaveLength(1);
		expect(columnOf("Crew").getAttribute("aria-description")).toBeNull();
	});
});

describe("MutationDial mark.heads", () => {
	it.each([
		[1, "+"],
		[3, "+3"],
		[-1, MINUS],
		[-2, `${MINUS}2`],
	])("writes a change of %i as %s", (delta, text) => {
		expect(headsMarkText(delta)).toBe(text);
	});

	const layouts = [
		["a role card", roleCard, "Tech"],
		["a closed group card", closedGroup, "Crew"],
		["a role inside an open group", openGroupRole, "Tech"],
	] as const;
	for (const [where, layout, name] of layouts) {
		it(`frames the count and badges it on ${where}`, () => {
			render(() => layout({ heads: { delta: 2, tip: "Heads 1 to 3" } }));
			const badge = screen.getByText("+2");
			expect(badge.style.top).toBe("-7px");
			const row = columnOf(name).querySelector<HTMLElement>(
				"[data-heads-change]",
			);
			expect(row?.contains(badge)).toBe(true);
		});
	}

	it("puts a decrease on the bottom-left corner, growing left", () => {
		render(() => roleCard({ heads: { delta: -1, tip: "Heads 3 to 2" } }));
		const badge = screen.getByText(MINUS);
		expect(badge.style.top).toBe("13px");
		// Inside the field's box: 7px right of its left corner, so it moves with the field.
		expect(badge.style.right).toBe("calc(100% - 7px)");
	});

	it("marks nothing for a change of 0", () => {
		render(() => roleCard({ heads: { delta: 0, tip: "" } }));
		expect(document.querySelector("[data-heads-change]")).toBeNull();
	});
});

describe("MutationDial removed name", () => {
	it("strikes each line of a removed name", () => {
		render(() => (
			<StripDialCardSurface>
				{column("Tech", undefined, {
					nameWrap: true,
					entity: {
						id: "Tech",
						label: "Field tech",
						old: 70_000,
						value: null,
						range: [60_000, 80_000],
					},
				})}
			</StripDialCardSurface>
		));
		const strike = document.querySelector<HTMLElement>("[data-name-strike]");
		expect(strike?.textContent).toBe("Field tech");
		expect(strike?.style.margin).toBe("0px -3px");
	});

	it("does not strike a name that is not removed", () => {
		render(() => roleCard({}));
		expect(document.querySelector("[data-name-strike]")).toBeNull();
	});
});
