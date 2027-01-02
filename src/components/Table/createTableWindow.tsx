// Table — a long table draws only the rows near the visible part. This binds the
// shared row window (internal/rowWindow) to a <table>: the gaps are spacer rows,
// since a <tr> takes no margin. A table of DRAW_ALL_UP_TO rows or fewer is drawn
// as before, with none of the attributes below.
import {
  type Accessor,
  For,
  type JSX,
  Show,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  untrack,
} from "solid-js";
import { every, filter, find, flatMap, map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import {
  DRAW_ALL_UP_TO,
  type RowDom,
  createRowWindow,
} from "../../internal/rowWindow/createRowWindow";

const BODY = "body";
const ROW_KEY = "data-row-key";

const bodyRows = (table: Element) => [
  ...table.querySelectorAll<HTMLTableRowElement>(
    `:scope > tbody > tr[${ROW_KEY}]`,
  ),
];

const TABLE_ROW_DOM: RowDom = {
  bodies: (table) =>
    map(
      (el: HTMLElement) => [BODY, el] as const,
      [...table.querySelectorAll<HTMLElement>(":scope > tbody")],
    ),
  rows: (table) =>
    map(
      (el: HTMLTableRowElement) =>
        [el.getAttribute(ROW_KEY) as string, el as HTMLElement] as const,
      bodyRows(table),
    ),
  heightOf: (row) => row.getBoundingClientRect().height,
};

/** The <tr> of this <tbody> that holds the event's target. */
const ownRowKey = (e: Event): string | undefined => {
  const body = e.currentTarget as Element;
  let el = e.target as Element | null;
  while (el && el.parentElement !== body) el = el.parentElement;
  return el?.getAttribute(ROW_KEY) ?? undefined;
};

/** The wider of each column, or the new widths when the columns changed. */
export const widest = (
  held: readonly number[],
  seen: readonly number[],
): readonly number[] => {
  if (held.length !== seen.length) return seen;
  const next = map((width, i) => Math.max(width, held[i] as number), seen);
  return every((width, i) => width === held[i], next) ? held : next;
};

export function createTableWindow<T extends object>(deps: {
  /** Every row, in the order shown. */
  rows: Accessor<readonly T[]>;
  /** A row's own id, when it has one. */
  idOf: (row: T) => unknown;
  /** The rows in <thead>: two under column groups. */
  headerRows: Accessor<number>;
  /** Hold column widths across a scroll. Off for a fixed layout. */
  holdWidths: Accessor<boolean>;
  /** Names the columns drawn: held widths belong to these. */
  columnsKey: Accessor<string>;
}) {
  const [table, setTable] = createSignal<HTMLTableElement>();

  let serial = 0;
  const serials = new WeakMap<object, string>();
  const keyOf = (row: T): string => {
    const id = deps.idOf(row);
    if (id != null) return String(id);
    const known = serials.get(row);
    if (known !== undefined) return known;
    const next = `row-${++serial}`;
    serials.set(row, next);
    return next;
  };

  const rowKeys = createMemo<readonly string[]>(() =>
    deps.rows().length > DRAW_ALL_UP_TO ? map(keyOf, [...deps.rows()]) : [],
  );

  // Drawn wherever they are: the row that holds focus and its neighbours, so a
  // scroll drops no focus and Tab still moves one row; the row being dragged,
  // so its drag can end; and the last row, which Shift+Tab enters by.
  const [focused, setFocused] = createSignal<string>();
  const [dragged, setDragged] = createSignal<string>();
  const pinned = createMemo<ReadonlySet<string>>(() => {
    const keys = rowKeys();
    const key = focused();
    const at = key === undefined ? -1 : keys.indexOf(key);
    const near = at < 0 ? [] : filter((_, i) => Math.abs(i - at) <= 1, keys);
    return new Set(
      filter(
        (k): k is string => k !== undefined,
        [...near, dragged(), keys[keys.length - 1]],
      ),
    );
  });

  // Column widths follow the widest cells seen, so they do not move as other
  // rows are drawn. A new width for the table's box measures them afresh.
  const [widths, setWidths] = createSignal<readonly number[]>([]);
  const holdWidths = () => {
    const el = table();
    if (!el || !deps.holdWidths()) return;
    const row = find(
      (r: HTMLTableRowElement) => every((c) => c.colSpan === 1, [...r.cells]),
      bodyRows(el),
    );
    if (!row) return;
    const seen = map(
      (c: HTMLTableCellElement) => c.offsetWidth,
      [...row.cells],
    );
    setWidths((held) => widest(held, seen));
  };

  const rowWindow = createRowWindow({
    root: table,
    dom: TABLE_ROW_DOM,
    beforeMove: holdWidths,
    // Once held, a wider cell that comes into view widens its column for good,
    // so the rows do not re-wrap back and forth as it comes and goes.
    afterDraw: () => {
      if (untrack(widths).length) holdWidths();
    },
    leaves: createMemo(() =>
      rowKeys().length ? [{ key: BODY, rowKeys: rowKeys() }] : [],
    ),
    pinned,
  });

  createEffect(() => {
    const box = table()?.parentElement;
    if (!box || !rowWindow.windowed()) return;
    let width = box.clientWidth;
    onCleanup(
      observeSize(box, () => {
        if (box.clientWidth === width) return;
        width = box.clientWidth;
        setWidths([]);
      }),
    );
  });
  createEffect(
    on(
      [
        () => deps.holdWidths(),
        () => deps.columnsKey(),
        () => rowWindow.windowed(),
      ],
      () => untrack(widths).length && setWidths([]),
      { defer: true },
    ),
  );

  const slots = () => rowWindow.slotsIn(BODY);
  const drawn = createMemo<readonly T[]>(() => {
    if (!rowWindow.windowed()) return deps.rows();
    const rows = deps.rows();
    // A slot can outlive its row for the moment the list is getting shorter.
    return flatMap((s) => {
      const row = rows[s.index];
      return row === undefined ? [] : [row];
    }, slots());
  });

  // By row, not by drawn position: a scroll moves rows on the page but leaves
  // their place in the data, so nothing a row built from it is built again.
  const places = createMemo(
    () =>
      new Map<T, number>(
        rowWindow.windowed() ? map((row, i) => [row, i], [...deps.rows()]) : [],
      ),
  );
  /** A drawn row's place among all the rows. */
  const indexOf = (row: T, drawnAt: number): number =>
    places().get(row) ?? drawnAt;
  const when = <V,>(value: () => V): V | undefined =>
    rowWindow.windowed() ? value() : undefined;

  return {
    ref: setTable,
    windowed: rowWindow.windowed,
    drawn,
    indexOf,
    gapBefore: (drawnAt: number): number =>
      when(() => slots()[drawnAt]?.gapBefore) ?? 0,
    keyFor: (row: T): string | undefined => when(() => keyOf(row)),
    /** `aria-rowcount` on the <table>: every row, drawn or not. */
    rowCount: (): number | undefined =>
      when(() => deps.headerRows() + deps.rows().length),
    /** `aria-rowindex` on a body <tr>. */
    rowIndexFor: (dataIndex: number): number | undefined =>
      when(() => deps.headerRows() + dataIndex + 1),
    /** `aria-rowindex` on the header <tr> at this depth, from 0. */
    headerIndex: (depth: number): number | undefined => when(() => depth + 1),
    /** Striping by place in the data: the drawn rows' own order moves. */
    // An attribute: a write to `class` would drop a class set beside it.
    stripe: (dataIndex: number): "" | undefined =>
      when(() => (dataIndex % 2 === 1 ? ("" as const) : undefined)),
    widths,
    body: {
      onFocusIn: (e: FocusEvent) => setFocused(ownRowKey(e)),
      onFocusOut: (e: FocusEvent) => {
        const body = e.currentTarget as Element;
        if (!body.contains(e.relatedTarget as Node | null))
          setFocused(undefined);
      },
      onDragStart: (e: DragEvent) => setDragged(ownRowKey(e)),
      onDragEnd: () => setDragged(undefined),
    },
  };
}

/** The held column widths, as the <colgroup> of a long table. */
export function TableColumnWidths(props: {
  widths: readonly number[];
}): JSX.Element {
  return (
    <Show when={props.widths.length}>
      <colgroup>
        <For each={props.widths}>
          {(width) => <col style={{ width: `${width}px` }} />}
        </For>
      </colgroup>
    </Show>
  );
}

/** The height of the rows not drawn above the next one. */
export function TableGapRow(props: {
  height: number;
  columns: number;
}): JSX.Element {
  return (
    <Show when={props.height > 0}>
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a <tr> takes no focus */}
      <tr class="hud-table__gap" aria-hidden="true">
        <td
          class="hud-table__virtual-spacer-cell"
          colSpan={props.columns}
          style={{ height: `${props.height}px` }}
        />
      </tr>
    </Show>
  );
}
