// ============================================
// MonthDayGrid — Primitive (Depth 1)
// Tags: shows:calendar, shows:grid, shows:count, does:multi-select, does:toggle, does:hotkey, data:schedule, role:control
// Owns MonthDayGrid.css; no component imports.
//
// ONE CALENDAR MONTH, WEEKDAY-ALIGNED, WITH ANY NUMBER OF DAYS PICKED. Seven
// columns under single-letter weekday heads; each day is a 44px button. The
// caller owns the selection: `days[iso]` says per day whether it is enabled,
// selected, how many have picked it (`count`, a corner badge) and an optional
// `tone` wash (accent = "available", muted = "quiet"). A click or Enter/Space
// on an enabled day calls `onDayClick(iso)`; the caller toggles.
//
// Disabled days — `enabled: false`, or before `minDate` — render dimmed, are
// aria-disabled and ignore clicks, but stay focusable so a keyboard can read
// across the month.
//
// Not `DayOfMonthPicker`: that is a single pick of a day NUMBER (1–31) with no
// weekday layout. Not `DatePicker` / `DateRangePicker`: one date or one range.
// This is a multi-select over real dates — a host opening the days a meeting
// could happen, members ticking the ones they can make. Stack several for a
// season.
//
// DENSITY (additive, diddit #4978): `fill` (0..1) per day lays an accent
// wash at that strength over the day, a heat calendar's density. The
// `cell: "square"` override drops the weekday heads and day numbers and sizes
// each day to `--sui-month-day-size` (default 44px) with 1px gaps, so a
// container (MonthFitGrid) can fit many months to its width. `dimmed` fades
// the whole month (a month still waiting).
//
// KEYBOARD: one tab stop per month (roving tabindex); arrows move a day / a
// week, Home/End the ends of the week row, Enter/Space toggle.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import {
  type MonthWeek,
  dayMove,
  monthLayout,
  visibleWeeks,
  weekdayLabels,
} from "./monthLayout";
import "./MonthDayGrid.css";

export interface MonthDayState {
  /** Default true. False: dimmed, not clickable. */
  readonly enabled?: boolean;
  readonly selected?: boolean;
  /** A small corner badge (e.g. how many members picked it); 0 or absent shows none. */
  readonly count?: number;
  /** Background wash: accent marks an available day, muted a quiet one. */
  readonly tone?: "accent" | "muted";
  /** Density 0..1: an accent wash at this strength over the day. Absent = none. Clamped. */
  readonly fill?: number;
}

export interface MonthDayGridProps {
  /** "YYYY-MM". */
  readonly month: string;
  /** Per-day state keyed by ISO day ("2026-11-04"). */
  readonly days?: Readonly<Record<string, MonthDayState>>;
  /** Days before this ISO day are disabled (e.g. today). */
  readonly minDate?: string;
  /**
   * Hide whole weeks that end before this ISO day: a week renders only if at
   * least one of its days is on or after it (e.g. today, so a calendar shows
   * only weeks with days still to come). Omit to show every week.
   */
  readonly hideWeeksBefore?: string;
  readonly onDayClick?: (iso: string) => void;
  /** Accessible name; defaults to the month's name, e.g. "November 2026". */
  readonly label?: string;
  /** Fade the whole month, e.g. one still waiting its turn. */
  readonly dimmed?: boolean;
}

/** Visual override: the first column. 0 = Sunday (default, as DayOfWeekPicker), 1 = Monday. */
export interface MonthDayGridOverrides {
  readonly weekStart?: 0 | 1;
  /**
   * "button" (default): 44px day buttons with numbers under weekday heads.
   * "square": no heads or numbers, square days sized by `--sui-month-day-size`.
   */
  readonly cell?: "button" | "square";
}

/** A day's fill clamped to 0..1, or null when it has none. */
export const dayFill = (s: MonthDayState): number | null =>
  s.fill === undefined || Number.isNaN(s.fill)
    ? null
    : Math.min(1, Math.max(0, s.fill));

const longDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const monthName = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const MonthDayGrid: Component<
  MonthDayGridProps & MonthDayGridOverrides
> = (props) => {
  const ws = () => props.weekStart ?? 0;
  const square = () => props.cell === "square";
  const weeks = (): MonthWeek[] =>
    visibleWeeks(monthLayout(props.month, ws()), props.hideWeeksBefore);
  const state = (iso: string): MonthDayState => props.days?.[iso] ?? {};
  const enabled = (iso: string) =>
    state(iso).enabled !== false && !(props.minDate && iso < props.minDate);
  const [focused, setFocused] = createSignal<string | null>(null);
  const tabStop = () => {
    const f = focused();
    if (f?.startsWith(props.month)) return f;
    const all: string[] = [];
    for (const w of weeks()) for (const d of w) if (d) all.push(d);
    for (const d of all) if (state(d).selected) return d;
    for (const d of all) if (enabled(d)) return d;
    return all[0];
  };
  let root: HTMLDivElement | undefined;
  const focusDay = (iso: string) => {
    // A day in a hidden week has no button: focus stays where it was.
    const el = root?.querySelector<HTMLButtonElement>(`[data-day="${iso}"]`);
    if (!el) return;
    setFocused(iso);
    el.focus();
  };
  const activate = (iso: string) => {
    setFocused(iso);
    if (enabled(iso)) props.onDayClick?.(iso);
  };
  const onKeyDown = (e: KeyboardEvent, iso: string) => {
    const next = dayMove(iso, e.key, props.month, ws());
    if (next === null) return;
    e.preventDefault();
    focusDay(next);
  };
  const describe = (iso: string) => {
    const s = state(iso);
    const bits = [longDate.format(asDate(iso))];
    if (s.count) bits.push(`${s.count} picked`);
    if (!enabled(iso)) bits.push("unavailable");
    return bits.join(", ");
  };
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics and a legend to a calendar of toggles; a labelled group is the WAI-ARIA shape here
    <div
      ref={root}
      class={["sui-month-day-grid", {
        "sui-month-day-grid--square": square(),
        "sui-month-day-grid--dimmed": props.dimmed === true,
      }]}
      role="group"
      aria-label={attrValue(props.label ?? monthName.format(asDate(`${props.month}-01`)))}
    >
      <Show when={!square()}>
      <div class="sui-month-day-grid__row">
        <For each={weekdayLabels(ws())}>
          {(d) => (
            <span
              class="sui-month-day-grid__head"
              aria-hidden="true"
              title={d.long}
            >
              {d.short}
            </span>
          )}
        </For>
      </div>
      </Show>
      <For each={weeks()}>
        {(week) => (
          <div class="sui-month-day-grid__row">
            <For each={week}>
              {(iso) => (
                <span class="sui-month-day-grid__slot">
                  <Show when={iso}>
                    {(day) => (
                      <button
                        type="button"
                        data-day={attrValue(day())}
                        class={["sui-month-day-grid__day", {
                          "sui-month-day-grid__day--selected":
                            state(day()).selected === true,
                          "sui-month-day-grid__day--accent":
                            state(day()).tone === "accent",
                          "sui-month-day-grid__day--muted":
                            state(day()).tone === "muted",
                          "sui-month-day-grid__day--disabled": !enabled(day()),
                        }]}
                        tabindex={day() === tabStop() ? 0 : -1}
                        aria-pressed={attrValue(state(day()).selected === true)}
                        aria-disabled={attrValue(enabled(day()) ? undefined : "true")}
                        aria-label={attrValue(describe(day()))}
                        onClick={() => activate(day())}
                        onKeyDown={(e) => onKeyDown(e, day())}
                      >
                        <Show when={dayFill(state(day()))}>
                          {(f) => (
                            <span
                              class="sui-month-day-grid__fill"
                              aria-hidden="true"
                              style={{ "--sui-month-day-fill": f() }}
                            />
                          )}
                        </Show>
                        <Show when={!square()}>
                          <span class="sui-month-day-grid__num">
                            {Number(day().substring(8))}
                          </span>
                        </Show>
                        <Show when={(state(day()).count ?? 0) > 0}>
                          <span
                            class="sui-month-day-grid__count"
                            aria-hidden="true"
                          >
                            {state(day()).count}
                          </span>
                        </Show>
                      </button>
                    )}
                  </Show>
                </span>
              )}
            </For>
          </div>
        )}
      </For>
    </div>
  );
};

/** Props that remain available to consumers of a curried MonthDayGrid variant. */
export type MonthDayGridDataProps = MonthDayGridProps;

export function createMonthDayGrid(
  defaults: MonthDayGridOverrides = {},
): Component<MonthDayGridDataProps> {
  return (props) => <MonthDayGrid {...mergeProps(defaults, props)} />;
}
