// ============================================
// RankedTable — Composed (Depth 2)
// Tags: shows:table, shows:list, does:drag, does:reorder, does:click, data:list, role:container
// A ranked list with a header row and aligned columns: rank, lead, title,
// status, trailing. Rows move by dragging the handle (mouse, pen or touch) or
// with Up and Down on it. Owns RankedTable.css: the fixed grid shared by the
// header and every row, and its stacked narrow form, are the component.
//
// Not SortableList: no columns, and it drags with browser events that touch
// screens do not fire reliably. Not BaseTable: no reordering, no narrow form.
//
// Controlled. The caller passes the VISIBLE rows with each row's rank in the
// whole list, and gets one `RankMove` back, so a filter never renumbers rows
// or drops the hidden ones (see rankMove.ts).
//
// The title is the row's one button and its hit area covers the row, so the
// row opens from anywhere without nesting the trailing controls inside it.
// With `onRename` the title is an EditableTitle (double click edits, the
// file-list idiom) and a separate screen-reader-named button covers the row.
// With `onRemove` a sixth column holds an x per row, shown on hover or
// focus-within only, in the row's own colour, with no visible text.
//
// NO curried variant — every prop is data or a callback (the SortableList
// exemption).
// ============================================
import { effectOn, attrValue, createSignal, onCleanup, onMount } from "../../internal/solid-compat";
import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { find, map } from "../../fn";
import { createDragScope, type DragScope } from "../../hooks/createDragScope";
import { DragLabel } from "../DragLabel/DragLabel";
import { EditableTitle } from "../EditableTitle/EditableTitle";
import {
  BOARD_CARD,
  type BoardCardDrop,
  boardCellFromKey,
} from "../WeekBoard/boardCell";
import {
  type RankMove,
  type RowExtent,
  rankMoveAt,
  stepRankMove,
} from "./rankMove";
import "./RankedTable.css";

/** `DragItem.source` of a row, for a zone that accepts rows from this table. */
export const RANKED_ROW = "ranked-row";

export interface RankedTableHeaders {
  readonly rank: string;
  readonly lead: string;
  readonly title: string;
  readonly status: string;
  readonly trailing: string;
}

export interface RankedTableProps<T> {
  /** The visible rows in rank order, already filtered by the caller. */
  items: readonly T[];
  getId: (item: T) => string;
  /** The item's place in the WHOLE list, so a filter never renumbers rows. */
  rank: (item: T) => number;
  title: (item: T) => string;
  headers: RankedTableHeaders;
  /** The cell before the title, e.g. a tag. */
  lead: (item: T) => JSX.Element;
  status: (item: T) => string;
  /** The last cell, e.g. a row of buttons. Pressing one never opens the row. */
  trailing: (item: T) => JSX.Element;
  /** Finished: the title is struck through. */
  done?: (item: T) => boolean;
  /** Needs someone to act: the status is bold. */
  attention?: (item: T) => boolean;
  onMove: (move: RankMove) => void;
  /** Open the row's details. Without it the title is plain text. */
  onOpen?: (id: string) => void;
  /** Take the row out. Adds an x at the row end, visible on hover or
   *  focus-within, named "Remove <title>" for assistive tech only. */
  onRemove?: (id: string) => void;
  /** Rename in place: a double click on the title opens an inline editor, a
   *  single click still opens the row. Called on Enter or blur with the new
   *  title; Escape cancels. */
  onRename?: (id: string, title: string) => void;
  /** Accessible name of the table. */
  label: string;
  /** Shown when there are no rows. */
  emptyLabel?: string;
  /** A WeekBoard card was dropped on the table. Needs the board's `drag`. */
  onDropCard?: (drop: BoardCardDrop) => void;
  /** Share a drag with other zones, e.g. a board. Default: the table's own. */
  drag?: DragScope;
}

const Cross = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 2l8 8M10 2l-8 8" />
  </svg>
);

const Grip = () => (
  <svg viewBox="0 0 12 14" aria-hidden="true">
    <circle cx="4" cy="3" r="1.2" />
    <circle cx="8" cy="3" r="1.2" />
    <circle cx="4" cy="7" r="1.2" />
    <circle cx="8" cy="7" r="1.2" />
    <circle cx="4" cy="11" r="1.2" />
    <circle cx="8" cy="11" r="1.2" />
  </svg>
);

export function RankedTable<T>(props: RankedTableProps<T>): JSX.Element {
  const drag = props.drag ?? createDragScope();
  const [said, setSaid] = createSignal("");
  let root!: HTMLDivElement;
  let body!: HTMLTableSectionElement;
  /** The row an arrow key sent off, and where it was, until it has moved. */
  let moved: { id: string; from: number } | undefined;

  // Rows are keyed by id, so new item objects for the same id update a row in
  // place instead of replacing it (and the focus inside it).
  const ids = createMemo(() => map((i: T) => props.getId(i), props.items));
  const byId = createMemo(
    () => new Map(map((i: T) => [props.getId(i), i] as const, props.items)),
  );

  const rowElements = () => [
    ...body.querySelectorAll<HTMLElement>("[data-rank-row]"),
  ];
  const extents = (): RowExtent[] =>
    map((el: HTMLElement) => {
      const { top, bottom } = el.getBoundingClientRect();
      return { id: el.dataset.rankRow ?? "", top, bottom };
    }, rowElements());

  onMount(() => {
    onCleanup(
      drag.zone<RankMove | typeof BOARD_CARD>(root, {
        hit: (point, item) => {
          if (item.source === RANKED_ROW)
            return rankMoveAt(extents(), item.id, point.y);
          const card = item.source === BOARD_CARD && item.from;
          return card && props.onDropCard ? BOARD_CARD : null;
        },
        drop: (item, target) => {
          if (target !== BOARD_CARD) props.onMove(target);
          else if (item.from)
            props.onDropCard?.({
              id: item.id,
              from: boardCellFromKey(item.from),
            });
        },
      }),
    );
  });

  const target = () => drag.targetIn(root) as RankMove | string | null;
  const dropMark = (id: string) => {
    const move = target();
    if (!move || typeof move === "string") return undefined;
    return move.targetId === id ? move.place : undefined;
  };

  const onGripKey = (e: KeyboardEvent, id: string) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const move = stepRankMove(ids(), id, e.key === "ArrowUp" ? -1 : 1);
    if (!move) return;
    moved = { id, from: ids().indexOf(id) };
    props.onMove(move);
  };

  // Moving a row in the DOM drops focus from its handle. Give it back once the
  // new order arrives, so the next arrow press moves the same row, and say the
  // new rank. The order may come from a server: other changes can arrive first,
  // and the person may have moved on, so wait for this row to move and never
  // take focus from something else.
  effectOn(ids,
      (now) => {
        if (!moved || now.indexOf(moved.id) === moved.from) return;
        const { id } = moved;
        const item = byId().get(id);
        moved = undefined;
        if (item === undefined) return;
        setSaid(`${props.title(item)}, rank ${props.rank(item)}`);
        const focused = document.activeElement;
        if (focused && focused !== document.body) return;
        const row = find(
          (el: HTMLElement) => el.dataset.rankRow === id,
          rowElements(),
        );
        row?.querySelector<HTMLElement>(".sui-ranked-table__grip")?.focus();
      },
      { defer: true },
    );

  return (
    <div
      ref={root}
      class={["sui-ranked-table", { "sui-ranked-table--removable": !!props.onRemove }]}
      data-drop-card={attrValue(target() === BOARD_CARD ? "" : undefined)}
    >
      <table aria-label={attrValue(props.label)}>
        <thead class="sui-ranked-table__head">
          <tr class="sui-ranked-table__grid">
            <th scope="col">{props.headers.rank}</th>
            <th scope="col">{props.headers.lead}</th>
            <th scope="col">{props.headers.title}</th>
            <th scope="col">{props.headers.status}</th>
            <th scope="col">{props.headers.trailing}</th>
            <Show when={props.onRemove}>
              <th scope="col" class="sui-ranked-table__remove-head">
                <span class="sui-ranked-table__sr">Remove</span>
              </th>
            </Show>
          </tr>
        </thead>
        <tbody ref={body}>
          <For each={ids()}>
            {(id) => {
              // `last` keeps a leaving row readable while Solid disposes it.
              const item = createMemo<T>(
                (last = byId().get(id) as T) => byId().get(id) ?? last,
              );
              const title = () => props.title(item());
              return (
                <tr
                  class={["sui-ranked-table__grid sui-ranked-table__row", {
                    "sui-ranked-table__row--done": props.done?.(item()),
                    "sui-ranked-table__row--open": !!props.onOpen,
                  }]}
                  data-rank-row={attrValue(id)}
                  data-dragging={
                    attrValue(drag.item()?.source === RANKED_ROW && drag.item()?.id === id
                      ? ""
                      : undefined)
                  }
                  data-drop={attrValue(dropMark(id))}
                >
                  <td class="sui-ranked-table__rank">
                    <button
                      type="button"
                      class="sui-ranked-table__grip"
                      aria-label={`Move ${title()}, rank ${props.rank(item())}`}
                      aria-keyshortcuts="ArrowUp ArrowDown Alt+ArrowUp Alt+ArrowDown"
                      title="Drag, or press Up or Down"
                      onKeyDown={(e) => onGripKey(e, id)}
                      onPointerDown={(e) =>
                        drag.start(e, {
                          source: RANKED_ROW,
                          id,
                          label: title(),
                        })
                      }
                    >
                      <Grip />
                    </button>
                    <span>{props.rank(item())}</span>
                  </td>
                  <td class="sui-ranked-table__lead">{props.lead(item())}</td>
                  <td class="sui-ranked-table__title">
                    <Show
                      when={props.onRename}
                      fallback={
                        <Show
                          when={props.onOpen}
                          fallback={<span>{title()}</span>}
                        >
                          <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => props.onOpen?.(id)}
                          >
                            {title()}
                          </button>
                        </Show>
                      }
                    >
                      {/* The editable text sits above the row-wide open
                          button, so a double click reaches it; its single
                          click opens the row by hand, since the button is a
                          sibling, not an ancestor. A click inside the editor
                          stays there. */}
                      {/* biome-ignore lint/a11y/noStaticElementInteractions: the span only relays a pointer click to onOpen; the keyboard route is the sibling Open button. */}
                      {/* biome-ignore lint/a11y/useKeyWithClickEvents: same; the Open button is the keyboard control. */}
                      <span
                        class="sui-ranked-table__rename"
                        onClick={(e) => {
                          if ((e.target as HTMLElement).closest("input")) return;
                          props.onOpen?.(id);
                        }}
                      >
                        <EditableTitle
                          title={title()}
                          editTrigger="doubleClick"
                          onChange={(t) => props.onRename?.(id, t)}
                        />
                      </span>
                      <Show when={props.onOpen}>
                        <button
                          type="button"
                          class="sui-ranked-table__open"
                          aria-haspopup="dialog"
                          onClick={() => props.onOpen?.(id)}
                        >
                          <span class="sui-ranked-table__sr">
                            Open {title()}
                          </span>
                        </button>
                      </Show>
                    </Show>
                    <Show when={props.done?.(item())}>
                      <span class="sui-ranked-table__sr">, done</span>
                    </Show>
                  </td>
                  <td
                    class="sui-ranked-table__status"
                    data-attention={attrValue(props.attention?.(item()) ? "" : undefined)}
                  >
                    {props.status(item())}
                  </td>
                  <td class="sui-ranked-table__trailing">
                    {props.trailing(item())}
                  </td>
                  <Show when={props.onRemove}>
                    <td class="sui-ranked-table__remove">
                      <button
                        type="button"
                        aria-label={`Remove ${title()}`}
                        onClick={() => props.onRemove?.(id)}
                      >
                        <Cross />
                      </button>
                    </td>
                  </Show>
                </tr>
              );
            }}
          </For>
        </tbody>
      </table>
      <Show when={ids().length === 0 && props.emptyLabel}>
        <p class="sui-ranked-table__empty">{props.emptyLabel}</p>
      </Show>
      <DragLabel drag={drag} source={RANKED_ROW} />
      <span class="sui-ranked-table__sr" role="status">
        {said()}
      </span>
    </div>
  );
}
