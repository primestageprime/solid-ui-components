// ============================================
// MutationDial — the parts the approved payroll prototype adds (owner,
// 2026-12-02): the details footer, the separate big figure, the slot beside
// the count, the whole-column toggle and the fill.
// ============================================
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { MutationDial, type MutationDialProps } from "./dial";
import { DEFAULT_LABELS } from "./labels";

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
	onMeasure: () => {},
	onMove: () => {},
	onCommit: () => {},
};

describe("MutationDial onDetails", () => {
	it("makes the footer Reset | Details, and Details reports the press", () => {
		const onDetails = vi.fn();
		render(() => (
			<MutationDial
				{...base}
				onReset={() => {}}
				onRemove={() => {}}
				onDetails={onDetails}
			/>
		));
		expect(
			screen.getByRole("button", { name: "Reset Field tech" }),
		).toBeTruthy();
		expect(
			screen.queryByRole("button", { name: /Remove Field tech/ }),
		).toBeNull();
		fireEvent.click(
			screen.getByRole("button", { name: "Details for Field tech" }),
		);
		expect(onDetails).toHaveBeenCalledOnce();
	});

	it("leaves the footer as it was without it", () => {
		render(() => (
			<MutationDial {...base} onReset={() => {}} onRemove={() => {}} />
		));
		expect(
			screen.queryByRole("button", { name: "Details for Field tech" }),
		).toBeNull();
		expect(
			screen.getByRole("button", { name: /Remove Field tech/ }),
		).toBeTruthy();
	});
});
