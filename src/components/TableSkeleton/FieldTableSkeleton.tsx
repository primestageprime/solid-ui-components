// ============================================
// FieldTableSkeleton — Composite (Depth 3)
// Tags: shows:placeholder, shows:table, does:view, data:table, role:panel
// Zero CSS. Composes FieldTable and SkeletonLine.
//
// `TableSkeleton` for a `FieldTable`: give it the same fields, registry and
// `maxRows`, and a made-up row. With no `maxRows` it fills its parent, as FieldTable does.
// ============================================
import type { JSX } from "solid-js";
import { map } from "../../fn";
import { type FieldCol, FieldTable, type FieldTableProps } from "../Table/fields";
import { sampleRows, skeletonColumn } from "./skeletonColumns";

export interface FieldTableSkeletonProps<T>
  extends Pick<FieldTableProps<T>, "fields" | "registry" | "maxRows"> {
  /** How many rows you expect. */
  rows: number;
  /** A made-up row with typical values, never seen. See `TableSkeleton`. */
  sample: T;
}

const skeletonRegistry = <T,>(
  registry: FieldTableProps<T>["registry"],
): FieldTableProps<T>["registry"] =>
  Object.fromEntries(
    map(([id, column]: [string, FieldCol<T>]) => [id, skeletonColumn<T, FieldCol<T>>(column)] as const)(
      Object.entries(registry),
    ),
  );

export function FieldTableSkeleton<T>(props: FieldTableSkeletonProps<T>): JSX.Element {
  return (
    <FieldTable
      data={sampleRows(props.sample, props.rows)}
      fields={props.fields}
      registry={skeletonRegistry(props.registry)}
      maxRows={props.maxRows}
    />
  );
}
