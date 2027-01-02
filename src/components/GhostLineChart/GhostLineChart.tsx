// lastReviewedAt: 2026-11-30
// lastReviewedBy: veronica
// ============================================
// GhostLineChart — Composite (Depth 2)
// Tags: shows:chart, does:hover, does:hotkey, does:view, data:time-series, data:multi-series, role:panel
// Composes `Chart` and its slots (`XSpan`, `Grid`, `XAxis`, `YAxis`,
// `LineSeries`, `ReferenceLine`, `Crosshair`, `ChartTooltip`).
//
// ONE MEASURE AGAINST ITS USUAL SELF OVER TIME. The actual line runs solid
// up to now; the ghost line (what this measure usually does at this time)
// runs dashed across the whole domain. Focus blocks are shaded under both,
// the future is washed, and a rule with a dot and a number marks now.
//
// The x axis is a minute-cadence TIME axis (receipts every ten minutes) with
// hourly or daily ticks (`timeTicks.ts`). Two charts share one crosshair
// through `createSharedCrosshair`: pointing at a time on one draws it on
// every chart whose domain contains it. The chart takes focus; Left and
// Right step a receipt, Shift steps six, and blur clears the crosshair.
//
// Height comes from the container (`Chart fill`), with a minimum from
// `--sui-ghost-line-chart-min-height`. Nothing animates, so reduced motion
// has nothing to switch off. State is never colour alone: actual is solid,
// ghost is dashed, and the tooltip names both and says "projected".
// ============================================
import {
  type Component,
  For,
  Show,
  createEffect,
  createMemo,
  createUniqueId,
  on,
} from "solid-js";
import {
  Chart,
  ChartTooltip,
  Crosshair,
  Grid,
  LineSeries,
  ReferenceLine,
  XAxis,
  XSpan,
  YAxis,
  useChart,
} from "../Chart";
import { filter } from "../../fn";
import {
  type SharedCrosshair,
  createSharedCrosshair,
  crosshairTimeFor,
} from "./createSharedCrosshair";
import {
  DEFAULT_CADENCE_MS,
  type GhostPoint,
  type TickStrategy,
  type TimeDomain,
  formatClock,
  formatDayClock,
  formatTick,
  inDomain,
  nearestPoint,
  resolveTickStrategy,
  stepTime,
  tickTimes,
} from "./timeTicks";
import "./GhostLineChart.css";

/** A shaded stretch of time under the lines: a focus block. */
export interface FocusBand {
  from: number;
  to: number;
  /** A short word at the top of the band. Optional. */
  label?: string;
}

export interface GhostLineChartLabels {
  /** Name of the solid line in the tooltip. Default "Actual". */
  actual?: string;
  /** Name of the dashed line in the tooltip. Default "Ghost run". */
  ghost?: string;
  /** Suffix on the tooltip time after now. Default "projected". */
  projected?: string;
}

export interface GhostLineChartProps {
  /** Samples that happened, up to now. Any sample after `now` is not drawn. */
  actual: readonly GhostPoint[];
  /** The usual run over the whole domain. */
  ghost: readonly GhostPoint[];
  /** The time window shown, epoch ms. */
  domain: TimeDomain;
  /** The current time, epoch ms. Marked when inside the domain. */
  now: number;
  /** Focus blocks to shade. */
  bands?: readonly FocusBand[];
  /** Which whole units get a tick. Default `auto` (hourly up to 36 h). */
  ticks?: TickStrategy;
  /** Receipt spacing, the step of one arrow press. Default ten minutes. */
  cadenceMs?: number;
  /** Y domain in value units. Default `[0, 100]` (percent left). */
  yDomain?: [number, number];
  /** Y tick values. Default `[0, 50, 100]`: three fit a 70px plot. */
  yTicks?: readonly number[];
  /** Value formatter for axis and tooltip. Default `${round(v)}%`. */
  formatValue?: (v: number) => string;
  /** The crosshair shared with sibling charts. Omitted, the chart owns one. */
  crosshair?: SharedCrosshair;
  /** Tooltip words. */
  labels?: GhostLineChartLabels;
  /** Spoken name of the chart (the focusable wrapper's `aria-label`). */
  ariaLabel?: string;
  class?: string;
}

const DEFAULT_Y_DOMAIN: [number, number] = [0, 100];
const DEFAULT_Y_TICKS = [0, 50, 100];
const DEFAULT_FORMAT = (v: number): string => `${Math.round(v)}%`;
// Plot inset in SVG units (geometry, not CSS): room for "100%" on the left
// and one line of tick labels below.
const MARGIN = { top: 10, right: 14, bottom: 22, left: 38 };
// Stand-in size until `fill` measures the container.
const FALLBACK_WIDTH = 320;
const FALLBACK_HEIGHT = 88;
const SHIFT_STEPS = 6;
const DAY_MS = 86_400_000;

/**
 * Bridges the shared crosshair into this `Chart`'s hover state, both ways:
 * a pointer on this chart publishes its time; a time published elsewhere
 * lands here when inside `domain`, else clears here (the chart is skipped).
 */
const CrosshairBridge: Component<{
  crosshair: SharedCrosshair;
  id: string;
  domain: TimeDomain;
}> = (props) => {
  const ctx = useChart();
  let applied: number | null = null;
  // Outside in: what the store says this chart shows.
  createEffect(
    on([props.crosshair.time, props.crosshair.source], ([t, who]) => {
      if (who === props.id) return; // our own pointer: already in ctx
      const next = crosshairTimeFor(t, props.domain);
      applied = next;
      ctx.setHoverX(next);
    }),
  );
  // Inside out: our pointer, unless it is the value we just applied.
  createEffect(
    on(ctx.hoverX, (hx) => {
      if (hx === applied) return;
      applied = hx;
      if (hx == null) props.crosshair.clear(props.id);
      else props.crosshair.set(hx, props.id);
    }),
  );
  return null;
};

/** The dot and number on the actual line at now. */
const NowDot: Component<{ now: number; value: number; text: string }> = (
  props,
) => {
  const ctx = useChart();
  const cx = () => ctx.xScale()(props.now);
  const cy = () => ctx.yScale()(props.value);
  // Label to the right unless that would leave the plot.
  const right = () => cx() + 46 < ctx.innerWidth();
  return (
    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: decorative SVG chrome; the <g> has no tabindex or handlers, and the value is spoken through the tooltip
    <g class="sui-ghost-line-chart__now" aria-hidden="true">
      <circle class="sui-ghost-line-chart__now-dot" cx={cx()} cy={cy()} r={4.5} />
      <text
        class="sui-chart__label sui-ghost-line-chart__now-label"
        x={right() ? cx() + 9 : cx() - 9}
        y={Math.max(8, cy() - 8)}
        text-anchor={right() ? "start" : "end"}
      >
        {props.text}
      </text>
    </g>
  );
};

export const GhostLineChart: Component<GhostLineChartProps> = (props) => {
  const id = `sui-ghost-line-chart-${createUniqueId()}`;
  const keyId = `${id}:key`;
  const own = createSharedCrosshair();
  const crosshair = () => props.crosshair ?? own;
  const cadence = () => props.cadenceMs ?? DEFAULT_CADENCE_MS;
  const yDomain = () => props.yDomain ?? DEFAULT_Y_DOMAIN;
  const format = () => props.formatValue ?? DEFAULT_FORMAT;
  const labels = () => ({
    actual: props.labels?.actual ?? "Actual",
    ghost: props.labels?.ghost ?? "Ghost run",
    projected: props.labels?.projected ?? "projected",
  });

  const strategy = createMemo(() =>
    resolveTickStrategy(props.ticks ?? "auto", props.domain),
  );
  const ticks = createMemo(() => tickTimes(props.domain, strategy()));
  const xDomain = createMemo<[Date, Date]>(() => [
    new Date(props.domain[0]),
    new Date(props.domain[1]),
  ]);
  const formatTime = (t: number): string =>
    props.domain[1] - props.domain[0] > DAY_MS
      ? formatDayClock(t)
      : formatClock(t);

  const actualShown = createMemo(() =>
    filter((p: GhostPoint) => p.time <= props.now, props.actual),
  );
  const nowShown = () => inDomain(props.now, props.domain);
  const nowPoint = createMemo(() => nearestPoint(actualShown(), props.now));

  // One time per receipt across both series, for the tooltip's nearest search.
  const times = createMemo(() => {
    const set = new Set<number>();
    for (const p of props.ghost) set.add(p.time);
    for (const p of actualShown()) set.add(p.time);
    return Array.from(set, (time) => ({ time }));
  });

  const ownsCrosshair = () => {
    const who = crosshair().source();
    return who === id || who === keyId;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const steps = (e.shiftKey ? SHIFT_STEPS : 1) * (e.key === "ArrowRight" ? 1 : -1);
    const current = crosshairTimeFor(crosshair().time(), props.domain);
    const from = current ?? Math.min(props.now, props.domain[1]);
    crosshair().set(stepTime(from, steps, cadence(), props.domain), keyId);
  };
  const onBlur = () => {
    crosshair().clear(id);
    crosshair().clear(keyId);
  };

  return (
    // The chart IS the control: Left and Right scrub its receipts, so the
    // wrapper takes focus (the mockup's `.chart-wrap[tabindex=0]`), and the
    // group role carries its spoken name.
    // biome-ignore lint/a11y/useSemanticElements: a <fieldset> would add a border box and legend semantics the chart has no use for
    <div
      class={`sui-ghost-line-chart${props.class ? ` ${props.class}` : ""}`}
      role="group"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys act here, so it must take focus
      tabIndex={0}
      aria-label={props.ariaLabel}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
    >
      <Chart
        fill
        width={FALLBACK_WIDTH}
        height={FALLBACK_HEIGHT}
        xDomain={xDomain()}
        yDomain={yDomain()}
        margin={MARGIN}
        class="sui-ghost-line-chart__chart"
      >
        <For each={props.bands ?? []}>
          {(b) => (
            <XSpan
              from={b.from}
              to={b.to}
              label={b.label}
              class="sui-ghost-line-chart__band"
            />
          )}
        </For>
        <Show when={props.now < props.domain[1]}>
          <XSpan
            from={Math.max(props.now, props.domain[0])}
            to={props.domain[1]}
            class="sui-ghost-line-chart__future"
          />
        </Show>
        <Grid horizontal tickCount={props.yTicks?.length ?? DEFAULT_Y_TICKS.length} />
        <YAxis
          tickValues={props.yTicks ?? DEFAULT_Y_TICKS}
          tickFormat={format()}
          hideLine
        />
        <XAxis
          tickValues={ticks()}
          tickFormat={(t) => formatTick(t, strategy())}
        />
        <LineSeries
          data={props.ghost}
          x={(p) => p.time}
          y={(p) => p.value}
          class="sui-ghost-line-chart__ghost"
          strokeDasharray="5 4"
          strokeWidth={1.8}
        />
        <LineSeries
          data={actualShown()}
          x={(p) => p.time}
          y={(p) => p.value}
          class="sui-ghost-line-chart__actual"
          strokeWidth={2}
        />
        <Show when={nowShown()}>
          <ReferenceLine
            orientation="vertical"
            value={new Date(props.now)}
            class="sui-ghost-line-chart__now-rule"
            opacity={1}
          />
          <Show when={nowPoint()}>
            {(p) => (
              <NowDot now={props.now} value={p().value} text={format()(p().value)} />
            )}
          </Show>
        </Show>
        <CrosshairBridge crosshair={crosshair()} id={id} domain={props.domain} />
        <Crosshair
          series={[
            { data: actualShown(), x: (p) => p.time, y: (p) => p.value },
          ]}
        />
        <Show when={ownsCrosshair()}>
          <ChartTooltip data={times()} x={(d) => d.time}>
            {(d) => {
              const past = d.time <= props.now;
              const a = past ? nearestPoint(actualShown(), d.time) : null;
              const g = nearestPoint(props.ghost, d.time);
              return (
                <div class="sui-ghost-line-chart__tip">
                  <div class="sui-ghost-line-chart__tip-time">
                    {formatTime(d.time)}
                    {past ? "" : ` · ${labels().projected}`}
                  </div>
                  <Show when={a}>
                    {(p) => (
                      <div class="sui-ghost-line-chart__tip-row">
                        <i class="sui-ghost-line-chart__key sui-ghost-line-chart__key--actual" />
                        <b>{format()(p().value)}</b>
                        <span>{labels().actual}</span>
                      </div>
                    )}
                  </Show>
                  <Show when={g}>
                    {(p) => (
                      <div class="sui-ghost-line-chart__tip-row">
                        <i class="sui-ghost-line-chart__key sui-ghost-line-chart__key--ghost" />
                        <b>{format()(p().value)}</b>
                        <span>{labels().ghost}</span>
                      </div>
                    )}
                  </Show>
                </div>
              );
            }}
          </ChartTooltip>
        </Show>
      </Chart>
    </div>
  );
};
