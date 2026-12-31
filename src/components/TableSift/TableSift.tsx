// ============================================
// TableSift — Composite (Depth 3)
// Tags: shows:field, shows:menu, shows:count, does:filter, does:search, does:sort, data:table, data:tree, role:header
// Owns zero CSS files and zero inline style={}: composes FilterBox and Picker.
//
// The filter and the sort of a table, in one short line over it (Adlai, 2026-12-31:
// "all tables should have that ability"). It goes around ANY table:
//
//   (▽ (Pinned ×)  loader          ×)  4 of 25 (Newest ▾)
//   ┌──────────────────────────────────────────────────┐
//   │ the table, with the rows that are left           │
//
//   <SiftedTable what="invoices" rows={invoices()} by={BY}>
//     {(rows) => <BaseTable data={rows()} columns={COLUMNS} />}
//   </SiftedTable>
//
// `SiftedTreeTable` and `SiftedAssemblyTree` have it built in. A table with
// several columns sorts by its headers, so give it no `sorts` and it gets no
// menu. A list with one column has no such headers: there the menu sorts.
//
// The line is not in the table's frame, which would clip the list of filters.
//
// Use for: a table, tree or list that a person searches, filters or sorts.
// ============================================
import { type Accessor, type JSX, Show, createComputed, createMemo, createSignal, on, splitProps } from "solid-js";
import { filter, map } from "../../fn";
import type { TableRow } from "../Table/types";
import { AssemblyTree, type AssemblyTreeProps } from "../AssemblyTree";
import { FilterBox } from "../FilterBox";
import { ClusterRow, GrowBox } from "../Layout";
import { Picker } from "../Picker";
import { NoWrapSublabel } from "../Text";
import { TreeTable, type TreeTableProps } from "../TreeTable";
import { SiftFrame } from "./TableSiftParts";
import { type SiftTools, createSift } from "./createSift";
import type { Sifting } from "./sift";

type Left = Pick<SiftTools, "shown" | "total" | "narrowed">;
/** "4 of 25" while a filter is on, or `null`. */
const countOf = (tools: Left): string | null => (tools.narrowed ? `${tools.shown} of ${tools.total}` : null);
const emptyOf = (what: string, tools: Left): string => (tools.narrowed ? `No ${what} match your filter.` : `No ${what} yet.`);

interface SiftBarProps<S extends string> {
  /** What the rows are, in a sentence: "scenarios". */
  what: string;
  tools: SiftTools<S>;
  /** How many rows are left: "4 of 25". */
  count?: string | null;
}
/** The line itself. */
const SiftBar = <S extends string>(props: SiftBarProps<S>): JSX.Element => (
  <ClusterRow>
    <GrowBox>
      <FilterBox label={`Filter ${props.what}`} placeholder="Filter" {...props.tools.filter} />
    </GrowBox>
    <Show when={props.count}>{(count) => <NoWrapSublabel>{count()}</NoWrapSublabel>}</Show>
    <Show when={props.tools.sort}>
      {(sort) => <Picker label={`Sort ${props.what} by`} options={sort().options} picked={sort().picked} onPick={(id) => sort().onPick(id)} />}
    </Show>
  </ClusterRow>
);

export interface SiftedTableProps<T, S extends string> {
  what: string;
  rows: readonly T[];
  by: Sifting<T, S>;
  /** The table fills the height left, and scrolls in it. Pair with a `fill` table. */
  fill?: boolean;
  /** Any table. It is called once, so typing only changes its rows. */
  children: (rows: Accessor<T[]>, emptyMessage: Accessor<string>) => JSX.Element;
}
/** The line says how many are left. */
const Counted = <S extends string>(props: Omit<SiftBarProps<S>, "count"> & { fill?: boolean; children: JSX.Element }): JSX.Element => (
  <SiftFrame bar={<SiftBar what={props.what} tools={props.tools} count={countOf(props.tools)} />} fill={props.fill}>{props.children}</SiftFrame>
);
export const SiftedTable = <T, S extends string = string>(props: SiftedTableProps<T, S>): JSX.Element => {
  const sift = createSift<T, S>({ rows: () => props.rows, by: () => props.by });
  return (
    <Counted what={props.what} tools={sift.tools} fill={props.fill}>
      {props.children(() => [...sift.rows()], () => emptyOf(props.what, sift.tools))}
    </Counted>
  );
};

export interface SiftedTreeTableProps<T extends TableRow, S extends string> extends Omit<TreeTableProps<T>, "data" | "emptyMessage"> {
  what: string;
  /** The root rows. A root stays, with all that is under it, when the filter keeps it. */
  data: readonly T[];
  by: Sifting<T, S>;
}
/** A TreeTable with the filter and the sort built in. A root that the words found
 *  by something inside it stands open, so the reason shows. A person can close it,
 *  and `expanded` holds again once the words are gone. */
export const SiftedTreeTable = <T extends TableRow, S extends string = string>(props: SiftedTreeTableProps<T, S>): JSX.Element => {
  const [own, table] = splitProps(props, ["what", "data", "by", "expanded", "onToggle"]);
  const sift = createSift<T, S>({ rows: () => own.data, by: () => own.by });
  const found = createMemo((): ReadonlySet<string> =>
    new Set(map((row: T) => table.getRowId(row), filter((row: T) => sift.foundBy(row) !== null, [...sift.rows()]))));
  /** The found roots that a person closed, for the words as they are. */
  const [closed, setClosed] = createSignal<ReadonlySet<string>>(new Set());
  createComputed(on(() => sift.tools.filter.words, () => setClosed(new Set<string>()), { defer: true }));
  const expanded = createMemo((): ReadonlySet<string> =>
    new Set([...filter((id) => !found().has(id), [...own.expanded]), ...filter((id) => !closed().has(id), [...found()])]));
  const toggle = (id: string): void => {
    if (!found().has(id)) own.onToggle(id);
    else setClosed((was) => (was.has(id) ? new Set(filter((each) => each !== id, [...was])) : new Set([...was, id])));
  };
  return (
    <Counted what={own.what} tools={sift.tools} fill={table.fill}>
      <TreeTable<T> {...table} data={[...sift.rows()]} expanded={expanded()} onToggle={toggle} emptyMessage={emptyOf(own.what, sift.tools)} />
    </Counted>
  );
};

export interface SiftedAssemblyTreeProps<S extends string> extends Omit<AssemblyTreeProps, "emptyMessage"> {
  what: string;
  /** From `createSift`. The page maps `rows()` to the tree's rows. */
  tools: SiftTools<S>;
}
/** An AssemblyTree with the filter and the sort built in. Its label counts what is left: "Scenarios, 4 of 25". */
export const SiftedAssemblyTree = <S extends string>(props: SiftedAssemblyTreeProps<S>): JSX.Element => {
  const [own, tree] = splitProps(props, ["what", "tools", "label"]);
  const label = () => { const count = countOf(own.tools); return count === null ? own.label : `${own.label}, ${count}`; };
  return (
    <SiftFrame bar={<SiftBar what={own.what} tools={own.tools} />} fill>
      <AssemblyTree {...tree} label={label()} emptyMessage={emptyOf(own.what, own.tools)} />
    </SiftFrame>
  );
};
