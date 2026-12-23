import { fireEvent, render } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import {
	ContractTypeCard,
	type ContractTypeRanges,
	contractDialPriorOf,
	NewContractTypeCard,
	RemovedContractTypesCard,
} from "./index";

// Kobalte's Slider measures its track through ResizeObserver; jsdom lacks it.
let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const ranges: ContractTypeRanges = {
	amountMaxCents: 5_000_000,
	amountStepCents: 10_000,
	daysMax: 60,
};

const card = (
	over: Partial<Parameters<typeof ContractTypeCard>[0]> = {},
	details = true,
) => {
	const base = {
		onName: vi.fn(),
		onAmount: vi.fn(),
		onDays: vi.fn(),
		onCostPct: vi.fn(),
		onReset: vi.fn(),
		onRemove: vi.fn(),
	};
	// Solid's prop spread skips an undefined value, so a card without Details
	// leaves the key out.
	const calls = details ? { ...base, onDetails: vi.fn() } : { ...base, onDetails: undefined };
	const handlers = details ? calls : base;
	const r = render(() => (
		<ContractTypeCard
			id="roof"
			name="Roofing"
			amountCents={1_250_000}
			savedAmountCents={1_000_000}
			days={12}
			savedDays={12}
			ranges={ranges}
			costPct={60}
			savedCostPct={60}
			touched={false}
			{...handlers}
			{...over}
		/>
	));
	return { ...r, calls };
};

describe("ContractTypeCard", () => {
	it("draws the name, three dials and the reset, remove and Details controls", () => {
		const { container, getByLabelText, getByText, calls } = card();
		expect((container.querySelector("input") as HTMLInputElement).value).toBe(
			"Roofing",
		);
		expect(container.textContent).toContain("Avg amount");
		expect(container.textContent).toContain("Avg duration");
		expect(container.textContent).toContain("Cost share");
		expect(
			(getByLabelText("Reset Roofing") as HTMLButtonElement).disabled,
		).toBe(true);
		fireEvent.click(getByLabelText("Remove Roofing"));
		expect(calls.onRemove).toHaveBeenCalled();
		fireEvent.click(getByText("Details"));
		expect(calls.onDetails).toHaveBeenCalled();
	});

	it("calls onName with the typed name, and Reset is live when touched", () => {
		const { container, getByLabelText, calls } = card({ touched: true });
		const input = container.querySelector("input") as HTMLInputElement;
		input.value = "Roofs";
		fireEvent.change(input);
		expect(calls.onName).toHaveBeenCalledWith("Roofs");
		fireEvent.click(getByLabelText("Reset Roofing"));
		expect(calls.onReset).toHaveBeenCalled();
	});

	it("draws the warning and the notes when given, and no Details without onDetails", () => {
		const { container, queryByText } = card({
			warning: {
				title: "Two lines",
				description: "Roofing has a second line.",
			},
			notes: ["Forecast defaults: 30/70 split"],
		}, false);
		expect(container.textContent).toContain("Two lines");
		expect(container.textContent).toContain("Forecast defaults: 30/70 split");
		expect(queryByText("Details")).toBeNull();
	});
});

describe("NewContractTypeCard", () => {
	it("draws two dials, no cost dial, and adds on the button and on Enter", () => {
		const onAdd = vi.fn();
		const onName = vi.fn();
		const { container, getByText } = render(() => (
			<NewContractTypeCard
				name=""
				amountCents={0}
				days={0}
				ranges={ranges}
				onName={onName}
				onAmount={() => {}}
				onDays={() => {}}
				onAdd={onAdd}
			/>
		));
		expect(container.textContent).toContain("+ New type");
		expect(container.textContent).not.toContain("Cost share");
		fireEvent.click(getByText("New contract type"));
		const input = container.querySelector("input") as HTMLInputElement;
		fireEvent.input(input, { target: { value: "Exterior" } });
		expect(onName).toHaveBeenCalledWith("Exterior");
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onAdd).toHaveBeenCalledTimes(2);
	});
});

describe("contractDialPriorOf", () => {
	it("takes the saved figure, else none when fresh, else the dial's own", () => {
		expect(contractDialPriorOf(5, 9, false)).toBe(5);
		expect(contractDialPriorOf(null, 9, true)).toBeNull();
		expect(contractDialPriorOf(null, 9, false)).toBe(9);
	});
});

describe("ContractTypeCard's notes", () => {
	it("gives each note a line of its own", () => {
		const { getByText } = card({ notes: ["Forecast defaults: split 30/70", "This line adds nothing."] });
		expect(getByText("Forecast defaults: split 30/70")).not.toBe(getByText("This line adds nothing."));
	});
});

describe("RemovedContractTypesCard", () => {
	it("offers each removed type back by its id", () => {
		const onPutBack = vi.fn();
		const { getByText } = render(() => (
			<RemovedContractTypesCard types={[{ id: "deck", name: "Decks" }]} onPutBack={onPutBack} />
		));
		fireEvent.click(getByText("Put back Decks"));
		expect(onPutBack).toHaveBeenCalledWith("deck");
	});
});
