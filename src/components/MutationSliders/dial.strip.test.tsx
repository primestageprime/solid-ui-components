// ============================================
// MutationDial `fill` — the rows of a dial card in a strip (the approved
// payroll prototype, version 82, owner 2026-12-02): stated row heights, ONE
// readout line that the off-range tag replaces, and one total style for a
// role card and a group card.
// ============================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { DialScale } from "./DialScale";
import { MutationDial, type MutationDialProps } from "./dial";
import { DEFAULT_LABELS } from "./labels";
import { nameLinesOf, STRIP_DIAL_BOTTOM, stripDialTop } from "./stripRows";

let sizer: FakeSizer;
beforeAll(() => {
	sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const k = (v: number): string => `$${Math.round(v / 1000)}k`;

const base: MutationDialProps = {
	entity: {
		id: "tech",
		label: "Field tech",
		old: 70_000,
		value: 74_000,
		range: [60_000, 80_000],
	},
	domain: [40_000, 160_000],
	height: 264,
	format: k,
	labels: DEFAULT_LABELS,
	readout: "line",
	dragStep: 1000,
	keyStep: 1000,
	selected: false,
	fill: true,
	onMeasure: () => {},
	onMove: () => {},
	onCommit: () => {},
};

/** Every element whose inline height is `px`. */
const rowsOf = (root: Element, px: number): HTMLElement[] =>
	[...root.querySelectorAll<HTMLElement>("*")].filter(
		(el) => el.style.height === `${px}px`,
	);

describe("the strip's rows (stripRows.ts)", () => {
	it("puts the dial 57px below a two-line card's top and 75px above its bottom", () => {
		// The head-count row: 2 above, 20 tall, -5 below.
		expect(stripDialTop(1)).toBe(5 + 3 + 16 + 17);
		expect(stripDialTop(2)).toBe(5 + 3 + 32 + 17);
		expect(STRIP_DIAL_BOTTOM).toBe(75);
	});

	it("takes two name lines when any name is longer than 14 characters", () => {
		expect(nameLinesOf(["Field tech", "Apprentices"])).toBe(1);
		expect(nameLinesOf(["Field tech", "Field Technicians"])).toBe(2);
		expect(nameLinesOf([])).toBe(1);
	});
});

describe("MutationDial fill: the name row", () => {
	it("is one 16px line, or two with nameLines={2}", () => {
		const one = render(() => <MutationDial {...base} />);
		expect(rowsOf(one.container, 16).length).toBeGreaterThan(0);
		expect(rowsOf(one.container, 32)).toHaveLength(0);
		const two = render(() => <MutationDial {...base} nameLines={2} />);
		expect(rowsOf(two.container, 32)).toHaveLength(1);
	});

	it("takes two lines by default with nameWrap", () => {
		const { container } = render(() => <MutationDial {...base} nameWrap />);
		expect(rowsOf(container, 32)).toHaveLength(1);
	});
});

describe("MutationDial fill: the readout row", () => {
	it("shows ONE muted line, the first of the footnote", () => {
		const { container } = render(() => (
			<MutationDial {...base} footnote={"2 × $74k\n$148k"} />
		));
		expect(container.textContent).toContain("2 × $74k");
		expect(container.textContent).not.toContain("$148k");
	});

	it("shows the off-range tag IN PLACE of the readout, in the same row", () => {
		const { container, getByText } = render(() => (
			<MutationDial
				{...base}
				footnote="2 × $74k"
				flag={<span>OFF RANGE</span>}
			/>
		));
		expect(container.textContent).not.toContain("2 × $74k");
		const row = getByText("OFF RANGE").parentElement;
		expect(row?.style.height).toBe("16px");
	});

	it("shows the readout when the flag is null", () => {
		const { container } = render(() => (
			<MutationDial {...base} footnote="2 × $74k" flag={null} />
		));
		expect(container.textContent).toContain("2 × $74k");
	});
});

describe("MutationDial fill: the total", () => {
	/** The static total's element. */
	const totalOf = (props: Partial<MutationDialProps>): HTMLElement => {
		const { container } = render(() => <MutationDial {...base} {...props} />);
		const el = container.querySelector<HTMLElement>(
			`[title="${props.amount ?? "$74k"}"]`,
		);
		if (el === null) throw new Error("no total");
		return el;
	};

	it("draws a group card's total exactly as a role card's", () => {
		const role = totalOf({ amount: "$148k" });
		const group = totalOf({
			amount: "$148k",
			readOnly: true,
			onToggle: () => {},
			ruled: true,
		});
		expect(group.getAttribute("style")).toBe(role.getAttribute("style"));
		expect(group.className).toBe(role.className);
		expect(role.style.fontSize).toBe("14px");
		expect(role.style.fontWeight).toBe("700");
		expect(role.style.lineHeight).toBe("18px");
		expect(role.parentElement?.style.height).toBe("18px");
	});

	it("takes the warning tone off range", () => {
		const off = totalOf({
			amount: "$180k",
			entity: { ...base.entity, value: 90_000 },
		});
		expect(off.className).toContain("sui-text-tone--warning");
		expect(totalOf({}).className).not.toContain("sui-text-tone--warning");
	});

	it("types in a field sized like the static total", () => {
		const { container } = render(() => (
			<MutationDial {...base} onType={() => {}} />
		));
		const field = container.querySelector("[data-size]");
		expect(field?.getAttribute("data-size")).toBe("total");
		const css = readFileSync(
			join(__dirname, "..", "Slider", "Slider.css"),
			"utf8",
		);
		const rule = css.slice(css.indexOf('[data-size="total"],'));
		expect(rule).toMatch(/font-size: 14px;\s*font-weight: 700;/);
		expect(rule).toMatch(/height: 18px;/);
	});
});

describe("MutationDial fill: the button row", () => {
	it("puts the footer at the bottom of a 36px row", () => {
		const { getByRole } = render(() => (
			<MutationDial {...base} onReset={() => {}} onDetails={() => {}} />
		));
		const row = getByRole("button", { name: "Reset Field tech" }).closest(
			"[style*='height: 36px']",
		);
		expect(row).not.toBeNull();
	});
});

describe("DialScale fill", () => {
	it("spans the dials' stretch, from the same rows", () => {
		const { getByText } = render(() => (
			<DialScale fill nameLines={2} high="$80k" low="$40k" height={0} />
		));
		const stretch = getByText("$80k").parentElement;
		expect(stretch?.style.top).toBe(`${stripDialTop(2)}px`);
		expect(stretch?.style.bottom).toBe(`${STRIP_DIAL_BOTTOM}px`);
	});
});
