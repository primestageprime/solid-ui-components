// HEADS FIELD = ITS FRAME (owner, 2026-12-03; the approved payroll prototype):
// the head-count field hugs its digits.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { HeadCountInput } from "../CurrencyInput";
import { headcountWidth } from "./ThemedNumberInput";

describe("HeadCountInput width", () => {
	it("is 22px for one digit and 29px for two: 7.2px a digit, rounded up, and a 14px frame", () => {
		expect(headcountWidth(1)).toBe(22);
		expect(headcountWidth(2)).toBe(29);
		expect(headcountWidth(0)).toBe(22);
	});

	it("sets the field's width from the value it shows", () => {
		const { container } = render(() => (
			<HeadCountInput name="heads" aria-label="Heads" value={() => 12} onChange={() => {}} />
		));
		const group = container.querySelector<HTMLElement>(".sui-number-input--headcount .sui-number-input__group");
		expect(group?.style.width).toBe("29px");
	});
});
