// What a number field takes from the keyboard, a paste and the wheel
// (`typingRules.ts`), on the field and on every curried variant.
import { fireEvent, render } from "@solidjs/testing-library";
import type { Component } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { AmountInputByScale, CurrencyInputByScale } from "../CurrencyInput";
import { DigitsInput } from "../Inputs/DigitsInput";
import { ThemedNumberInput, type ThemedNumberInputProps } from "./ThemedNumberInput";
import {
  DecimalNumberInput,
  SignedWholeNumberInput,
  WholeNumberInput,
} from "./variants";

let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const FIELDS: readonly (readonly [string, Component<ThemedNumberInputProps>])[] = [
  ["ThemedNumberInput", ThemedNumberInput],
  ["WholeNumberInput", WholeNumberInput],
  ["SignedWholeNumberInput", SignedWholeNumberInput],
  ["DecimalNumberInput", DecimalNumberInput],
  ["CurrencyInputByScale", CurrencyInputByScale],
  ["AmountInputByScale", AmountInputByScale],
];

const inputIn = (container: HTMLElement): HTMLInputElement =>
  // Not kobalte's hidden form input, which comes first.
  container.querySelector<HTMLInputElement>(".sui-number-input__input, .themed-input")!;

const mount = (
  Field: Component<ThemedNumberInputProps>,
  extra: Partial<ThemedNumberInputProps> = {},
) => {
  const [value, setValue] = createSignal<number | undefined>(42);
  const { container } = render(() => (
    <Field name="v" value={value} onChange={setValue} {...extra} />
  ));
  return { input: inputIn(container), value };
};

/** True when the field lets the edit through. */
const takes = (input: HTMLInputElement, text: string, paste = false): boolean => {
  const event = new InputEvent("beforeinput", {
    data: paste ? null : text,
    inputType: paste ? "insertFromPaste" : "insertText",
    bubbles: true,
    cancelable: true,
  });
  if (paste)
    Object.defineProperty(event, "dataTransfer", {
      value: { getData: (type: string) => (type === "text/plain" ? text : "") },
    });
  return input.dispatchEvent(event);
};

describe.each(FIELDS)("%s", (_name, Field) => {
  it("refuses a typed or pasted letter and takes digits and deletions", () => {
    const { input } = mount(Field);
    expect([takes(input, "e"), takes(input, "x"), takes(input, "3e2", true)]).toEqual([false, false, false]);
    expect([takes(input, "7"), takes(input, "1,200", true)]).toEqual([true, true]);
    expect(
      input.dispatchEvent(new InputEvent("beforeinput", { inputType: "deleteContentBackward", cancelable: true })),
    ).toBe(true);
  });

  it.each([{}, { min: 0, max: 100 }])("moves only the caret on Home and End, with bounds %o", (bounds) => {
    const { input, value } = mount(Field, bounds);
    for (const key of ["End", "Home"]) {
      // Not default-prevented: the browser moves the caret.
      expect(fireEvent.keyDown(input, { key })).toBe(true);
      expect(value()).toBe(42);
    }
  });

  it("commits the typed text on Enter, before a form reads the value", () => {
    const { input, value } = mount(Field);
    let atEnter: number | undefined;
    const form = (event: KeyboardEvent): void => {
      if (event.key === "Enter") atEnter = value();
    };
    document.addEventListener("keydown", form);
    input.focus();
    input.value = "57";
    input.dispatchEvent(new InputEvent("input", { data: "7", inputType: "insertText", bubbles: true }));
    fireEvent.keyDown(input, { key: "Enter" });
    document.removeEventListener("keydown", form);
    expect(atEnter).toBe(57);
  });

  it("keeps the value on a wheel tick and lets the page scroll", () => {
    const { input, value } = mount(Field);
    input.focus();
    const tick = new WheelEvent("wheel", { deltaY: -100, bubbles: true, cancelable: true });
    input.dispatchEvent(tick);
    expect(value()).toBe(42);
    expect(tick.defaultPrevented).toBe(false);
  });
});

describe("what each field takes", () => {
  it.each([
    ["ThemedNumberInput", ThemedNumberInput, "-.$%"],
    ["WholeNumberInput", WholeNumberInput, ""],
    ["SignedWholeNumberInput", SignedWholeNumberInput, "-"],
    ["DecimalNumberInput", DecimalNumberInput, "."],
    ["CurrencyInputByScale", CurrencyInputByScale, "-.$%"],
    ["AmountInputByScale", AmountInputByScale, ".$"],
  ] as const)("%s", (_name, Field, marks) => {
    const { input } = mount(Field as Component<ThemedNumberInputProps>);
    expect([..."-.$%"].filter((mark) => takes(input, mark)).join("")).toBe(marks);
  });
});

describe("DigitsInput", () => {
  const draw = (accepts: boolean) => {
    const [text, setText] = createSignal("40");
    const typed: string[] = [];
    const { container } = render(() => (
      <DigitsInput
        label="Cost share %"
        text={text()}
        onText={(next) => {
          typed.push(next);
          if (accepts) setText(next);
        }}
      />
    ));
    return { input: inputIn(container), typed };
  };
  it("takes digits only and answers on Enter", () => {
    const { input, typed } = draw(true);
    expect([takes(input, "e"), takes(input, "."), takes(input, "5")]).toEqual([false, false, true]);
    input.value = "55";
    fireEvent.keyDown(input, { key: "Enter" });
    expect(typed).toEqual(["55"]);
    expect(input.value).toBe("55");
  });
  it("answers an emptied field with an empty text", () => {
    const { input, typed } = draw(true);
    fireEvent.change(input, { target: { value: "" } });
    expect(typed).toEqual([""]);
    expect(input.value).toBe("");
  });
  it("goes back to the figure that holds when the page refuses the answer", () => {
    const { input } = draw(false);
    fireEvent.change(input, { target: { value: "900" } });
    expect(input.value).toBe("40");
  });
});
