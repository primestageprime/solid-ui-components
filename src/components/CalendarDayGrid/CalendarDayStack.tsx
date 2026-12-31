// ============================================
// CalendarDayStack — Composed (Depth 2)
// Tags: shows:calendar, shows:list, shows:progress, does:select, data:schedule, role:panel
// ONE DAY of a week calendar for a phone (diddit #4713, Peter's mobile mock):
// each block is a centred heading line, then one row per lane (person) with
// the name on the left and that person's items as full-width, one-line cards.
// Owns CalendarDayStack.css, the same Depth-2 exception as CalendarDayGrid:
// the card chrome is the schedule's state and no Primitive draws it.
//
// Not CalendarDayGrid: that is lanes ACROSS with one cell per lane and block,
// and its own narrow form is for a column that merely got squeezed. Here a
// block holds a LIST per lane (none, one or several items) and the caller
// picks this form for a phone.
//
// State is the same pure cellState(day, block, now). Past cards are dimmed,
// current ones outlined, bold and filled left to right up to now, N/A ones
// hatched with the reason as text; `data-state` and the hover title say it
// too, never colour alone. Current cards are buttons and select their lane.
// The fill comes from `data-progress` (0..20), so there is no inline style.
//
// NO curried variant — every prop is data (the CalendarDayGrid exemption).
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import {
  type CalendarBlock,
  type CalendarDayGridProps,
  type CalendarLane,
  cellTitle,
  PROGRESS_STEPS,
} from "./CalendarDayGrid";
import "./CalendarDayGrid.css";
import "./CalendarDayStack.css";
import { cellKind, cellState, progressStep, type ScheduleCell } from "./cellState";

export interface CalendarDayStackProps
  extends Pick<
    CalendarDayGridProps,
    "day" | "dayIndex" | "blocks" | "lanes" | "now" | "selectedLane" | "onSelectLane" | "label"
  > {
  /** `items[lane.key][block.key]`: that person's items in that block, in order. Missing or empty shows `emptyLabel`. */
  readonly items: Readonly<Record<string, Readonly<Record<string, readonly ScheduleCell[]>>>>;
  /** What a person's row says when a block holds nothing. Default "Nothing scheduled". */
  readonly emptyLabel?: string;
}

const CardText: Component<{ readonly cell: ScheduleCell }> = (props) => (
  <Show
    when={props.cell.reason === undefined}
    fallback={<span class="sui-cal-day-stack__what">{props.cell.reason}</span>}
  >
    <Show when={props.cell.client}>
      <span class="sui-cal-day-stack__tag">{props.cell.client}</span>
    </Show>
    <span class="sui-cal-day-stack__what">{props.cell.what}</span>
  </Show>
);

export const CalendarDayStack: Component<CalendarDayStackProps> = (props) => {
  const itemsOf = (lane: CalendarLane, block: CalendarBlock): readonly ScheduleCell[] =>
    props.items[lane.key]?.[block.key] ?? [];

  return (
    <section class="sui-cal-day-stack" aria-label={attrValue(props.label ?? `${props.day} schedule`)}>
      <For each={props.blocks}>
        {(block) => {
          const state = () => cellState(props.dayIndex, block, props.now);
          const step = () => {
            const s = state();
            return progressStep(s.state === "current" ? s.progress : 0, PROGRESS_STEPS);
          };
          return (
            <div class="sui-cal-day-stack__block" data-state={attrValue(state().state)}>
              <div class="sui-cal-day-stack__title">
                <b>{block.name}</b>
                <span>{block.hours}</span>
              </div>
              <For each={props.lanes}>
                {(lane) => (
                  <div class="sui-cal-day-stack__lane">
                    <span class="sui-cal-day-stack__name">{lane.name}</span>
                    <div class="sui-cal-day-stack__items">
                      <For
                        each={itemsOf(lane, block)}
                        fallback={
                          <span class="sui-cal-day-stack__empty">
                            {props.emptyLabel ?? "Nothing scheduled"}
                          </span>
                        }
                      >
                        {(cell) => {
                          const kind = () => cellKind(cell, state());
                          const title = () => cellTitle(lane.name, props.day, block.name, cell);
                          return (
                            <Show
                              when={kind() === "current"}
                              fallback={
                                <div class="sui-cal-day-stack__card" data-state={attrValue(kind())} title={title()}>
                                  <CardText cell={cell} />
                                </div>
                              }
                            >
                              <button
                                type="button"
                                class="sui-cal-day-stack__card"
                                data-state="current"
                                data-progress={attrValue(step())}
                                data-lane={attrValue(lane.key)}
                                aria-pressed={attrValue(props.selectedLane === lane.key)}
                                title={`${title()}. Show its tasks.`}
                                onClick={() => props.onSelectLane?.(lane.key)}
                              >
                                <CardText cell={cell} />
                              </button>
                            </Show>
                          );
                        }}
                      </For>
                    </div>
                  </div>
                )}
              </For>
            </div>
          );
        }}
      </For>
    </section>
  );
};
