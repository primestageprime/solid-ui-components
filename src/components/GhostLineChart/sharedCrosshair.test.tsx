// Two charts, one crosshair: pointing at one draws on both when the time is
// inside the other's domain and skips it otherwise. Keyboard scrubbing and
// blur share the same store.
import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { pointer } from "../../test-utils/pointer";
import { GhostLineChart } from "./GhostLineChart";
import { createSharedCrosshair } from "./createSharedCrosshair";
import type { GhostPoint } from "./timeTicks";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const MON = new Date(2026, 10, 23).getTime();
const WEEK: [number, number] = [MON, MON + 7 * DAY];
const WED7 = MON + 2 * DAY + 7 * HOUR;
const W5: [number, number] = [WED7, WED7 + 5 * HOUR];
const NOW = WED7 + 150 * MIN; // Wed 9:30

const run = (domain: [number, number], step: number): GhostPoint[] => {
  const out: GhostPoint[] = [];
  for (let t = domain[0]; t <= domain[1]; t += step)
    out.push({ time: t, value: 100 - (100 * (t - domain[0])) / (domain[1] - domain[0]) });
  return out;
};

// Chart geometry under jsdom: rects are all zeros, `fill` never measures, so
// the stand-in 320x88 frame holds, with margin.left 38 and plot width 268.
const PLOT_LEFT = 38;
const PLOT_WIDTH = 268;
const xFor = (domain: [number, number], t: number): number =>
  PLOT_LEFT + ((t - domain[0]) / (domain[1] - domain[0])) * PLOT_WIDTH;

const mountPair = () => {
  const shared = createSharedCrosshair();
  const r = render(() => (
    <div>
      <div data-k="h5">
        <GhostLineChart
          actual={run(W5, 10 * MIN)}
          ghost={run(W5, 10 * MIN)}
          domain={W5}
          now={NOW}
          ticks="hourly"
          crosshair={shared}
          ariaLabel="5-hour"
        />
      </div>
      <div data-k="wk">
        <GhostLineChart
          actual={run(WEEK, 10 * MIN)}
          ghost={run(WEEK, 10 * MIN)}
          domain={WEEK}
          now={NOW}
          ticks="daily"
          crosshair={shared}
          ariaLabel="Weekly"
        />
      </div>
    </div>
  ));
  const box = (k: string) => r.container.querySelector(`[data-k="${k}"]`)!;
  const svg = (k: string) => box(k).querySelector("svg.sui-chart__svg")!;
  const guide = (k: string) => box(k).querySelector(".sui-chart__crosshair");
  const wrap = (k: string) => box(k).querySelector(".sui-ghost-line-chart")!;
  const tips = () => document.querySelectorAll(".sui-ghost-line-chart__tip");
  return { shared, box, svg, guide, wrap, tips, ...r };
};

describe("shared crosshair across two GhostLineCharts", () => {
  it("hovering the 5-hour chart draws the crosshair on both", () => {
    const { shared, svg, guide } = mountPair();
    const t = WED7 + 60 * MIN;
    pointer(svg("h5")).move({ clientX: xFor(W5, t), clientY: 40 });
    expect(shared.time()).toBeCloseTo(t, -3);
    expect(guide("h5")).not.toBeNull();
    expect(guide("wk")).not.toBeNull();
  });

  it("hovering the weekly chart at Monday noon skips the 5-hour chart", () => {
    const { shared, svg, guide } = mountPair();
    const monNoon = MON + 12 * HOUR;
    pointer(svg("wk")).move({ clientX: xFor(WEEK, monNoon), clientY: 40 });
    expect(shared.time()).toBeCloseTo(monNoon, -5);
    expect(guide("wk")).not.toBeNull();
    expect(guide("h5")).toBeNull();
  });

  it("the tooltip shows only on the chart being pointed at", () => {
    const { svg, box } = mountPair();
    pointer(svg("wk")).move({ clientX: xFor(WEEK, WED7 + HOUR), clientY: 40 });
    const inH5 = box("h5").querySelectorAll(".sui-ghost-line-chart__tip");
    const inWk = box("wk").querySelectorAll(".sui-ghost-line-chart__tip");
    expect(inWk).toHaveLength(1);
    expect(inH5).toHaveLength(0);
  });

  it("the tooltip names time, actual and ghost, and says projected after now", () => {
    const { svg, box } = mountPair();
    pointer(svg("h5")).move({ clientX: xFor(W5, WED7 + 60 * MIN), clientY: 40 });
    let tip = box("h5").querySelector(".sui-ghost-line-chart__tip")!;
    expect(tip.textContent).toContain("8:00 AM");
    expect(tip.textContent).toContain("Actual");
    expect(tip.textContent).toContain("Ghost run");
    expect(tip.textContent).not.toContain("projected");
    pointer(svg("h5")).move({ clientX: xFor(W5, WED7 + 240 * MIN), clientY: 40 });
    tip = box("h5").querySelector(".sui-ghost-line-chart__tip")!;
    expect(tip.textContent).toContain("projected");
    expect(tip.textContent).not.toContain("Actual");
    expect(tip.textContent).toContain("Ghost run");
  });

  it("leaving the pointed chart clears both", () => {
    const { shared, svg, guide } = mountPair();
    const p = pointer(svg("h5"));
    p.move({ clientX: xFor(W5, WED7 + 60 * MIN), clientY: 40 });
    p.leave();
    expect(shared.time()).toBeNull();
    expect(guide("h5")).toBeNull();
    expect(guide("wk")).toBeNull();
  });

  it("Right arrow starts at now and steps one receipt; Shift steps six", () => {
    const { shared, wrap } = mountPair();
    const w = wrap("h5");
    fireEvent.keyDown(w, { key: "ArrowRight" });
    expect(shared.time()).toBe(NOW + 10 * MIN);
    fireEvent.keyDown(w, { key: "ArrowLeft" });
    expect(shared.time()).toBe(NOW);
    fireEvent.keyDown(w, { key: "ArrowRight", shiftKey: true });
    expect(shared.time()).toBe(NOW + 60 * MIN);
  });

  it("a key press on one chart draws on the other too", () => {
    const { wrap, guide } = mountPair();
    fireEvent.keyDown(wrap("h5"), { key: "ArrowRight" });
    expect(guide("h5")).not.toBeNull();
    expect(guide("wk")).not.toBeNull();
  });

  it("scrubbing never leaves the domain", () => {
    const { shared, wrap } = mountPair();
    const w = wrap("h5");
    for (let i = 0; i < 40; i++) fireEvent.keyDown(w, { key: "ArrowRight", shiftKey: true });
    expect(shared.time()).toBe(W5[1]);
    for (let i = 0; i < 80; i++) fireEvent.keyDown(w, { key: "ArrowLeft", shiftKey: true });
    expect(shared.time()).toBe(W5[0]);
  });

  it("blur clears the crosshair", () => {
    const { shared, wrap, guide } = mountPair();
    const w = wrap("h5");
    fireEvent.keyDown(w, { key: "ArrowRight" });
    expect(shared.time()).not.toBeNull();
    fireEvent.blur(w);
    expect(shared.time()).toBeNull();
    expect(guide("wk")).toBeNull();
  });

  it("other keys are ignored", () => {
    const { shared, wrap } = mountPair();
    fireEvent.keyDown(wrap("h5"), { key: "ArrowUp" });
    fireEvent.keyDown(wrap("h5"), { key: "Enter" });
    expect(shared.time()).toBeNull();
  });

  it("a chart with no crosshair prop still scrubs on its own", () => {
    const { container } = render(() => (
      <GhostLineChart actual={run(W5, 10 * MIN)} ghost={run(W5, 10 * MIN)} domain={W5} now={NOW} />
    ));
    const w = container.querySelector(".sui-ghost-line-chart")!;
    fireEvent.keyDown(w, { key: "ArrowLeft" });
    expect(container.querySelector(".sui-chart__crosshair")).not.toBeNull();
    fireEvent.blur(w);
    expect(container.querySelector(".sui-chart__crosshair")).toBeNull();
  });
});
