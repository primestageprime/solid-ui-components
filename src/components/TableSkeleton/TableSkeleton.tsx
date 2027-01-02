// ============================================
// TableSkeleton — Composite (Depth 2)
// Tags: shows:placeholder, shows:table, does:view, data:table, role:panel
// Zero CSS. Composes BaseTable (or the table you name) and SkeletonLine.
//
// A table while its rows load. It IS the real table, with the real columns, and
// it draws a made-up row under bars. So the header, the column widths and the
// row height are the table's own, and the swap to real rows moves nothing. Give
// it the same `columns` and the same `table` as the content.
//
//   <TableSkeleton table={StripedTable} columns={columns} rows={8} sample={ORDER} />
//
// A `FieldTable` takes fields, not columns: use `FieldTableSkeleton`.
// ============================================
import { type JSX, mergeProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import { map } from "../../fn";
import { BaseTable, type BaseTableProps, type TableColumn } from "../Table";
import { sampleRows, skeletonColumn } from "./skeletonColumns";

export interface TableSkeletonProps<T extends object> {
  /** The columns of the table that will stand here. */
  columns: TableColumn<T>[];
  /** How many rows you expect. */
  rows: number;
  /** A made-up row with typical values. It is never seen: it gives each bar its
   *  width and each row its height. */
  sample: T;
  /** The table that will stand here, e.g. `DenseTable`. Default `BaseTable`. */
  table?: (props: BaseTableProps<object>) => JSX.Element;
}

const ignoreSort = (): void => {};

export function TableSkeleton<T extends object>(rawProps: TableSkeletonProps<T>): JSX.Element {
  const props = mergeProps({ table: BaseTable<object> }, rawProps);
  return (
    <Dynamic
      component={props.table}
      data={sampleRows(props.sample, props.rows)}
      columns={map(skeletonColumn<T, TableColumn<T>>)(props.columns) as unknown as TableColumn<object>[]}
      // The caller owns the sort, and never sorts: there is nothing to sort.
      sort={null}
      onSortChange={ignoreSort}
      aria-hidden="true"
      inert
    />
  );
}
