import { describe, it, expect, vi } from "vitest";
import { createSignal } from "../../internal/solid-compat";
import { render, fireEvent } from "@solidjs/testing-library";
import type { TableColumn } from "../Table/types";
import { createDragTransfer } from "../../hooks/createDragTransfer";
import { TreeTable } from "./TreeTable";

interface Part {
  readonly id: string;
  readonly name: string;
  readonly cost: number;
  readonly parts?: readonly Part[];
}

const DATA: readonly Part[] = [
  {
    id: "pump",
    name: "Pump",
    cost: 300,
    parts: [
      {
        id: "motor",
        name: "Motor",
        cost: 200,
        parts: [{ id: "rotor", name: "Rotor", cost: 200 }],
      },
      { id: "seal", name: "Seal", cost: 10 },
      { id: "impeller", name: "Impeller", cost: 90 },
    ],
  },
  { id: "hose", name: "Hose", cost: 14 },
];

const COLUMNS: TableColumn<Part>[] = [
  { id: "name", header: "Name", accessor: "name", sortable: true },
  { id: "cost", header: "Cost", accessor: "cost", sortable: true },
];

const base = {
  columns: COLUMNS,
  childrenOf: (p: Part) => p.parts,
  getRowId: (p: Part) => p.id,
  getRowLabel: (p: Part) => p.name,
};

const bodyRows = (c: HTMLElement) => Array.from(c.querySelectorAll("tbody tr"));
const names = (c: HTMLElement) =>
  bodyRows(c).map((r) => r.querySelector("td")?.textContent?.trim());
const rowOf = (c: HTMLElement, name: string) => {
  const row = bodyRows(c).find(
    (r) => r.querySelector("td")?.textContent?.trim() === name,
  );
  if (!row) throw new Error(`no row ${name}`);
  return row as HTMLElement;
};
const header = (c: HTMLElement, label: string) => {
  const th = Array.from(c.querySelectorAll("th")).find((h) =>
    h.textContent?.includes(label),
  );
  if (!th) throw new Error(`no header ${label}`);
  return th as HTMLElement;
};

/** A table with its own expanded state, as a caller would wire it. */
const Controlled = (props: { initial?: string[]; selection?: boolean }) => {
  const [expanded, setExpanded] = createSignal<ReadonlySet<string>>(
    new Set(props.initial ?? []),
  );
  const [selected, setSelected] = createSignal<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <TreeTable
      {...base}
      data={DATA}
      expanded={expanded()}
      onToggle={toggle}
      selection={
        props.selection
          ? { selected: selected(), onChange: setSelected }
          : undefined
      }
    />
  );
};

describe("TreeTable — expand and collapse", () => {
  it("shows only the roots when nothing is expanded", () => {
    const { container } = render(() => <Controlled />);
    expect(names(container)).toEqual(["Pump", "Hose"]);
  });

  it("puts children under an expanded parent, indented one step per level", () => {
    const { container } = render(() => (
      <Controlled initial={["pump", "motor"]} />
    ));
    expect(names(container)).toEqual([
      "Pump",
      "Motor",
      "Rotor",
      "Seal",
      "Impeller",
      "Hose",
    ]);
    const rail = (name: string) =>
      rowOf(container, name).querySelector(".sui-nested-list__row")?.className;
    expect(rail("Pump")).toContain("--indent-0");
    expect(rail("Motor")).toContain("--indent-1");
    expect(rail("Rotor")).toContain("--indent-2");
  });

  it("toggles once on a chevron click, and reports the row id", () => {
    const onToggle = vi.fn();
    const { container } = render(() => (
      <TreeTable
        {...base}
        data={DATA}
        expanded={new Set()}
        onToggle={onToggle}
      />
    ));
    const chevron = container.querySelector(
      'button[aria-label="Expand Pump"]',
    ) as HTMLElement;
    expect(chevron.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(chevron);
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenCalledWith("pump");
  });

  it("toggles a parent on a row click, and ignores a leaf row click", () => {
    const { container } = render(() => <Controlled />);
    fireEvent.click(rowOf(container, "Hose"));
    expect(names(container)).toEqual(["Pump", "Hose"]);
    fireEvent.click(rowOf(container, "Pump"));
    expect(names(container)).toEqual([
      "Pump",
      "Motor",
      "Seal",
      "Impeller",
      "Hose",
    ]);
    expect(
      container
        .querySelector('button[aria-label="Collapse Pump"]')
        ?.getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("gives a leaf a hidden, unfocusable slot instead of a chevron", () => {
    const { container } = render(() => <Controlled />);
    const slot = rowOf(container, "Hose").querySelector(
      "button",
    ) as HTMLElement;
    expect(slot.style.visibility).toBe("hidden");
    expect(slot.getAttribute("tabindex")).toBe("-1");
  });
});

describe("TreeTable — checkboxes", () => {
  const boxOf = (c: HTMLElement, name: string) =>
    rowOf(c, name).querySelector('input[type="checkbox"]') as HTMLInputElement;

  it("renders no checkboxes without a selection", () => {
    const { container } = render(() => <Controlled />);
    expect(container.querySelector('input[type="checkbox"]')).toBeNull();
  });

  it("checks every leaf under a parent, and derives the parent states", () => {
    const { container } = render(() => (
      <Controlled initial={["pump", "motor"]} selection />
    ));
    fireEvent.click(boxOf(container, "Motor"));
    expect(boxOf(container, "Rotor").checked).toBe(true);
    expect(boxOf(container, "Motor").checked).toBe(true);
    expect(boxOf(container, "Pump").indeterminate).toBe(true);
    expect(boxOf(container, "Seal").checked).toBe(false);
  });

  it("unchecks every leaf when a checked parent is unchecked", () => {
    const { container } = render(() => (
      <Controlled initial={["pump"]} selection />
    ));
    fireEvent.click(boxOf(container, "Pump"));
    expect(boxOf(container, "Seal").checked).toBe(true);
    fireEvent.click(boxOf(container, "Pump"));
    expect(boxOf(container, "Seal").checked).toBe(false);
    expect(boxOf(container, "Pump").indeterminate).toBe(false);
  });

  it("selects all from the header box, and a box click does not toggle the row", () => {
    const { container } = render(() => <Controlled selection />);
    const all = container.querySelector(
      'thead input[type="checkbox"]',
    ) as HTMLInputElement;
    fireEvent.click(all);
    expect(all.checked).toBe(true);
    expect(boxOf(container, "Pump").checked).toBe(true);
    expect(names(container)).toEqual(["Pump", "Hose"]);
  });
});

describe("TreeTable — sort", () => {
  it("sorts siblings within each parent and keeps children under their parent", () => {
    const { container } = render(() => <Controlled initial={["pump"]} />);
    fireEvent.click(header(container, "Name"));
    expect(names(container)).toEqual([
      "Hose",
      "Pump",
      "Impeller",
      "Motor",
      "Seal",
    ]);
    fireEvent.click(header(container, "Name"));
    expect(names(container)).toEqual([
      "Pump",
      "Seal",
      "Motor",
      "Impeller",
      "Hose",
    ]);
    expect(header(container, "Name").getAttribute("aria-sort")).toBe(
      "descending",
    );
  });

  it("sorts parents by their own values, and clears on the third click", () => {
    const { container } = render(() => <Controlled initial={["pump"]} />);
    fireEvent.click(header(container, "Cost"));
    expect(names(container)).toEqual([
      "Hose",
      "Pump",
      "Seal",
      "Impeller",
      "Motor",
    ]);
    fireEvent.click(header(container, "Cost"));
    fireEvent.click(header(container, "Cost"));
    expect(names(container)).toEqual([
      "Pump",
      "Motor",
      "Seal",
      "Impeller",
      "Hose",
    ]);
  });
});

describe("TreeTable onRowHover", () => {
  it("reports the original row on enter and null when the pointer leaves the body", () => {
    const onRowHover = vi.fn();
    const { container } = render(() => (
      <TreeTable
        {...base}
        data={DATA}
        expanded={new Set(["pump"])}
        onToggle={() => {}}
        onRowHover={onRowHover}
      />
    ));
    fireEvent.mouseEnter(rowOf(container, "Seal"));
    expect(onRowHover).toHaveBeenLastCalledWith(DATA[0]!.parts![1]);
    fireEvent.mouseLeave(container.querySelector("tbody")!);
    expect(onRowHover).toHaveBeenLastCalledWith(null);
  });
});

describe("TreeTable locked boxes and highlighted rows", () => {
  const LockedTree = () => {
    const [selected, setSelected] = createSignal<ReadonlySet<string>>(new Set());
    return (
      <TreeTable
        {...base}
        data={DATA}
        expanded={new Set(["pump"])}
        onToggle={() => {}}
        selection={{ selected: selected(), onChange: setSelected, disabled: new Set(["seal", "hose"]) }}
      />
    );
  };
  const boxOf = (c: HTMLElement, label: string) =>
    c.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;

  it("locks a listed leaf's box and leaves the others open", () => {
    const { container } = render(() => <LockedTree />);
    expect(boxOf(container, "Select Seal").disabled).toBe(true);
    expect(boxOf(container, "Select Hose").disabled).toBe(true);
    expect(boxOf(container, "Select Impeller").disabled).toBe(false);
    expect(boxOf(container, "Select Pump").disabled).toBe(false);
  });

  it("a parent's click checks only its unlocked leaves", () => {
    const { container } = render(() => <LockedTree />);
    fireEvent.click(boxOf(container, "Select Pump"));
    expect(boxOf(container, "Select Impeller").checked).toBe(true);
    expect(boxOf(container, "Select Seal").checked).toBe(false);
  });

  it("lights the rows `highlighted` names, over the original row", () => {
    const { container } = render(() => (
      <TreeTable
        {...base}
        data={DATA}
        expanded={new Set(["pump"])}
        onToggle={() => {}}
        highlighted={(p) => p.id === "seal"}
      />
    ));
    expect(rowOf(container, "Seal").classList.contains("hud-table__row--highlighted")).toBe(true);
    expect(rowOf(container, "Pump").classList.contains("hud-table__row--highlighted")).toBe(false);
  });
});

describe("TreeTable disabledReason", () => {
  const mount = () =>
    render(() => (
      <TreeTable
        {...base}
        data={DATA}
        expanded={new Set(["pump"])}
        onToggle={() => {}}
        selection={{
          selected: new Set<string>(),
          onChange: () => {},
          disabled: new Set(["seal", "impeller"]),
          disabledReason: (id) => (id === "seal" ? "Seal is on back order" : undefined),
        }}
      />
    ));
  const boxOf = (c: HTMLElement, label: string) =>
    c.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;

  it("wraps a locked leaf's box in a span trigger and describes the box", () => {
    const { container } = mount();
    const seal = boxOf(container, "Select Seal");
    expect(seal.closest("span.sui-tooltip__trigger")).toBeTruthy();
    expect(seal.getAttribute("aria-description")).toBe("Seal is on back order");
  });

  it("leaves a locked leaf with no reason, and an open leaf, unwrapped", () => {
    const { container } = mount();
    expect(boxOf(container, "Select Impeller").closest(".sui-tooltip__trigger")).toBeNull();
    expect(boxOf(container, "Select Hose").closest(".sui-tooltip__trigger")).toBeNull();
    expect(boxOf(container, "Select Hose").hasAttribute("aria-description")).toBe(false);
  });

  it("shows the reason on a hover over the box", async () => {
    const { container } = mount();
    const trigger = boxOf(container, "Select Seal").closest<HTMLElement>(".sui-tooltip__trigger")!;
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    await new Promise((r) => setTimeout(r, 300));
    expect(document.querySelector(".sui-tooltip__content")?.textContent).toContain("Seal is on back order");
  });
});

describe("TreeTable — add", () => {
  const add = (onAdd: () => void) => ({ label: "New part", onAdd });

  it("puts a named button in the last header cell, and a click never sorts", () => {
    const onAdd = vi.fn();
    const { container, getByRole } = render(() => (
      <TreeTable
        {...base}
        data={DATA}
        add={add(onAdd)}
        expanded={new Set<string>()}
        onToggle={() => {}}
      />
    ));
    const button = getByRole("button", { name: "New part" });
    expect(header(container, "Cost").contains(button)).toBe(true);
    fireEvent.click(button);
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(header(container, "Cost").hasAttribute("aria-sort")).toBe(false);
  });

  it("keeps the label line of an empty table, with the message under it", () => {
    const { container, getByRole, getByText } = render(() => (
      <TreeTable
        {...base}
        data={[]}
        add={add(() => {})}
        emptyMessage="No parts yet"
        expanded={new Set<string>()}
        onToggle={() => {}}
      />
    ));
    expect(header(container, "Name")).toBeTruthy();
    expect(getByRole("button", { name: "New part" })).toBeTruthy();
    expect(getByText("No parts yet")).toBeTruthy();
  });
});

it("TreeTable sets its names in the body font, not as row indexes", () => {
  const { container } = render(() => (
    <TreeTable
      {...base}
      data={DATA}
      expanded={new Set<string>()}
      onToggle={() => {}}
    />
  ));
  expect(container.querySelector(".hud-table--label-first")).not.toBeNull();
});

describe("TreeTable rows that drag and take a drop", () => {
  const mount = () => {
    const drag = createDragTransfer<Part>();
    const dropped = vi.fn();
    const view = render(() => (
      <TreeTable
        {...base}
        data={DATA}
        expanded={new Set(["pump"])}
        onToggle={() => {}}
        rowDrag={(p) => (p.parts ? undefined : drag.source(p, p.name))}
        rowDrop={(p) =>
          p.id === "impeller"
            ? undefined
            : drag.target({
                takes: (load) => p.parts !== undefined && load.id !== p.id,
                onDrop: (load) => dropped(load.id, p.id),
              })
        }
      />
    ));
    return { ...view, dropped };
  };
  const states = (c: HTMLElement) => bodyRows(c).map((r) => r.getAttribute("data-drop"));

  it("lets only the rows with a source be picked up", () => {
    const { container } = mount();
    expect(rowOf(container, "Hose").getAttribute("draggable")).toBe("true");
    expect(rowOf(container, "Pump").hasAttribute("draggable")).toBe(false);
  });

  it("fades the rows that refuse, marks the row under the pointer, and drops once", async () => {
    const { container, dropped } = mount();
    // Pump, Motor, Seal, Impeller, Hose
    expect(states(container)).toEqual(["idle", "idle", "idle", null, "idle"]);
    fireEvent.dragStart(rowOf(container, "Hose"));
    await vi.waitFor(() =>
      expect(states(container)).toEqual(["ready", "ready", "refuses", null, "refuses"]),
    );
    fireEvent.dragOver(rowOf(container, "Motor"));
    expect(states(container)[1]).toBe("over");
    fireEvent.drop(rowOf(container, "Motor"));
    expect(dropped.mock.calls).toEqual([["hose", "motor"]]);
    expect(states(container)[1]).toBe("idle");
  });
});
