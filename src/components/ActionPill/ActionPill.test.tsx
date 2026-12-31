import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionPill } from "./ActionPill";

afterEach(cleanup);

const pill = (more: { readonly detail?: string; readonly color?: string } = {}) => {
  const [onPress, onRemove] = [vi.fn(), vi.fn()];
  const { container } = render(() => (
    <ActionPill text="Ada at $90k" pressLabel="Go to Ada at $90k" removeLabel="Take back Ada at $90k" onPress={onPress} onRemove={onRemove} {...more} />
  ));
  return { container, onPress, onRemove };
};

describe("ActionPill", () => {
  it("goes to it on a press, and takes it back on the cross, never both", () => {
    const { onPress, onRemove } = pill();
    fireEvent.click(screen.getByRole("button", { name: "Go to Ada at $90k" }));
    expect([onPress.mock.calls.length, onRemove.mock.calls.length]).toEqual([1, 0]);
    fireEvent.click(screen.getByRole("button", { name: "Take back Ada at $90k" }));
    expect([onPress.mock.calls.length, onRemove.mock.calls.length]).toEqual([1, 1]);
  });

  it("shows the detail only when there is one", () => {
    expect(pill({ detail: "2027-01-01" }).container.textContent).toBe("Ada at $90k2027-01-01");
    cleanup();
    expect(pill().container.textContent).toBe("Ada at $90k");
  });

  it("says when the pointer or the keyboard's focus is on the cross, and not when a press left the focus there", () => {
    const onRemoveAim = vi.fn();
    render(() => <ActionPill text="Ada" pressLabel="Go to Ada" removeLabel="Take back Ada" onPress={() => {}} onRemove={() => {}} onRemoveAim={onRemoveAim} />);
    screen.getByRole("button", { name: "Go to Ada" }).focus();
    expect(onRemoveAim.mock.calls).toEqual([]);
    const cross = screen.getByRole("button", { name: "Take back Ada" });
    fireEvent.pointerEnter(cross);
    fireEvent.pointerLeave(cross);
    const isKeyboard = vi.spyOn(cross, "matches");
    [true, false].forEach((byKeyboard) => {
      isKeyboard.mockReturnValue(byKeyboard);
      fireEvent.focus(cross);
      fireEvent.blur(cross);
    });
    expect(isKeyboard).toHaveBeenCalledWith(":focus-visible");
    expect(onRemoveAim.mock.calls).toEqual([[true], [false], [true], [false], [false]]);
  });

  it("is marked as one that leaves or one that stays, never both", () => {
    const classOf = (mark?: "leaves" | "stays") => {
      const { container } = render(() => (
        <ActionPill text="Ada" pressLabel="Go" removeLabel="Take back" onPress={() => {}} onRemove={() => {}} {...(mark === undefined ? {} : { mark })} />
      ));
      return container.firstElementChild?.className.trim();
    };
    expect([classOf(), classOf("leaves"), classOf("stays")]).toEqual(["sui-action-pill", "sui-action-pill sui-action-pill--leaves", "sui-action-pill sui-action-pill--stays"]);
  });
});
