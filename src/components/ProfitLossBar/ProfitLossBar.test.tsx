import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { type ProfitLossBox, type ProfitLossLayout, profitLossLayoutOf } from "./geometry";
import { ProfitLossBar, ShortProfitLossBar } from "./index";

afterEach(cleanup);

const usd = (cents: number): string => {
	const d = cents / 100;
	return d >= 1000 ? `$${Math.round(d / 100) / 10}k` : `$${Math.round(d)}`;
};
/** 114 px of bar between two 22 px label lines. */
const BOX: ProfitLossBox = { top: 0, bottom: 158, minTwo: 34, minOne: 15, line: 22 };
const figures = (rev: number, exp: number) => ({
	revenueCents: rev * 100,
	expenseCents: exp * 100,
	netCents: (rev - exp) * 100,
});
const lay = (rev: number, exp: number, box = BOX): ProfitLossLayout =>
	profitLossLayoutOf(figures(rev, exp), usd, box);
const kinds = (l: ProfitLossLayout): readonly string[] => l.segments.map((s) => s.kind);
const slice = (l: ProfitLossLayout) =>
	l.segments.find((s) => s.kind === "profit" || s.kind === "loss");

describe("profitLossLayoutOf", () => {
	it("a profit sits on $0 inside revenue, with two lines, under a solid mark", () => {
		const l = lay(127_000, 25_000);
		expect(kinds(l)).toEqual(["profit", "revenue", "expense"]);
		expect(l.zero).toBeCloseTo(117.25);
		const s = slice(l);
		expect((s?.y ?? 0) + (s?.h ?? 0)).toBeCloseTo(l.zero);
		expect(s?.label).toEqual(["Profit", "$102k"]);
		expect(s?.callout).toBeNull();
		expect(l.marker).toEqual({ y: expect.closeTo(40.75), solid: true });
		expect(l.revenueLabel).toEqual({ text: "Revenue $127k", y: 17 });
		expect(l.expenseLabel).toEqual({ text: "Expenses $25k", y: 150 });
	});

	it("a loss hangs under $0, with a hollow mark at the net", () => {
		const l = lay(97_000, 112_000);
		expect(kinds(l)).toEqual(["revenue", "loss", "expense"]);
		const s = slice(l);
		expect(s?.y).toBeCloseTo(l.zero);
		expect(s?.label).toBeNull();
		expect(s?.callout).toBe("Loss $15k");
		expect(l.marker).toEqual({ y: expect.closeTo((s?.y ?? 0) + (s?.h ?? 0)), solid: false });
	});

	it("break-even draws no slice, and the mark sits on $0", () => {
		const l = lay(64_000, 64_000);
		expect(kinds(l)).toEqual(["revenue", "expense"]);
		expect(l.marker).toEqual({ y: expect.closeTo(79), solid: true });
	});

	it("a total steps clear of a mark near its end of the bar", () => {
		expect(lay(0, 18_000).expenseLabel.y).toBe(156);
		expect(lay(40_000, 0).revenueLabel.y).toBe(11);
	});

	it("no figures: no bar, no mark, $0 in the middle", () => {
		const l = lay(0, 0);
		expect(l.segments).toEqual([]);
		expect(l.marker).toBeNull();
		expect(l.zero).toBe(79);
		expect(l.revenueLabel).toEqual({ text: "Revenue $0", y: 74 });
	});

	it("a thinner profit moves its words out to a callout", () => {
		const s = slice(lay(214_000, 168_000));
		expect(s?.label).toBeNull();
		expect(s?.callout).toBe("Profit $46k");
	});

	it("expenses too thin to see still read under the bar", () => {
		const l = lay(92_000, 900);
		expect(l.expenseLabel.text).toBe("Expenses $900");
		expect(slice(l)?.label).toEqual(["Profit", "$91.1k"]);
	});

	it("a total steps clear only with the mark within 9 px of its bar end", () => {
		const box = { ...BOX, bottom: 144 };
		expect(lay(96, 4, box).revenueLabel.y).toBe(11);
		expect(lay(91, 9, box).revenueLabel.y).toBe(17);
	});

	it("a figure below zero draws as none", () => {
		expect(lay(-5, -9).segments).toEqual([]);
	});

	it("two lines from 34 px, one from 15 px, a callout below that", () => {
		// 100 px of bar, so a slice's height is its dollars.
		const at = (px: number) => slice(lay(50 + px / 2, 50 - px / 2, { ...BOX, bottom: 144 }));
		expect(at(34)?.label).toEqual(["Profit", "$34"]);
		expect(at(33)?.label).toEqual(["Profit $33"]);
		expect(at(15)?.label).toEqual(["Profit $15"]);
		expect(at(14)?.callout).toBe("Profit $14");
	});

	it("prints the net it is given, and never works it out", () => {
		const l = profitLossLayoutOf({ revenueCents: 10_000, expenseCents: 4_000, netCents: 5_900 }, usd, BOX);
		expect(slice(l)?.label).toEqual(["Profit", "$59"]);
	});
});

describe("ProfitLossBar", () => {
	const draw = (rev: number, exp: number, enabled = true) =>
		render(() => (
			<ProfitLossBar
				name="Decks"
				mark={{ shape: "diamond", color: "var(--sui-series-1)" }}
				format={usd}
				enabled={enabled}
				netHint="Over the window."
				{...figures(rev, exp)}
			/>
		)).container;

	it("ShortProfitLossBar draws the same bar at 340 x 112", () => {
		const { container } = render(() => (
			<ShortProfitLossBar
				name="Decks"
				mark={{ shape: "diamond", color: "var(--sui-series-1)" }}
				format={usd}
				enabled
				{...figures(90_000, 40_000)}
			/>
		));
		const svg = container.querySelector("svg");
		expect([svg?.getAttribute("width"), svg?.getAttribute("height")]).toEqual(["340", "112"]);
	});

	it("says the whole bar in words", () => {
		expect(draw(40_000, 90_000, false).querySelector("svg")?.getAttribute("aria-label")).toBe(
			"Decks: revenue $40k, expenses $90k, loss $50k, disabled",
		);
	});

	it("hatches a loss, names it, and draws the mark hollow", () => {
		const c = draw(40_000, 90_000);
		const loss = c.querySelector('[data-seg="loss"]');
		expect(loss?.nextElementSibling?.getAttribute("fill")).toMatch(/^url\(#sui-pnl-loss-hatch-/);
		expect([...c.querySelectorAll('[data-slice-words="loss"] text')].map((t) => t.textContent)).toEqual(["Loss", "$50k"]);
		expect(c.querySelector("[data-marker]")?.hasAttribute("data-solid")).toBe(false);
		expect(c.querySelector("[data-slice-words] title")?.textContent).toBe("Over the window.");
	});

	it("a thin slice gets a callout beside the bar", () => {
		const c = draw(120_000, 118_500);
		expect(c.querySelector('[data-callout="profit"]')).not.toBeNull();
		expect(c.textContent).toContain("Profit $1.5k");
	});

	it("off, the bar fades and keeps its numbers", () => {
		const c = draw(127_000, 25_000, false);
		expect(c.querySelector("[data-bar]")?.hasAttribute("data-off")).toBe(true);
		expect(c.textContent).toContain("Revenue $127k");
	});

	it("paints with theme tokens only", () => {
		const c = draw(40_000, 90_000);
		const paints = [...c.querySelectorAll("[fill], [stroke]")]
			.flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")])
			.filter((v): v is string => v !== null && v !== "none" && !v.startsWith("url("));
		expect(paints.filter((v) => !v.startsWith("var(--"))).toEqual([]);
	});
});
