// StackedChartFrame `split`: two cards, the layout's gap between them, no rule; each
// card in its own border colour. Without `lower`, `split` changes nothing.
import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { StackedChartFrame } from "./index";

const lower = { title: <>Pay levels</>, body: <p>low</p> };

describe("StackedChartFrame split", () => {
	it("draws two cards and no rule", () => {
		const { container } = render(() => (
			<StackedChartFrame title="Cash Flow" lower={lower} split={{ lowerBorder: "rgb(1, 2, 3)" }}>
				<p>up</p>
			</StackedChartFrame>
		));
		expect(container.querySelectorAll("[data-stacked-card]").length).toBe(2);
		expect(container.querySelector("[data-stacked-rule]")).toBeNull();
		expect(container.querySelector('[data-stacked-card="upper"] [data-stacked-body="upper"]')?.textContent).toBe("up");
		expect(container.querySelector('[data-stacked-card="lower"] [data-stacked-body="lower"]')?.textContent).toBe("low");
	});

	it("borders each card in its own colour", () => {
		const { container } = render(() => (
			<StackedChartFrame title="Cash Flow" lower={lower} split={{ upperBorder: "rgb(9, 9, 9)", lowerBorder: "rgb(1, 2, 3)" }}>
				<p>up</p>
			</StackedChartFrame>
		));
		expect(container.querySelector('[data-stacked-card="upper"]')?.outerHTML).toContain("rgb(9, 9, 9)");
		expect(container.querySelector('[data-stacked-card="lower"]')?.outerHTML).toContain("rgb(1, 2, 3)");
	});

	it("without `lower`, draws the one card as before", () => {
		const { container } = render(() => (
			<StackedChartFrame title="Cash Flow" split={{}}>
				<p>up</p>
			</StackedChartFrame>
		));
		expect(container.querySelector("[data-stacked-card]")).toBeNull();
		expect(container.querySelector("[data-stacked-chart-frame]")).not.toBeNull();
	});
});

// A NEW `lower` REPLACES THE OLD ONE (2026-12-16: a scenario tab switch kept the
// first tab's chart in the lower card, because the split parts read `lower`
// once in an untracked Show child).
describe("StackedChartFrame lower follows its prop", () => {
	for (const split of [undefined, {}] as const) {
		it(`shows the new lower chart (${split ? "split" : "one card"})`, () => {
			const [lower, setLower] = createSignal({ title: <>Pay levels</>, body: <p>pay</p> });
			const { container } = render(() => (
				<StackedChartFrame title="Cash Flow" lower={lower()} split={split}>
					<p>up</p>
				</StackedChartFrame>
			));
			setLower({ title: <>Work mix</>, body: <p>work</p> });
			expect(container.querySelector('[data-stacked-title="lower"]')?.textContent).toBe("Work mix");
			expect(container.querySelector('[data-stacked-body="lower"]')?.textContent).toBe("work");
		});
	}
});
