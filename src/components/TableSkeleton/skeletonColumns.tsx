// ============================================
// skeletonColumn — pure helpers of TableSkeleton (Depth 2)
// Tags: shows:placeholder, shows:table, does:view, data:table, role:cell
// A column as it is while the rows load: the same header, width and alignment,
// and the column's own renderer on a sample row, under a bar. So a cell is as
// high and as wide as it will be, whatever the renderer draws.
// ============================================
import type { JSX } from "solid-js";
import { FillSkeletonLine, SkeletonCover } from "../SkeletonLine";
import { type TableColumn, getCellValue } from "../Table";

/** `count` rows, each a copy of the sample: a table keys its rows by object. */
export const sampleRows = <T,>(sample: T, count: number): T[] =>
  Array.from({ length: count }, () => ({ ...sample }));

/** A header to draw a second time. An element can stand in one place only, so
 *  the real table would take it from this one: draw a copy. */
const headerCopy = (header: string | JSX.Element): string | JSX.Element => {
  if (typeof header === "string") return header;
  return typeof Node !== "undefined" && header instanceof Node ? (
    header.cloneNode(true)
  ) : (
    <FillSkeletonLine />
  );
};

/** The column with a bar over each cell. */
export const skeletonColumn = <
  T,
  C extends Pick<TableColumn<T>, "header" | "accessor" | "align">,
>(
  column: C,
) => ({
  ...column,
  header: headerCopy(column.header),
  accessor: (row: T) => (
    <SkeletonCover align={column.align}>{getCellValue(row, column)}</SkeletonCover>
  ),
});
