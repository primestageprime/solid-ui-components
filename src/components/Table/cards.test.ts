import { describe, expect, it } from "vitest";
import { cardLabel, cardRole, stacksToCards, titleColumn } from "./cards";
import type { TableColumn } from "./types";

type Row = { id: string };
const col = (id: string, extra: Partial<TableColumn<Row>> = {}): TableColumn<Row> => ({
  id,
  header: id,
  accessor: "id",
  ...extra,
});

describe("card form", () => {
  it("keeps a table of two columns or fewer", () => {
    expect([1, 2, 3].map(stacksToCards)).toEqual([false, false, true]);
  });
  it("titles the card with the first non-actions column, unless one is marked", () => {
    expect(titleColumn([col("x", { card: "actions" }), col("a"), col("b")])?.id).toBe("a");
    expect(titleColumn([col("n"), col("name", { card: "title" })])?.id).toBe("name");
  });
  it("names each cell's place on the card", () => {
    const columns = [col("a"), col("b"), col("act", { card: "actions" })];
    const title = titleColumn(columns);
    expect(columns.map((c) => cardRole(c, title))).toEqual(["title", "field", "actions"]);
  });
  it("finds the title when the caller rebuilds its columns on each read", () => {
    const build = () => [col("a"), col("b"), col("c")];
    const title = titleColumn(build());
    expect(build().map((c) => cardRole(c, title))).toEqual(["title", "field", "field"]);
  });
  it("labels a field from a text header, with its group", () => {
    expect(cardLabel(col("a", { header: "Added" }))).toBe("Added");
    expect(cardLabel(col("a", { header: "Read", group: "Mail" }))).toBe("Mail Read");
    expect(cardLabel(col("a", { header: "" }))).toBeUndefined();
  });
});
