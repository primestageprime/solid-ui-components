// A long table draws only the rows near the visible part. jsdom has no layout,
// so this file supplies one: a 200px scroller and 20px rows, placed by the real
// order of the rows and gaps above them.
import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { installRects, rectOf } from "../../test-utils/fakeRects";
import { installFakeSizer, type FakeSizer } from "../../test-utils/fakeSizer";
import { BaseTable } from "./BaseTable";
import { SelectableTable } from "./SelectableTable";
import { createSelectionStore } from "./createSelectionStore";
import { widest } from "./createTableWindow";
import type { TableColumn } from "./types";

const ROW = 20;
const VIEW = 200;

interface Item {
  id: string;
  n: number;
}
const items = (count: number): Item[] =>
  Array.from({ length: count }, (_, n) => ({ id: `i${n}`, n }));
const columns: TableColumn<Item>[] = [
  {
    id: "name",
    header: "Name",
    accessor: (r) => r.id,
    sortable: true,
    sortValue: (r) => r.n,
  },
  {
    id: "go",
    header: "Go",
    accessor: (r) => <button type="button">go {r.id}</button>,
  },
];

let sizer: FakeSizer;
let undo: (() => void)[] = [];

const heightOf = (el: Element): number => {
  if (el.matches(".hud-table__gap"))
    return Number.parseFloat(
      (el.firstElementChild as HTMLElement).style.height,
    );
  if (el.matches("tr")) return ROW;
  return [...el.children].reduce((sum, c) => sum + heightOf(c), 0);
};
const SCROLLER = ".hud-table__scroll, .hud-table--selectable";

beforeEach(() => {
  sizer = installFakeSizer();
  const restoreRects = installRects((el) => {
    const box = el.closest(SCROLLER);
    if (!box) return null;
    if (el === box)
      return rectOf({ left: 0, top: 0, width: 300, height: VIEW });
    const body = el.matches("tr") ? el.closest("tbody") : null;
    const above = body
      ? [...body.children].slice(0, [...body.children].indexOf(el))
      : [];
    return rectOf({
      left: 0,
      top: above.reduce((sum, c) => sum + heightOf(c), 0) - box.scrollTop,
      width: 300,
      height: heightOf(el),
    });
  });
  const real = window.getComputedStyle;
  window.getComputedStyle = ((el: Element, pseudo?: string | null) => ({
    overflowY: el.matches(SCROLLER) ? "auto" : "visible",
    height: real(el, pseudo).height,
  })) as typeof getComputedStyle;
  undo = [
    restoreRects,
    () => {
      window.getComputedStyle = real;
    },
    () => sizer.restore(),
  ];
});
afterEach(() => {
  for (const f of undo) f();
});

const rows = (c: Element) => [
  ...c.querySelectorAll<HTMLTableRowElement>("tbody tr.hud-table__row"),
];
const names = (c: Element) => rows(c).map((r) => r.cells[0]!.textContent);
const scrollTo = (c: Element, top: number) => {
  const box = c.querySelector(SCROLLER)!;
  box.scrollTop = top;
  fireEvent.scroll(box);
};
const tableHeight = (c: Element) => heightOf(c.querySelector("tbody")!);

const show = (data: Item[], extra: Record<string, unknown> = {}) =>
  render(() => (
    <BaseTable<Item>
      data={data}
      columns={columns}
      maxHeight="200px"
      {...extra}
    />
  )).container;

describe("a long table", () => {
  it("draws all of 100 rows, with no window attributes", () => {
    const c = show(items(100), { striped: true });
    expect(rows(c)).toHaveLength(100);
    expect(c.querySelector("[data-row-key]")).toBeNull();
    expect(c.querySelector("[aria-rowindex]")).toBeNull();
    expect(c.querySelector("[aria-rowcount]")).toBeNull();
    expect(c.querySelector(".hud-table--windowed")).toBeNull();
  });

  it("draws only the rows near the view, and keeps the scroll length", () => {
    const c = show(items(10_000));
    expect(rows(c).length).toBeLessThan(40);
    expect(tableHeight(c)).toBe(10_000 * ROW);
  });

  it("draws the rows a scroll brings in, still at full length", () => {
    const c = show(items(10_000));
    scrollTo(c, 100_000);
    expect(names(c)).toContain("i5000");
    expect(names(c)).not.toContain("i20");
    expect(tableHeight(c)).toBe(10_000 * ROW);
  });

  it("tells a screen reader the row count and each row's place", () => {
    const c = show(items(10_000));
    scrollTo(c, 100_000);
    expect(c.querySelector("table")!.getAttribute("aria-rowcount")).toBe(
      "10001",
    );
    expect(c.querySelector("thead tr")!.getAttribute("aria-rowindex")).toBe(
      "1",
    );
    const row = rows(c).find((r) => r.cells[0]!.textContent === "i5000")!;
    expect(row.getAttribute("aria-rowindex")).toBe("5002");
  });

  it("hands callbacks the row's place in the data, not on the page", () => {
    const seen: number[] = [];
    const c = show(items(10_000), {
      onRowClick: (_: Item, i: number) => seen.push(i),
    });
    scrollTo(c, 100_000);
    fireEvent.click(rows(c).find((r) => r.cells[0]!.textContent === "i5000")!);
    expect(seen).toEqual([5000]);
  });

  it("stripes by place in the data", () => {
    const c = show(items(10_000), { striped: true });
    scrollTo(c, 100_000);
    const striped = (name: string) =>
      rows(c)
        .find((r) => r.cells[0]!.textContent === name)!
        .hasAttribute("data-stripe");
    expect(striped("i5001")).toBe(true);
    expect(striped("i5000")).toBe(false);
  });

  it("keeps the focused row and its neighbours drawn, and focus on it", () => {
    const c = show(items(10_000));
    const button = rows(c)[3]!.querySelector("button")!;
    button.focus();
    fireEvent.focusIn(button);
    scrollTo(c, 100_000);
    expect(document.activeElement).toBe(button);
    expect(names(c)).toEqual(
      expect.arrayContaining(["i2", "i3", "i4", "i5000"]),
    );
  });

  it("keeps the last row drawn, for Shift+Tab", () => {
    expect(names(show(items(10_000)))).toContain("i9999");
  });

  it("sorts every row, not only the drawn ones", () => {
    const c = show(items(10_000));
    const sort = c.querySelector("th")!;
    fireEvent.click(sort);
    fireEvent.click(sort);
    expect(names(c)[0]).toBe("i9999");
  });

  it("follows the data as it shrinks and grows", () => {
    const [data, setData] = createSignal(items(10_000));
    const c = render(() => (
      <BaseTable<Item> data={data()} columns={columns} maxHeight="200px" />
    )).container;
    scrollTo(c, 100_000);
    setData(items(3));
    expect(names(c)).toEqual(["i0", "i1", "i2"]);
    setData(items(500));
    expect(rows(c).length).toBeLessThan(60);
  });

  it("draws every row to print, then windows again", () => {
    const c = show(items(500));
    window.dispatchEvent(new Event("beforeprint"));
    expect(rows(c)).toHaveLength(500);
    window.dispatchEvent(new Event("afterprint"));
    expect(rows(c).length).toBeLessThan(40);
  });

  it("is what SelectableTable does too, keeping what is selected", () => {
    const store = createSelectionStore();
    const c = render(() => (
      <SelectableTable<Item>
        data={items(10_000)}
        columns={columns}
        getRowId={(r) => r.id}
        selectionStore={store}
        maxHeight="200px"
      />
    )).container;
    expect(rows(c).length).toBeLessThan(40);
    store.setSelected(new Set(["i5000"]));
    scrollTo(c, 100_000);
    const row = rows(c).find((r) => r.cells[1]!.textContent === "i5000")!;
    expect(row.querySelector("input")!.checked).toBe(true);
    expect(row.getAttribute("aria-rowindex")).toBe("5002");
  });
});

describe("widest", () => {
  it("keeps the wider of each column, and the same list when none grew", () => {
    const held = [10, 20];
    expect(widest(held, [15, 5])).toEqual([15, 20]);
    expect(widest(held, [5, 20])).toBe(held);
    expect(widest(held, [1, 2, 3])).toEqual([1, 2, 3]);
  });
});

describe("a dragged row", () => {
  it("stays drawn while it is scrolled away, until the drag ends", () => {
    const c = show(items(10_000));
    const row = rows(c)[3]!;
    fireEvent.dragStart(row);
    scrollTo(c, 100_000);
    expect(names(c)).toContain("i3");
    fireEvent.dragEnd(row);
    expect(names(c)).not.toContain("i3");
  });
});

describe("a long table that scrolls", () => {
  it("leaves a drawn row's actions alone, and focus on them", () => {
    const calls: number[] = [];
    const c = show(items(10_000), {
      rowActions: (r: Item, i: number) => {
        calls.push(i);
        return <button type="button">del {r.id}</button>;
      },
    });
    const button = rows(c)[3]!.querySelectorAll("button")[1]!;
    button.focus();
    fireEvent.focusIn(button);
    calls.length = 0;
    scrollTo(c, 100_000);
    expect(document.activeElement).toBe(button);
    expect(calls).not.toContain(3);
    calls.length = 0;
    scrollTo(c, 100_040);
    expect(calls).not.toContain(5000 + 2);
  });

  it("drops held widths when the columns change", () => {
    const [cols, setCols] = createSignal(columns);
    const c = render(() => (
      <BaseTable<Item> data={items(500)} columns={cols()} maxHeight="200px" />
    )).container;
    scrollTo(c, 2000);
    expect(c.querySelectorAll("col")).toHaveLength(2);
    setCols([columns[0]!]);
    expect(c.querySelectorAll("col")).toHaveLength(0);
    scrollTo(c, 3000);
    setCols([{ ...columns[1]!, id: "other" }]);
    expect(c.querySelectorAll("col")).toHaveLength(0);
  });

  it("keeps a selectable table's stripes when a row is selected", () => {
    const store = createSelectionStore();
    const c = render(() => (
      <SelectableTable<Item>
        data={items(500)}
        columns={columns}
        getRowId={(r) => r.id}
        selectionStore={store}
        maxHeight="200px"
        striped
      />
    )).container;
    const second = () => rows(c)[1]!;
    expect(second().hasAttribute("data-stripe")).toBe(true);
    store.setSelected(new Set(["i1"]));
    expect(second().classList.contains("hud-table__row--selected")).toBe(true);
    expect(second().hasAttribute("data-stripe")).toBe(true);
  });
});

describe("a long table given new row objects on each read", () => {
  it("still knows each drawn row's place", () => {
    const store = createSelectionStore();
    const c = render(() => (
      <SelectableTable<Item>
        data={items(500)}
        columns={columns}
        getRowId={(r) => r.id}
        selectionStore={store}
        maxHeight="200px"
      />
    )).container;
    scrollTo(c, 4000);
    const row = rows(c).find((r) => r.cells[1]!.textContent === "i200")!;
    expect(row.getAttribute("aria-rowindex")).toBe("202");
  });
});

describe("a long table whose row heights depend on what is drawn", () => {
  // A much wider cell re-wraps every row, so drawing it moves it out of view
  // and leaving it out brings it back.
  it("settles instead of redrawing for ever, and still follows a scroll", () => {
    const tall = (el: Element) =>
      el.closest("tbody")!.querySelector('[data-row-key="i200"]') ? 40 : 20;
    const flips = installRects((el) => {
      const box = el.closest(".hud-table__scroll");
      if (!box) return null;
      if (el === box)
        return rectOf({ left: 0, top: 0, width: 300, height: VIEW });
      const size = (e: Element): number =>
        e.matches(".hud-table__gap")
          ? heightOf(e)
          : e.matches("tr")
            ? tall(e)
            : [...e.children].reduce((sum, c) => sum + size(c), 0);
      const above = el.matches("tr")
        ? [...el.parentElement!.children].slice(
            0,
            [...el.parentElement!.children].indexOf(el),
          )
        : [];
      return rectOf({
        left: 0,
        top: above.reduce((sum, c) => sum + size(c), 0) - box.scrollTop,
        width: 300,
        height: size(el),
      });
    });
    const c = show(items(500));
    scrollTo(c, 4000);
    scrollTo(c, 6000);
    expect(names(c).length).toBeLessThan(60);
    expect(names(c)).not.toContain("i200");
    flips();
  });
});
