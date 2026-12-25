import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { UndoRedoControl } from "./UndoRedoControl";

const mount = (canUndo: boolean, canRedo: boolean) => {
  const onUndo = vi.fn();
  const onRedo = vi.fn();
  const view = render(() => (
    <UndoRedoControl canUndo={canUndo} canRedo={canRedo} onUndo={onUndo} onRedo={onRedo} />
  ));
  const button = (name: RegExp) => view.getByRole("button", { name }) as HTMLButtonElement;
  return { ...view, onUndo, onRedo, button };
};

describe("UndoRedoControl", () => {
  it("draws an undo and a redo button, named with their keys", () => {
    const { button } = mount(true, true);
    expect(button(/^Undo/).getAttribute("aria-label")).toBe("Undo (Ctrl+Z)");
    expect(button(/^Redo/).getAttribute("aria-label")).toBe("Redo (Ctrl+Shift+Z)");
  });

  it("disables each button when there is nothing to step to", () => {
    const { button } = mount(false, true);
    expect(button(/^Undo/).disabled).toBe(true);
    expect(button(/^Redo/).disabled).toBe(false);
  });

  it("a click runs the callback", () => {
    const { button, onUndo, onRedo } = mount(true, true);
    fireEvent.click(button(/^Undo/));
    fireEvent.click(button(/^Redo/));
    expect([onUndo.mock.calls.length, onRedo.mock.calls.length]).toEqual([1, 1]);
  });

  it("Ctrl+Z undoes and Ctrl+Shift+Z redoes", () => {
    const { onUndo, onRedo, unmount } = mount(true, true);
    fireEvent.keyDown(document.body, { key: "z", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "Z", ctrlKey: true, shiftKey: true });
    expect([onUndo.mock.calls.length, onRedo.mock.calls.length]).toEqual([1, 1]);
    unmount();
  });

  it("the keys do nothing when disabled, or from a text field", () => {
    const { onUndo, onRedo, unmount } = mount(false, false);
    fireEvent.keyDown(document.body, { key: "z", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "Z", ctrlKey: true, shiftKey: true });
    expect([onUndo.mock.calls.length, onRedo.mock.calls.length]).toEqual([0, 0]);
    unmount();
    const live = mount(true, true);
    const input = document.createElement("input");
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: "z", ctrlKey: true });
    expect(live.onUndo).not.toHaveBeenCalled();
    input.remove();
    live.unmount();
  });
});
