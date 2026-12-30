// ============================================
// MutationDial — a REMOVED column (the payroll change marks, owner
// 2026-12-03): the name is struck per line, also when the name is a button,
// and the whole column fades. Each case runs on a role card, a group card and
// a role inside an open group card.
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
import { DEFAULT_LABELS } from "./labels";

let sizer: FakeSizer;
beforeAll(() => {
	sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const here = dirname(fileURLToPath(import.meta.url));
const read = (path: string): string => readFileSync(join(here, path), "utf8");

const column = (
	id: string,
	removed: boolean,
	extra: Partial<MutationDialProps> = {},
): JSX.Element => (
	<MutationDial
		entity={{
			id,
			label: `${id} name`,
			old: 70_000,
			value: removed ? null : 74_000,
			range: [60_000, 80_000],
		}}
		domain={[40_000, 160_000]}
		height={264}
		format={(v) => `$${Math.round(v / 1000)}k`}
		labels={DEFAULT_LABELS}
		readout="line"
		dragStep={1000}
		keyStep={1000}
		selected={false}
		fill
		nameWrap
		subheader={<span data-testid={`heads-${id}`}>1</span>}
		onMeasure={() => {}}
		onMove={() => {}}
		onCommit={() => {}}
		{...extra}
	/>
);

/** A role card whose name is a TOGGLE (`onSelect`): the case that drew no strike. */
const roleCard = (): JSX.Element => (
	<SelectableDialCardSurface>
		{column("Tech", true, { onSelect: () => {} })}
	</SelectableDialCardSurface>
);
const groupCard = (): JSX.Element => (
	<StripDialCardSurface>
		{column("Crew", true, { onToggle: () => {}, expanded: false })}
		<SlideReveal when={false}>{column("Tech", true)}</SlideReveal>
	</StripDialCardSurface>
);
const openGroupRole = (): JSX.Element => (
	<StripDialCardSurface>
		{column("Crew", false, { onToggle: () => {}, expanded: true })}
		<SlideReveal when={true}>{column("Tech", true)}</SlideReveal>
	</StripDialCardSurface>
);

const columnOf = (id: string): HTMLElement =>
	screen.getByTestId(`heads-${id}`).closest<HTMLElement>("[data-reveal-host]")!;

describe("a removed dial column", () => {
	const cases = [
		["a role card with a toggle name", roleCard, "Tech"],
		["a group card", groupCard, "Crew"],
		["a role inside an open group", openGroupRole, "Tech"],
	] as const;
	for (const [where, layout, id] of cases) {
		it(`strikes the name and fades the column on ${where}`, () => {
			render(layout);
			const col = columnOf(id);
			const strike = col.querySelector<HTMLElement>("[data-name-strike]");
			expect(strike?.textContent).toBe(`${id} name`);
			expect(strike?.style.margin).toBe("0px -3px");
			expect(col.dataset.dialRemoved).toBe("");
		});
	}

	it("does not fade or strike a live column", () => {
		render(openGroupRole);
		const col = columnOf("Crew");
		expect(col.dataset.dialRemoved).toBeUndefined();
		expect(col.querySelector("[data-name-strike]")).toBeNull();
	});

	it("fades the column once, at 0.4, and a toggle name draws one strike", () => {
		expect(read("../Layout/Layout.css")).toMatch(
			/\.stack\[data-dial-removed\] \{\s*opacity: 0\.4;/,
		);
		expect(read("../MarkedSlider/MarkedSlider.css")).toMatch(
			/\[data-dial-removed\] \.sui-marked-slider\[data-removed\] \{\s*opacity: 1;/,
		);
		expect(read("../Button/Button.css")).toMatch(
			/\[data-struck\]:has\(\[data-name-strike\]\) \{\s*text-decoration: none;/,
		);
	});
});
