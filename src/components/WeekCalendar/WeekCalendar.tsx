// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// WeekCalendar — Composed (Depth 2)
// Tags: shows:calendar, shows:grid, shows:timeline, does:select, does:view, data:schedule, role:panel
// Owns CSS (WeekCalendar.css), no component imports.
// Weekly time-grid: time gutter on the left, day columns with
// absolute-positioned block slots. Pure layout primitive — the consumer
// supplies a renderBlock callback for content.
// Time parsing follows the dside convention (1..8 are PM hours) unless
// clock="24h".
// Extracted from dside-ui DesignView (PerDayGrid + parseTime).
// ============================================
import { type Component, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import "./WeekCalendar.css";

export interface WeekCalendarBlock {
  day: string;
  /** "H" or "H:MM"; 1..8 mean PM by dside convention unless clock="24h". */
  startAt: string;
  durationInHrs: number;
  key?: string;
}

export interface WeekCalendarHighlight {
  day: string;
  startAt: string;
}

export interface WeekCalendarProps {
  days: string[];
  startHour: number;
  /** May be fractional, e.g. 16.5 for 4:30 PM. */
  endHour: number;
  /** Pixels per hour. Default 60. */
  pxPerHour?: number;
  blocks: WeekCalendarBlock[];
  renderBlock: (block: WeekCalendarBlock) => JSX.Element;
  /** Optional custom column-header content. `day` is the identity string from
   *  `days` (still used for block matching); `index` is its column position.
   *  Defaults to rendering the raw `day` string. Use to append a date, etc. */
  dayLabel?: (day: string, index: number) => JSX.Element;
  highlight?: WeekCalendarHighlight | null;
  /** "24h" reads startAt as real clock time ("7:30" is morning) and labels
   *  hours "07:00", "13:00". Default: the dside convention, 1..8 are PM. */
  clock?: "24h";
  /** Also draw a line at every half hour. */
  halfHourRows?: boolean;
  /** Tint the day columns, alternating light and stronger. */
  shadeAlternateDays?: boolean;
  /** Keep the day header in view while an ancestor scrolls. */
  pinnedHeader?: boolean;
  /** Time gutter width in px. Default 56. */
  gutterWidth?: number;
  /** Header row height in px. Default 24. */
  headerHeight?: number;
  class?: string;
}

/** dside "1-8 means PM" parser. Returns hour as a float (e.g. 13.5). */
export function parseWeekCalendarTime(s: string): number {
  // The PM rule tests the hour field alone, before the minutes are added.
  const [hStr, mStr] = s.split(":");
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr ?? "0", 10);
  if (h >= 1 && h <= 8) h += 12;
  return h + m / 60;
}

/** 24-hour parser: "7:30" is 7.5. Used by clock="24h". */
export function parseWeekCalendarClockTime(s: string): number {
  const [hStr, mStr] = s.split(":");
  return parseInt(hStr, 10) + parseInt(mStr ?? "0", 10) / 60;
}

function fmtHour(h: number, clock?: "24h"): string {
  const whole = Math.floor(h);
  const min = Math.round((h - whole) * 60).toString().padStart(2, "0");
  if (clock === "24h") return `${whole.toString().padStart(2, "0")}:${min}`;
  return `${whole > 12 ? whole - 12 : whole}:${min}`;
}

export const WeekCalendar: Component<WeekCalendarProps> = (rawProps) => {
  const props = mergeProps(
    { pxPerHour: 60, gutterWidth: 56, headerHeight: 24 },
    rawProps,
  );

  const totalHours = () => props.endHour - props.startHour;
  // Top inset (px) reserved inside the gutter/column so the first hour-mark
  // label — which uses translateY(-50%) — doesn't bleed above the column's
  // border-box. Padding-top doesn't help here because absolute children are
  // positioned relative to the padding box, not the content box.
  const TOP_INSET = 8;
  // A 24h day ends on a "24:00" label, which needs the same room below.
  const calHeight = () =>
    totalHours() * props.pxPerHour +
    TOP_INSET * (props.clock === "24h" ? 2 : 1);
  const offset = (h: number) =>
    (h - props.startHour) * props.pxPerHour + TOP_INSET;
  // Lines under each day: every hour after the first, plus every half hour.
  const lineMarks = () => {
    const marks = hourMarks().slice(1);
    if (!props.halfHourRows) return marks;
    for (let h = props.startHour + 0.5; h < props.endHour; h += 1) marks.push(h);
    return marks;
  };
  const lineClass = (h: number) =>
    Number.isInteger(h - props.startHour)
      ? "sui-week-calendar__hour-line"
      : "sui-week-calendar__half-line";
  const hourMarks = () => {
    const marks: number[] = [];
    for (let h = props.startHour; h <= props.endHour; h += 1) marks.push(h);
    return marks;
  };

  const wrapperClass = () => {
    const c = ["sui-week-calendar"];
    if (props.pinnedHeader) c.push("sui-week-calendar--pinned-header");
    if (props.class) c.push(props.class);
    return c.join(" ");
  };

  // Root-level geometry rides on custom properties so the fixed sub-elements
  // (corner, day headers, gutter, columns) need no inline styles of their own.
  const wrapperStyle = (): JSX.CSSProperties => ({
    "grid-template-columns": `${props.gutterWidth}px repeat(${props.days.length}, 1fr)`,
    "--sui-wc-header-h": `${props.headerHeight}px`,
    "--sui-wc-cal-h": `${calHeight()}px`,
  });

  return (
    <div class={wrapperClass()} style={wrapperStyle()}>
      <div class="sui-week-calendar__corner" />
      <For each={props.days}>
        {(d, i) => (
          <div class="sui-week-calendar__day-header">
            {props.dayLabel ? props.dayLabel(d, i()) : d}
          </div>
        )}
      </For>

      <div class="sui-week-calendar__gutter">
        <For each={hourMarks()}>
          {(h) => (
            <div
              class="sui-week-calendar__gutter-mark"
              style={{ top: `${offset(h)}px` }}
            >
              {fmtHour(h, props.clock)}
            </div>
          )}
        </For>
      </div>

      <For each={props.days}>
        {(d, i) => {
          const dayBlocks = () => props.blocks.filter((b) => b.day === d);
          return (
            <div
              class={["sui-week-calendar__column", {
                "sui-week-calendar__column--shade":
                  props.shadeAlternateDays && i() % 2 === 0,
                "sui-week-calendar__column--shade-strong":
                  props.shadeAlternateDays && i() % 2 === 1,
              }]}
            >
              <For each={lineMarks()}>
                {(h) => (
                  <div class={lineClass(h)} style={{ top: `${offset(h)}px` }} />
                )}
              </For>
              <For each={dayBlocks()}>
                {(b) => {
                  // Reactive: pxPerHour changes when the consumer scales the
                  // calendar (e.g. via a ResizeObserver). Reading props
                  // inside the accessor keeps top/height in sync.
                  const top = () =>
                    offset(
                      props.clock === "24h"
                        ? parseWeekCalendarClockTime(b.startAt)
                        : parseWeekCalendarTime(b.startAt),
                    );
                  const height = () => b.durationInHrs * props.pxPerHour;
                  const isHighlight = () => {
                    const h = props.highlight;
                    return !!h && h.day === b.day && h.startAt === b.startAt;
                  };
                  const cls = () => {
                    const c = ["sui-week-calendar__block"];
                    if (isHighlight()) {
                      c.push("sui-week-calendar__block--highlight");
                    }
                    return c.join(" ");
                  };
                  return (
                    <div
                      class={cls()}
                      style={{
                        top: `${top()}px`,
                        height: `${height()}px`,
                      }}
                    >
                      {props.renderBlock(b)}
                    </div>
                  );
                }}
              </For>
            </div>
          );
        }}
      </For>
    </div>
  );
};

export function createWeekCalendar(
  defaults: Partial<WeekCalendarProps>,
): Component<WeekCalendarProps> {
  return (props) => <WeekCalendar {...mergeProps(defaults, props)} />;
}
