import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { BaseTable, DenseTable, type TableColumn } from "../Table";
import { nameCol, intCol } from "../Table/fields";
import { FieldTableSkeleton } from "./FieldTableSkeleton";
import { TableSkeleton } from "./TableSkeleton";

interface Order {
  name: string;
  total: number;
}

const columns = (read = (row: Order) => row.name): TableColumn<Order>[] => [
  { id: "name", header: "Name", accessor: read, sortable: true, sortValue: read },
  { id: "total", header: "Total", accessor: (row) => row.total.toFixed(2), align: "right" },
];

const SAMPLE: Order = { name: "North Yard", total: 4.5 };

const bars = (root: Element) => root.querySelectorAll("td .sui-skeleton-cover");

describe("TableSkeleton", () => {
  it("draws the real headers over a bar in each cell", () => {
    const { container } = render(() => <TableSkeleton columns={columns()} rows={4} sample={SAMPLE} />);
    const heads = [...container.querySelectorAll("th")].map((th) => th.textContent);
    expect(heads[0]).toContain("Name");
    expect(heads[1]).toBe("Total");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);
    expect(bars(container)).toHaveLength(8);
    expect(container.querySelector<HTMLElement>("td:last-child")?.style.textAlign).toBe("right");
  });

  it("draws the sample with the column's own renderer, under the bar", () => {
    const { container } = render(() => (
      <TableSkeleton columns={columns()} rows={2} sample={SAMPLE} />
    ));
    expect([...bars(container)].map((bar) => bar.textContent)).toEqual([
      "North Yard",
      "4.50",
      "North Yard",
      "4.50",
    ]);
  });

  it("stands each bar where the column's values stand", () => {
    const { container } = render(() => (
      <TableSkeleton columns={columns()} rows={1} sample={SAMPLE} />
    ));
    expect(container.querySelectorAll("td .sui-skeleton-cover--left")).toHaveLength(1);
    expect(container.querySelectorAll("td .sui-skeleton-cover--right")).toHaveLength(1);
  });

  it("does not sort on a click on a header", () => {
    const read = vi.fn((row: Order) => row.name);
    const { container } = render(() => (
      <TableSkeleton columns={columns(read)} rows={2} sample={SAMPLE} />
    ));
    read.mockClear();
    fireEvent.click(container.querySelector("th") as Element);
    expect(read).not.toHaveBeenCalled();
  });

  it("draws the table it is given", () => {
    const { container } = render(() => (
      <TableSkeleton table={DenseTable} columns={columns()} rows={1} sample={SAMPLE} />
    ));
    expect(container.querySelector(".hud-table--compact")).not.toBeNull();
  });

  it("leaves a header element to the real table", () => {
    const box = (<strong>All</strong>) as HTMLElement;
    const shared: TableColumn<Order>[] = [{ id: "x", header: box, accessor: (row) => row.name }];
    const { container } = render(() => (
      <>
        <BaseTable columns={shared} data={[{ name: "a", total: 1 }]} />
        <TableSkeleton columns={shared} rows={1} sample={SAMPLE} />
      </>
    ));
    const heads = container.querySelectorAll("th");
    expect(heads[0].contains(box)).toBe(true);
    expect(heads[1].textContent).toBe("All");
  });
});

describe("FieldTableSkeleton", () => {
  it("draws the field headers over bars", () => {
    const registry = {
      name: nameCol<Order>("name"),
      total: intCol<Order>("total"),
    };
    const { container } = render(() => (
      <FieldTableSkeleton fields={["name", "total"]} registry={registry} rows={3} maxRows={5} sample={SAMPLE} />
    ));
    expect([...container.querySelectorAll("th")].map((th) => th.textContent)).toEqual([
      "Name",
      "Total",
    ]);
    expect(bars(container)).toHaveLength(6);
  });
});
