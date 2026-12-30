// ============================================
// MonthHeatCalendar — Composite (Depth 2)
// Tags: shows:calendar, shows:heatmap, shows:progress, does:view, data:schedule, role:panel
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// A RUN OF MONTHS AS HEAT CALENDARS, THREE TO A ROW, FITTED TO THE WIDTH.
// Months split into year runs (`monthsByYear`); each year is a MonthFitGrid
// of tiles, and when the months span more than one year each run is headed
// by its year. A tile is a caption over a MonthHeatGrid (square days, each
// washed at its `fill` 0..1). `dimmed` fades a month, e.g. one still waiting.
//
// Built for the Thorcasting import progress Month calendar (diddit #4978):
// days hold record density, `fill` rises as records resolve.
// ============================================
import { type Component, For, Show } from "solid-js";
import { mergeProps } from "../../internal/solid-compat";
import { NarrowStack, TightStack } from "../Layout";
import { CaptionLabel, MutedBody } from "../Text";
import { MonthHeatGrid, type MonthDayState } from "../MonthDayGrid";
import { MonthFitGrid } from "../MonthFitGrid";
import { type HeatMonth, monthsByYear, shortMonth } from "./monthsByYear";

export interface MonthHeatCalendarProps {
  /** Months in date order. */
  readonly months: readonly HeatMonth<
    Readonly<Record<string, MonthDayState>>
  >[];
  /** Called with the ISO day when a day is clicked. */
  readonly onDayClick?: (iso: string) => void;
}

/** Visual overrides: none yet. */
export type MonthHeatCalendarOverrides = Record<string, never>;

export const MonthHeatCalendar: Component<MonthHeatCalendarProps> = (props) => {
  const years = () => monthsByYear(props.months);
  return (
    <NarrowStack>
      <For each={years()}>
        {(y) => (
          <TightStack>
            <Show when={years().length > 1}>
              <MutedBody>{y.year}</MutedBody>
            </Show>
            <MonthFitGrid label={y.year}>
              <For each={y.months}>
                {(m) => (
                  <TightStack>
                    <CaptionLabel>
                      {m.caption ?? shortMonth(m.month)}
                    </CaptionLabel>
                    <MonthHeatGrid
                      month={m.month}
                      days={m.days}
                      dimmed={m.dimmed}
                      label={m.label}
                      onDayClick={props.onDayClick}
                    />
                  </TightStack>
                )}
              </For>
            </MonthFitGrid>
          </TightStack>
        )}
      </For>
    </NarrowStack>
  );
};

/** Props that remain available to consumers of a curried MonthHeatCalendar variant. */
export type MonthHeatCalendarDataProps = MonthHeatCalendarProps;

export function createMonthHeatCalendar(
  defaults: Partial<MonthHeatCalendarOverrides> = {},
): Component<MonthHeatCalendarDataProps> {
  return (props) => <MonthHeatCalendar {...mergeProps(defaults, props)} />;
}
