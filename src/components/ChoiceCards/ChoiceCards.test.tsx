import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { createDragTransfer } from "../../hooks/createDragTransfer";
import { ChoiceCards } from "./index";

const mount = () => {
  const calls = { press: vi.fn(), edit: vi.fn(), open: vi.fn() };
  const { container } = render(() => (
    <ChoiceCards
      groups={[
        {
          id: "price",
          label: "Price",
          choices: [
            {
              id: "p",
              name: "$24 a seat",
              source: "License",
              effect: "+$4K/mo",
              selected: true,
              edit: { label: "Change it", onClick: calls.edit },
              open: { label: "Open it", onClick: calls.open },
              drag: createDragTransfer<string>().source("p", "$24 a seat"),
            },
          ],
        },
      ]}
      onPress={calls.press}
    />
  ));
  const card = container.querySelector<HTMLElement>(".sui-entity-card")!;
  return { ...calls, card };
};

describe("ChoiceCards", () => {
  it("presses and drags the card, under its group's name", () => {
    const { card, press } = mount();
    expect(screen.getByText("Price")).toBeTruthy();
    expect(card.getAttribute("aria-pressed")).toBe("true");
    expect(card.draggable).toBe(true);
    fireEvent.click(card);
    fireEvent.keyDown(card, { key: "Enter" });
    expect(press.mock.calls).toEqual([["p"], ["p"]]);
  });

  it("a button on the card doesn't press the card, by pointer or by key", () => {
    const { press, edit, open } = mount();
    fireEvent.click(screen.getByRole("button", { name: "Change it" }));
    const arrow = screen.getByRole("button", { name: "Open it" });
    fireEvent.click(arrow);
    // Not prevented: the browser turns this key into a click on the button.
    expect(fireEvent.keyDown(arrow, { key: "Enter" })).toBe(true);
    expect(edit).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledOnce();
    expect(press).not.toHaveBeenCalled();
  });
});
