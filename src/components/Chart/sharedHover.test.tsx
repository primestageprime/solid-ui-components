// SHARED HOVER (owner, 2026-12-16): one chart's hovered day shows as a rule on
// every other chart that shares the plot lock.
import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Chart } from "./Chart";
import { createPlotLock, hoverDayOf } from "./plotLock";

const DAY = 86_400_000;
const JAN1 = Date.UTC(2027, 0, 1);

describe("plot lock shared hover", () => {
  it("echoes one member's day to the others, not to itself", () => {
    const lock = createPlotLock();
    const a = lock.joinHover();
    const b = lock.joinHover();
    a.publish(JAN1);
    expect(a.echo()).toBeUndefined();
    expect(b.echo()).toBe(JAN1);
    expect(lock.hovered()).toEqual({ at: JAN1, by: 0 });
  });

  it("clears only the publisher's own hover", () => {
    const lock = createPlotLock();
    const a = lock.joinHover();
    const b = lock.joinHover();
    a.publish(JAN1);
    b.publish(undefined);
    expect(b.echo()).toBe(JAN1);
    a.publish(undefined);
    expect(b.echo()).toBeUndefined();
  });

  it("clears the hover when its publisher leaves", () => {
    const lock = createPlotLock();
    const a = lock.joinHover();
    const b = lock.joinHover();
    a.publish(JAN1);
    a.leave();
    expect(b.echo()).toBeUndefined();
  });

  it("names the day an x falls in: cells centre on UTC midnight", () => {
    expect(hoverDayOf(JAN1 + 11 * 3_600_000)).toBe(JAN1);
    expect(hoverDayOf(JAN1 - 11 * 3_600_000)).toBe(JAN1);
    expect(hoverDayOf(JAN1 + 13 * 3_600_000)).toBe(JAN1 + DAY);
  });
});

describe("Chart hoverLock", () => {
  const domain: [Date, Date] = [new Date(JAN1 - DAY / 2), new Date(JAN1 + 9.5 * DAY)];
  const mount = (lock: ReturnType<typeof createPlotLock>) =>
    render(() => (
      <Chart width={200} height={100} margin={{ left: 0, right: 0, top: 0, bottom: 0 }} xDomain={domain} yDomain={[0, 1]} hoverLock={lock} />
    ));

  it("draws a rule at another chart's hovered day", () => {
    const lock = createPlotLock();
    const other = lock.joinHover();
    const { container } = mount(lock);
    expect(container.querySelector("[data-shared-hover]")).toBeNull();
    other.publish(JAN1 + 5 * DAY);
    const rule = container.querySelector("[data-shared-hover]");
    // 10 day cells over 200px: day 5's centre is 110px.
    expect(Number(rule?.getAttribute("x1"))).toBeCloseTo(110, 6);
  });

  it("publishes the day under its own pointer", () => {
    const lock = createPlotLock();
    const other = lock.joinHover();
    const { container } = mount(lock);
    const svg = container.querySelector("svg")!;
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.pointerMove(svg, { clientX: 50 });
    expect(other.echo()).toBe(JAN1 + 2 * DAY);
    fireEvent.pointerLeave(svg);
    expect(other.echo()).toBeUndefined();
  });

  it("draws the rule at its own hovered day too", () => {
    const lock = createPlotLock();
    const { container } = mount(lock);
    const svg = container.querySelector("svg")!;
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.pointerMove(svg, { clientX: 50 });
    // x 50 is in day 2 (cells 20px wide); the rule sits on day 2's centre, 50px.
    const rule = container.querySelector("[data-shared-hover]");
    expect(Number(rule?.getAttribute("x1"))).toBeCloseTo(50, 6);
    fireEvent.pointerLeave(svg);
    expect(container.querySelector("[data-shared-hover]")).toBeNull();
  });
});
