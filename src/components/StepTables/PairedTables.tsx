// ============================================
// PairedTables — Composite (Depth 2)
// Tags: shows:table, shows:text, does:layout, data:grouped, role:container
// Composes Layout and Text. Zero CSS.
//
// Rows of two sides, such as expenses and revenue. With room for two tables
// they stand side by side, each under its title. With less room one table holds
// both, and `table` gets `together` so it can add a column that names the side.
//
// PairedTables needs 1100px for two. WidePairedTables, for a table with a tree
// or many columns, needs 1600px.
// ============================================
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Accessor, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { filter } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { FillColumn, FillStretchRow, GrowColumn } from "../Layout";
import { TextLabel, TextSublabel } from "../Text";

export interface TableSide<S extends string = string> {
  readonly side: S;
  readonly title: string;
  /** Shown under the title when this side has no row. */
  readonly empty: string;
}

export interface PairedTablesProps<T, S extends string = string> {
  rows: readonly T[];
  /** From left to right. */
  sides: readonly [TableSide<S>, TableSide<S>];
  sideOf: (row: T) => S;
  /** Draws one table. `together` is true when it holds both sides. */
  table: (rows: Accessor<readonly T[]>, together: boolean) => JSX.Element;
}

const createPairedTables =
  (twoFrom: number) =>
  <T, S extends string = string>(
    props: PairedTablesProps<T, S>,
  ): JSX.Element => {
    const [width, setWidth] = createSignal(0);
    const measure = (el: HTMLElement) =>
      onCleanup(observeSize(el, (size) => setWidth(size.width)));
    return (
      <FillColumn ref={ownedRef(measure)}>
        <Show
          when={width() >= twoFrom}
          fallback={props.table(() => props.rows, true)}
        >
          <FillStretchRow>
            <For each={props.sides}>
              {(s) => {
                const own = () =>
                  filter((row: T) => props.sideOf(row) === s.side, props.rows);
                return (
                  <GrowColumn>
                    <TextLabel>{s.title}</TextLabel>
                    <Show
                      when={own().length > 0}
                      fallback={<TextSublabel>{s.empty}</TextSublabel>}
                    >
                      <FillColumn>{props.table(own, false)}</FillColumn>
                    </Show>
                  </GrowColumn>
                );
              }}
            </For>
          </FillStretchRow>
        </Show>
      </FillColumn>
    );
  };

export const PairedTables = createPairedTables(1100);
export const WidePairedTables = createPairedTables(1600);
