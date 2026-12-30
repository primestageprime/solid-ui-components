// ============================================
// MutationDial `strip` — the look of an OPEN group card (the group open
// animation, owner 2026-12-03): a lighter card, a darker strip per role
// column that reaches the card's border top and bottom, a faint dashed rule
// between strips, and the group border drawn again above the fills.
// jsdom does no layout, so the paint is read out of Surface.css.
// ============================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@solidjs/testing-library";
import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { SlideReveal } from "../SlideReveal";
import { StripDialCardSurface } from "../Surface";
import { MutationDial, type MutationDialProps } from "./dial";
import { DEFAULT_LABELS } from "./labels";
import { STRIP_CARD_PADDING } from "./stripRows";

let sizer: FakeSizer;
beforeAll(() => {
	sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const here = dirname(fileURLToPath(import.meta.url));
const surfaceCss = readFileSync(join(here, "../Surface/Surface.css"), "utf8");

/** The body of the first rule whose selector is exactly `selector`. */
const rule = (selector: string): string => {
	const at = surfaceCss.indexOf(`${selector} {`);
	if (at < 0) throw new Error(`no rule ${selector}`);
	return surfaceCss.slice(at, surfaceCss.indexOf("}", at));
};

const zOf = (body: string): number =>
	Number(body.match(/z-index: (\d+);/)?.[1] ?? Number.NaN);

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

/** An open group card as the consumer draws it: `order` and `strip`. */
const openGroup = (roles: readonly string[]): JSX.Element => (
	<StripDialCardSurface data-testid="card">
		{column("Crew", { onToggle: () => {}, expanded: true, ruled: true })}
		<For keyed={false} each={roles}>
			{(role, i) => (
				<SlideReveal when={true} order={i}>
					{column(role(), { strip: i === 0 ? "first" : "next" })}
				</SlideReveal>
			)}
		</For>
	</StripDialCardSurface>
);

describe("an open group card", () => {
	it("marks each role column a strip: the first, then the next ones", () => {
		render(() => openGroup(["Tech", "Lead", "Ops"]));
		const strips = Array.from(
			screen.getByTestId("card").querySelectorAll("[data-strip]"),
		).map((el) => el.getAttribute("data-strip"));
		expect(strips).toEqual(["first", "next", "next"]);
	});

	it("a column with no `strip` is no strip", () => {
		render(() => openGroup([]));
		expect(screen.getByTestId("card").querySelector("[data-strip]")).toBeNull();
	});

	it("is a step lighter: it sets --surface-bg, not background", () => {
		const card = rule('.surface:has(> .row > [data-group-column="open"])');
		expect(card).toContain("--surface-bg: var(--sui-bg-elevated);");
		expect(card).not.toMatch(/\sbackground:/);
	});

	it("fills each strip darker, out to the card's border top and bottom", () => {
		const strip = rule(".surface [data-strip]");
		expect(strip).toContain("background: var(--sui-bg-deep);");
		expect(strip).toContain(`0 -${STRIP_CARD_PADDING}px 0 var(--sui-bg-deep)`);
		expect(strip).toContain(`0 ${STRIP_CARD_PADDING}px 0 var(--sui-bg-deep)`);
	});

	it("makes no stacking context for a strip", () => {
		const strip = rule(".surface [data-strip]");
		expect(strip).not.toMatch(/z-index|transform|isolation|opacity/);
	});

	it("parts two strips with a faint dashed rule", () => {
		expect(rule('.surface [data-strip="next"]')).toContain(
			"border-left: 1px dashed var(--sui-border);",
		);
	});

	it("draws the group border again above the fills, below a strip's change frame", () => {
		const at = surfaceCss.indexOf('[data-group-column="open"]):not(');
		expect(at).toBeGreaterThan(-1);
		const overlay = surfaceCss.slice(at, surfaceCss.indexOf("}", at));
		expect(overlay).toContain('[data-change-mark="card"]');
		expect(overlay).toContain("::after");
		expect(overlay).toContain("inset: -1px;");
		expect(overlay).toContain(
			"border: 1px solid rgba(var(--sui-accent-rgb), 0.7);",
		);
		expect(overlay).toContain("border-radius: inherit;");
		expect(overlay).toContain("pointer-events: none;");
		const markZ = zOf(rule('.surface [data-change-mark="strip"]::after'));
		expect(zOf(overlay)).toBeGreaterThan(0);
		expect(zOf(overlay)).toBeLessThan(markZ);
	});
});
