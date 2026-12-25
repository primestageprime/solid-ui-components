import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { PageShortcuts, pageShortcutRows } from "./PageShortcuts";

const press = (key: string, init: Partial<KeyboardEventInit> = {}, target: Element = document.body) =>
  fireEvent.keyDown(target, { key, ...init });

const mount = () => {
  const next = vi.fn();
  const add = vi.fn();
  const view = render(() => (
    <PageShortcuts
      shortcuts={[
        { key: "]", label: "Next change", run: next, group: "Move" },
        { key: "n", label: "New change", run: add },
      ]}
    />
  ));
  return { ...view, next, add };
};

describe("pageShortcutRows", () => {
  it("maps each shortcut to a ShortcutHelp row", () => {
    expect(
      pageShortcutRows([
        { key: "n", label: "New", run: () => {} },
        { key: "[", label: "Back", run: () => {}, group: "Move" },
      ]),
    ).toEqual([
      { keys: "n", label: "New" },
      { keys: "[", label: "Back", group: "Move" },
    ]);
  });
});

describe("PageShortcuts", () => {
  it("runs a shortcut on its key", () => {
    const { next, add, unmount } = mount();
    press("]");
    press("n");
    expect([next.mock.calls.length, add.mock.calls.length]).toEqual([1, 1]);
    unmount();
  });

  it("ignores the key with a modifier held, or shifted", () => {
    const { add, unmount } = mount();
    press("n", { metaKey: true });
    press("n", { ctrlKey: true });
    press("n", { altKey: true });
    press("N", { shiftKey: true });
    expect(add).not.toHaveBeenCalled();
    unmount();
  });

  it("ignores the key from an input, textarea, select or contentEditable", () => {
    const { add, unmount } = mount();
    const editable = document.createElement("div");
    // jsdom does not compute isContentEditable; a browser does.
    Object.defineProperty(editable, "isContentEditable", { value: true });
    const fields = [
      document.createElement("input"),
      document.createElement("textarea"),
      document.createElement("select"),
      editable,
    ];
    document.body.append(...fields);
    for (const f of fields) press("n", {}, f);
    expect(add).not.toHaveBeenCalled();
    for (const f of fields) f.remove();
    unmount();
  });

  it("ignores the key while a dialog is open", () => {
    const { add, unmount } = mount();
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    document.body.append(dialog);
    press("n");
    expect(add).not.toHaveBeenCalled();
    dialog.remove();
    press("n");
    expect(add).toHaveBeenCalledTimes(1);
    unmount();
  });

  it("lists the shortcuts in ShortcutHelp", () => {
    const { unmount } = mount();
    fireEvent.click(screen.getByRole("button", { name: "Keyboard shortcuts" }));
    const dialog = screen.getByRole("dialog", { name: "Keyboard shortcuts" });
    expect(dialog.textContent).toContain("Next change");
    expect(dialog.textContent).toContain("Move");
    expect(dialog.textContent).toContain("New change");
    unmount();
  });

  it("stops claiming the keys when unmounted", () => {
    const { add, unmount } = mount();
    unmount();
    press("n");
    expect(add).not.toHaveBeenCalled();
  });
});
