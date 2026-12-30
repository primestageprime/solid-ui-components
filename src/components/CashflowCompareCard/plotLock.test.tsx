// The page's plot lock: a day is at one x on the card and on the charts beside it.
import { render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type PlotLock, createPlotLock, dayCellX, dayCount } from "../Chart/plotLock";
import { dailyCells } from "../DateAxis";
import { LevelsTimeline } from "../LevelsTimeline";
import { StackedTimelineChart } from "../StackedTimelineChart";
import { CashflowCompareCard } from "./CashflowCompareCard";
import type { ForecastLine } from "./comparedLines";

const START = new Date("2026-01-01T00:00:00Z");
const END = new Date("2026-12-31T00:00:00Z");
const DAYS = dailyCells(START, END);
const LINE: ForecastLine = {
  id: "a",
  name: "A scenario with a long name",
  balancesCents: DAYS.map((_, i) => 1_000_000_00 + i * 1_000_00),
};
const LEVELS = [
  { id: "tech", label: "Tech", value: 70_000, points: [{ at: START, count: 2 }] },
];

const Card = (props: { lock?: PlotLock }): JSX.Element => (
  <CashflowCompareCard
    days={DAYS}
    shown={{ kind: "one", line: LINE, others: [] }}
    plotLock={props.lock}
  />
);
/** Each chart's plot, in the order that the charts joined. */
const plots = (lock: PlotLock) =>
  lock.observe().map(({ report, insets }) => {
    if (!report || !insets) throw new Error("a chart did not report");
    return { left: insets.left, right: report.width - insets.right };
  });
/** A day's x on a plot, by the rule that every chart on a lock draws by. */
const xOf = (iso: string, plot: { left: number; right: number }): number =>
  dayCellX(
    Date.parse(`${iso}T00:00:00Z`),
    START.getTime(),
    dayCount(START.getTime(), END.getTime()),
    plot.left,
    plot.right,
  );
/** The x of the first and the last day of the card's line. */
const drawnEnds = (root: HTMLElement): readonly [number, number] => {
  const points = root
    .querySelector(".sui-cashflow-scrub-chart__line")
    ?.getAttribute("points");
  if (!points) throw new Error("no line");
  const xs = points.trim().split(" ").map((point) => Number(point.split(",")[0]));
  return [Math.min(...xs), Math.max(...xs)];
};

const BOX = { width: 1200, height: 300 };
/** Gives each chart a box to measure, which jsdom does not. */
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
/** A chart takes its measured size on the next frame. */
const nextFrame = (): Promise<unknown> =>
  new Promise((resolve) => requestAnimationFrame(resolve));
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", MeasuredBox);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, BOX.width, BOX.height),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the page's plot lock", () => {
  it.each([
    [
      "LevelsTimeline",
      (lock: PlotLock) => (
        <LevelsTimeline levels={LEVELS} mutations={[]} domain={[START, END]} plotLock={lock} />
      ),
    ],
    [
      "StackedTimelineChart",
      (lock: PlotLock) => (
        <StackedTimelineChart
          series={[{ id: "a", points: [{ at: START, value: 10 }] }]}
          xDomain={[START, END]}
          yDomain={[0, 20]}
          plotLock={lock}
        />
      ),
    ],
  ])("puts a day at the same x as on %s", async (_name, Other) => {
    const lock = createPlotLock();
    const { container } = render(() => (
      <>
        <Card lock={lock} />
        {Other(lock)}
      </>
    ));
    await nextFrame();
    const [card, other, ...more] = plots(lock);
    expect(more).toEqual([]);
    for (const iso of ["2026-01-01", "2026-03-01", "2026-12-31"])
      expect(xOf(iso, card)).toBeCloseTo(xOf(iso, other), 6);
    // The card draws where the rule says.
    const [first, last] = drawnEnds(container);
    expect(first).toBeCloseTo(xOf("2026-01-01", card), 1);
    expect(last).toBeCloseTo(xOf("2026-12-31", card), 1);
  });

  it("keeps the room for the names at the right on both charts", async () => {
    const lock = createPlotLock();
    const alone = createPlotLock();
    const { container } = render(() => (
      <>
        <Card lock={lock} />
        <LevelsTimeline levels={LEVELS} mutations={[]} domain={[START, END]} plotLock={lock} />
      </>
    ));
    render(() => <Card lock={alone} />);
    await nextFrame();
    expect(container.textContent).toContain(LINE.name);
    const [card, other] = lock.observe();
    expect(card.insets?.right).toBeGreaterThanOrEqual(alone.observe()[0].insets?.right ?? 0);
    expect(other.insets?.right).toBe(card.insets?.right);
  });

  it("is the card's own when the page gives none", () => {
    const lock = createPlotLock();
    render(() => <Card />);
    expect(lock.observe()).toEqual([]);
  });
});
