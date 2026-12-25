// The fields of a form that depend on each other: a field that is asked only
// for some answers, a figure that may be empty, and a range that follows.
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { FormDialog } from "./FormDialog";
import type { MoneyRange } from "./fields";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const open = () => {
  const onSubmit = vi.fn(async (_: unknown): Promise<SubmitOutcome> => ({ kind: "done" }));
  render(() => (
    <FormDialog
      open
      title="Change a rate"
      fields={{
        target: {
          kind: "choice",
          label: "Target",
          options: [
            { id: "new", label: "New" },
            { id: "old", label: "Old" },
          ],
          start: "new",
        },
        lag: { kind: "whole", label: "Days", min: 0, max: 60, optional: true },
        rate: {
          kind: "money",
          label: "Rate",
          start: 100_000,
          blank: "Enter a rate",
          when: ({ target }) => target === "new",
        },
        range: {
          kind: "moneyRange",
          label: "Range",
          start: [90_000, 130_000],
          blank: "Enter a number",
          when: ({ target }) => target === "new",
          follows: ({ rate }) => (typeof rate === "number" ? [rate / 2, rate * 2] : undefined),
        },
      }}
      action="Change"
      onClose={() => {}}
      onSubmit={(values) => {
        expectTypeOf(values.lag).toEqualTypeOf<number | null>();
        expectTypeOf(values.rate).toEqualTypeOf<number | undefined>();
        expectTypeOf(values.range).toEqualTypeOf<MoneyRange | undefined>();
        return onSubmit(values);
      }}
    />
  ));
  return onSubmit;
};
const figure = (name: string) => screen.getByRole<HTMLInputElement>("spinbutton", { name });
const send = () => screen.getByRole<HTMLButtonElement>("button", { name: "Change" });
const type = (el: HTMLInputElement, value: string) => {
  el.focus();
  fireEvent.input(el, { target: { value } });
  el.blur();
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("FormDialog's dependent fields", () => {
  it("sends null for an empty optional figure, and the range as typed cents", async () => {
    const onSubmit = open();
    fireEvent.click(send());
    await settle();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      target: "new",
      lag: null,
      rate: 100_000,
      range: [90_000, 130_000],
    });
  });

  it("the range follows the rate until one of its ends is typed", () => {
    open();
    type(figure("Rate"), "2000");
    expect([figure("Min").value, figure("Max").value]).toEqual(["$1,000.00", "$4,000.00"]);
    type(figure("Max"), "5000");
    type(figure("Rate"), "3000");
    expect([figure("Min").value, figure("Max").value]).toEqual(["$1,000.00", "$5,000.00"]);
  });

  it("holds the button with the field's own words, and marks both ends of a wrong range", () => {
    open();
    type(figure("Rate"), "");
    expect(send().disabled).toBe(true);
    expect(screen.getAllByText("Enter a rate").length).toBeGreaterThan(0);
    type(figure("Rate"), "1000");
    type(figure("Max"), "10");
    // The red frame waits until the person has left the field.
    vi.spyOn(document, "hasFocus").mockReturnValue(true);
    fireEvent.focusOut(figure("Max"), { relatedTarget: figure("Days") });
    expect(send().disabled).toBe(true);
    // Once, and under the pair.
    const words = screen.getByText("Max must be greater than min");
    expect(figure("Max").closest("[data-form-field]")?.contains(words)).toBe(true);
    expect(words.classList.contains("sui-sr-only")).toBe(false);
    expect([figure("Min"), figure("Max")].map((el) => el.getAttribute("aria-invalid"))).toEqual(["true", "true"]);
    type(figure("Max"), "");
    expect(screen.getAllByText("Enter a number").length).toBeGreaterThan(0);
  });

  it("a field that is not asked holds nothing back and answers undefined; what was typed stays", async () => {
    const onSubmit = open();
    type(figure("Rate"), "");
    fireEvent.click(screen.getByRole("radio", { name: "Old" }));
    expect(screen.queryByRole("spinbutton", { name: "Rate" })).toBeNull();
    expect(send().disabled).toBe(false);
    fireEvent.click(screen.getByRole("radio", { name: "New" }));
    expect(figure("Rate").value).toBe("");
    fireEvent.click(screen.getByRole("radio", { name: "Old" }));
    fireEvent.click(send());
    await settle();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      target: "old",
      lag: null,
      rate: undefined,
      range: undefined,
    });
  });
});
