import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { textCol } from "./columnHelpers";
import { CompactTable, DenseTable } from "./variants";

const data = [{ id: "a", name: "Rent" }];
const columns = [textCol<(typeof data)[number]>("name", "Name")];

describe("DenseTable", () => {
  it("has compact rows and no height cap; CompactTable has the cap", () => {
    const dense = render(() => <DenseTable data={data} columns={columns} />).container;
    const capped = render(() => <CompactTable data={data} columns={columns} />).container;
    expect(dense.querySelector(".hud-table--compact")).not.toBeNull();
    expect(dense.innerHTML).not.toContain("300px");
    expect(capped.innerHTML).toContain("300px");
  });
});
