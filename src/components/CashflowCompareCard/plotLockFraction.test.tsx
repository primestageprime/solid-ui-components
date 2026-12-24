// A box width with a part of a pixel: Cash Flow and Pay Levels still put a day
// at one x, and a pointer at one x reads the same day on both.
import { fireEvent, render } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPlotLock, dayCellX, dayCount } from "../Chart/plotLock";
import { dailyCells } from "../DateAxis";
import { createLevelsTimeline, pickDay } from "../LevelsTimeline";
import { CashflowCompareCard } from "./CashflowCompareCard";

const START = new Date("2026-01-01T00:00:00Z");
const END = new Date("2026-12-31T00:00:00Z");
const DAYS = dailyCells(START, END);
const COUNT = dayCount(START.getTime(), END.getTime());
const BOX = { width: 941.4, height: 211.2 };
const LevelsByDay = createLevelsTimeline({ pickAt: pickDay });

/** What the elements measure now, which a resize of less than a pixel changes. */
let rect = BOX;
class MeasuredBox {
  constructor(private readonly report: ResizeObserverCallback) {}
  observe(target: Element): void {
    this.report(
      [{ target, contentRect: BOX } as unknown as ResizeObserverEntry],
      this as unknown as ResizeObserver,
    );
  }
  unobserve(): void {}
  disconnect(): void {}
}

const mount = async () => {
  const lock = createPlotLock();
  const { container } = render(() => (
    <>
      <CashflowCompareCard
        days={DAYS}
        shown={{
          kind: "one",
          line: { id: "a", name: "A", balancesCents: DAYS.map((_, i) => 1_000_000_00 + i * 1_000_00) },
          others: [],
        }}
        plotLock={lock}
      />
      <LevelsByDay
        levels={[{ id: "a", label: "A", value: 1, points: [{ at: START, count: 1 }] }]}
        mutations={[]}
        domain={[START, END]}
        plotLock={lock}
      />
    </>
  ));
  await new Promise((done) => requestAnimationFrame(done));
  const surface = (selector: string): Element => {
    const found = container.querySelector(selector);
    if (found === null) throw new Error(`no ${selector}`);
    return found;
  };
  /** The day read at each x, by one pointer that crosses the chart and leaves. */
  const daysAt = (selector: string, xs: readonly number[]) => {
    const on = surface(selector);
    const days = xs.map((clientX) => {
      fireEvent(on, new MouseEvent("pointermove", { bubbles: true, clientX, clientY: 60 }));
      return lock.hovered()?.at;
    });
    fireEvent.pointerLeave(on);
    return days;
  };
  return { lock, daysAt };
};

describe("a plot lock at a width with a part of a pixel", () => {
  beforeEach(() => {
    rect = BOX;
    vi.stubGlobal("ResizeObserver", MeasuredBox);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      () => new DOMRect(0, 0, rect.width, rect.height),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("puts each day at the same x on both charts", async () => {
    const { lock } = await mount();
    const [cash, levels] = lock.observe().map(({ report, insets }) => {
      if (!report || !insets) throw new Error("a chart did not report");
      // On the screen: the drawing stretches from its own width to the box's.
      return (ms: number) =>
        (dayCellX(ms, START.getTime(), COUNT, insets.left, report.width - insets.right) *
          BOX.width) /
        report.width;
    });
    for (const iso of ["2026-01-01", "2026-07-01", "2026-12-31"]) {
      const ms = Date.parse(`${iso}T00:00:00Z`);
      expect(cash(ms)).toBeCloseTo(levels(ms), 6);
    }
  });

  // A resize of less than a pixel is not observed, so the drawing stretches.
  it.each([BOX, { ...BOX, width: 940.6 }])(
    "reads the same day at one pointer x on both charts, in a box of $width px",
    async (now) => {
      const { daysAt } = await mount();
      rect = now;
      const xs = Array.from({ length: 100 }, (_, i) => 80.13 + i * 7.13);
      const cash = daysAt(".sui-scrub-chart__frame", xs);
      const levels = daysAt(".sui-levels-timeline__surface", xs);
      expect(cash.filter((day) => day !== undefined)).toHaveLength(xs.length);
      expect(levels).toEqual(cash);
    },
  );
});
