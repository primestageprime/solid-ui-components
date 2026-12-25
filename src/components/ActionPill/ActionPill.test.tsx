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
});
