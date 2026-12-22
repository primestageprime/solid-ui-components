import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { SmallModal } from "../Modal";
import { ChangesToolbar } from "./MutationToolbar";

const base = { title: "Changes", changes: [], selected: null, onSelect: () => {} } as const;
const pressA = () => fireEvent.keyDown(document.body, { key: "a" });

describe("ChangesToolbar", () => {
  it("A presses Add, and the label shows the key", () => {
    const onAdd = vi.fn();
    render(() => <ChangesToolbar {...base} onAdd={onAdd} />);
    pressA();
    expect(onAdd).toHaveBeenCalledTimes(1);
    const add = screen.getByRole("button", { name: "Add" });
    expect(add.getAttribute("aria-keyshortcuts")).toBe("A");
    expect(add.querySelector(".sui-hotkey-btn__key")?.textContent).toBe("A");
  });

  it("A does nothing while Add is off", () => {
    const onAdd = vi.fn();
    render(() => <ChangesToolbar {...base} onAdd={onAdd} addDisabled addLabel="Add segment" />);
    pressA();
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Add segment" }).disabled).toBe(true);
  });

  it("A does nothing while a dialog is open", () => {
    const onAdd = vi.fn();
    render(() => (
      <>
        <ChangesToolbar {...base} onAdd={onAdd} />
        <SmallModal open onClose={() => {}} title="Add a service" />
      </>
    ));
    pressA();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("Reset keeps its place while it is off, and takes the screen's words", () => {
    const onReset = vi.fn();
    render(() => (
      <ChangesToolbar {...base} onReset={onReset} resetDisabled resetLabel="Reset Hourly changes" />
    ));
    const reset = screen.getByRole<HTMLButtonElement>("button", { name: "Reset Hourly changes" });
    expect(reset.disabled).toBe(true);
    fireEvent.click(reset);
    expect(onReset).not.toHaveBeenCalled();
  });
});
