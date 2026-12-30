import { ownedRef } from "../../internal/solid-compat";
// ============================================
// MutationDial `nameEditor` and the dial-name inputs (Peter, 2026-12-02): a
// rename takes the name's place in the name row, at the name's size, and the
// head count under it never moves or hides.
// ============================================
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DialNameInput, StrongDialNameInput } from "../Inputs";
import { MutationDial, type MutationDialProps } from "./dial";
import { DEFAULT_LABELS } from "./labels";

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

describe("MutationDial nameEditor", () => {
	it("puts the editor in the name row, in place of the name", () => {
		const { container, getByLabelText, getByTestId } = render(() => (
			<MutationDial
				{...base}
				subheader={<span data-testid="heads">3</span>}
				nameEditor={
					<DialNameInput aria-label="Rename Field tech" value="Field tech" />
				}
			/>
		));
		const row = container.querySelector("[data-strip-name-row]");
		const field = getByLabelText("Rename Field tech");
		expect(row?.contains(field)).toBe(true);
		expect(container.querySelector("[data-dial-name]")).toBeNull();
		// The head count stays in its own row.
		expect(getByTestId("heads").textContent).toBe("3");
		expect(row?.contains(getByTestId("heads"))).toBe(false);
	});

	it("shows the name when the editor is null", () => {
		const { container } = render(() => (
			<MutationDial {...base} nameEditor={null} />
		));
		expect(container.querySelector("[data-dial-name]")?.textContent).toBe(
			"Field tech",
		);
	});
});

describe("DialNameInput", () => {
	it("takes focus with its text selected", () => {
		const { getByLabelText } = render(() => (
			<DialNameInput aria-label="Rename" value="Field tech" />
		));
		const field = getByLabelText("Rename") as HTMLInputElement;
		expect(document.activeElement).toBe(field);
		expect(field.selectionStart).toBe(0);
		expect(field.selectionEnd).toBe("Field tech".length);
		expect(field.readOnly).toBe(false);
	});

	it("carries the dial-name look, at weight 700 for a group", () => {
		const role = render(() => <DialNameInput aria-label="Role" value="a" />);
		const group = render(() => (
			<StrongDialNameInput aria-label="Group" value="b" />
		));
		const r = role.getByLabelText("Role");
		const g = group.getByLabelText("Group");
		expect(r.classList.contains("themed-input--dial-name")).toBe(true);
		expect(r.classList.contains("themed-input--strong")).toBe(false);
		expect(g.classList.contains("themed-input--dial-name")).toBe(true);
		expect(g.classList.contains("themed-input--strong")).toBe(true);
	});

	it("hands the field to the consumer's ref", () => {
		let got: HTMLInputElement | undefined;
		render(() => (
			<DialNameInput
				aria-label="Rename"
				value="x"
				ref={ownedRef((el: HTMLInputElement) => {
					got = el;
				})}
			/>
		));
		expect(got?.tagName).toBe("INPUT");
	});
});
