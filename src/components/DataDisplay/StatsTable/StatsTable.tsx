// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// StatsTable — Atomic (Depth 1)
// Tags: shows:table, shows:number, does:view, data:table, role:panel
// Owns CSS (StatsTable.css), no component imports.
// Simple stats table with typed columns and row classes.
// ============================================
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../../internal/solid-compat";
import { For, Show } from "solid-js";
import { Column, ScrollXBox } from "../../Layout/variants";
import "./StatsTable.css";

export interface StatsColumn<T = Record<string, unknown>> {
  header: string;
  accessor:
    | keyof T
    | ((row: T) => JSX.Element | string | number | null | undefined);
  align?: "left" | "right" | "center";
  width?: string;
}

export interface StatsTableProps<T = Record<string, unknown>>
  extends JSX.HTMLAttributes<HTMLDivElement> {
  columns: StatsColumn<T>[];
  rows: T[];
  getRowClass?: (row: T, index: number) => string | undefined;
  caption?: string;
}

export function StatsTable<T extends object>(props: StatsTableProps<T>) {
  const [local, others] = splitProps(props, [
    "columns",
    "rows",
    "getRowClass",
    "caption",
    "class",
  ]);

  const classes = () => {
    const classList = ["stats-table"];
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  const getCellValue = (row: T, column: StatsColumn<T>): JSX.Element => {
    if (typeof column.accessor === "function") {
      return column.accessor(row);
    }
    return row[column.accessor as keyof T] as JSX.Element;
  };

  return (
    <Column class={classes()} {...others}>
      <Show when={local.caption}>
        <h3 class="stats-table__caption">{local.caption}</h3>
      </Show>
      <ScrollXBox class="stats-table__scroll">
        <table class="stats-table__table">
          <thead>
            <tr class="stats-table__header-row">
              <For each={local.columns}>
                {(col) => (
                  <th
                    class="stats-table__header-cell"
                    style={{
                      "text-align": col.align || "left",
                      width: col.width,
                    }}
                  >
                    {col.header}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={local.rows}>
              {(row, i) => (
                <tr
                  class={`stats-table__row ${local.getRowClass?.(row, i()) ?? ""}`}
                >
                  <For each={local.columns}>
                    {(col) => (
                      <td
                        class="stats-table__cell"
                        style={{ "text-align": col.align || "left" }}
                      >
                        {getCellValue(row, col)}
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </ScrollXBox>
    </Column>
  );
}
