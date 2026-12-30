// ============================================
// WeekBoard — Composed (Depth 2)
// Tags: shows:calendar, shows:card, does:view, does:select, does:toggle, does:hover, data:schedule, role:panel
// One week: days across, blocks of the day as bands, a row per lane (person)
// in each band, and one card or nothing in every cell. The current block is
// ONE frame across all lanes of that day. Owns WeekBoard.css, the same Depth-2
// exception as CalendarDayGrid: the frame and the card states are the board.
//
// Its phone form is the same table: at 600px of its own width and below, a
// strip of day buttons picks the one day that shows.
//
// Not CalendarDayGrid: that is one day, lanes across, and read-only.
// Not CalendarDayStack for the phone: its cards are single buttons holding a
// list of items against a minute clock; these hold one item with a tick and a
// remove beside it, and the day strip has to share the desktop board's state.
// Not WeekCalendar: that is hours by pixels, with events of any length.
//
// The one highlight is the theme's accent (Peter, 2026-12-02: "one highlight"),
// the colour the calendars' --sui-now has too. Both forms use the same colours.
//
// NO curried variant — every prop is data or a callback.
// ============================================
import {
  effectOn,
  trackedEffect,
  attrValue,
  ownedRef,
  createSignal,
  onCleanup,
  onMount,
} from "../../internal/solid-compat";
import { createMemo, createUniqueId, For, Show } from "solid-js";
import { type JSX, Portal } from "@solidjs/web";
import { find } from "../../fn";
import {
  containsPoint,
  createDragScope,
  type DragScope,
} from "../../hooks/createDragScope";
import { DragLabel } from "../DragLabel/DragLabel";
import {
  BOARD_CARD,
  type BoardCell,
  type BoardNow,
  type BoardPlacement,
  boardCellFromKey,
  boardCellKey,
  boardTick,
  boardStatus,
  boardTime,
  isPastDay,
} from "./boardCell";
import { WeekBoardCard, type WeekBoardCardData } from "./WeekBoardCard";
import "./WeekBoard.css";

export interface WeekBoardDay {
  readonly key: string;
  /** "Wednesday" */
  readonly name: string;
  /** "W" */
  readonly short: string;
  /** "12-02" */
  readonly date: string;
}

export interface WeekBoardBlock {
  readonly key: string;
  readonly name: string;
  readonly hours: string;
}

export interface WeekBoardLane {
  readonly key: string;
  readonly name: string;
}

export interface WeekBoardProps {
  /** Accessible name of the board. */
  label: string;
  days: readonly WeekBoardDay[];
  /** Blocks of a day, in order. */
  blocks: readonly WeekBoardBlock[];
  lanes: readonly WeekBoardLane[];
  /**
   * The current day and block, or null in a week that is not this one. Outside
   * working hours give the next block with `started: false`: what is before it
   * has passed, and nothing shows as now. "passed" is a week with no block left.
   */
  now: BoardNow | "passed" | null;
  /**
   * Today's key: its name stays lit and the phone form opens on it, whether or
   * not a block is running. Default: `now`'s day while its block runs. A key
   * that is not in `days` (a weekend) marks nothing.
   */
  today?: string;
  card: (cell: BoardCell) => WeekBoardCardData | undefined;
  onMet?: (cell: BoardCell) => void;
  onUnmet?: (cell: BoardCell) => void;
  onRemove?: (cell: BoardCell) => void;
  onOpen?: (cell: BoardCell) => void;
  /** What a card says on hover, keyboard focus or a tap. */
  details?: (cell: BoardCell) => JSX.Element;
  /** Muted words in a cell that holds no card, e.g. "No record". */
  note?: (cell: BoardCell) => string | undefined;
  /**
   * Something was dropped on a cell: a planned card from another cell, or an
   * item from another component that shares `drag`. Past cells refuse. Without
   * it nothing on the board drags.
   */
  onPlace?: (placement: BoardPlacement) => void;
  /** Something was let go over a past cell: nothing moved; say why if you like. */
  onRefuse?: (placement: BoardPlacement) => void;
  /** Share a drag with other zones, e.g. a RankedTable. Default: the board's own. */
  drag?: DragScope;
  /** The day the narrow form shows. Default: today, then whatever is picked. */
  day?: string;
  onDayChange?: (day: string) => void;
}

/** A past cell under the pointer: never marked as a target, only reported. */
interface Refused {
  readonly refused: string;
}

const HOVER_MS = 180;
const EDGE = 8;
const GAP = 6;

interface Shown {
  readonly cell: BoardCell;
  readonly key: string;
  readonly anchor: HTMLElement;
}

export function WeekBoard(props: WeekBoardProps): JSX.Element {
  const drag = props.drag ?? createDragScope();
  const detailsId = createUniqueId();
  const [picked, setPicked] = createSignal<string>();
  const [selected, setSelected] = createSignal<string | null>(null);
  const [shown, setShown] = createSignal<Shown | null>(null);
  let root!: HTMLElement;
  let frame!: HTMLDivElement;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let touched = false;

  /** The moment itself, in a week that has one. */
  const moment = () => (props.now === "passed" ? undefined : props.now);
  const nowDay = () =>
    moment()?.started === false ? undefined : moment()?.day;
  const today = () => props.today ?? nowDay();

  const dayShown = createMemo(() => {
    const known = (key: string | undefined) =>
      find((d: WeekBoardDay) => d.key === key, props.days)?.key;
    const picks = known(props.day ?? picked());
    // A weekend is on no column: the next block's day, or the week's last.
    const ends = props.now === "passed" ? props.days.length - 1 : 0;
    return (
      picks ?? known(today()) ?? known(moment()?.day) ?? props.days[ends]?.key
    );
  });
  const pickDay = (day: string) => {
    clear();
    setPicked(day);
    props.onDayChange?.(day);
  };
  const isNow = (day: string, block: string) =>
    nowDay() === day && moment()?.block === block;

  const hide = () => {
    clearTimeout(timer);
    setShown(null);
  };
  const clear = () => {
    hide();
    setSelected(null);
  };
  const show = (cell: BoardCell, anchor: HTMLElement) => {
    clearTimeout(timer);
    if (props.details && !drag.item())
      setShown({ cell, key: boardCellKey(cell), anchor });
  };

  const onPress = (cell: BoardCell, e: MouseEvent) => {
    const key = boardCellKey(cell);
    // Selecting holds the card's details and its ×. A touch screen has no hover,
    // so its first tap always selects; a mouse or a key selects when there is
    // nothing to open. The next press opens the card, or lets go of it.
    if (selected() !== key && (touched || !props.onOpen)) {
      setSelected(key);
      show(cell, e.currentTarget as HTMLElement);
      return;
    }
    clear();
    props.onOpen?.(cell);
  };

  // Escape, or a press anywhere but the selected card, lets go of it.
  effectOn([selected, shown], ([sel, open]) => {
      if (!sel && !open) return;
      const onDown = (e: PointerEvent) => {
        const card = (e.target as Element | null)?.closest?.(
          ".sui-week-board__card",
        );
        if (!card?.hasAttribute("data-selected") || !root.contains(card))
          clear();
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") clear();
      };
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("keydown", onKey);
      window.addEventListener("scroll", hide, true);
      window.addEventListener("resize", hide);
      onCleanup(() => {
        document.removeEventListener("pointerdown", onDown, true);
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("scroll", hide, true);
        window.removeEventListener("resize", hide);
      });
    });
  onCleanup(() => clearTimeout(timer));

  // A drop lands in the cell under the pointer. The names stay put while the
  // days scroll beneath them, so a point on a name is on no cell.
  const cellAt = (at: { x: number; y: number }): string | undefined => {
    const holds = (el: HTMLElement) =>
      containsPoint(el.getBoundingClientRect(), at);
    const all = (selector: string) => [
      ...frame.querySelectorAll<HTMLElement>(selector),
    ];
    if (find(holds, all(".sui-week-board__lane"))) return undefined;
    return find(holds, all("[data-cell]"))?.dataset.cell;
  };
  onMount(() => {
    onCleanup(
      drag.zone<string | Refused>(frame, {
        hit: (point, item) => {
          const key = props.onPlace && cellAt(point);
          if (!key || key === item.from) return null;
          const to = boardCellFromKey(key);
          const past =
            boardTime(props.days, props.blocks, props.now, to) === "past";
          if (!past) return key;
          return props.onRefuse ? { refused: key } : null;
        },
        drop: (item, target) => {
          const refused = typeof target !== "string";
          const placement = {
            id: item.id,
            ...(item.source === BOARD_CARD && item.from
              ? { from: boardCellFromKey(item.from) }
              : {}),
            to: boardCellFromKey(refused ? target.refused : target),
          };
          if (refused) props.onRefuse?.(placement);
          else props.onPlace?.(placement);
        },
      }),
    );
  });
  trackedEffect(() => {
    if (drag.item()) clear();
  });

  // The plan can change under an open card: no details for an empty cell.
  trackedEffect(() => {
    const open = shown();
    if (open && !props.card(open.cell)) clear();
  });

  // Below the card when there is room, above it otherwise, always on screen.
  const placeDetails = (el: HTMLElement, anchor: HTMLElement) => {
    const at = anchor.getBoundingClientRect();
    const left = Math.max(
      EDGE,
      Math.min(at.left, window.innerWidth - el.offsetWidth - EDGE),
    );
    const above = at.top - el.offsetHeight - GAP;
    const below = at.bottom + GAP;
    const fits = below + el.offsetHeight <= window.innerHeight - EDGE;
    const top = fits || above < EDGE ? below : above;
    el.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  };

  const Cell = (cellProps: {
    day: WeekBoardDay;
    block: WeekBoardBlock;
    lane: WeekBoardLane;
  }) => {
    const cell: BoardCell = {
      day: cellProps.day.key,
      block: cellProps.block.key,
      lane: cellProps.lane.key,
    };
    const key = boardCellKey(cell);
    const card = createMemo(() => props.card(cell));
    const time = () => boardTime(props.days, props.blocks, props.now, cell);
    const tick = () => {
      const c = card();
      return c && boardTick(c.state, time());
    };
    const onTick = () => {
      const call = tick() === "unmeet" ? props.onUnmet : props.onMet;
      return call && (() => call(cell));
    };
    return (
      <td
        class="sui-week-board__cell"
        data-cell={attrValue(key)}
        data-time={attrValue(time())}
        data-over={attrValue(drag.targetIn(frame) === key ? "" : undefined)}
        data-off-day={attrValue(cell.day === dayShown() ? undefined : "")}
        onPointerEnter={(e) => {
          if (e.pointerType === "touch" || !card()) return;
          // A selected card keeps its details while the pointer passes others.
          if (selected()) return;
          const anchor = e.currentTarget;
          clearTimeout(timer);
          timer = setTimeout(() => show(cell, anchor), shown() ? 0 : HOVER_MS);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch" && !selected()) hide();
        }}
        onFocusIn={(e) => {
          if (touched) return;
          if (selected() !== key) setSelected(null);
          show(cell, e.currentTarget);
        }}
        onFocusOut={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide();
        }}
      >
        <Show
          when={card()}
          fallback={
            <Show when={props.note?.(cell)}>
              {(text) => <span class="sui-week-board__note">{text()}</span>}
            </Show>
          }
        >
          {(c) => (
            <WeekBoardCard
              card={c()}
              where={`${cellProps.lane.name}, ${cellProps.day.name} ${cellProps.block.name.toLowerCase()}`}
              status={boardStatus(c().state, time())}
              tick={tick()}
              onTick={onTick()}
              onRemove={props.onRemove && (() => props.onRemove?.(cell))}
              onPress={
                props.onOpen || props.details
                  ? (e) => onPress(cell, e)
                  : undefined
              }
              selected={selected() === key}
              onGrab={
                props.onPlace && c().state === "planned"
                  ? (e) =>
                      drag.start(e, {
                        source: BOARD_CARD,
                        id: c().id,
                        label: c().title,
                        from: key,
                      })
                  : undefined
              }
              dragging={
                drag.item()?.source === BOARD_CARD && drag.item()?.from === key
              }
              describedBy={shown()?.key === key ? detailsId : undefined}
            />
          )}
        </Show>
      </td>
    );
  };

  return (
    <section
      ref={root}
      class="sui-week-board"
      aria-label={attrValue(props.label)}
      onPointerDown={(e) => {
        touched = e.pointerType === "touch";
      }}
      onKeyDown={() => {
        touched = false;
      }}
    >
      <div class="sui-week-board__strip">
        <For each={props.days}>
          {(day) => (
            <button
              type="button"
              aria-pressed={attrValue(day.key === dayShown())}
              aria-label={`${day.name} ${day.date}`}
              aria-current={attrValue(day.key === today() ? "date" : undefined)}
              data-past={
                attrValue(isPastDay(props.days, props.now, day.key, today())
                  ? ""
                  : undefined)
              }
              onClick={() => pickDay(day.key)}
            >
              <b>{day.name.slice(0, 3)}</b>
              <span>{day.date}</span>
            </button>
          )}
        </For>
      </div>
      <div
        ref={frame}
        class="sui-week-board__scroll"
        data-dropping={attrValue(props.onPlace && drag.item() ? "" : undefined)}
      >
        <table aria-label={attrValue(props.label)}>
          <thead>
            <tr class="sui-week-board__row">
              <td class="sui-week-board__corner" />
              <For each={props.days}>
                {(day) => (
                  <th
                    scope="col"
                    class="sui-week-board__day"
                    aria-current={attrValue(day.key === today() ? "date" : undefined)}
                    data-past={
                      attrValue(isPastDay(props.days, props.now, day.key, today())
                        ? ""
                        : undefined)
                    }
                  >
                    <abbr title={day.name}>{day.short}</abbr>
                    <Show when={day.key === nowDay()}>
                      <span class="sui-week-board__now">now</span>
                    </Show>
                    <span class="sui-week-board__date">{day.date}</span>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <For each={props.blocks}>
            {(block) => (
              <tbody
                data-now={attrValue(isNow(dayShown() ?? "", block.key) ? "" : undefined)}
              >
                <tr class="sui-week-board__band">
                  <th scope="rowgroup" colspan={props.days.length + 1}>
                    <span class="sui-week-board__band-label">
                      <b>{block.name}</b> <span>{block.hours}</span>
                    </span>
                  </th>
                </tr>
                <For each={props.lanes}>
                  {(lane) => (
                    <tr class="sui-week-board__row">
                      <th scope="row" class="sui-week-board__lane">
                        {lane.name}
                      </th>
                      <For each={props.days}>
                        {(day) => <Cell day={day} block={block} lane={lane} />}
                      </For>
                    </tr>
                  )}
                </For>
              </tbody>
            )}
          </For>
        </table>
      </div>
      <DragLabel drag={drag} source={BOARD_CARD} />
      <Show when={shown()} keyed>
        {(open) => (
          <Portal>
            <div
              id={detailsId}
              role="tooltip"
              class="sui-week-board__details"
              ref={ownedRef((el) => queueMicrotask(() => placeDetails(el, open.anchor)))}
            >
              {props.details?.(open.cell)}
            </div>
          </Portal>
        )}
      </Show>
    </section>
  );
}
