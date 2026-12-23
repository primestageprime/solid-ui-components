import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { pointer } from "../../test-utils/pointer";
import { createRoleLift, StackedGroupPayRow, StackedRolePayRow } from "./index";

const base = {
  value: 63_000,
  range: [55_000, 70_000] as const,
  format: (v: number) => `$${v}`,
  amount: "$63k",
  heads: 1,
};

// jsdom has no layout, so the test states what is under the pointer.
let under: Element | null = null;
beforeEach(() => {
  vi.useFakeTimers();
  under = null;
  Object.assign(document, { elementFromPoint: () => under });
});
afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(document, "elementFromPoint");
});

const setup = (over: { struck?: boolean } = {}) => {
  const onDrop = vi.fn();
  const onRename = vi.fn();
  const view = render(() => {
    const lift = createRoleLift({ onDrop });
    return (
      <>
        <StackedGroupPayRow name="Field" {...base} drop={lift.group("field")} />
        <StackedRolePayRow
          name="Ana"
          {...base}
          {...over}
          onRename={onRename}
          lift={lift.role({ roleId: "ana", groupId: "field" })}
        />
        <StackedGroupPayRow
          name="Office"
          {...base}
          drop={lift.group("office")}
        />
      </>
    );
  });
  const rows = [
    ...view.container.querySelectorAll<HTMLElement>("[data-pay-row]"),
  ] as [HTMLElement, HTMLElement, HTMLElement];
  const name = view.getByText("Ana");
  return { ...view, onDrop, onRename, rows, name, finger: pointer(name) };
};
const copy = () => document.querySelector("[data-lift-copy]");
const AT = { clientX: 50, clientY: 50 };

describe("holding a role's name", () => {
  it("lifts the row after 500ms, and leaves the row and its slider in place", () => {
    const { rows, finger } = setup();
    const slider = rows[1].querySelector(".sui-pay-slider");
    finger.down(AT);
    vi.advanceTimersByTime(499);
    expect(copy()).toBeNull();
    vi.advanceTimersByTime(1);
    expect(copy()?.textContent).toContain("Ana");
    expect(rows[1].hasAttribute("data-lifted")).toBe(true);
    expect(rows[1].isConnected).toBe(true);
    expect(rows[1].querySelector(".sui-pay-slider")).toBe(slider);
    // Its own group is not a target.
    expect(rows.map((r) => r.dataset.drop)).toEqual([
      undefined,
      undefined,
      "open",
    ]);
  });

  it("drops the role on the group under the pointer", () => {
    const { rows, finger, onDrop } = setup();
    finger.down(AT);
    vi.advanceTimersByTime(500);
    under = rows[2].firstElementChild;
    finger.move({ clientX: 60, clientY: 200 });
    expect(rows[2].dataset.drop).toBe("over");
    expect((copy() as HTMLElement).style.transform).toBe(
      "translate(10px, 150px)",
    );
    finger.up();
    expect(onDrop).toHaveBeenCalledWith("ana", "office");
    expect(copy()).toBeNull();
    expect(rows[2].dataset.drop).toBeUndefined();
  });

  it.each([
    ["its own group", 0],
    ["no group", null],
  ] as const)("cancels on %s", (_, row) => {
    const { rows, finger, onDrop } = setup();
    finger.down(AT);
    vi.advanceTimersByTime(500);
    under = row === null ? null : rows[row];
    finger.move({ clientX: 60, clientY: 200 });
    finger.up();
    expect(onDrop).not.toHaveBeenCalled();
    expect(copy()).toBeNull();
  });

  it("cancels on Escape, and keeps that Escape from the page", () => {
    const { rows, finger, onDrop } = setup();
    const onKey = vi.fn();
    document.addEventListener("keydown", onKey);
    finger.down(AT);
    vi.advanceTimersByTime(500);
    under = rows[2];
    finger.move({ clientX: 60, clientY: 200 });
    fireEvent.keyDown(document.body, { key: "Escape" });
    document.removeEventListener("keydown", onKey);
    expect(copy()).toBeNull();
    expect(onKey).not.toHaveBeenCalled();
    finger.up();
    expect(onDrop).not.toHaveBeenCalled();
  });

  it("does not lift when the pointer moves over 8px first, or when the browser takes the touch", () => {
    const { finger } = setup();
    finger.down(AT);
    finger.move({ clientX: 50, clientY: 60 });
    vi.advanceTimersByTime(600);
    expect(copy()).toBeNull();
    finger.down(AT);
    finger.cancel();
    vi.advanceTimersByTime(600);
    expect(copy()).toBeNull();
  });

  it("renames on a short tap, and not on the click that ends a lift", () => {
    const { name, finger, onRename } = setup();
    finger.down(AT);
    vi.advanceTimersByTime(100);
    finger.up();
    fireEvent.click(name, { detail: 1 });
    expect(onRename).toHaveBeenCalledTimes(1);
    finger.down(AT);
    vi.advanceTimersByTime(500);
    finger.up();
    fireEvent.click(name, { detail: 1 });
    expect(onRename).toHaveBeenCalledTimes(1);
    // Enter on the name is a click with detail 0.
    fireEvent.click(name, { detail: 0 });
    expect(onRename).toHaveBeenCalledTimes(2);
  });

  it("stops the page's scroll under a lifted row only", () => {
    const { name, finger } = setup();
    const touchMove = () => {
      const e = new Event("touchmove", { bubbles: true, cancelable: true });
      name.dispatchEvent(e);
      return e.defaultPrevented;
    };
    finger.down(AT);
    expect(touchMove()).toBe(false);
    vi.advanceTimersByTime(500);
    expect(touchMove()).toBe(true);
  });

  it("leaves a removed role, and a row with no lift, as they are", () => {
    const { finger } = setup({ struck: true });
    finger.down(AT);
    vi.advanceTimersByTime(600);
    expect(copy()).toBeNull();
    const plain = render(() => <StackedRolePayRow name="Bo" {...base} />);
    pointer(plain.getByText("Bo")).down(AT);
    vi.advanceTimersByTime(600);
    expect(copy()).toBeNull();
  });
});
