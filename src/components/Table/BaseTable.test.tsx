import { describe, it, expect, vi } from "vitest";
import { createSignal } from "../../internal/solid-compat";
import { render, fireEvent } from "@solidjs/testing-library";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { BaseTable } from "./BaseTable";
import type { TableColumn, TableRowSpan, TableSort } from "./types";

interface Row {
  week: string;
  calls: number;
  a: number;
  b: number;
  c: number;
  partial?: boolean;
}

const COLUMNS: TableColumn<Row>[] = [
  { id: "week", header: "Week", accessor: "week" },
  { id: "calls", header: "Calls", accessor: "calls" },
  { id: "a", header: "A", accessor: "a" },
  { id: "b", header: "B", accessor: "b" },
  { id: "c", header: "C", accessor: "c" },
];

const DATA: Row[] = [
  { week: "W1", calls: 3, a: 1, b: 2, c: 3 },
  { week: "W2", calls: 5, a: 4, b: 5, c: 6, partial: true },
];

const bodyRows = (container: HTMLElement) =>
  Array.from(container.querySelectorAll(".hud-table__body .hud-table__row"));

describe("BaseTable spanRow (tail-collapse)", () => {
  it("renders all cells normally when spanRow is absent", () => {
    const { container } = render(() => (
      <BaseTable data={DATA} columns={COLUMNS} />
    ));
    const rows = bodyRows(container);
    expect(rows[0].querySelectorAll("td").length).toBe(5);
    expect(container.querySelector(".hud-table__cell--span")).toBeNull();
  });

  it("collapses the tail from fromColumnId into one spanning cell", () => {
    const spanRow = (row: Row): TableRowSpan | null =>
      row.partial
        ? { fromColumnId: "a", content: <span>2 of 5 evaluated</span> }
        : null;

    const { container, getByText } = render(() => (
      <BaseTable data={DATA} columns={COLUMNS} spanRow={spanRow} />
    ));
    const rows = bodyRows(container);

    // Normal row: 5 cells, no span.
    expect(rows[0].querySelectorAll("td").length).toBe(5);
    expect(rows[0].querySelector(".hud-table__cell--span")).toBeNull();

    // Partial row: 2 leading cells + 1 spanning cell = 3 <td>.
    const tds = rows[1].querySelectorAll("td");
    expect(tds.length).toBe(3);
    const span = rows[1].querySelector(
      ".hud-table__cell--span",
    ) as HTMLTableCellElement;
    expect(span).not.toBeNull();
    expect(span.colSpan).toBe(3); // columns.length(5) - fromIndex(2)
    expect(getByText("2 of 5 evaluated")).toBeTruthy();
    // Leading cells are the first two columns' values.
    expect(tds[0].textContent).toBe("W2");
    expect(tds[1].textContent).toBe("5");
  });

  it("includes the rowActions column in the span colspan", () => {
    const spanRow = (row: Row): TableRowSpan | null =>
      row.partial ? { fromColumnId: "a", content: <span>partial</span> } : null;

    const { container } = render(() => (
      <BaseTable
        data={DATA}
        columns={COLUMNS}
        spanRow={spanRow}
        rowActions={() => <button type="button">Run</button>}
      />
    ));
    const rows = bodyRows(container);

    // Normal row gains a trailing actions cell → 6 cells.
    expect(rows[0].querySelectorAll("td").length).toBe(6);

    // Partial row: 2 leading + 1 span (no separate actions cell); colspan = 3 + 1.
    const tds = rows[1].querySelectorAll("td");
    expect(tds.length).toBe(3);
    expect(rows[1].querySelector(".hud-table__actions-cell")).toBeNull();
    const span = rows[1].querySelector(
      ".hud-table__cell--span",
    ) as HTMLTableCellElement;
    expect(span.colSpan).toBe(4);
  });

  it("falls back to normal rendering when fromColumnId is unknown", () => {
    const spanRow = (): TableRowSpan => ({
      fromColumnId: "nope",
      content: <span>x</span>,
    });
    const { container } = render(() => (
      <BaseTable data={DATA} columns={COLUMNS} spanRow={spanRow} />
    ));
    const rows = bodyRows(container);
    expect(rows[1].querySelectorAll("td").length).toBe(5);
    expect(container.querySelector(".hud-table__cell--span")).toBeNull();
  });
});

describe("BaseTable sorting", () => {
  interface SRow {
    name: string;
    score: number;
    when: Date;
    note: string | null;
  }

  const SCOLUMNS: TableColumn<SRow>[] = [
    { id: "name", header: "Name", accessor: "name", sortable: true },
    { id: "score", header: "Score", accessor: "score", sortable: true },
    { id: "when", header: "When", accessor: "when", sortable: true },
    { id: "note", header: "Note", accessor: "note", sortable: true },
  ];

  const SDATA: SRow[] = [
    { name: "Charlie", score: 20, when: new Date("2021-01-01"), note: "z" },
    { name: "alice", score: 5, when: new Date("2020-06-01"), note: null },
    { name: "Bob", score: 12, when: new Date("2022-03-01"), note: "a" },
  ];

  // Rows are identified by their first cell (the `name` column) regardless of
  // which column is sorted, so the order of names is the observable outcome.
  const names = (container: HTMLElement) =>
    bodyRows(container).map((r) => r.querySelector("td")?.textContent);

  const clickHeader = (container: HTMLElement, label: string) => {
    const th = Array.from(container.querySelectorAll("th")).find((el) =>
      el.textContent?.includes(label),
    );
    if (!th) throw new Error(`no header matching ${label}`);
    fireEvent.click(th);
  };

  it("sorts strings case-insensitively via localeCompare", () => {
    const { container } = render(() => (
      <BaseTable data={SDATA} columns={SCOLUMNS} />
    ));
    clickHeader(container, "Name");
    expect(names(container)).toEqual(["alice", "Bob", "Charlie"]);
    clickHeader(container, "Name"); // desc
    expect(names(container)).toEqual(["Charlie", "Bob", "alice"]);
  });

  it("sorts numbers ascending and descending", () => {
    const { container } = render(() => (
      <BaseTable data={SDATA} columns={SCOLUMNS} />
    ));
    clickHeader(container, "Score");
    expect(names(container)).toEqual(["alice", "Bob", "Charlie"]);
    clickHeader(container, "Score");
    expect(names(container)).toEqual(["Charlie", "Bob", "alice"]);
  });

  it("sorts Date values chronologically", () => {
    const { container } = render(() => (
      <BaseTable data={SDATA} columns={SCOLUMNS} />
    ));
    clickHeader(container, "When");
    expect(names(container)).toEqual(["alice", "Charlie", "Bob"]);
  });

  it("keeps null values last on ascending sort", () => {
    const { container } = render(() => (
      <BaseTable data={SDATA} columns={SCOLUMNS} />
    ));
    clickHeader(container, "Note");
    expect(names(container)).toEqual(["Bob", "Charlie", "alice"]);
  });

  it("returns to original order on the third click", () => {
    const { container } = render(() => (
      <BaseTable data={SDATA} columns={SCOLUMNS} />
    ));
    clickHeader(container, "Score"); // asc
    clickHeader(container, "Score"); // desc
    clickHeader(container, "Score"); // cleared
    expect(names(container)).toEqual(["Charlie", "alice", "Bob"]);
  });
});

// Controlled sort: the caller owns the sort state AND the row order. BaseTable
// draws the indicators from `sort` and reports header clicks; it never
// reorders `data` itself. TreeTable needs this to sort siblings in its tree.
describe("BaseTable controlled sort", () => {
  interface CRow {
    name: string;
    score: number;
  }
  const CCOLUMNS: TableColumn<CRow>[] = [
    { id: "name", header: "Name", accessor: "name", sortable: true },
    { id: "score", header: "Score", accessor: "score", sortable: true },
    { id: "plain", header: "Plain", accessor: () => "-" },
  ];
  const CDATA: CRow[] = [
    { name: "b", score: 2 },
    { name: "a", score: 1 },
    { name: "c", score: 3 },
  ];
  const names = (container: HTMLElement) =>
    bodyRows(container).map((r) => r.querySelector("td")?.textContent);
  const th = (container: HTMLElement, label: string): HTMLElement => {
    const el = Array.from(container.querySelectorAll("th")).find((h) =>
      h.textContent?.includes(label),
    );
    if (!el) throw new Error(`no header matching ${label}`);
    return el;
  };

  it("renders data in the given order and reports the next sort on a header click", () => {
    const onSortChange = vi.fn();
    const { container } = render(() => (
      <BaseTable
        data={CDATA}
        columns={CCOLUMNS}
        sort={{ columnId: "score", direction: "desc" }}
        onSortChange={onSortChange}
      />
    ));
    expect(names(container)).toEqual(["b", "a", "c"]);
    fireEvent.click(th(container, "Score"));
    expect(onSortChange).toHaveBeenLastCalledWith(null);
    fireEvent.click(th(container, "Name"));
    expect(onSortChange).toHaveBeenLastCalledWith({
      columnId: "name",
      direction: "asc",
    });
    expect(names(container)).toEqual(["b", "a", "c"]);
  });

  it("puts a sortable label on a button that sorts once, and no button on a plain column", () => {
    const onSortChange = vi.fn();
    const { container } = render(() => (
      <BaseTable
        data={CDATA}
        columns={CCOLUMNS}
        sort={null}
        onSortChange={onSortChange}
      />
    ));
    const button = th(container, "Score").querySelector("button");
    if (!button) throw new Error("the sortable header has no button");
    // A key press on a button is a click: jsdom does not make it, a browser does.
    button.focus();
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    expect(onSortChange).toHaveBeenCalledTimes(1);
    expect(onSortChange).toHaveBeenLastCalledWith({
      columnId: "score",
      direction: "asc",
    });
    expect(button.querySelector("[aria-hidden]")?.textContent).toBe("⇅");
    expect(th(container, "Plain").querySelector("button")).toBeNull();
  });

  it("cycles asc to desc for the sorted column", () => {
    const onSortChange = vi.fn();
    const { container } = render(() => (
      <BaseTable
        data={CDATA}
        columns={CCOLUMNS}
        sort={{ columnId: "name", direction: "asc" }}
        onSortChange={onSortChange}
      />
    ));
    fireEvent.click(th(container, "Name"));
    expect(onSortChange).toHaveBeenLastCalledWith({
      columnId: "name",
      direction: "desc",
    });
  });

  it("ignores a click on a column that is not sortable", () => {
    const onSortChange = vi.fn();
    const { container } = render(() => (
      <BaseTable
        data={CDATA}
        columns={CCOLUMNS}
        sort={null}
        onSortChange={onSortChange}
      />
    ));
    fireEvent.click(th(container, "Plain"));
    expect(onSortChange).not.toHaveBeenCalled();
  });

  it("follows the sort prop for the indicator and aria-sort", () => {
    const [sort, setSort] = createSignal<TableSort | null>({
      columnId: "score",
      direction: "asc",
    });
    const { container } = render(() => (
      <BaseTable
        data={CDATA}
        columns={CCOLUMNS}
        sort={sort()}
        onSortChange={setSort}
      />
    ));
    expect(th(container, "Score").getAttribute("aria-sort")).toBe("ascending");
    expect(th(container, "Name").getAttribute("aria-sort")).toBeNull();
    fireEvent.click(th(container, "Score"));
    expect(th(container, "Score").getAttribute("aria-sort")).toBe("descending");
    expect(
      th(container, "Score").classList.contains(
        "hud-table__header-cell--sorted",
      ),
    ).toBe(true);
  });
});

describe("BaseTable uncontrolled sort sets aria-sort", () => {
  it("marks the sorted header", () => {
    const { container } = render(() => (
      <BaseTable
        data={[{ n: 2 }, { n: 1 }]}
        columns={[{ id: "n", header: "N", accessor: "n", sortable: true }]}
      />
    ));
    const header = container.querySelector("th") as HTMLElement;
    expect(header.getAttribute("aria-sort")).toBeNull();
    fireEvent.click(header);
    expect(header.getAttribute("aria-sort")).toBe("ascending");
  });
});

// Cross-highlight driven from OUTSIDE the table (a chart bar hovered → its
// row lit), which CSS :hover cannot express. Contract-scheduler, 2026-09-29.
describe("BaseTable highlighted", () => {
  it("marks exactly the rows the predicate holds for, and follows it reactively", () => {
    const [week, setWeek] = createSignal<string | null>("W2");
    const { container } = render(() => (
      <BaseTable
        data={DATA}
        columns={COLUMNS}
        highlighted={(row) => row.week === week()}
      />
    ));
    const lit = () =>
      bodyRows(container).map((r) =>
        r.classList.contains("hud-table__row--highlighted"),
      );
    expect(lit()).toEqual([false, true]);
    setWeek("W1");
    expect(lit()).toEqual([true, false]);
    setWeek(null);
    expect(lit()).toEqual([false, false]);
  });
});

describe("BaseTable flush", () => {
  it("marks the frame flush only when flush is set", () => {
    const flush = render(() => <BaseTable data={DATA} columns={COLUMNS} flush />);
    expect(flush.container.querySelector(".hud-table.hud-table--flush")).not.toBeNull();
    const framed = render(() => <BaseTable data={DATA} columns={COLUMNS} />);
    expect(framed.container.querySelector(".hud-table--flush")).toBeNull();
  });
});

describe("BaseTable header alignment", () => {
  it("puts the column's align on the header cell, so its label and sort mark follow it", () => {
    const columns: TableColumn<Row>[] = [
      { id: "week", header: "Week", accessor: "week" },
      { id: "calls", header: "Calls", accessor: "calls", align: "right", sortable: true },
      { id: "a", header: "A", accessor: "a", align: "center" },
    ];
    const { container } = render(() => (
      <BaseTable data={DATA} columns={columns} />
    ));
    const ths = Array.from(container.querySelectorAll("th"));
    expect(ths.map((t) => t.className.match(/hud-table__header-cell--align-\w+/)?.[0])).toEqual([
      undefined,
      "hud-table__header-cell--align-right",
      "hud-table__header-cell--align-center",
    ]);
    const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "Table.css"), "utf8");
    expect(css).toMatch(
      /\.hud-table__header-cell--align-right \.hud-table__header-content\s*\{\s*justify-content: flex-end;/,
    );
    expect(css).toMatch(
      /\.hud-table__header-cell--align-center \.hud-table__header-content\s*\{\s*justify-content: center;/,
    );
  });
});
