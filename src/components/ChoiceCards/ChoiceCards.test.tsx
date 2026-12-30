import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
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
  it("removes with a trash can or a minus, and needs no figure", () => {
    const press = vi.fn();
    const onClick = vi.fn();
    const choice = (id: string, deletes: boolean) => ({
      id,
      name: id,
      source: "License",
      selected: false,
      remove: { label: `Remove ${id}`, deletes, onClick },
    });
    const { container } = render(() => (
      <ChoiceCards
        groups={[
          {
            id: "g",
            label: "G",
            choices: [choice("a", true), choice("b", false)],
          },
        ]}
        onPress={press}
      />
    ));
    const button = (name: string) => screen.getByRole("button", { name });
    fireEvent.click(button("Remove a"));
    expect(onClick).toHaveBeenCalledOnce();
    expect(press).not.toHaveBeenCalled();
    expect(button("Remove a").innerHTML).not.toBe(button("Remove b").innerHTML);
    expect(
      container.querySelector(".sui-entity-card__counts")?.textContent,
    ).toBe("");
  });

  it("presses and drags the card, under its group's name", () => {
    const { card, press } = mount();
    expect(screen.getByText("Price")).toBeTruthy();
    expect(card.getAttribute("aria-pressed")).toBe("true");
    expect(card.draggable).toBe(true);
    fireEvent.click(card);
    fireEvent.keyDown(card, { key: "Enter" });
    expect(press.mock.calls).toEqual([["p"], ["p"]]);
  });

  it("keeps the card with the keyboard when the page passes a new list", () => {
    const groups = (effect: string) => [
      {
        id: "g",
        label: "G",
        choices: ["a", "b"].map((id) => ({
          id,
          name: `Plan ${id}`,
          source: "License",
          effect,
          selected: false,
          edit: { label: `Change ${id}`, onClick: () => {} },
        })),
      },
    ];
    const [list, setList] = createSignal(groups("+$1k/mo"));
    render(() => <ChoiceCards groups={list()} onPress={() => {}} />);
    const card = screen.getByRole("button", { name: /Plan b/ });
    card.focus();
    setList(groups("+$2k/mo"));
    expect(document.activeElement).toBe(card);
    expect(card.textContent).toContain("+$2k/mo");
    const pencil = screen.getByRole("button", { name: "Change b" });
    pencil.focus();
    setList(groups("+$3k/mo"));
    expect(document.activeElement).toBe(pencil);
    expect(pencil.isConnected).toBe(true);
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
