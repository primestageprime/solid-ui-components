import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { DivisionCard, type DivisionCardProps } from "./index";

const k = (cents: number): string => `$${Math.round(cents / 100_000)}k`;

const props = (over: Partial<DivisionCardProps> = {}): DivisionCardProps => ({
	label: "Roofing",
	mark: { shape: "chevron", color: "var(--sui-series-1)" },
	enabled: true,
	focused: false,
	signedOnly: false,
	segmentWords: "from Mar 2027",
	revenueCents: 40_000_000,
	expenseCents: 11_200_000,
	netCents: 28_800_000,
	fixedCents: 0,
	perUnitCents: 11_200_000,
	format: k,
	onFocus: () => {},
	onEnabled: () => {},
	...over,
});

describe("DivisionCard", () => {
	it("draws the name, the switch, the profit bar and the cost split", () => {
		const onEnabled = vi.fn();
		const onFocus = vi.fn();
		const { container, getByLabelText } = render(() => (
			<DivisionCard {...props({ onEnabled, onFocus })} />
		));
		expect(container.textContent).toContain("Roofing");
		expect(container.querySelector("svg[role=img]")?.getAttribute("aria-label")).toBe(
			"Roofing: revenue $400k, expenses $112k, profit $288k",
		);
		expect(container.textContent).toContain("Fixed $0k · Per unit $112k");
		fireEvent.click(getByLabelText("Enabled"));
		expect(onEnabled).toHaveBeenCalledWith(false);
		expect(onFocus).not.toHaveBeenCalled();
	});

	it("says signed work only, with no switch, for a division with no projected jobs", () => {
		const { container, queryByLabelText } = render(() => (
			<DivisionCard {...props({ signedOnly: true })} />
		));
		expect(container.textContent).toContain("Signed work only");
		expect(queryByLabelText("Enabled")).toBeNull();
	});

	it("off, the name keeps its type and the mark stays solid", () => {
		const { container } = render(() => <DivisionCard {...props({ enabled: false })} />);
		const name = container.querySelector("[data-name]");
		expect(name?.className).toContain("sui-text-tone--muted");
		expect(name?.className.replace(" sui-text-tone--muted", "")).toBe(
			render(() => <DivisionCard {...props()} />).container.querySelector("[data-name]")?.className,
		);
		expect(container.querySelector(".sui-scenario-glyph [fill='none']")).toBeNull();
	});
});
