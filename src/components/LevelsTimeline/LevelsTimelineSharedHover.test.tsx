// LevelsTimeline SHARED HOVER (owner, 2026-12-16): with a `plotLock`, the chart
// publishes the DAY under its pointer, and draws its crosshair at the day
// another chart on the lock hovers.
import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { LevelsTimeline } from "./LevelsTimeline";
import type { Level, TimeDomain } from "./geometry";

const DOMAIN: TimeDomain = [new Date("2025-01-01"), new Date("2026-01-01")];
const LEVELS: readonly Level[] = [
  { id: "l5", label: "L5", value: 5000, points: [{ at: new Date("2025-01-01"), count: 3 }] },
];
const DAY = 86_400_000;

const mount = (lock: ReturnType<typeof createPlotLock>) =>
  render(() => <LevelsTimeline levels={LEVELS} transfers={[]} mutations={[]} domain={DOMAIN} plotLock={lock} />).container;

const crosshairs = (c: HTMLElement) => c.querySelectorAll(".sui-levels-timeline__crosshair");

describe("LevelsTimeline shared hover", () => {
  it("draws its crosshair at another chart's hovered day", () => {
    const lock = createPlotLock();
    const other = lock.joinHover();
    const container = mount(lock);
    expect(crosshairs(container).length).toBe(0);
    other.publish(Date.UTC(2025, 5, 15));
    expect(crosshairs(container).length).toBe(1);
    other.publish(undefined);
    expect(crosshairs(container).length).toBe(0);
  });

  it("draws nothing for a day outside its domain", () => {
    const lock = createPlotLock();
    const other = lock.joinHover();
    const container = mount(lock);
    other.publish(Date.UTC(2027, 0, 1));
    expect(crosshairs(container).length).toBe(0);
  });

  it("publishes a whole UTC day, not the picked month", () => {
    const lock = createPlotLock();
    const other = lock.joinHover();
    const original = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function rect(this: Element) {
      return this.tagName.toLowerCase() === "svg"
        ? ({ left: 0, top: 0, width: 640, height: 232 } as DOMRect)
        : ({ left: 0, top: 0, width: 0, height: 0 } as DOMRect);
    };
    try {
      const container = mount(lock);
      fireEvent.pointerMove(container.querySelector(".sui-levels-timeline__surface")!, { clientX: 400, clientY: 100 });
    } finally {
      Element.prototype.getBoundingClientRect = original;
    }
    const at = other.echo();
    expect(at).toBeDefined();
    expect(at! % DAY).toBe(0);
    expect(new Date(at!).getUTCDate()).not.toBe(1);
  });
});
