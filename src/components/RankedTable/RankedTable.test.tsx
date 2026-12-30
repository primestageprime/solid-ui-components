import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { flush, installRects, pointer, rectOf } from "../../test-utils";
import { applyRankMove, type RankMove, RankedTable } from ".";

interface Row {
  id: string;
  name: string;
  status: string;
}
const ROWS: Row[] = [
  { id: "a", name: "Calendar", status: "Planned Wed AM" },
  { id: "b", name: "Sync", status: "Met" },
  { id: "c", name: "Report", status: "Needs an owner" },
];
const HEADERS = {
  rank: "Rank",
  lead: "Project",
  title: "Obligation",
  status: "Status",
  trailing: "People",
};

let restore: (() => void) | undefined;
afterEach(async () => {
  await flush(); // the drag hook drops its click guard a macrotask after a release
  restore?.();
  restore = undefined;
});

/** Rows are 40px high in DOM order; the body spans them. */
const layOut = (root: HTMLElement) => {
  const rowsNow = () => [...root.querySelectorAll("[data-rank-row]")];
  restore = installRects((el) => {
    const i = rowsNow().indexOf(el);
    if (i >= 0) return rectOf({ left: 0, top: i * 40, width: 600, height: 40 });
    if (el.contains(rowsNow()[0]) && el.className === "sui-ranked-table")
      return rectOf({
        left: 0,
        top: 0,
        width: 600,
        height: rowsNow().length * 40,
      });
    return null;
  });
};

const mount = (
  over: {
    onOpen?: (id: string) => void;
    onRemove?: (id: string) => void;
    onRename?: (id: string, title: string) => void;
    items?: Row[];
  } = {},
) => {
  const [items, setItems] = createSignal(over.items ?? ROWS);
  const onPerson = vi.fn();
  const onMove = vi.fn((move: RankMove) =>
    // New objects every time, the way a live query hands them over.
    setItems((rows) =>
      applyRankMove(
        rows.map((r) => r.id),
        move,
      ).map((id) => ({ ...(rows.find((r) => r.id === id) as Row) })),
    ),
  );
  const view = render(() => (
    <RankedTable
      label="Obligations"
      items={items()}
      getId={(r) => r.id}
      rank={(r) => items().findIndex((x) => x.id === r.id) + 1}
      title={(r) => r.name}
      headers={HEADERS}
      lead={() => <i>tag</i>}
      status={(r) => r.status}
      trailing={() => (
        <button type="button" onClick={onPerson}>
          Peter
        </button>
      )}
      done={(r) => r.status === "Met"}
      attention={(r) => r.status === "Needs an owner"}
      onMove={onMove}
      onOpen={over.onOpen}
      onRemove={over.onRemove}
      onRename={over.onRename}
      emptyLabel="No obligations"
    />
  ));
  const order = () =>
    [...view.container.querySelectorAll<HTMLElement>("[data-rank-row]")].map(
      (r) => r.dataset.rankRow,
    );
  const grip = (name: string) =>
    view.getByRole("button", { name: new RegExp(`^Move ${name}`) });
  return { ...view, onMove, onPerson, order, grip, setItems };
};

describe("RankedTable", () => {
  it("is a table with a header row, and says done and needs-attention in more than colour", () => {
    const { getAllByRole, getByText } = mount();
    expect(getAllByRole("columnheader").map((h) => h.textContent)).toEqual(
      Object.values(HEADERS),
    );
    expect(getAllByRole("row")).toHaveLength(4);
    expect(getAllByRole("row")[2].textContent).toContain("Sync, done");
    expect(getByText("Needs an owner").hasAttribute("data-attention")).toBe(
      true,
    );
    expect(getByText("Met").hasAttribute("data-attention")).toBe(false);
  });

  it("Down on the handle moves the row one place, keeps focus on it and says the new rank", () => {
    const { grip, order, onMove, getByRole } = mount();
    grip("Calendar").focus();
    fireEvent.keyDown(grip("Calendar"), { key: "ArrowDown" });
    expect(onMove).toHaveBeenCalledWith({
      id: "a",
      targetId: "b",
      place: "after",
    });
    expect(order()).toEqual(["b", "a", "c"]);
    expect(document.activeElement).toBe(grip("Calendar"));
    expect(getByRole("status").textContent).toBe("Calendar, rank 2");
    fireEvent.keyDown(grip("Calendar"), { key: "ArrowDown" });
    expect(order()).toEqual(["b", "c", "a"]);
    fireEvent.keyDown(grip("Calendar"), { key: "ArrowDown" });
    expect(onMove).toHaveBeenCalledTimes(2);
  });

  /** A table whose new order arrives later, the way a server sends it. */
  const mountLate = () => {
    const [items, setItems] = createSignal(ROWS);
    const onMove = vi.fn();
    const view = render(() => (
      <>
        <input aria-label="elsewhere" />
        <RankedTable
          label="t"
          items={items()}
          getId={(r) => r.id}
          rank={(r) => items().indexOf(r) + 1}
          title={(r) => r.name}
          headers={HEADERS}
          lead={() => null}
          status={(r) => r.status}
          trailing={() => null}
          onMove={onMove}
        />
      </>
    ));
    const grip = () => view.getByRole("button", { name: /^Move Calendar/ });
    grip().focus();
    fireEvent.keyDown(grip(), { key: "ArrowDown", altKey: true });
    return { ...view, setItems, onMove, grip };
  };
  const [a, b, c] = ROWS;

  it("Alt with an arrow moves too, and a late order still gives focus back, whatever arrives first", () => {
    const { setItems, onMove, grip, getByRole } = mountLate();
    expect(onMove).toHaveBeenCalledWith({
      id: "a",
      targetId: "b",
      place: "after",
    });
    const d = { id: "d", name: "New", status: "" };
    setItems([a, b, c, d]);
    grip().blur(); // what the browser does when it moves the row
    setItems([b, a, c, d]);
    expect(document.activeElement).toBe(grip());
    expect(getByRole("status").textContent).toBe("Calendar, rank 2");
  });

  it("a late order never takes focus from where the person went", () => {
    const { setItems, getByLabelText } = mountLate();
    getByLabelText("elsewhere").focus();
    setItems([b, a, c]);
    expect(document.activeElement).toBe(getByLabelText("elsewhere"));
  });

  it("new objects for the same rows keep the row elements, so focus inside survives", () => {
    const { container, setItems } = mount();
    const before = container.querySelector('[data-rank-row="b"]');
    setItems((rows) => rows.map((r) => ({ ...r, status: "Planned" })));
    expect(container.querySelector('[data-rank-row="b"]')).toBe(before);
    expect(before?.textContent).toContain("Planned");
  });

  it("dragging the handle marks the drop line and moves the row on release", () => {
    const { container, grip, order, onMove } = mount();
    layOut(container);
    const p = pointer(grip("Calendar"));
    p.down({ clientX: 10, clientY: 20 });
    p.move({ clientX: 10, clientY: 110 });
    expect(
      container
        .querySelector('[data-rank-row="a"]')
        ?.hasAttribute("data-dragging"),
    ).toBe(true);
    expect(
      container.querySelector('[data-rank-row="c"]')?.getAttribute("data-drop"),
    ).toBe("after");
    expect(onMove).not.toHaveBeenCalled();
    p.up();
    expect(order()).toEqual(["b", "c", "a"]);
    expect(container.querySelector("[data-drop],[data-dragging]")).toBeNull();
  });

  it("a press that barely moves, a drop outside and Escape all leave the order alone", () => {
    const { container, grip, onMove } = mount();
    layOut(container);
    const p = pointer(grip("Calendar"));
    p.down({ clientX: 10, clientY: 20 });
    p.move({ clientX: 12, clientY: 22 });
    p.up();
    p.down({ clientX: 10, clientY: 20 });
    p.move({ clientX: 10, clientY: 900 });
    p.up();
    p.down({ clientX: 10, clientY: 20 });
    p.move({ clientX: 10, clientY: 110 });
    fireEvent.keyDown(window, { key: "Escape" });
    p.up();
    expect(onMove).not.toHaveBeenCalled();
  });

  it("opens from the title, never from a trailing control, and no button holds another", () => {
    const onOpen = vi.fn();
    const { container, getByRole, getAllByRole, onPerson } = mount({ onOpen });
    fireEvent.click(getAllByRole("button", { name: "Peter" })[0]);
    expect(onPerson).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(getByRole("button", { name: "Report" }));
    expect(onOpen).toHaveBeenCalledWith("c");
    expect(container.querySelector("button button")).toBeNull();
  });

  it("without onOpen the title is text, and an empty table says so", () => {
    const { queryByRole, getByText } = mount();
    expect(queryByRole("button", { name: "Report" })).toBeNull();
    expect(getByText("Report")).toBeTruthy();
    expect(mount({ items: [] }).getByText("No obligations")).toBeTruthy();
  });

  it("without onRemove there is no x; with it each row ends in one that removes only that row", () => {
    expect(mount().queryByRole("button", { name: /^Remove/ })).toBeNull();
    const onRemove = vi.fn();
    const onOpen = vi.fn();
    const { getAllByRole, getByRole, container } = mount({ onRemove, onOpen });
    expect(getAllByRole("button", { name: /^Remove/ })).toHaveLength(3);
    const x = getByRole("button", { name: "Remove Sync" });
    // No visible text or tooltip: the name is for assistive tech only.
    expect(x.textContent?.trim()).toBe("");
    expect(x.getAttribute("title")).toBeNull();
    fireEvent.click(x);
    expect(onRemove).toHaveBeenCalledWith("b");
    expect(onOpen).not.toHaveBeenCalled();
    expect(container.querySelector("button button")).toBeNull();
    expect(container.querySelector(".sui-ranked-table")?.className).toContain(
      "sui-ranked-table--removable",
    );
  });

  it("with onRename a double click on the title edits it in place; a single click still opens the row", () => {
    const onRename = vi.fn();
    const onOpen = vi.fn();
    const { getByText, getByRole, container } = mount({ onRename, onOpen });
    fireEvent.click(getByText("Report"));
    expect(onOpen).toHaveBeenCalledWith("c");
    expect(getByRole("button", { name: "Open Report" })).toBeTruthy();
    fireEvent.dblClick(getByText("Report"));
    const input = container.querySelector("input") as HTMLInputElement;
    expect(input).toBeTruthy();
    fireEvent.input(input, { target: { value: "Quarterly report" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onRename).toHaveBeenCalledWith("c", "Quarterly report");
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(container.querySelector("button input")).toBeNull();
  });

  it("onRename without onOpen: the title edits, and a single click opens nothing", () => {
    const onRename = vi.fn();
    const { getByText, queryByRole, container } = mount({ onRename });
    fireEvent.click(getByText("Report"));
    expect(queryByRole("button", { name: /^Open/ })).toBeNull();
    fireEvent.dblClick(getByText("Report"));
    expect(container.querySelector("input")).toBeTruthy();
  });
});
