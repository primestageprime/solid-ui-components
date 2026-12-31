// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// CompletionTimeline — Composed (Depth 2)
// Tags: shows:chart, shows:bar, shows:timeline, does:hover, does:view, data:time-series, data:events, role:panel
// Composes Chart + Grid + axes + BarSeries (per-bucket counts) + LineSeries
// (cumulative) + ChartTooltip from src/components/Chart. Public API
// preserved from the prior monolithic implementation.
// ============================================
import { type Component, createMemo, mergeProps } from "solid-js";
import { Chart, Grid, XAxis, YAxis, BarSeries, ChartTooltip } from "../Chart";
import { ChartHeader } from "../ChartHeader";
import { ViewportColumn, GrowFillBox } from "../Layout";
import { map, pipe, pluck, sum } from "../../fn";

export interface CompletionEvent {
  tableName: string;
  completedAt: number; // epoch ms
  rowCount: number;
}

export interface CompletionTimelineProps {
  completions: CompletionEvent[];
  /** Default 8. */
  windowHours?: number;
}

/** Props that are visual/static overrides — locked at variant-definition time. */
export interface CompletionTimelineOverrides {
  /** Draw at the measured size of a parent of definite height. */
  fill?: boolean;
}

const BUCKET_MS = 30 * 60 * 1000;

const fmtTime = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
};

const fmtNum = (n: number): string => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
};

interface Bucket {
  startMs: number;
  count: number;
  cumulative: number;
  tables: { name: string; rowCount: number; completedAt: number }[];
}

function CompletionTimelineBase(
  props: CompletionTimelineProps & CompletionTimelineOverrides,
) {
  const windowHours = () => props.windowHours ?? 8;

  const timeRange = createMemo(() => {
    const now = Date.now();
    const start = now - windowHours() * 60 * 60 * 1000;
    return {
      start: Math.floor(start / BUCKET_MS) * BUCKET_MS,
      end: Math.ceil(now / BUCKET_MS) * BUCKET_MS,
    };
  });

  const buckets = createMemo<Bucket[]>(() => {
    const { start, end } = timeRange();
    const n = Math.ceil((end - start) / BUCKET_MS);
    const out: Bucket[] = Array.from({ length: n }, (_, i) => ({
      startMs: start + i * BUCKET_MS,
      count: 0,
      cumulative: 0,
      tables: [],
    }));

    let baseline = 0;
    for (const c of props.completions) {
      if (c.completedAt < start) {
        baseline += 1;
        continue;
      }
      const idx = Math.floor((c.completedAt - start) / BUCKET_MS);
      if (idx >= 0 && idx < out.length) {
        out[idx].count += 1;
        out[idx].tables.push({
          name: c.tableName,
          rowCount: c.rowCount,
          completedAt: c.completedAt,
        });
      }
    }

    let running = baseline;
    for (const b of out) {
      running += b.count;
      b.cumulative = running;
    }
    return out;
  });

  const yMaxCount = createMemo(() =>
    Math.max(1, ...pluck("count", buckets())),
  );
  const _yMaxCumulative = createMemo(() =>
    Math.max(1, ...pluck("cumulative", buckets())),
  );

  // X domain in bucket-index space; tick labels render the bucket start time.
  const xDomain = createMemo<[number, number]>(() => [
    -0.5,
    buckets().length - 0.5,
  ]);
  // Show ~6 evenly-spaced hour ticks across the window.
  const tickValues = createMemo(() => {
    const bs = buckets();
    if (bs.length === 0) return [] as number[];
    const stride = Math.max(1, Math.floor(bs.length / 6));
    const out: number[] = [];
    for (let i = 0; i < bs.length; i += stride) out.push(i);
    return out;
  });

  const header = () => (
    <ChartHeader
      title="Completion Timeline"
      meta={`${pipe(buckets(), pluck("count"), sum)} completions in window`}
    />
  );
  const chart = () => (
    <Chart
      width={800}
      height={260}
      fill={props.fill}
      xDomain={xDomain()}
      yDomain={[0, Math.max(yMaxCount(), 1)]}
      margin={{ top: 8, right: 50, bottom: 28, left: 50 }}
    >
      <Grid />
      <YAxis tickCount={4} tickFormat={fmtNum} />
      <XAxis
        tickValues={tickValues()}
        tickFormat={(idx) => {
          const b = buckets()[Math.round(idx)];
          return b ? fmtTime(b.startMs) : "";
        }}
      />
      <BarSeries
        data={buckets()}
        x={(_b, i) => i}
        value={(b) => b.count}
        fill="var(--sui-accent)"
        bandWidth={0.7}
      />
      <ChartTooltip
        data={pipe(buckets(), map((b, i) => ({ ...b, _i: i })))}
        x={(b) => b._i}
      >
        {(b) => (
          <span>
            {fmtTime(b.startMs)} — <strong>{b.count}</strong> done ·
            cumulative {b.cumulative}
          </span>
        )}
      </ChartTooltip>
    </Chart>
  );

  return props.fill ? (
    <ViewportColumn class="sui-completion-timeline">
      {header()}
      <GrowFillBox>{chart()}</GrowFillBox>
    </ViewportColumn>
  ) : (
    <div class="sui-completion-timeline">
      {header()}
      {chart()}
    </div>
  );
}

export function createCompletionTimeline(
  defaults: CompletionTimelineOverrides,
): Component<CompletionTimelineProps> {
  return (props) => <CompletionTimelineBase {...mergeProps(defaults, props)} />;
}

/** The timeline at its own size, 800 × 260. */
export const CompletionTimeline = createCompletionTimeline({});

/** The timeline at its parent's full size: for the only chart on a page or in a sized panel. */
export const FillCompletionTimeline = createCompletionTimeline({ fill: true });
