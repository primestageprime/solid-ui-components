import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { AlsoHere, type OtherPerson } from "./index";

const people = (...names: string[]): OtherPerson[] =>
  names.map((name, i) => ({ id: String(i), name }));
const circles = (root: Element) =>
  [...root.querySelectorAll(".sui-participant-avatar")].map((c) => c.textContent);

describe("AlsoHere", () => {
  it("draws nothing with nobody else, and follows the list", () => {
    const [others, setOthers] = createSignal<readonly OtherPerson[]>([]);
    const { container } = render(() => <AlsoHere others={others()} />);
    expect(container.childElementCount).toBe(0);
    setOthers(people("Peter"));
    expect(circles(container)).toEqual(["P"]);
    setOthers([]);
    expect(container.childElementCount).toBe(0);
  });

  it("shows three circles, then how many more, and says every name", () => {
    const { container } = render(() => (
      <AlsoHere others={people("Sara", "Peter", "Mina", "Tom", "Ada")} />
    ));
    expect(circles(container)).toEqual(["S", "P", "M", "+2"]);
    screen.getByRole("img", { name: "Also here: Sara, Peter, Mina, Tom, Ada" });
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("tells two people with the same first initial apart", () => {
    const { container } = render(() => (
      <AlsoHere others={people("Peter Falk", "Paula Reyes")} />
    ));
    expect(circles(container)).toEqual(["PF", "PR"]);
  });

  it("shows the full names when the keyboard reaches it", async () => {
    render(() => <AlsoHere others={people("Sara", "Peter")} />);
    const group = screen.getByRole("img");
    expect(group.tabIndex).toBe(0);
    group.focus();
    fireEvent.focus(group);
    expect((await screen.findByRole("tooltip")).textContent).toContain("Sara, Peter");
  });
});
