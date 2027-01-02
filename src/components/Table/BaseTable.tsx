// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// BaseTable — Atomic (Depth 1)
// Tags: shows:table, does:sort, does:scroll, data:table, role:panel
// Owns CSS (Table.css), no component imports.
// Sortable table with sticky header, striped rows. Over 100 rows it draws only
// the rows near the visible part (createTableWindow).
// Supports optional column groups (colspan headers).
// ============================================
import {
  children,
  splitProps,
  For,
  Show,
  createSignal,
  createMemo,
  mergeProps,
} from "solid-js";
import type { JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { clickableCursor } from "../../internal/style/clickable";
import {
  ClipBox,
  ClipFillColumnFlush,
  ScrollFillColumn,
  ScrollYBox,
} from "../Layout/variants";
import type { TableColumn, TableRow, TableSort } from "./types";
import {
  type BaseTableProps,
  getCellValue,
  tableContainerStyle,
} from "./types";
import { warnBareDateAccessor } from "./bareAccessorWarning";
import { SortButton } from "./SortButton";
import {
  TableColumnWidths,
  TableGapRow,
  createTableWindow,
} from "./createTableWindow";
import { cardLabel, cardRole, stacksToCards, titleColumn } from "./cards";
import { join, map } from "../../fn";
import "./Table.css";
import "./cards.css";
import "../../internal/style/dropTarget.css";
import "../../internal/style/rowDelete.css";

export type SortDirection = "asc" | "desc" | null;

/** Span entry for the group header row */
interface GroupSpan {
  label: string | null; // null = ungrouped column
  colspan: number;
  columnIndex: number; // index of first column in this span
}

/** Walk columns and return spans array, or null when no groups exist */
function computeColumnGroups<T>(columns: TableColumn<T>[]): GroupSpan[] | null {
  if (!columns.some((c) => c.group)) return null;

  const spans: GroupSpan[] = [];
  let i = 0;
  while (i < columns.length) {
    const col = columns[i];
    if (col.group) {
      let count = 1;
      while (
        i + count < columns.length &&
        columns[i + count].group === col.group
      ) {
        count++;
      }
      spans.push({ label: col.group, colspan: count, columnIndex: i });
      i += count;
    } else {
      spans.push({ label: null, colspan: 1, columnIndex: i });
      i++;
    }
  }
  return spans;
}

/**
 * Reduce an arbitrary cell value to a number usable for relational sorting.
 * Strings are handled separately (via `localeCompare`); everything else — Dates,
 * booleans, numeric strings — collapses to a number here so the comparator never
 * relies on `any` or bare `<`/`>` on `unknown`.
 */
function sortKey(value: unknown): number {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "boolean") return value ? 1 : 0;
  return Number(value);
}

export function BaseTable<T extends TableRow>(props: BaseTableProps<T>) {
  const [local, others] = splitProps(props, [
    "data",
    "columns",
    "maxHeight",
    "fill",
    "stickyHeader",
    "striped",
    "hoverable",
    "compact",
    "firstColumn",
    "fixedLayout",
    "fit",
    "flush",
    "getRowClass",
    "highlighted",
    "selectedId",
    "onSelect",
    "rowId",
    "onRowClick",
    "onRowHover",
    "emptyMessage",
    "rowActions",
    "headerAction",
    "rowDrag",
    "rowDrop",
    "spanRow",
    "sort",
    "onSortChange",
    "class",
  ]);

  // Internal sort state, used only while the caller does not own the sort.
  const [ownSort, setOwnSort] = createSignal<TableSort | null>(null);
  const controlled = (): boolean => local.onSortChange !== undefined;
  const currentSort = (): TableSort | null =>
    controlled() ? (local.sort ?? null) : ownSort();
  const sortColumn = (): string | null => currentSort()?.columnId ?? null;
  const sortDirection = (): SortDirection => currentSort()?.direction ?? null;

  /** none → asc → desc → none, per column. */
  const nextSort = (columnId: string): TableSort | null => {
    const now = currentSort();
    if (now?.columnId !== columnId) return { columnId, direction: "asc" };
    return now.direction === "asc" ? { columnId, direction: "desc" } : null;
  };

  const handleSort = (columnId: string) => {
    const column = local.columns.find((c) => c.id === columnId);
    if (!column?.sortable) return;
    const next = nextSort(columnId);
    if (local.onSortChange) local.onSortChange(next);
    else setOwnSort(next);
  };

  // A memo: a long table reads this on each scroll.
  const sortedData = createMemo(() => {
    // A controlling caller hands rows over already in order.
    if (controlled()) return local.data;
    const col = sortColumn();
    const dir = sortDirection();
    if (!col || !dir) return local.data;

    const column = local.columns.find((c) => c.id === col);
    if (!column) return local.data;

    return [...local.data].sort((a, b) => {
      const accessor = column.accessor;
      // JSX-rendering columns (field factories) carry their comparable value
      // in `sortValue`; keyed/primitive accessors compare directly.
      const aVal: unknown = column.sortValue
        ? column.sortValue(a)
        : typeof accessor === "function"
          ? accessor(a)
          : a[accessor];
      const bVal: unknown = column.sortValue
        ? column.sortValue(b)
        : typeof accessor === "function"
          ? accessor(b)
          : b[accessor];

      if (aVal == null) return dir === "asc" ? 1 : -1;
      if (bVal == null) return dir === "asc" ? -1 : 1;

      if (typeof aVal === "string" && typeof bVal === "string") {
        return dir === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      const diff = sortKey(aVal) - sortKey(bVal);
      return dir === "asc" ? diff : -diff;
    });
  });

  const idOf = (row: T): string | undefined =>
    local.rowId?.(row) ?? (row as { id?: string }).id;

  const columnGroups = createMemo(() => computeColumnGroups(local.columns));

  const classes = () => {
    const classList = ["hud-table"];
    if (local.fill) classList.push("hud-table--fill");
    // Sticky header is the default — table headers must never scroll off-screen.
    // Pass `stickyHeader={false}` explicitly to opt out (e.g., when the table
    // is short and the header doubles as a section title).
    if (local.stickyHeader !== false)
      classList.push("hud-table--sticky-header");
    if (local.striped) classList.push("hud-table--striped");
    if (local.hoverable) classList.push("hud-table--hoverable");
    if (local.compact) classList.push("hud-table--compact");
    if (local.firstColumn === "label") classList.push("hud-table--label-first");
    if (local.fixedLayout) classList.push("hud-table--fixed");
    if (local.fit) classList.push("hud-table--fit");
    if (local.flush) classList.push("hud-table--flush");
    if (stacksToCards(local.columns.length + (local.rowActions ? 1 : 0)))
      classList.push("hud-table--cards");
    if (rowWindow.windowed()) classList.push("hud-table--windowed");
    if (local.class) classList.push(local.class);
    return classList.join(" ");
  };

  const title = createMemo(() => titleColumn(local.columns));

  const cellCount = () => local.columns.length + (local.rowActions ? 1 : 0);

  const rowWindow = createTableWindow<T>({
    rows: sortedData,
    idOf,
    headerRows: () => (columnGroups() ? 2 : 1),
    holdWidths: () => !local.fixedLayout,
    columnsKey: () =>
      `${join(",", map((c) => c.id, local.columns))}|${!!local.rowActions}`,
  });

  /** Shared body-cell style — width clamp + alignment. */
  const cellStyle = (column: TableColumn<T>): JSX.CSSProperties => {
    const clip = !!column.width || !!column.ellipsis;
    return {
      "text-align": column.align || "left",
      "max-width": column.width,
      "min-width": column.minWidth,
      overflow: clip ? "hidden" : undefined,
      "text-overflow": clip ? "ellipsis" : undefined,
      "white-space": clip ? "nowrap" : undefined,
    };
  };

  /** Cell content, optionally inside the size-contained clip block: a
   *  contained column's nowrap content cannot inflate the column minimum, so
   *  the width-model shrink between min and max is real (ruled 2026-07-21). */
  const cellContent = (row: T, column: TableColumn<T>) => {
    const value = getCellValue(row, column);
    // Dev-only (ruled 2026-10-16): a bare keyed accessor painting an ISO
    // date/time is a column that should be a dateTimeCol/dateCol — it has no
    // renderer, no data-sized width, and wraps when squeezed. Statically
    // replaced, so the whole branch leaves a production bundle.
    if (import.meta.env?.DEV && typeof column.accessor !== "function")
      warnBareDateAccessor(column.id, value);
    return column.contained ? (
      <div class="hud-table__contained">{value}</div>
    ) : (
      value
    );
  };

  // Resolved once: each read of a JSX prop makes a new element.
  const action = children(() => local.headerAction);
  /** The header row's action, at the far right of the last header cell. */
  const headerAction = () => (
    <Show when={action()}>
      {(node) => (
        // biome-ignore lint/a11y/useKeyWithClickEvents: onClick only stops a click from sorting the column; the button inside takes the keyboard itself
        // biome-ignore lint/a11y/noStaticElementInteractions: see above
        <span
          class="hud-table__header-action"
          onClick={(e) => e.stopPropagation()}
        >
          {node()}
        </span>
      )}
    </Show>
  );
  /** The last column's cell holds it, unless an actions column comes after. */
  const holdsAction = (column: TableColumn<T>): boolean =>
    !local.rowActions && column === local.columns[local.columns.length - 1];

  /** Render a sortable <th> for a single column */
  const renderColumnTh = (
    column: TableColumn<T>,
    extraClass?: string,
    rowspan?: number,
  ) => (
    <th
      class={`hud-table__header-cell ${extraClass || ""} ${column.sortable ? "hud-table__header-cell--sortable" : ""} ${sortColumn() === column.id ? "hud-table__header-cell--sorted" : ""} ${column.align && column.align !== "left" ? `hud-table__header-cell--align-${column.align}` : ""}`}
      style={{
        width: column.width,
        "max-width": column.width,
        "min-width": column.minWidth,
        "text-align": column.align || "left",
      }}
      rowspan={rowspan}
      aria-sort={
        sortColumn() === column.id
          ? sortDirection() === "asc"
            ? "ascending"
            : "descending"
          : undefined
      }
      onClick={() => handleSort(column.id)}
    >
      <span class="hud-table__header-content">
        <Show when={column.sortable} fallback={column.header}>
          <SortButton
            direction={sortColumn() === column.id ? sortDirection() : null}
          >
            {column.header}
          </SortButton>
        </Show>
        <Show when={holdsAction(column)}>{headerAction()}</Show>
      </span>
    </th>
  );

  const emptyMessage = () => (
    <div class="hud-table__empty">
      {local.emptyMessage || "No data available"}
    </div>
  );

  // The table FRAME's fill/clip geometry is composed from Layout variants
  // (layout-purity): `fill` makes the frame a clipping flex column whose scroll
  // region grows to fill it; otherwise the frame is a plain box that clips its
  // rounded corners ONLY when the sticky header is off (a sticky <thead> must
  // not be trapped by an ancestor `overflow`, so sticky mode leaves overflow
  // visible = a plain div). `.hud-table--fill { height:100% }` (a size, kept in
  // CSS) still lets the frame fill a definite-height block parent.
  const rootComponent = () =>
    local.fill
      ? ClipFillColumnFlush
      : local.stickyHeader === false
        ? ClipBox
        : "div";
  // Inner scroll region: `fill` → flex-fill + scroll (ScrollFillColumn); an
  // explicit `maxHeight` → a height-capped scroll (ScrollYBox + inline
  // max-height); otherwise a plain box that doesn't scroll.
  const scrollComponent = () =>
    local.fill ? ScrollFillColumn : local.maxHeight ? ScrollYBox : "div";

  return (
    <Dynamic component={rootComponent()} class={classes()} {...others}>
      <Show when={local.data.length === 0 && !action()}>{emptyMessage()}</Show>

      <Show when={local.data.length > 0 || action()}>
        {/* Inner scroll region. Owns the scroll container so the sticky <thead>
            sticks relative to it: maxHeight caps + scrolls inline, while `fill`
            flex-grows it to fill the clipping outer wrapper (see Table.css). */}
        <Dynamic
          component={scrollComponent()}
          class="hud-table__scroll"
          style={tableContainerStyle(local.maxHeight)}
        >
          <table
            ref={rowWindow.ref}
            class="hud-table__table"
            aria-rowcount={rowWindow.rowCount()}
          >
            <TableColumnWidths widths={rowWindow.widths()} />
            <Show
              when={columnGroups()}
              fallback={
                /* Single-row header — no groups */
                <thead class="hud-table__head">
                  <tr
                    class="hud-table__row"
                    aria-rowindex={rowWindow.headerIndex(0)}
                  >
                    <For each={local.columns}>
                      {(column) => renderColumnTh(column)}
                    </For>
                    <Show when={local.rowActions}>
                      <th class="hud-table__header-cell hud-table__actions-header">
                        {headerAction()}
                      </th>
                    </Show>
                  </tr>
                </thead>
              }
            >
              {(groups) => (
                /* Two-row grouped header */
                <thead class="hud-table__head">
                  {/* Row 1: group spans + ungrouped with rowspan=2 */}
                  <tr
                    class="hud-table__row"
                    aria-rowindex={rowWindow.headerIndex(0)}
                  >
                    <For each={groups()}>
                      {(span) => (
                        <Show
                          when={span.label !== null}
                          fallback={
                            /* Ungrouped column — rowspan=2, full sort behavior */
                            renderColumnTh(
                              local.columns[span.columnIndex],
                              "hud-table__header-cell--rowspan",
                              2,
                            )
                          }
                        >
                          {/* Group label — colspan, not sortable */}
                          <th
                            class="hud-table__header-cell hud-table__header-cell--group"
                            colspan={span.colspan}
                          >
                            {span.label}
                          </th>
                        </Show>
                      )}
                    </For>
                    <Show when={local.rowActions}>
                      <th
                        class="hud-table__header-cell hud-table__actions-header hud-table__header-cell--rowspan"
                        rowspan={2}
                      >
                        {headerAction()}
                      </th>
                    </Show>
                  </tr>
                  {/* Row 2: sub-column headers for grouped columns only */}
                  <tr
                    class="hud-table__row"
                    aria-rowindex={rowWindow.headerIndex(1)}
                  >
                    <For each={local.columns}>
                      {(column) => (
                        <Show when={column.group}>
                          {renderColumnTh(
                            column,
                            "hud-table__header-cell--sub",
                          )}
                        </Show>
                      )}
                    </For>
                  </tr>
                </thead>
              )}
            </Show>
            <tbody
              class="hud-table__body"
              onMouseLeave={() => local.onRowHover?.(null, -1)}
              {...rowWindow.body}
            >
              <For each={rowWindow.drawn()}>
                {(row, drawnAt) => {
                  const rowIndex = createMemo(() =>
                    rowWindow.indexOf(row, drawnAt()),
                  );
                  // Per-row tail-collapse: index of the column from which the row
                  // collapses into one spanning cell, or -1 for normal rendering
                  // (no spanRow, returned null, or an unknown fromColumnId).
                  const spanFromIndex = () => {
                    const span = local.spanRow?.(row, rowIndex());
                    if (!span) return -1;
                    return local.columns.findIndex(
                      (c) => c.id === span.fromColumnId,
                    );
                  };
                  // Read live: a row can outlive the data it was drawn from.
                  const drag = createMemo(() => local.rowDrag?.(row));
                  const drop = createMemo(() => local.rowDrop?.(row));
                  const id = (): string | undefined => idOf(row);
                  const selected = (): boolean =>
                    local.selectedId != null && local.selectedId === id();
                  return (
                    <>
                      <TableGapRow
                        height={rowWindow.gapBefore(drawnAt())}
                        columns={cellCount()}
                      />
                      <tr
                        data-row-key={rowWindow.keyFor(row)}
                        aria-rowindex={rowWindow.rowIndexFor(rowIndex())}
                        data-stripe={rowWindow.stripe(rowIndex())}
                        class={`hud-table__row ${local.getRowClass?.(row, rowIndex()) || ""}`}
                        classList={{
                          "hud-table__row--highlighted":
                            local.highlighted?.(row, rowIndex()) ?? false,
                          "hud-table__row--selected": selected(),
                        }}
                        aria-selected={
                          local.selectedId === undefined
                            ? undefined
                            : selected()
                        }
                        onClick={() => {
                          local.onSelect?.(id() as string);
                          local.onRowClick?.(row, rowIndex());
                        }}
                        onMouseEnter={() => local.onRowHover?.(row, rowIndex())}
                        draggable={drag() ? true : undefined}
                        onDragStart={(e) => drag()?.onDragStart(e)}
                        onDragEnd={(e) => drag()?.onDragEnd(e)}
                        data-drop={drop()?.state()}
                        onDragOver={(e) => drop()?.onDragOver(e)}
                        onDragLeave={(e) => drop()?.onDragLeave(e)}
                        onDrop={(e) => drop()?.onDrop(e)}
                        style={clickableCursor(
                          !!local.onRowClick || !!local.onSelect,
                        )}
                      >
                        <Show
                          when={spanFromIndex() >= 0}
                          fallback={
                            <>
                              <For each={local.columns}>
                                {(column) => (
                                  <td
                                    class="hud-table__cell"
                                    style={cellStyle(column)}
                                    data-label={cardLabel(column)}
                                    data-card={cardRole(column, title())}
                                  >
                                    {cellContent(row, column)}
                                  </td>
                                )}
                              </For>
                              <Show when={local.rowActions}>
                                {(rowActions) => (
                                  // biome-ignore lint/a11y/useKeyWithClickEvents: onClick only stops mouse-click propagation to the row; it triggers no action, so no keyboard equivalent applies (keyboard activation fires on the inner buttons directly)
                                  <td
                                    class="hud-table__cell hud-table__actions-cell"
                                    data-card="actions"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div class="hud-table__actions-content sui-delete-mark">
                                      {rowActions()(row, rowIndex())}
                                    </div>
                                  </td>
                                )}
                              </Show>
                            </>
                          }
                        >
                          {/* Leading columns before the span render normally… */}
                          <For each={local.columns.slice(0, spanFromIndex())}>
                            {(column) => (
                              <td
                                class="hud-table__cell"
                                style={cellStyle(column)}
                                data-label={cardLabel(column)}
                                data-card={cardRole(column, title())}
                              >
                                {cellContent(row, column)}
                              </td>
                            )}
                          </For>
                          {/* …then one cell spans the rest (+ the actions column). */}
                          <td
                            class="hud-table__cell hud-table__cell--span"
                            colspan={
                              local.columns.length -
                              spanFromIndex() +
                              (local.rowActions ? 1 : 0)
                            }
                          >
                            {local.spanRow!(row, rowIndex())!.content}
                          </td>
                        </Show>
                      </tr>
                    </>
                  );
                }}
              </For>
            </tbody>
          </table>
          <Show when={local.data.length === 0}>{emptyMessage()}</Show>
        </Dynamic>
      </Show>
    </Dynamic>
  );
}

export function createBaseTable(
  defaults: Partial<
    Omit<BaseTableProps<TableRow>, "data" | "columns" | "children">
  >,
) {
  return <T extends TableRow>(props: BaseTableProps<T>) => (
    <BaseTable {...mergeProps(defaults, props)} />
  );
}
