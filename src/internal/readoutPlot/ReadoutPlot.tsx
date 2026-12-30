// ============================================
// ReadoutPlot — the plot under ScatterChart and ColumnChart. Internal.
// Composes Chart + YAxis + XAxis + ChartTooltip; owns readoutPlot.css.
//
// It owns what the two charts share: a stated height and a measured width, a
// y axis from 0 whose top the caller's `yMax` sets, the x ticks, and READING A
// MARK. A mark is read by the pointer (the chart says which mark is under
// it), by a tap, which stays until the next tap or until focus leaves, and by
// the keyboard: the plot is one tab stop, the arrows step through the marks
// in order, Home and End go to the ends, and Escape closes the readout. The
// keyboard's step is spoken. The same words are in a hidden list, so the
// chart can be read without either.
//
// Nothing moves when a mark is read: the chart draws a ring or a band over it.
//
// The plot is drawn 1:1 at the measured width, so a pointer's px are the
// chart's px. A zero measure (a hidden tab, jsdom) is not stored.
// ============================================
import { type Component, For, Show, createMemo } from "solid-js";
import { createSignal, onCleanup } from "../solid-compat";
import type { JSX } from "@solidjs/web";
import { onMount } from "../solid-compat";
import {
  Chart,
  ChartTooltip,
  XAxis,
  YAxis,
  useChart,
} from "../../components/Chart";
import { filter, find, findIndex, map, pipe, pluck } from "../../fn";
import { observeSize } from "../dom/observeSize";
import { type PlotAxis, type PlotTick, plotAxis } from "./axis";
import { type MarkReadout, Readout, readoutText } from "./Readout";
import "./readoutPlot.css";

/** One mark that can be read, at its drawn place in data units. */
export interface PlotMark {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly readout: MarkReadout;
}

/** The plot's inner box in px, for a chart that must find or place by px. */
export interface PlotBox {
  readonly width: number;
  readonly height: number;
  readonly x: (value: number) => number;
  readonly y: (value: number) => number;
}

export interface ReadoutPlotProps {
  /** What the chart shows, in words. */
  label: string;
  height: number;
  xMax: number;
  /** The largest value the y axis must hold; its top is the round step above. */
  yMax: number;
  yFormat: (value: number) => string;
  xTicks: readonly PlotTick[];
  xTitle?: string;
  yTitle: string;
  /** Every mark, in the order the arrow keys take. */
  marks: readonly PlotMark[];
  /** The mark under a point of the plot, in px from its top left. */
  markAt: (px: number, py: number, box: PlotBox) => string | null;
  children: (box: () => PlotBox, active: () => string | null) => JSX.Element;
}

const FALLBACK_WIDTH = 560;
/** Under this width a tick says its short text. */
const NARROW = 440;
const MARGIN = { top: 18, left: 64 } as const;
/** Room for half of the last tick's words, which are longer on a wide chart. */
const RIGHT = { wide: 36, narrow: 16 } as const;
const BOTTOM = { titled: 42, bare: 26 } as const;
const TOOLTIP_WIDTH = 280;

const Gridlines: Component<{ readonly axis: PlotAxis }> = (p) => {
  const ctx = useChart();
  return (
    <For each={p.axis.ticks.slice(1)}>
      {(v) => (
        <line
          class="sui-chart__grid-line"
          x1={0}
          x2={ctx.innerWidth()}
          y1={ctx.yScale()(v)}
          y2={ctx.yScale()(v)}
        />
      )}
    </For>
  );
};

const Inner: Component<{
  readonly children: (box: () => PlotBox) => JSX.Element;
}> = (p) => {
  const ctx = useChart();
  return p.children(() => ({
    width: ctx.innerWidth(),
    height: ctx.innerHeight(),
    x: ctx.xScale(),
    y: ctx.yScale(),
  }));
};

export const ReadoutPlot: Component<ReadoutPlotProps> = (p) => {
  const [width, setWidth] = createSignal(FALLBACK_WIDTH);
  const [active, setActive] = createSignal<string | null>(null);
  const [spoken, setSpoken] = createSignal("");
  let host: HTMLDivElement | undefined;
  // A press focuses the plot too, and must not open the first mark.
  let pressed = false;

  const take = (w: number) => {
    if (w > 0) setWidth(Math.round(w));
  };
  onMount(() => {
    if (!host) return;
    take(host.getBoundingClientRect().width);
    onCleanup(observeSize(host, (size) => take(size.width)));
  });

  const axis = createMemo(() => plotAxis(p.yMax));
  const narrow = () => width() < NARROW;
  const margin = () => ({
    ...MARGIN,
    right: narrow() ? RIGHT.narrow : RIGHT.wide,
    bottom: p.xTitle ? BOTTOM.titled : BOTTOM.bare,
  });
  const box = createMemo<PlotBox>(() => {
    const w = Math.max(0, width() - margin().left - margin().right);
    const h = p.height - margin().top - margin().bottom;
    return {
      width: w,
      height: h,
      x: (v) => (v / p.xMax) * w,
      y: (v) => h - (v / axis().top) * h,
    };
  });
  const ticks = () =>
    pipe(
      p.xTicks,
      map((t) => ({
        at: t.at,
        label: narrow() ? (t.narrow ?? t.label) : t.label,
      })),
      filter((t) => t.label !== ""),
    );
  const mark = createMemo(
    () => find((m: PlotMark) => m.id === active(), p.marks) ?? null,
  );

  const read = (e: PointerEvent) => {
    if (!host) return;
    const rect = host.getBoundingClientRect();
    setSpoken("");
    setActive(
      p.markAt(
        e.clientX - rect.left - MARGIN.left,
        e.clientY - rect.top - margin().top,
        box(),
      ),
    );
  };
  const step = (to: number) => {
    const next = p.marks[Math.min(p.marks.length - 1, Math.max(0, to))];
    if (!next) return;
    setActive(next.id);
    setSpoken(readoutText(next.readout));
  };
  const at = () => findIndex((m: PlotMark) => m.id === active(), p.marks);
  const STEPS: Record<string, () => number> = {
    ArrowRight: () => at() + 1,
    ArrowDown: () => at() + 1,
    ArrowLeft: () => at() - 1,
    ArrowUp: () => at() - 1,
    Home: () => 0,
    End: () => p.marks.length - 1,
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && active() !== null) {
      e.stopPropagation();
      setActive(null);
      setSpoken("");
      return;
    }
    const target = STEPS[e.key];
    if (!target || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    step(target());
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is a form's group; this groups one chart's marks under its name.
    <div
      ref={host}
      class="sui-readout-plot"
      role="group"
      aria-roledescription="chart"
      aria-label={`${p.label}. The arrow keys read each mark.`}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the plot is one tab stop, and its keys read the marks.
      tabindex={0}
      onPointerDown={(e) => {
        pressed = true;
        read(e);
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "touch") read(e);
      }}
      onPointerLeave={(e) => {
        pressed = false;
        // A finger that lifts also leaves: its readout stays.
        if (e.pointerType !== "touch") setActive(null);
      }}
      onFocus={() => {
        if (!pressed) step(Math.max(0, at()));
      }}
      onBlur={() => {
        pressed = false;
        setActive(null);
        setSpoken("");
      }}
      onKeyDown={onKeyDown}
    >
      <Chart
        width={width()}
        height={p.height}
        xDomain={[0, p.xMax]}
        yDomain={[0, axis().top]}
        margin={margin()}
        aria-hidden="true"
      >
        <Gridlines axis={axis()} />
        <YAxis
          tickValues={axis().ticks}
          tickFormat={p.yFormat}
          label={p.yTitle}
          hideLine
        />
        <XAxis
          tickValues={pluck("at", ticks())}
          tickFormat={(v) =>
            find((t: { at: number; label: string }) => t.at === v, ticks())
              ?.label ?? ""
          }
          label={p.xTitle}
        />
        <Inner>{(inner) => p.children(inner, active)}</Inner>
        <ChartTooltip<PlotMark>
          data={p.marks}
          x={(m) => m.x}
          y={(m) => m.y}
          active={mark()}
          offset={{ x: 14, y: 0 }}
          maxWidth={TOOLTIP_WIDTH}
        >
          {(m) => <Readout of={m.readout} />}
        </ChartTooltip>
      </Chart>
      <ul class="sui-sr-only">
        <For each={p.marks}>{(m) => <li>{readoutText(m.readout)}</li>}</For>
      </ul>
      <span class="sui-sr-only" aria-live="polite">
        <Show when={spoken()}>{spoken()}</Show>
      </span>
    </div>
  );
};
