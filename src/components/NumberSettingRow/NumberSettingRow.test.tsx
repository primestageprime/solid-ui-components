import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { Modal } from "../Modal";
import { NumberSettingRow, type NumberSettingRowProps } from "./NumberSettingRow";

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const field = () => {
  const inputs = [...document.querySelectorAll<HTMLInputElement>(".sui-number-input__input")];
  return inputs[0];
};
const root = () => document.querySelector<HTMLElement>(".sui-number-input");
const status = () => screen.getByRole("status").textContent;
/** The words that show: the state that is out is `inert`. */
const line = () =>
  [...document.querySelectorAll<HTMLElement>(".sui-swap > div")].find(
    (el) => !(el as HTMLElement & { inert?: boolean }).inert,
  )?.textContent;
const type = (text: string) => {
  field().focus();
  fireEvent.input(field(), { target: { value: text } });
};
const enter = () => fireEvent.keyDown(field(), { key: "Enter" });

const draw = (more: Partial<NumberSettingRowProps> = {}) => {
  const [value, setValue] = createSignal(more.value ?? 6);
  const onSave = vi.fn(
    more.onSave ??
      (async (next: number): Promise<SubmitOutcome> => {
        setValue(next);
        return { kind: "done" };
      }),
  );
  render(() => (
    <NumberSettingRow
      label="Runway floor"
      hint="Purchases wait for it."
      min={1}
      max={60}
      {...more}
      value={value()}
      onSave={onSave}
    />
  ));
  return { onSave, setValue };
};

// jsdom says that the page has no focus, and the row then ignores a blur.
beforeEach(() => void vi.spyOn(document, "hasFocus").mockReturnValue(true));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("NumberSettingRow", () => {
  it("saves on Enter, says no result, and does not send the same number again", async () => {
    const { onSave } = draw();
    type("12");
    enter();
    await settle();
    expect(onSave.mock.calls).toEqual([[12]]);
    expect(status()).toBe("");
    expect(document.activeElement).toBe(field());
    enter();
    field().blur();
    await settle();
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("saves when the person leaves the field, and not when nothing changed", async () => {
    const { onSave } = draw();
    field().focus();
    field().blur();
    expect(onSave).not.toHaveBeenCalled();
    type("7");
    field().blur();
    await settle();
    expect(onSave.mock.calls).toEqual([[7]]);
  });

  it.each([
    ["0", "Type 1 or more."],
    ["61", "Type 60 or less."],
    ["2.5", "Type a whole number."],
    ["", "Type a number."],
  ])("never sends %j, and says why", async (text, words) => {
    const { onSave } = draw();
    type(text);
    expect(line()).toBe("Purchases wait for it.");
    enter();
    await settle();
    expect(onSave).not.toHaveBeenCalled();
    expect(line()).toBe(words);
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(field().value).toBe(text);
  });

  it("says that a slow save runs, in room that it holds", async () => {
    const answers: ((outcome: SubmitOutcome) => void)[] = [];
    draw({ onSave: () => new Promise((resolve) => answers.push(resolve)) });
    expect(document.querySelector(".sui-reserved-width__widest")?.textContent).toBe("Saving…");
    type("12");
    enter();
    expect(status()).toBe("Saving…");
    answers[0]({ kind: "done" });
    await settle();
    expect(status()).toBe("");
    expect(field().value).toBe("12");
  });

  it("saves `blank` for a blank field", async () => {
    const goal = draw({ min: 0, blank: 0 });
    type("");
    enter();
    await settle();
    expect(goal.onSave.mock.calls).toEqual([[0]]);
  });

  it("keeps a refused number, and sends it again on Enter but not on leaving", async () => {
    const { onSave } = draw({
      onSave: async () => ({ kind: "refused", reason: "Only an owner can." }),
    });
    type("44");
    enter();
    await settle();
    expect(line()).toBe("Only an owner can.");
    expect(field().value).toBe("44");
    field().blur();
    await settle();
    expect(onSave).toHaveBeenCalledTimes(1);
    field().focus();
    enter();
    await settle();
    expect(onSave).toHaveBeenCalledTimes(2);
    type("45");
    expect(line()).toBe("Purchases wait for it.");
  });

  it("puts the saved number back on Escape, and only the next Escape closes the dialog", () => {
    const onClose = vi.fn();
    const onSave = vi.fn();
    render(() => (
      <Modal open onClose={onClose} title="Settings">
        <NumberSettingRow label="Floor" value={6} onSave={onSave} />
      </Modal>
    ));
    const pressEscape = () => fireEvent.keyDown(field(), { key: "Escape" });
    type("99");
    pressEscape();
    expect(field().value).toBe("6");
    expect(document.activeElement).toBe(field());
    expect(onClose).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("follows the number on file, but not over what a person types", () => {
    const { setValue } = draw();
    setValue(9);
    expect(field().value).toBe("9");
    type("12");
    setValue(10);
    expect(field().value).toBe("12");
  });

  it("is as wide as its largest number, and typing changes no width", () => {
    draw({ max: 60 });
    const short = root()?.style.maxWidth;
    type("999999");
    expect(root()?.style.maxWidth).toBe(short);
    cleanup();
    draw({ max: 65_535 });
    expect(root()?.style.maxWidth).not.toBe(short);
  });
});
