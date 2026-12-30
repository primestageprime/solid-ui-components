// What stands behind the marks (Depth 0, a part of MonthlyProfitLossChart):
// the selected segment's tint, the money gridlines, the month and season
// lines, the lead chart's ticks and the season labels.
import { filter, map, pluck } from "../../fn";
import { attrValue } from "../../internal/solid-compat";
import { type Component, createMemo, For, Show } from "solid-js";
import type { ProfitLossChartLabels } from "./labels";
import {
  type Domain,
  monthLabelStepOf,
  seasonMarksOf,
  tickLabelStepOf,
} from "./layout";
import type { MonthBand } from "./marks";
import type { TimeTick } from "./timeScale";

/** The plot's box in the chart's own pixels, and the two scales on it. */
export interface Plot {
  readonly left: () => number;
  readonly right: () => number;
  readonly top: number;
  readonly height: () => number;
  /** The whole chart's width, the gutters included. */
  readonly width: () => number;
  readonly monthX: (month: string) => MonthBand;
  readonly y: (cents: number) => number;
}

export interface PlotFrameProps {
  readonly plot: Plot;
  readonly months: readonly string[];
  readonly domain: Domain;
  readonly ticks: readonly TimeTick[];
  /** The selected segment's run, or none. */
  readonly selected: MonthBand | null;
  readonly flags: readonly string[];
  readonly formatShort: (cents: number) => string;
  readonly labels: ProfitLossChartLabels;
}

export const PlotFrame: Component<PlotFrameProps> = (props) => {
  const plot = props.plot;
  const bottom = (): number => plot.top + plot.height();
  /** Name every how-many months: all of them on a desktop, fewer on a phone. */
  const labelStep = (): number => {
    const all = props.ticks;
    const gap =
      all.length < 2
        ? plot.right() - plot.left()
        : ((all.at(-1)?.x ?? 0) - (all[0]?.x ?? 0)) / (all.length - 1);
    return monthLabelStepOf(
      gap,
      Math.max(24, ...map((t) => t.label.length * 6.5 + 4, all)),
    );
  };
  const seasons = createMemo(() =>
    seasonMarksOf(props.months, props.labels.seasons),
  );
  const seasonLineMonths = createMemo(
    () =>
      new Set(
        pluck(
          "month",
          filter((s) => s.line, seasons()),
        ),
      ),
  );
  /** A season's label is drawn while it has room before the next season's line (on a phone the first month's may not). */
  const seasonLabels = createMemo(() =>
    filter((s, i) => {
      const next = seasons()[i + 1];
      const until =
        next === undefined ? plot.width() : plot.monthX(next.month).x0;
      return until - plot.monthX(s.month).x0 >= s.label.length * 7 + 10;
    }, seasons()),
  );
  return (
    <>
      <Show when={props.selected}>
        {(run) => (
          <rect
            class="sui-pnl-chart__selected"
            x={run().x0}
            y={plot.top}
            width={Math.max(0, run().x1 - run().x0)}
            height={plot.height()}
          />
        )}
      </Show>

      {/* The money gridlines: $0 stands out, the rest are quiet. */}
      <For each={props.domain.ticks}>
        {(v) => (
          <g data-tick={attrValue(v)}>
            <line
              class="sui-pnl-chart__grid"
              data-zero={attrValue(v === 0 ? "" : undefined)}
              x1={plot.left()}
              x2={plot.right()}
              y1={plot.y(v)}
              y2={plot.y(v)}
              stroke-width={v === 0 ? 1.25 : 1}
            />
            <Show
              when={
                Math.round(v / props.domain.step) %
                  tickLabelStepOf(props.domain, plot.height()) ===
                0
              }
            >
              <text
                class="sui-pnl-chart__money"
                x={plot.left() - 8}
                y={plot.y(v) + 3.5}
              >
                {props.formatShort(v)}
              </text>
            </Show>
          </g>
        )}
      </For>

      {/* Month lines; the ones where a season starts are a little stronger. */}
      <For each={props.months}>
        {(month) => {
          const band = () => plot.monthX(month);
          const season = () => seasonLineMonths().has(month);
          return (
            // The plot's own left edge needs no line; a first month that starts inside the plot does.
            <Show
              when={band().x0 > plot.left() + 0.5 && band().x1 - band().x0 >= 1}
            >
              <line
                class={
                  season() ? "sui-pnl-chart__season" : "sui-pnl-chart__grid"
                }
                data-month-line={attrValue(month)}
                data-season-line={attrValue(season() ? "" : undefined)}
                x1={band().x0}
                x2={band().x0}
                y1={season() ? plot.top - 14 : plot.top}
                y2={bottom()}
                stroke-width={season() ? 1.25 : 1}
              />
            </Show>
          );
        }}
      </For>

      {/* The x ticks are the lock's: the lead chart's own days and words, each name centred on its tick. */}
      <For each={props.ticks}>
        {(tick, i) => (
          <g data-time-tick={attrValue(tick.iso)}>
            <line
              class="sui-pnl-chart__tick"
              x1={tick.x}
              x2={tick.x}
              y1={bottom()}
              y2={bottom() + 4}
            />
            <Show when={i() % labelStep() === 0}>
              <text
                class="sui-pnl-chart__month"
                data-month-label={attrValue(tick.iso)}
                x={tick.x}
                y={bottom() + 16}
              >
                {tick.label}
              </text>
            </Show>
          </g>
        )}
      </For>
      <For each={seasonLabels()}>
        {(s) => (
          <text
            class="sui-pnl-chart__season-name"
            data-season-label={attrValue(s.month)}
            x={
              plot.monthX(s.month).x0 + (props.flags.includes(s.month) ? 13 : 5)
            }
            y={plot.top - 6}
          >
            {s.label.toUpperCase()}
          </text>
        )}
      </For>
    </>
  );
};
