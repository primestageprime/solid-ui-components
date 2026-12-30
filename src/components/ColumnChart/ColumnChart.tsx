// ============================================
// ColumnChart — Composite (Depth 2)
// Tags: shows:chart, shows:histogram, shows:bar, shows:tooltip, does:hover, does:view, data:grouped, role:panel
// Composes ReadoutPlot (Chart + axes + ChartTooltip).
//
// Columns over ORDERED CATEGORIES (score buckets, months), each split by the
// same few parts in their own colours. Hover, a tap or the arrow keys read a
// whole category: every part with its mark and figure, and the total when the
// caller gives one. The part's shape and name are in the readout, so colour
// is never the only sign.
//
// TWO VARIANTS, by the question they answer:
//   StackedColumnChart — how much in all, and what it is made of.
//   GroupedColumnChart — how the parts compare; taller, with a rule between
//                        the categories.
//
// The categories are places in an order, not dates on a time scale: this is
// not a time-series chart. The y axis comes from the caller's `yMax`.
//
// The caller computes every figure, the total included.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show, createMemo } from "solid-js";
import { filter, map } from "../../fn";
import {
  type MarkReadout,
  type PlotBox,
  type PlotMark,
  type PlotTick,
  type ReadoutRow,
  ReadoutPlot,
} from "../../internal/readoutPlot";
import type { CategoryLook } from "../CategoryMark";
import { groupedColumns, reachOf, stackOf, stackedColumn } from "./layout";

export interface ColumnPart {
  readonly id: string;
  readonly label: string;
  readonly look: CategoryLook;
  readonly value: number;
}

export interface ColumnCategory {
  readonly id: string;
  /** The category in words: the readout's heading. */
  readonly name: string;
  readonly parts: readonly ColumnPart[];
  /** The parts' total, from the caller. Omit it and the readout has no total. */
  readonly total?: number;
}

/** The words under the axis. `at` counts categories from the left edge: 0 is
 *  the first one's left edge, 0.5 its middle. `narrow` replaces the label on a
 *  narrow chart, and "" leaves it out there. */
export type ColumnTick = PlotTick;

export interface ColumnChartProps {
  /** What the chart shows, in words. */
  label: string;
  categories: readonly ColumnCategory[];
  xTicks: readonly ColumnTick[];
  xTitle?: string;
  yTitle: string;
  /** The largest value the y axis must hold. */
  yMax: number;
  valueFormat: (value: number) => string;
  /** Presentational: curried, never passed at a call site. */
  layout: "stacked" | "grouped";
  /** Presentational: curried, never passed at a call site. */
  height: number;
}

const rowsOf = (
  c: ColumnCategory,
  format: (value: number) => string,
): readonly ReadoutRow[] => [
  ...map(
    (p: ColumnPart): ReadoutRow => ({
      label: p.label,
      value: format(p.value),
      look: p.look,
    }),
    c.parts,
  ),
  ...(c.total === undefined
    ? []
    : [{ label: "Total", value: format(c.total) }]),
];

const Stack: Component<{
  of: ColumnCategory;
  left: number;
  band: number;
  box: PlotBox;
}> = (p) => (
  <For each={stackOf(p.of.parts)}>
    {(slice) => (
      <rect
        data-part={attrValue(slice.part.id)}
        x={p.left + stackedColumn(p.band).offset}
        width={stackedColumn(p.band).width}
        y={p.box.y(slice.to)}
        height={Math.max(0, p.box.y(slice.from) - p.box.y(slice.to))}
        fill={slice.part.look.color}
        stroke="var(--sui-bg-deep)"
        stroke-width={1}
      />
    )}
  </For>
);

/** A part of 0 still shows a hairline on the axis, so its place is not taken for a gap. */
const HAIRLINE = 0.5;

const Group: Component<{
  of: ColumnCategory;
  left: number;
  band: number;
  box: PlotBox;
}> = (p) => {
  const columns = () => groupedColumns(p.band, p.of.parts.length);
  return (
    <For each={p.of.parts}>
      {(part, j) => {
        const tall = () =>
          Math.max(HAIRLINE, p.box.height - p.box.y(part.value));
        return (
          <rect
            data-part={attrValue(part.id)}
            x={p.left + (columns().offsets[j()] ?? 0)}
            width={columns().width}
            y={p.box.height - tall()}
            height={tall()}
            fill={part.look.color}
          />
        );
      }}
    </For>
  );
};

export const ColumnChart: Component<ColumnChartProps> = (p) => {
  const count = () => Math.max(1, p.categories.length);
  const marks = createMemo(() =>
    map((c: ColumnCategory, i): PlotMark => {
      const readout: MarkReadout = {
        title: c.name,
        rows: rowsOf(c, p.valueFormat),
      };
      return {
        id: c.id,
        x: i + 0.5,
        y: reachOf(c.parts, p.layout === "stacked"),
        readout,
      };
    }, p.categories),
  );
  const markAt = (px: number, py: number, box: PlotBox): string | null =>
    px < 0 || px >= box.width || py < 0 || py > box.height
      ? null
      : (p.categories[Math.floor((px / box.width) * count())]?.id ?? null);

  return (
    <ReadoutPlot
      label={p.label}
      height={p.height}
      xMax={count()}
      yMax={p.yMax}
      yFormat={p.valueFormat}
      xTicks={p.xTicks}
      xTitle={p.xTitle}
      yTitle={p.yTitle}
      marks={marks()}
      markAt={markAt}
    >
      {(box, active) => {
        const band = () => box().width / count();
        const read = () => filter((m: PlotMark) => m.id === active(), marks());
        return (
          <>
            <For each={read()}>
              {(m) => (
                <rect
                  class="sui-readout-plot__band"
                  x={box().x(m.x) - band() / 2}
                  y={0}
                  width={band()}
                  height={box().height}
                />
              )}
            </For>
            <Show when={p.layout === "grouped"}>
              <For each={Array.from({ length: count() + 1 }, (_, k) => k)}>
                {(k) => (
                  <line
                    class="sui-readout-plot__rule sui-readout-plot__rule--quiet"
                    x1={box().x(k)}
                    x2={box().x(k)}
                    y1={0}
                    y2={box().height}
                  />
                )}
              </For>
            </Show>
            <For each={p.categories}>
              {(c, i) => (
                <Show
                  when={p.layout === "stacked"}
                  fallback={
                    <Group
                      of={c}
                      left={band() * i()}
                      band={band()}
                      box={box()}
                    />
                  }
                >
                  <Stack of={c} left={band() * i()} band={band()} box={box()} />
                </Show>
              )}
            </For>
          </>
        );
      }}
    </ReadoutPlot>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type ColumnChartOverrides = Pick<ColumnChartProps, "layout" | "height">;

/** Props that remain available to consumers of a curried ColumnChart variant. */
export type ColumnChartDataProps = Omit<
  ColumnChartProps,
  keyof ColumnChartOverrides
>;

export const createColumnChart =
  (locked: ColumnChartOverrides): Component<ColumnChartDataProps> =>
  (props) => <ColumnChart {...props} {...locked} />;
