import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { PickCountPopover, clampPick } from ".";

const WORDS = { lead: "Split out", of: "of", confirm: "Split" } as const;

describe("clampPick", () => {
  it("keeps the pick between 1 and one fewer than the whole", () => {
    expect([0, 1, 3, 4, 9].map((n) => clampPick(4, n))).toEqual([1, 1, 3, 3, 3]);
    expect(clampPick(1, 5)).toBe(1);
  });
});

describe("PickCountPopover", () => {
  const open = () => {
    const onPick = vi.fn();
    render(() => (
      <PickCountPopover icon="split" label="Split Standard" total={4} words={WORDS} onPick={onPick} />
    ));
    fireEvent.click(screen.getByRole("button", { name: "Split Standard" }));
    return onPick;
  };

  it("opens on click with the pick at 1 and the whole named", async () => {
    open();
    await screen.findByText("Split out");
    expect(screen.getByText("of 4")).toBeTruthy();
    const input = document.querySelector(".sui-pick-count__content input") as HTMLInputElement;
    expect(input.value).toBe("1");
  });

  it("steps from the sides and confirms the pick", async () => {
    const onPick = open();
    await screen.findByText("Split out");
    fireEvent.click(screen.getByRole("button", { name: "One more" }));
    fireEvent.click(screen.getByRole("button", { name: "Split" }));
    expect(onPick).toHaveBeenCalledWith(2);
    await vi.waitFor(() => expect(screen.queryByText("Split out")).toBeNull());
  });

  it("cancels without a pick", async () => {
    const onPick = open();
    await screen.findByText("Split out");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onPick).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(screen.queryByText("Split out")).toBeNull());
  });
});
