import { fireEvent, render } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { AssetCard, AssetDetails, assetQuantityDiffOf, assetQuantityTopOf } from "./index";

// Kobalte's Slider measures its track through ResizeObserver; jsdom lacks it.
let sizer: FakeSizer;
beforeAll(() => {
	sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const usd = (cents: number): string => `$${Math.round(cents / 100).toLocaleString("en-US")}`;

describe("AssetCard", () => {
	it("draws the title, the month, the switch and the total", () => {
		const onInUse = vi.fn();
		const { container, getByLabelText } = render(() => (
			<AssetCard
				title="1. Excavator"
				name="Excavator"
				inUse
				monthLabel="Mar 2027"
				quantity={4}
				prior={2}
				priceCents={1_200_000}
				format={usd}
				onInUse={onInUse}
				onQuantity={() => {}}
			/>
		));
		expect(container.textContent).toContain("1. Excavator");
		expect(container.textContent).toContain("Quantity, Mar 2027");
		expect(container.textContent).toContain("4 · $48,000");
		fireEvent.click(getByLabelText("Use Excavator"));
		expect(onInUse).toHaveBeenCalledWith(false);
	});
});

describe("AssetDetails", () => {
	it("draws the fields and states each edit in cents or whole units", () => {
		const onTerm = vi.fn();
		const onRemove = vi.fn();
		const { container, getByLabelText } = render(() => (
			<AssetDetails
				id="exc"
				name="Excavator"
				vendor="CAT"
				inUse
				monthLabel="Mar 2027"
				priceCents={1_200_000}
				quantity={4}
				totalCents={4_800_000}
				format={usd}
				usedByOptions={[{ value: "roof", label: "Roofing" }]}
				usedBy={["roof"]}
				acquisitions={[{ value: "buy", label: "Buy" }, { value: "loan", label: "Loan" }]}
				acquisition="loan"
				terms={[{ id: "deposit", label: "Deposit", kind: "money", value: 50_000 }]}
				onName={() => {}}
				onVendor={() => {}}
				onInUse={() => {}}
				onPrice={() => {}}
				onQuantity={() => {}}
				onUsedBy={() => {}}
				onAcquisition={() => {}}
				onTerm={onTerm}
				onRemove={onRemove}
			/>
		));
		expect(container.textContent).toContain("From Mar 2027");
		expect(container.textContent).toContain("$48,000");
		expect(container.textContent).toContain("Deposit");
		fireEvent.click(getByLabelText("Remove Excavator"));
		expect(onRemove).toHaveBeenCalled();
	});

	it("says paid in full when the way has no terms", () => {
		const { container } = render(() => (
			<AssetDetails
				id="exc" name="Excavator" vendor="" inUse={false} monthLabel="Mar 2027"
				priceCents={0} quantity={0} totalCents={null} format={usd}
				usedByOptions={[]} usedBy={[]} acquisitions={[{ value: "buy", label: "Buy" }]}
				acquisition="buy" terms={[]}
				onName={() => {}} onVendor={() => {}} onInUse={() => {}} onPrice={() => {}}
				onQuantity={() => {}} onUsedBy={() => {}} onAcquisition={() => {}} onTerm={() => {}} onRemove={() => {}}
			/>
		));
		expect(container.textContent).toContain("Paid in full when it lands.");
		expect(container.textContent).toContain("—");
	});
});

describe("asset quantity helpers", () => {
	it("tops the dial in steps of 5, never below 10", () => {
		expect(assetQuantityTopOf(0)).toBe(10);
		expect(assetQuantityTopOf(12)).toBe(15);
	});
	it("words the change, with a percent against a prior", () => {
		expect(assetQuantityDiffOf(2, 2)).toBeNull();
		expect(assetQuantityDiffOf(0, 3)).toBe("+3");
		expect(assetQuantityDiffOf(3, 2)).toBe("−1\n(33%)");
	});
});
