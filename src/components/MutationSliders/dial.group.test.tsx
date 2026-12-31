// ============================================
// MutationDial — the group card look (group look 9, owner 2026-12-03): the
// stacked edge behind a closed group, the bright front border, the folder tab
// round the chevron, and a hover that lights only that tab. A role
// card does not change.
// ============================================

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { CardSelectButton } from "../Button";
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
const surfaceCss = readFileSync(join(here, "../Surface/Surface.css"), "utf8");
const buttonCss = readFileSync(join(here, "../Button/Button.css"), "utf8");
const layoutSrc = readFileSync(join(here, "../Layout/variants.ts"), "utf8");

const column = (
	id: string,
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
		format={(v) => `$${Math.round(v / 1000)}k`}
		labels={DEFAULT_LABELS}
		readout="line"
		dragStep={1000}
		keyStep={1000}
		selected={false}
		fill
		onMeasure={() => {}}
		onMove={() => {}}
		onCommit={() => {}}
		{...extra}
	/>
);

const groupCard = (expanded: boolean, onToggle = () => {}): JSX.Element => (
	<StripDialCardSurface data-testid="card">
		{column("Crew", { onToggle, expanded, ruled: expanded })}
		<SlideReveal when={expanded}>{column("Tech")}</SlideReveal>
	</StripDialCardSurface>
);

/** The card's `data-group-column` child's value: the hook Surface.css reads. */
const groupState = (card: HTMLElement): string | null =>
	Array.from(card.querySelectorAll(":scope > .row > *"))
		.map((child) => child.getAttribute("data-group-column"))
		.find((v) => v !== null) ?? null;

describe("group card look 9", () => {
	it("a closed group card shows the stacked edge and the bright border", () => {
		render(() => groupCard(false));
		expect(groupState(screen.getByTestId("card"))).toBe("closed");
		expect(surfaceCss).toMatch(
			/\.surface:has\(> \.row > \[data-group-column="closed"\]\) \{\s*box-shadow:\s*5px -5px 0 -1px var\(--sui-stack-bg, var\(--surface-bg, var\(--sui-bg-secondary\)\)\),\s*5px -5px 0 0 var\(--sui-stack-bg, rgba\(var\(--sui-accent-rgb\), 0\.3\)\);/,
		);
		expect(surfaceCss).toMatch(
			/\.surface:has\(> \.row > \[data-group-column\]\) \{\s*border-color: var\(--sui-card-line, rgba\(var\(--sui-accent-rgb\), 0\.7\)\);/,
		);
	});

	it("draws the edge behind in a role card's border colour", () => {
		const roleBorder = surfaceCss.match(
			/border: 1px solid var\(--surface-border, var\(--sui-card-line, (rgba\(var\(--sui-accent-rgb\), [0-9.]+\))\)\)/,
		)?.[1];
		expect(roleBorder).toBe("rgba(var(--sui-accent-rgb), 0.3)");
		expect(surfaceCss).toContain(`5px -5px 0 0 var(--sui-stack-bg, ${roleBorder});`);
	});

	it("an open group card shows no stacked edge", () => {
		render(() => groupCard(true));
		expect(groupState(screen.getByTestId("card"))).toBe("open");
	});

	it("lets a change mark's border win over the bright border", () => {
		const group = surfaceCss.indexOf("[data-group-column]) {");
		const mark = surfaceCss.indexOf('[data-change-mark="card"]) {');
		expect(group).toBeGreaterThan(-1);
		expect(mark).toBeGreaterThan(group);
	});

	it("a closed group's chevron sits in a folder tab on the card's outer edge", () => {
		render(() => groupCard(false));
		const tab = document.querySelector<HTMLElement>(
			'[data-folder-tab="closed"]',
		);
		expect(tab?.style.right).toBe("-1px");
		expect(tab?.style.width).toBe("15px");
		expect(tab?.style.height).toBe("30px");
		expect(tab?.style.borderRight).toMatch(/^0/);
		expect(tab?.querySelector("svg")).toBeTruthy();
	});

	it("an open group's tab lies on the dashed line", () => {
		render(() => groupCard(true));
		const tab = document.querySelector<HTMLElement>('[data-folder-tab="open"]');
		expect(tab?.style.right).toBe("0px");
		expect(document.querySelector('[data-folder-tab="closed"]')).toBeNull();
	});

	it("hover and focus light only the folder tab, never the card", () => {
		render(() => groupCard(false));
		const cover = screen.getByRole("button", { name: "Roll out Crew" });
		expect(cover.classList.contains("sui-btn--column-toggle")).toBe(true);
		const tab = document.querySelector<HTMLElement>("[data-folder-tab]");
		expect(tab?.style.background).toContain("var(--sui-folder-tab-bg");
		// jsdom drops a \`border\` shorthand that holds var(): read the variant.
		expect(layoutSrc).toContain(
			'border: "1px solid var(--sui-folder-tab-border, rgba(var(--sui-accent-rgb), 0.7))"',
		);
		expect(buttonCss).toMatch(
			/\.sui-btn--column-toggle:hover:not\(:disabled\),\s*\.sui-btn--column-toggle:focus-visible \{\s*background: transparent;\s*outline: none;/,
		);
		expect(buttonCss).toMatch(
			/\.sui-btn--column-toggle:is\(:hover, :focus-visible\):not\(:disabled\) \{[^}]*--sui-folder-tab-bg:[^}]*--sui-folder-tab-border: rgba\(var\(--sui-accent-rgb\), 0\.95\);/,
		);
	});

	it("the whole open group column still closes the group on a press", () => {
		const onToggle = vi.fn();
		render(() => groupCard(true, onToggle));
		const cover = screen.getByRole("button", { name: "Roll up Crew" });
		expect(cover.style.right).toBe("0px");
		fireEvent.click(cover);
		expect(onToggle).toHaveBeenCalledOnce();
	});

	it("a role card does not change", () => {
		render(() => (
			<SelectableDialCardSurface data-testid="card">
				<CardSelectButton aria-label="Select Tech" />
				{column("Tech")}
			</SelectableDialCardSurface>
		));
		expect(groupState(screen.getByTestId("card"))).toBeNull();
		expect(document.querySelector("[data-folder-tab]")).toBeNull();
	});
});
