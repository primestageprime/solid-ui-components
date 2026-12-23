import { cleanup, fireEvent, render, screen, within } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { FormDialog, type FormFix } from "./FormDialog";

const DONE: SubmitOutcome = { kind: "done" };
interface Answer {
  readonly name: string;
  readonly hours: number;
  readonly rate: number;
  readonly status: "won" | "open";
}
interface Options {
  onSubmit?: (values: Answer) => Promise<SubmitOutcome>;
  waitingFor?: string;
  fixes?: readonly FormFix[];
}

const open = (more: Options = {}) => {
  const onSubmit = vi.fn(more.onSubmit ?? (async (_: Answer): Promise<SubmitOutcome> => DONE));
  const onClose = vi.fn();
  const [shown, setShown] = createSignal(true);
  render(() => (
    <FormDialog
      open={shown()}
      title="Add a service"
      fields={{
        name: { kind: "text", label: "Name" },
        hours: { kind: "whole", label: "Hours a week", hint: "At most 80.", start: 20, min: 1, max: 80 },
        rate: { kind: "money", label: "Price", start: 10_000, min: 1 },
        status: {
          kind: "choice",
          label: "Status",
          options: [
            { id: "won", label: "Won" },
            { id: "open", label: "Open" },
          ],
          start: "won",
        },
      }}
      note={({ hours }) => `It bills ${hours ?? "—"} hours.`}
      action="Add"
      waitingFor={more.waitingFor}
      fixes={more.fixes}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  ));
  return { onSubmit, onClose, setShown };
};
const name = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name" });
const figure = (label: string) => screen.getByRole<HTMLInputElement>("spinbutton", { name: label });
const button = (label: string) => screen.getByRole<HTMLButtonElement>("button", { name: label });
const type = (el: HTMLInputElement, value: string) => {
  el.focus();
  fireEvent.input(el, { target: { value } });
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
/** The words that describe the field now. */
const says = (el: HTMLElement) =>
  document.getElementById(el.getAttribute("aria-describedby") ?? "")?.textContent;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("FormDialog", () => {
  it("opens in the first field with no error, and says the hint", () => {
    open();
    expect(document.activeElement).toBe(name());
    expect(name().getAttribute("aria-invalid")).toBe("false");
    expect(says(figure("Hours a week"))).toBe("At most 80.");
    expect(screen.getByText("It bills 20 hours.")).toBeTruthy();
    expect(within(screen.getByRole("dialog")).getAllByRole("button").at(-1)).toBe(button("Add"));
  });

  it("sends the read values once: trimmed text, integer cents, the choice's id", async () => {
    const { onSubmit } = open();
    type(name(), "  Harbor care ");
    type(figure("Price"), "19.99");
    fireEvent.click(screen.getByRole("radio", { name: "Open" }));
    fireEvent.keyDown(name(), { key: "Enter" });
    fireEvent.keyDown(name(), { key: "Enter" });
    await settle();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      name: "Harbor care",
      hours: 20,
      rate: 1999,
      status: "open",
    });
    expect(button("Working…").disabled).toBe(true);
  });

  it("shows every error after a press, in the first wrong field, and sends nothing", () => {
    const { onSubmit } = open();
    type(figure("Hours a week"), "95");
    expect(says(figure("Hours a week"))).toBe("At most 80.");
    fireEvent.click(button("Add"));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(says(name())).toBe("Fill this in.");
    expect(says(figure("Hours a week"))).toBe("Type 80 or less.");
    expect(document.activeElement).toBe(name());
    expect(screen.getByText("It bills — hours.")).toBeTruthy();
    type(name(), "Harbor");
    expect(name().getAttribute("aria-invalid")).toBe("false");
  });

  it("shows an error when the person leaves the field, and not when the window does", () => {
    open();
    const focus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    fireEvent.focusOut(name());
    expect(name().getAttribute("aria-invalid")).toBe("false");
    focus.mockReturnValue(true);
    fireEvent.focusOut(name(), { relatedTarget: figure("Price") });
    expect(says(name())).toBe("Fill this in.");
    expect(figure("Price").getAttribute("aria-invalid")).toBe("false");
  });

  it("keeps what was typed after a refusal", async () => {
    open({ onSubmit: async () => ({ kind: "refused", reason: "That name is taken." }) });
    type(name(), "Harbor");
    fireEvent.click(button("Add"));
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("That name is taken.");
    expect(name().value).toBe("Harbor");
    expect(button("Add").disabled).toBe(false);
  });

  it("does not close while it runs, and starts clean on the next open", async () => {
    let answer = (_: SubmitOutcome) => {};
    const { onClose, setShown } = open({
      onSubmit: () => new Promise((resolve) => { answer = resolve; }),
    });
    type(name(), "Harbor");
    fireEvent.click(button("Add"));
    fireEvent.click(button("Close modal"));
    expect(button("Cancel").disabled).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
    answer(DONE);
    await settle();
    setShown(false);
    setShown(true);
    expect(name().value).toBe("");
    fireEvent.click(button("Cancel"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("says why it waits, and offers the ways to end it", () => {
    const onPress = vi.fn();
    const { onSubmit } = open({
      waitingFor: "No starting balance yet.",
      fixes: [{ label: "Import your books", onPress }],
    });
    type(name(), "Harbor");
    fireEvent.keyDown(name(), { key: "Enter" });
    expect(button("Add").disabled).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("No starting balance yet.");
    fireEvent.click(button("Import your books"));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("infers the answer's type from fields written inline", () => {
    void (() => (
      <FormDialog
        open
        title=""
        action=""
        onClose={() => {}}
        fields={{
          cost: { kind: "money", label: "Cost" },
          way: { kind: "pick", label: "Way", options: [{ id: "buy", label: "Buy" }, { id: "rent", label: "Rent" }] },
        }}
        onSubmit={async (values) => {
          expectTypeOf(values).toEqualTypeOf<{ readonly cost: number; readonly way: "buy" | "rent" }>();
          // @ts-expect-error There is no such question.
          void values.price;
          return DONE;
        }}
      />
    ));
    void (() => (
      <FormDialog
        open
        title=""
        action=""
        onClose={() => {}}
        // @ts-expect-error A choice starts on one of its own answers.
        fields={{ way: { kind: "choice", label: "Way", options: [{ id: "buy", label: "Buy" }], start: "lease" } }}
        onSubmit={async () => DONE}
      />
    ));
  });
});
