// YAxisLockDialog — seeded from the lock at open, per-field errors after a
// Confirm, and only a valid lock is lifted.
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import type { YAxisDomain } from "../../hooks/createYAxisStrategy";
import {
  YAxisLockDialog,
  YAxisLockDialogNumber,
  createRangeDialog,
} from "./index";

/** The visible inputs, Max first (the dialog's order). */
const field = (name: "y-max" | "y-min") =>
  document.querySelectorAll<HTMLInputElement>(".sui-number-input__input")[
    name === "y-max" ? 0 : 1
  ];

const confirmButton = () => screen.getByRole("button", { name: "Lock" });

const mount = (lock: YAxisDomain | null) => {
  const onLock = vi.fn();
  const [open, setOpen] = createSignal(false);
  render(() => (
    <YAxisLockDialog open={open()} lock={lock} onLock={onLock} onClose={() => setOpen(false)} />
  ));
  return { onLock, setOpen };
};

const type = (input: HTMLInputElement, text: string) => {
  fireEvent.input(input, { target: { value: text } });
  fireEvent.blur(input);
};

describe("YAxisLockDialog", () => {
  it("opens already holding the lock — the draft is seeded before the fields mount", () => {
    const { setOpen } = mount([80_000, 130_000]);
    setOpen(true);
    expect(field("y-max").value).toMatch(/130,000/);
    expect(field("y-min").value).toMatch(/80,000/);
  });

  it("lifts the seeded lock unchanged on Confirm", () => {
    const { onLock, setOpen } = mount([80_000, 130_000]);
    setOpen(true);
    fireEvent.click(confirmButton());
    expect(onLock).toHaveBeenCalledWith([80_000, 130_000]);
  });

  it("puts 'Max must be greater than min' on Max and lifts nothing", () => {
    const { onLock, setOpen } = mount([80_000, 130_000]);
    setOpen(true);
    type(field("y-max"), "50000");
    fireEvent.click(confirmButton());
    expect(onLock).not.toHaveBeenCalled();
    expect(screen.getByText("Max must be greater than min")).toBeTruthy();
    expect(screen.queryByText("Enter a number")).toBeNull();
  });

  it("with no lock, both fields are empty and both say 'Enter a number' after Confirm", () => {
    const { onLock, setOpen } = mount(null);
    setOpen(true);
    expect(screen.queryByText("Enter a number")).toBeNull();
    fireEvent.click(confirmButton());
    expect(onLock).not.toHaveBeenCalled();
    expect(screen.getAllByText("Enter a number")).toHaveLength(2);
  });
});

describe("YAxisLockDialogNumber — a count axis", () => {
  it("edits plain numbers: seeded, no currency symbol, and the same validation", () => {
    const onLock = vi.fn();
    const [open, setOpen] = createSignal(false);
    render(() => (
      <YAxisLockDialogNumber
        open={open()}
        lock={[10, 40]}
        onLock={onLock}
        onClose={() => setOpen(false)}
      />
    ));
    setOpen(true);
    expect(field("y-max").value).toBe("40");
    expect(field("y-min").value).toBe("10");
    expect(document.querySelector(".sui-currency-input")).toBeNull();
    type(field("y-min"), "50");
    fireEvent.click(confirmButton());
    expect(onLock).not.toHaveBeenCalled();
    expect(screen.getByText("Max must be greater than min")).toBeTruthy();
    type(field("y-min"), "5");
    fireEvent.click(confirmButton());
    expect(onLock).toHaveBeenCalledWith([5, 40]);
  });
});

describe("createRangeDialog — the lock editor under its general name", () => {
  it("renders with the caller's words and lifts a valid range", () => {
    const RangeDialog = createRangeDialog({
      field: "number",
      labels: {
        title: "Dial range",
        description: "Where the dial starts and stops.",
        confirm: "Set",
        max: "Max hours",
        min: "Min hours",
        notANumber: "Enter a number",
        notAboveMin: "Max must be greater than min",
      },
    });
    const onLock = vi.fn();
    render(() => (
      <RangeDialog open lock={[0, 24]} onLock={onLock} onClose={() => {}} />
    ));
    expect(screen.getByText("Dial range")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Set" }));
    expect(onLock).toHaveBeenCalledWith([0, 24]);
  });
});
