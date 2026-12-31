// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// BurndownChart — Composed (Depth 2)
// Tags: shows:chart, shows:bar, does:hover, does:view, data:time-series, data:multi-series, role:panel
// Composes Chart + Grid + axes + BarSeries (stacked +/-) + ReferenceLine
// + LineSeries (trend/projection) from src/components/Chart. Public API
// preserved from the prior monolithic implementation.
// ============================================
import { type Component, createMemo, mergeProps } from "solid-js";
import {
  Chart,
  Grid,
  XAxis,
  YAxis,
  BarSeries,
  LineSeries,
  ReferenceLine,
} from "../Chart";
import { map } from "../../fn";

export interface BurndownBar {
  label: string;
  planned_complete: number;
  planned_incomplete: number;
  unplanned_complete: number;
  unplanned_incomplete: number;
}

export type BurndownSegmentKind =
  | "planned_complete"
  | "planned_incomplete"
  | "unplanned_complete"
  | "unplanned_incomplete";

export interface BurndownChartProps {
  bars: BurndownBar[];
  onSegmentClick?: (barIndex: number, segment: BurndownSegmentKind) => void;
  /** Default 300. */
  height?: number;
  /**
   * Explicit chart width. When omitted, the chart auto-sizes based on
   * bar count (min 400, ~64px per bar). Pass an explicit width to make
   * the chart fill its container — e.g. via a ResizeObserver.
   */
  width?: number;
  /**
   * Visual density. `"xs"` strips axes/labels/legend and shrinks the bars for
   * inline card use (~180×60 footprint). `"sm"` is a slightly tighter
   * default. Backward-compatible default = `"md"`.
   */
  size?: "xs" | "sm" | "md";
}

/** Props that are visual/static overrides — locked at variant-definition time. */
export interface BurndownChartOverrides {
  /** Draw at the measured size of a parent of definite height. */
  fill?: boolean;
}

// Series colours map to semantic theme tokens so each burndown bar follows
// the active theme without per-theme overrides. Domain semantics preserved:
//   pc (planned, complete)     → success  (goal-met green)
//   pi (planned, incomplete)   → warning  (behind plan)
//   uc (unplanned, complete)   → accent   (bonus, brand-accent highlight)
//   ui (unplanned, incomplete) → danger   (unplanned work still open — read
//                                          as a problem, not as muted ambient)
// Consumers can still override per call-site via the `--sui-burndown-*`
// custom-property fallback layer.
const COLOR = {
  pi: "var(--sui-burndown-pi, var(--sui-warning))",
  pc: "var(--sui-burndown-pc, var(--sui-success))",
  uc: "var(--sui-burndown-uc, var(--sui-accent))",
  ui: "var(--sui-burndown-ui, var(--sui-danger))",
};

function BurndownChartBase(props: BurndownChartProps & BurndownChartOverrides) {
  const size = () => props.size ?? "md";
  const xs = () => size() === "xs";
  const height = () =>
    props.height ?? (xs() ? 60 : size() === "sm" ? 180 : 300);

  const yDomain = createMemo<[number, number]>(() => {
    const above = Math.max(
      1,
      ...map((b) => b.planned_complete + b.planned_incomplete, props.bars),
    );
    const below = Math.max(
      0,
      ...map((b) => b.unplanned_complete + b.unplanned_incomplete, props.bars),
    );
    return [-Math.max(below, above * 0.25), above];
  });

  const trend = createMemo(() => {
    const bars = props.bars;
    if (bars.length < 2) return null;
    const first = bars[0].planned_incomplete;
    const last = bars[bars.length - 1].planned_incomplete;
    const n = bars.length;
    let xEnd = n - 1;
    let yEnd = last;
    let projDays: number | null = null;
    if (last > 0 && first > last) {
      const rate = (first - last) / (n - 1);
      const extra = last / rate;
      projDays = Math.ceil(extra);
      xEnd = n - 1 + extra;
      yEnd = 0;
    }
    return { first, last, n, xEnd, yEnd, projDays };
  });

  const xDomain = createMemo<[number, number]>(() => {
    const t = trend();
    const max = t
      ? Math.max(props.bars.length - 0.5, t.xEnd + 0.5)
      : props.bars.length - 0.5;
    return [-0.5, max];
  });

  const tickValues = createMemo(() => map((_, i) => i, props.bars));

  const width = () => {
    if (typeof props.width === "number") return props.width;
    return xs()
      ? Math.max(120, props.bars.length * 16 + 24)
      : Math.max(400, props.bars.length * 64 + 100);
  };

  const margin = () =>
    xs()
      ? { top: 2, right: 4, bottom: 2, left: 4 }
      : { top: 16, right: 32, bottom: 32, left: 44 };

  return (
    <Chart
      width={width()}
      height={height()}
      xDomain={xDomain()}
      yDomain={yDomain()}
      margin={margin()}
      fill={props.fill}
    >
      {!xs() && <Grid />}
      {!xs() && <YAxis tickCount={6} />}
      {!xs() && (
        <XAxis
          tickValues={tickValues()}
          tickFormat={(v) => props.bars[Math.round(v)]?.label ?? ""}
        />
      )}
      <ReferenceLine
        orientation="horizontal"
        value={0}
        stroke="currentColor"
        strokeDasharray=""
      />
      <BarSeries
        data={props.bars}
        x={(_b, i) => i}
        bandWidth={xs() ? 0.85 : 0.65}
        segments={(b) => [
          {
            value: b.planned_incomplete,
            fill: COLOR.pi,
            key: "planned_incomplete",
          },
          {
            value: b.planned_complete,
            fill: COLOR.pc,
            key: "planned_complete",
          },
          {
            value: -b.unplanned_complete,
            fill: COLOR.uc,
            key: "unplanned_complete",
          },
          {
            value: -b.unplanned_incomplete,
            fill: COLOR.ui,
            key: "unplanned_incomplete",
          },
        ]}
        onSegmentClick={(bar, seg) =>
          props.onSegmentClick?.(
            props.bars.indexOf(bar),
            seg.key as BurndownSegmentKind,
          )
        }
      />
      {trend() && (
        <>
          <LineSeries
            data={[
              { x: 0, y: trend()!.first },
              { x: trend()!.n - 1, y: trend()!.last },
            ]}
            x={(d) => d.x}
            y={(d) => d.y}
            stroke="var(--sui-text-muted)"
            strokeWidth={1.5}
          />
          {trend()!.projDays !== null && (
            <LineSeries
              data={[
                { x: trend()!.n - 1, y: trend()!.last },
                { x: trend()!.xEnd, y: trend()!.yEnd },
              ]}
              x={(d) => d.x}
              y={(d) => d.y}
              stroke="var(--sui-text-muted)"
              strokeDasharray="4 4"
            />
          )}
        </>
      )}
    </Chart>
  );
}

export function createBurndownChart(
  defaults: BurndownChartOverrides,
): Component<BurndownChartProps> {
  return (props) => <BurndownChartBase {...mergeProps(defaults, props)} />;
}

/** The burndown at its own size: `height`, and a width from the bar count. */
export const BurndownChart = createBurndownChart({});

/** The burndown at its parent's full size: for the only chart on a page (in a `FillChartFrame`) or in a sized panel. */
export const FillBurndownChart: Component<
  Omit<BurndownChartProps, "width" | "height">
> = createBurndownChart({ fill: true });
