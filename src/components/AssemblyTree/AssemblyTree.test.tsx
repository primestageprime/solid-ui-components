import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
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
  it("keeps room only for the buttons a row has, and never breaks a date", () => {
    render(() => (
      <AssemblyTree
        label="Plans"
        rows={[
          {
            id: "a",
            name: "Hire a cook from 2027-03-01",
            actions: { edit: act("Change it") },
          },
        ]}
        expanded={new Set()}
        onToggle={() => {}}
      />
    ));
    const cell = button("Change it").closest("td")!;
    expect(cell.style.width).toBe("");
    expect(cell.textContent).toContain("Hire a cook from 2027-03-01");
    expect(screen.getByText("2027-03-01").className).toBe("sui-whole-date");
  });

  it("draws only the buttons a row has, always in the same order", () => {
    mount();
    const names = [...button("Open it").closest(".row")!.querySelectorAll("button")].map(
      (b) => b.getAttribute("aria-label") ?? b.textContent?.trim(),
    );
    expect(names).toEqual(["It is selected", "Delete it", "Pin", "Open it"]);
    expect(
      button("Take it out").closest(".row")!.querySelectorAll("button"),
    ).toHaveLength(1);
  });

  it("puts the only button first, on a row and on a nested one, and says when it is on", () => {
    const only = vi.fn();
    const [pressed, setPressed] = createSignal(false);
    const row = (id: string, parts?: readonly AssemblyRow[]): AssemblyRow => ({
      id,
      name: id,
      parts,
      actions: {
        putIn: act(`Put ${id} in`),
        only: { ...act(`Only ${id}`, () => only(id)), pressed: pressed() },
      },
    });
    const toggle = vi.fn();
    render(() => (
      <AssemblyTree
        label="Plans"
        rows={[row("a", [row("b")])]}
        expanded={new Set(["a"])}
        onToggle={toggle}
      />
    ));
    for (const id of ["a", "b"]) {
      const it = button(`Only ${id}`);
      expect(it.closest(".row")!.querySelector("button")).toBe(it);
      fireEvent.click(it);
    }
    expect(only.mock.calls).toEqual([["a"], ["b"]]);
    expect(toggle).not.toHaveBeenCalled();
    const held = button("Only b");
    expect(held.getAttribute("aria-pressed")).toBe("false");
    setPressed(true);
    expect(held.getAttribute("aria-pressed")).toBe("true");
    expect(button("Put a in").hasAttribute("aria-pressed")).toBe(false);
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

  it("keeps the button with the keyboard when the page passes a new list", () => {
    const dropped = vi.fn();
    const list = (note: string, pinned: boolean): AssemblyRow[] => [
      {
        id: "a",
        name: "Busy summer",
        actions: { pin: { ...act("Pin it"), pinned } },
        onPress: () => {},
        drop: {
          state: () => "ready",
          onDragOver: () => {},
          onDragLeave: () => {},
          onDrop: () => dropped(note),
        },
        parts: [{ id: "a/1", name: "Cook", note, actions: { edit: act("Edit") } }],
      },
    ];
    const [rows, setRows] = createSignal(list("one", false));
    const [open, setOpen] = createSignal<ReadonlySet<string>>(new Set(["a"]));
    render(() => (
      <AssemblyTree
        label="Plans"
        rows={rows()}
        expanded={open()}
        onToggle={() => setOpen((o) => new Set(o.size ? [] : ["a"]))}
      />
    ));
    const stays = (name: string, change: () => void) => {
      const held = button(name);
      held.focus();
      change();
      expect(document.activeElement).toBe(held);
    };
    stays("Pin", () => setRows(list("two", true)));
    expect(button("Pin").getAttribute("aria-pressed")).toBe("true");
    stays("Edit", () => setRows(list("three", true)));
    expect(screen.getByText("three")).toBeTruthy();
    stays("Busy summer", () => setRows(list("four", true)));
    fireEvent.drop(button("Busy summer").closest("tr")!);
    expect(dropped).toHaveBeenCalledWith("four");
    // The chevron, on the press that closes its own row.
    const chevron = button("Collapse Busy summer");
    chevron.focus();
    fireEvent.click(chevron);
    expect(document.activeElement).toBe(chevron);
    expect(chevron.getAttribute("aria-label")).toBe("Expand Busy summer");
    expect(screen.queryByText("Cook")).toBeNull();
  });

  it("adds from the label's line, and shows a part's note", () => {
    const { add } = mount();
    fireEvent.click(button("New plan"));
    expect(add).toHaveBeenCalledOnce();
    expect(screen.getByText("In 2 places here")).toBeTruthy();
  });
});
