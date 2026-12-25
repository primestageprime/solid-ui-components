// StackedChartFrame `panelControls`: each split card has its own full-screen and
// minimize buttons; full screen shows one card alone, minimize keeps the header.
import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { StackedChartFrame } from "./index";

const lower = { title: <>Pay levels</>, body: <p>low</p> };
const frame = () =>
	render(() => (
		<StackedChartFrame title="Cash Flow" lower={lower} split={{}} panelControls>
			<p>up</p>
		</StackedChartFrame>
	));
const card = (root: HTMLElement, p: string) => root.querySelector(`[data-stacked-card="${p}"]`);
const body = (root: HTMLElement, p: string) => root.querySelector(`[data-stacked-body="${p}"]`);
const click = (root: HTMLElement, attr: string, p: string) =>
	fireEvent.click(root.querySelector(`[${attr}="${p}"]`) as HTMLElement);

describe("StackedChartFrame panel controls", () => {
	it("gives each card its own buttons and no shared full-screen button", () => {
		const { container } = frame();
		expect(container.querySelectorAll("[data-stacked-panel-full]").length).toBe(2);
		expect(container.querySelectorAll("[data-stacked-panel-min]").length).toBe(2);
	});

	it("full screen shows that card alone, and exits back to both", () => {
		const { container } = frame();
		click(container, "data-stacked-panel-full", "lower");
		expect(card(container, "upper")).toBeNull();
		expect(body(container, "lower")?.textContent).toBe("low");
		click(container, "data-stacked-panel-full", "lower");
		expect(body(container, "upper")?.textContent).toBe("up");
	});

	it("minimize keeps the card's header and drops its body", () => {
		const { container, getByText } = frame();
		click(container, "data-stacked-panel-min", "upper");
		expect(card(container, "upper")?.hasAttribute("data-stacked-minimized")).toBe(true);
		expect(body(container, "upper")).toBeNull();
		expect(getByText("Cash Flow")).toBeTruthy();
		expect(body(container, "lower")?.textContent).toBe("low");
		click(container, "data-stacked-panel-min", "upper");
		expect(body(container, "upper")?.textContent).toBe("up");
	});

	it("without split, panelControls changes nothing", () => {
		const { container } = render(() => (
			<StackedChartFrame title="Cash Flow" lower={lower} panelControls>
				<p>up</p>
			</StackedChartFrame>
		));
		expect(container.querySelectorAll("[data-stacked-panel-full]").length).toBe(0);
	});
});
