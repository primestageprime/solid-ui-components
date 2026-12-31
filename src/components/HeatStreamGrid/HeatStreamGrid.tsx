// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// HeatStreamGrid — Depth 2
// Tags: shows:heatmap, shows:grid, does:select, does:hover, data:matrix, data:time-series, role:panel
// Composes HeatStream (Depth 1).
// Renders a grid table with rows (e.g. assets) and
// columns (e.g. time windows), each cell containing
// a compact HeatStream.
// ============================================
import { type Component, For, Show, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../internal/solid-compat";
import { clickableCursor } from "../../internal/style/clickable";
import { HeatStream, type HeatStreamItem } from "../HeatStream";
import type { SelectionStore } from "../Table/types";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { useTimeDirection } from "../../internal/layout/useTimeDirection";
import "./HeatStreamGrid.css";
import { pipe, filter, map, every } from "../../fn";

export interface HeatStreamGridProps
  extends JSX.HTMLAttributes<HTMLDivElement> {
  rows: string[];
  columns: string[];
  /** Which way time (the columns) runs. Unset: down on a phone (640px and
   *  under), right otherwise (the layout law). Down, the grid is transposed. */
  direction?: TimeDirection;
  keys: string[];
  data: (row: string, col: string) => HeatStreamItem[];
  onCellClick?: (row: string, col: string) => void;
  selectionStore?: SelectionStore<string>;
  rowLabels?: Record<string, string>;
}

const cellKey = (row: string, col: string) => `${row}:${col}`;

export const HeatStreamGrid: Component<HeatStreamGridProps> = (props) => {
  const [local, others] = splitProps(props, [
    "rows",
    "columns",
    "keys",
    "data",
    "onCellClick",
    "selectionStore",
    "rowLabels",
    "direction",
    "class",
    "style",
  ]);

  const direction = useTimeDirection(() => local.direction);
  const down = () => direction() === "down";
  /** What heads the table's columns, and what labels its rows: time is
   *  `columns`, so running down the two swap. */
  const across = () => (down() ? local.rows : local.columns);
  const along = () => (down() ? local.columns : local.rows);

  // Fluid-fill: if parent gives this component a height, distribute it evenly
  // across the data rows. Exposed via a CSS variable so the stylesheet can
  // compute `calc(100% / N)` per row without JS-time measurement.
  const rootStyle = (): JSX.CSSProperties => ({
    ...((typeof local.style === "object" && local.style) || {}),
    "--jtf-hs-grid-row-count": String(Math.max(1, along().length)),
  });

  // Largest item count across every visible cell. Drives the shared compact
  // cell width so the fullest cell fills its column and all marks are uniform.
  const maxItems = createMemo(() => {
    let m = 1;
    for (const row of local.rows) {
      for (const col of local.columns) {
        const n = local.data(row, col).length;
        if (n > m) m = n;
      }
    }
    return m;
  });

  // Selection helpers — "include unless all already included, then exclude"
  const toggleKeys = (keys: string[]) => {
    const store = local.selectionStore;
    if (!store) return;
    const allSelected = every((k) => store.selected().has(k), keys);
    store.setSelected((prev) => {
      const next = new Set(prev);
      for (const k of keys) {
        if (allSelected) next.delete(k);
        else next.add(k);
      }
      return next;
    });
  };

  const nonEmptyKeysForRow = (row: string) =>
    pipe(
      local.columns,
      filter((col) => local.data(row, col).length > 0),
      map((col) => cellKey(row, col)),
    );

  const nonEmptyKeysForCol = (col: string) =>
    pipe(
      local.rows,
      filter((row) => local.data(row, col).length > 0),
      map((row) => cellKey(row, col)),
    );

  const allNonEmptyKeys = () => {
    const keys: string[] = [];
    for (const row of local.rows) keys.push(...nonEmptyKeysForRow(row));
    return keys;
  };

  const toggleCell = (row: string, col: string) =>
    toggleKeys([cellKey(row, col)]);
  const toggleRow = (row: string) => toggleKeys(nonEmptyKeysForRow(row));
  const toggleCol = (col: string) => toggleKeys(nonEmptyKeysForCol(col));
  const toggleAll = () => toggleKeys(allNonEmptyKeys());

  const isSelected = (row: string, col: string) =>
    local.selectionStore?.selected().has(cellKey(row, col)) ?? false;

  const isRowAllSelected = (row: string) => {
    const keys = nonEmptyKeysForRow(row);
    return (
      keys.length > 0 &&
      every((k) => local.selectionStore!.selected().has(k), keys)
    );
  };

  const isColAllSelected = (col: string) => {
    const keys = nonEmptyKeysForCol(col);
    return (
      keys.length > 0 &&
      every((k) => local.selectionStore!.selected().has(k), keys)
    );
  };

  const selectable = () => !!local.selectionStore;

  const hasSelection = () => (local.selectionStore?.selected().size ?? 0) > 0;

  const classes = () => {
    const list = ["jtf-heatstream-grid"];
    if (selectable()) list.push("jtf-heatstream-grid--selectable");
    if (hasSelection()) list.push("jtf-heatstream-grid--has-selection");
    if (down()) list.push("jtf-heatstream-grid--down");
    if (local.class) list.push(classText(local.class));
    return list.join(" ");
  };

  const toggleHeader = (name: string) =>
    down() ? toggleRow(name) : toggleCol(name);
  const toggleLabel = (name: string) =>
    down() ? toggleCol(name) : toggleRow(name);
  const headerAllSelected = (name: string) =>
    down() ? isRowAllSelected(name) : isColAllSelected(name);
  const labelAllSelected = (name: string) =>
    down() ? isColAllSelected(name) : isRowAllSelected(name);

  return (
    <div class={classes()} style={rootStyle()} {...others}>
      <table class="jtf-heatstream-grid__table">
        <thead>
          <tr>
            <th
              class="jtf-heatstream-grid__header jtf-heatstream-grid__header--label"
              onClick={() => selectable() && toggleAll()}
            />
            <For each={across()}>
              {(col) => (
                <th
                  class={["jtf-heatstream-grid__header", {
                    "jtf-heatstream-grid__header--all-selected":
                      selectable() && headerAllSelected(col),
                  }]}
                  onClick={() => selectable() && toggleHeader(col)}
                >
                  {col}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={along()}>
            {(label) => (
              <tr>
                <td
                  class={["jtf-heatstream-grid__row-label", {
                    "jtf-heatstream-grid__row-label--all-selected":
                      selectable() && labelAllSelected(label),
                  }]}
                  role={selectable() ? "button" : undefined}
                  tabindex={selectable() ? 0 : undefined}
                  onClick={() => selectable() && toggleLabel(label)}
                  onKeyDown={(e) => {
                    if (selectable() && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      toggleLabel(label);
                    }
                  }}
                >
                  {label}
                </td>
                <For each={across()}>
                  {(head) => {
                    const row = down() ? head : label;
                    const col = down() ? label : head;
                    const items = () => local.data(row, col);
                    const handleClick = () => {
                      if (items().length === 0) return;
                      if (selectable()) {
                        toggleCell(row, col);
                      } else {
                        local.onCellClick?.(row, col);
                      }
                    };
                    return (
                      <td
                        class={["jtf-heatstream-grid__cell", {
                          "jtf-heatstream-grid__cell--selected":
                            selectable() && isSelected(row, col),
                        }]}
                        role={
                          items().length > 0 &&
                          (selectable() || local.onCellClick)
                            ? "button"
                            : undefined
                        }
                        tabindex={
                          items().length > 0 &&
                          (selectable() || local.onCellClick)
                            ? 0
                            : undefined
                        }
                        onClick={handleClick}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleClick();
                          }
                        }}
                        style={clickableCursor(
                          items().length > 0 &&
                            (selectable() || !!local.onCellClick),
                        )}
                      >
                        <Show when={items().length > 0}>
                          <HeatStream
                            items={items()}
                            keys={local.keys}
                            variant="compact"
                            showLabels={false}
                            maxItems={maxItems()}
                            direction={direction()}
                            previewLabel={local.rowLabels?.[row] ?? row}
                          />
                        </Show>
                      </td>
                    );
                  }}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
};
