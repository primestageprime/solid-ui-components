import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { DivisionCard, type DivisionCardProps, divisionBarOf } from "./index";

const k = (cents: number): string => `$${Math.round(cents / 100_000)}k`;

const props = (over: Partial<DivisionCardProps> = {}): DivisionCardProps => ({
	label: "Roofing",
	mark: { shape: "chevron", color: "var(--sui-series-1)" },
	enabled: true,
	focused: false,
	signedOnly: false,
	segmentWords: "from Mar 2027",
	revenueCents: 40_000_000,
	fixedCents: 0,
	perUnitCents: 11_200_000,
	format: k,
	onFocus: () => {},
	onEnabled: () => {},
	...over,
});

describe("DivisionCard", () => {
	it("draws the name, the switch, the bar gap and the cost split", () => {
		const onEnabled = vi.fn();
		const onFocus = vi.fn();
		const { container, getByLabelText } = render(() => (
			<DivisionCard {...props({ onEnabled, onFocus })} />
		));
		expect(container.textContent).toContain("Roofing");
		expect(container.textContent).toContain("Division chart bar");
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
});

describe("divisionBarOf", () => {
	it("sums the expenses and nets them against revenue", () => {
		expect(
			divisionBarOf({ revenueCents: 100, fixedCents: 30, perUnitCents: 50 }),
		).toEqual({
			revenueCents: 100,
			expenseCents: 80,
			netCents: 20,
		});
	});
});
