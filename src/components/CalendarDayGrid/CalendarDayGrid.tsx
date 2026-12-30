// ============================================
// CalendarDayGrid — Composed (Depth 2)
// Tags: shows:calendar, shows:grid, shows:progress, does:select, does:hover, data:schedule, role:panel
// ONE DAY of a week calendar as lanes (people) by blocks (Morning, Afternoon):
// a block-label column on the left with a tree line, then one cell per person
// per block saying what they do (a ClientTag plus a few words) or why they do
// not (an N/A reason). Composes ClientTag; owns CalendarDayGrid.css as the same
// deliberate Depth-2 exception ClientTag took: the cell chrome (shading, the
// now line, the progress fill, the N/A hatch) is intrinsic and no Primitive
// draws it.
//
// Not WeekCalendar: that is an hourly time grid with absolute-positioned slots
// and no notion of past/current/future. Not MonthDayGrid: a multi-select over
// dates. This is a fixed two-row block grid whose cells carry STATE against a
// clock (diddit HUD task 8, #4634; gap pass #7663 found no usable neighbour).
//
// State is a pure function of (day, block, now): see cellState.ts. Past cells
// are shaded, current cells bright and bold with a progress fill up to now and
// a now line, future cells plain, N/A cells hatched with the reason as text.
// Every state is also carried by `data-state` and by the hover title
// "{person}, {day} {block}: {client}, {what}", never by colour alone.
//
// Current cells are the only interactive ones: real <button aria-pressed>
// elements, so Tab, Enter and Space work with nothing wired; pressing one
// calls onSelectLane(laneKey). The fill is painted from `data-progress`
// (0..20, see progressStep), so the component sets no inline style.
//
// NO curried variant — every prop is data (the same data-only exemption as
// ClientTag and TagPill). The day accordion around it is the HUD's job.
// Monochrome by default (diddit #4675): `colored` (or an ancestor's
// data-sui-color="on") brings back the accent on the current block and the
// client slot hues on the tags.
//
// Mock form (diddit #4678, Peter): `tone="now"` is the one colour; the tag in
// a cell reads as a small uppercase mono "• STAX" over the words, no pill;
// CalendarLaneHeads is the lane row an accordion shows once above its days;
// CalendarLegend names the three cell states with the cells' own paints.
//
// Narrow form (diddit #4678): the grid is its own inline-size container; under
// 420px (a phone column: three lanes would get about 70px each and fold words
// mid-letter) the heads row hides and each block becomes its label line
// followed by one full-width row per lane, the lane's name drawn from
// `data-lane` in front of the tag, so every cell carries its lane in text.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { ClientTag } from "../Badge/ClientTag";
import { Legend } from "../Legend/Legend";
import type { ClientSlot } from "../Badge/clientSlot";
import { colorOptIn } from "../../themes/colorOptIn";
import "./CalendarDayGrid.css";
import {
  type BlockRange,
  type Clock,
  type ScheduleCell,
  cellKind,
  cellState,
  progressStep,
} from "./cellState";

/** How many steps the progress fill is quantised to (5% each). */
export const PROGRESS_STEPS = 20;

export interface CalendarBlock extends BlockRange {
  /** Stable key, also the key into `cells[lane]`. */
  readonly key: string;
  /** "Morning" */
  readonly name: string;
  /** The hours as the label shows them: "9–12". */
  readonly hours: string;
}

export interface CalendarLane {
  /** Stable key, also the key into `cells`. */
  readonly key: string;
  /** "Peter" */
  readonly name: string;
}

export interface CalendarDayGridProps {
  /** The day's short name, used in titles: "Wed". */
  readonly day: string;
  /** The day's index in the caller's week, compared with `now.day`. */
  readonly dayIndex: number;
  readonly blocks: readonly CalendarBlock[];
  readonly lanes: readonly CalendarLane[];
  /** `cells[lane.key][block.key]`; a missing entry renders an empty cell. */
  readonly cells: Readonly<Record<string, Readonly<Record<string, ScheduleCell>>>>;
  /** The clock the day is read against. */
  readonly now: Clock;
  /** The lane whose current cell is pressed. */
  readonly selectedLane?: string;
  readonly onSelectLane?: (laneKey: string) => void;
  /** The consumer's client slug -> colour slot map, handed to every ClientTag. */
  readonly slots?: Readonly<Record<string, ClientSlot>>;
  /** Also draw a header row of lane names above the blocks (default false). */
  readonly laneHeads?: boolean;
  /** Accessible name; defaults to "{day} schedule". */
  readonly label?: string;
  /** Colour the current block (accent) and the client tags (slot hues). Default: monochrome. */
  readonly colored?: boolean;
  /**
   * `now`: the current block paints in the theme's one "now" colour (--sui-now) while everything else stays grey;
   * the tags keep their grey ramp. The HUD week calendar's single accent (diddit #4678, Peter's mock).
   */
  readonly tone?: "now";
}

/** The lane names as a row of their own, sharing the grid's label column and inset so it lines up above several grids
 *  (an accordion's lead). Decorative repeat of what each grid's cells say in their titles. */
export const CalendarLaneHeads: Component<{ readonly lanes: readonly CalendarLane[] }> = (props) => (
  <div class="sui-cal-day-grid sui-cal-day-grid--heads" role="presentation">
    <div class="sui-cal-day-grid__row sui-cal-day-grid__heads">
      <span class="sui-cal-day-grid__label" />
      <For each={props.lanes}>{(lane) => <span class="sui-cal-day-grid__head">{lane.name}</span>}</For>
    </div>
  </div>
);

/** The cell states as a Legend: Past (shaded), Now (the tone's outline), Not available (hatched). Swatches are painted
 *  by the grid's own cell rules, so the legend cannot drift from the cells. */
export const CalendarLegend: Component<{ readonly tone?: "now"; /** The phone's form: flat rectangles, the accent for Now (beside CalendarDayStack). */ readonly compact?: boolean; readonly labels?: { past?: string; now?: string; na?: string } }> = (props) => {
  const swatch = (state: string) => <i class="sui-cal-day-grid__swatch" data-state={attrValue(state)} aria-hidden="true" />;
  return (
    <div
      class={["sui-cal-day-grid__legend", { "sui-cal-day-grid__legend--compact": props.compact }]}
      data-tone={attrValue(props.tone)}
    >
      <Legend
        items={[
          { label: props.labels?.past ?? "Past", swatch: swatch("past") },
          { label: props.labels?.now ?? "Now", swatch: swatch("current") },
          { label: props.labels?.na ?? "Not available", swatch: swatch("n/a") },
        ]}
      />
    </div>
  );
};

/** The hover title: "{person}, {day} {block}: {client}, {what}" or the N/A reason. */
export function cellTitle(
  person: string,
  day: string,
  block: string,
  cell: ScheduleCell | undefined,
): string {
  const head = `${person}, ${day} ${block}`;
  if (cell === undefined) return head;
  if (cell.reason !== undefined) return `${head}: ${cell.reason}`;
  return `${head}: ${cell.client}, ${cell.what}`;
}

export const CalendarDayGrid: Component<CalendarDayGridProps> = (props) => {
  const cellOf = (lane: CalendarLane, block: CalendarBlock): ScheduleCell | undefined =>
    props.cells[lane.key]?.[block.key];

  return (
    <section
      class="sui-cal-day-grid"
      aria-label={attrValue(props.label ?? `${props.day} schedule`)}
      data-tone={attrValue(props.tone)}
      {...colorOptIn(props.colored)}
    >
      <Show when={props.laneHeads}>
        <div class="sui-cal-day-grid__row sui-cal-day-grid__heads">
          <span class="sui-cal-day-grid__label" />
          <For each={props.lanes}>
            {(lane) => <span class="sui-cal-day-grid__head">{lane.name}</span>}
          </For>
        </div>
      </Show>
      <div class="sui-cal-day-grid__body">
        <For each={props.blocks}>
          {(block) => {
            const state = () => cellState(props.dayIndex, block, props.now);
            const current = () => state().state === "current";
            return (
              <div class="sui-cal-day-grid__row" data-state={attrValue(state().state)}>
                <div class="sui-cal-day-grid__label sui-cal-day-grid__block" data-state={attrValue(state().state)}>
                  <b>{block.name}</b>
                  <span>{block.hours}</span>
                  <Show when={current()}>
                    <i class="sui-cal-day-grid__now" aria-hidden="true" />
                  </Show>
                </div>
                <For each={props.lanes}>
                  {(lane) => {
                    const cell = () => cellOf(lane, block);
                    const kind = () => {
                      const c = cell();
                      return c === undefined ? state().state : cellKind(c, state());
                    };
                    const title = () => cellTitle(lane.name, props.day, block.name, cell());
                    const body = () => {
                      const c = cell();
                      if (c === undefined) return null;
                      if (c.reason !== undefined) return <span class="sui-cal-day-grid__reason">{c.reason}</span>;
                      return (
                        <>
                          <ClientTag tag={{ client: c.client }} slots={props.slots} />
                          <span class="sui-cal-day-grid__what">{c.what}</span>
                        </>
                      );
                    };
                    return (
                      <Show
                        when={kind() === "current"}
                        fallback={
                          <div class="sui-cal-day-grid__cell" data-state={attrValue(kind())} data-lane={attrValue(lane.key)} title={title()}>
                            {body()}
                          </div>
                        }
                      >
                        <button
                          type="button"
                          class="sui-cal-day-grid__cell"
                          data-state="current"
                          data-progress={attrValue(progressStep(progressOf(state()), PROGRESS_STEPS))}
                          data-lane={attrValue(lane.key)}
                          aria-pressed={attrValue(props.selectedLane === lane.key)}
                          title={`${title()}. Show its tasks.`}
                          onClick={() => props.onSelectLane?.(lane.key)}
                        >
                          {body()}
                          <i class="sui-cal-day-grid__now" aria-hidden="true" />
                        </button>
                      </Show>
                    );
                  }}
                </For>
              </div>
            );
          }}
        </For>
      </div>
    </section>
  );
};

const progressOf = (s: ReturnType<typeof cellState>): number =>
  s.state === "current" ? s.progress : 0;
