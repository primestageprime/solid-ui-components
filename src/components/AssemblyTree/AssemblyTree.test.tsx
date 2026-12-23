import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { type AssemblyRow, AssemblyTree } from "./index";

const act = (label: string, onClick = () => {}) => ({ label, onClick });

const mount = () => {
  const calls = {
    toggle: vi.fn(),
    press: vi.fn(),
    remove: vi.fn(),
    add: vi.fn(),
  };
  const row: AssemblyRow = {
    id: "a",
    name: "Busy summer",
    color: "red",
    selected: true,
    onPress: calls.press,
    actions: {
      open: act("Open it"),
      pin: { ...act("Pinned for everyone"), pinned: true },
      remove: { ...act("Delete it", calls.remove), deletes: true },
      putIn: { ...act("It is selected"), disabled: true },
    },
    parts: [
      {
        id: "a/1",
        name: "Hire a cook",
        note: "In 2 places here",
        actions: { remove: { ...act("Take it out"), deletes: false } },
      },
    ],
  };
  render(() => (
    <AssemblyTree
      label="Plans"
      rows={[row]}
      add={{ label: "New plan", onAdd: calls.add }}
      expanded={new Set(["a"])}
      onToggle={calls.toggle}
    />
  ));
  return calls;
};
const button = (name: string) => screen.getByRole("button", { name });

describe("AssemblyTree", () => {
  it("draws only the buttons a row has, always in the same order", () => {
    mount();
    const names = [...button("Open it").closest("td")!.querySelectorAll("button")].map(
      (b) => b.getAttribute("aria-label") ?? b.textContent?.trim(),
    );
    expect(names).toEqual(["It is selected", "Delete it", "Pin", "Open it"]);
    expect(
      button("Take it out").closest("td")!.querySelectorAll("button"),
    ).toHaveLength(1);
  });

  it("a name and a row button don't open or close the row; the row does", () => {
    const { toggle, press, remove } = mount();
    fireEvent.click(button("Busy summer"));
    fireEvent.click(button("Delete it"));
    expect(press).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(toggle).not.toHaveBeenCalled();
    fireEvent.click(button("Busy summer").closest("tr")!);
    expect(toggle).toHaveBeenCalledWith("a");
  });

  it("adds from the label's line, and shows a part's note", () => {
    const { add } = mount();
    fireEvent.click(button("New plan"));
    expect(add).toHaveBeenCalledOnce();
    expect(screen.getByText("In 2 places here")).toBeTruthy();
  });
});
