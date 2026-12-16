// StackedChartFrame `split`: two cards, the layout's gap between them, no rule; each
// card in its own border colour. Without `lower`, `split` changes nothing.
import { render } from "@solidjs/testing-library";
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
