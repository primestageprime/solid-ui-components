// The chart as a page draws it: its marks, its spotlight and popover, its
// words, and its place on the page's plot lock.
import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { domainOf, extentOf } from "./layout";
import {
  createMonthlyProfitLossChart,
  MonthlyProfitLossChart,
  type MonthlyProfitLossChartDataProps,
} from "./MonthlyProfitLossChart";
import { ProfitLossSwatch } from "./ProfitLossSwatch";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_MONTHS,
  SAMPLE_SPAN,
  sampleFull,
  sampleShort,
} from "./sample";
import { monthSpanX, segmentSpanX } from "./timeScale";

const domain = domainOf(
  extentOf(
    SAMPLE_CATEGORIES.flatMap((c) => c.months),
    "full",
  ),
);

const draw = (
  given: Partial<MonthlyProfitLossChartDataProps> = {},
  Chart = MonthlyProfitLossChart,
) => {
  const spotlights: (string | null)[] = [];
  const { container } = render(() => {
    const [spotlight, setSpotlight] = createSignal<string | null>(null);
    return (
      <Chart
        plotLock={createPlotLock()}
        span={SAMPLE_SPAN}
        months={SAMPLE_MONTHS}
        categories={SAMPLE_CATEGORIES}
        domain={domain}
        mode="full"
        seriesLines={false}
        spotlight={spotlight()}
        onSpotlight={(id) => {
          spotlights.push(id);
          setSpotlight(id);
        }}
        flags={[]}
        selected={null}
        drag={null}
        onPick={() => undefined}
        onSelectFlag={() => undefined}
        onDragPin={() => undefined}
        onMovePin={() => undefined}
        format={sampleFull}
        formatShort={sampleShort}
        {...given}
      />
    );
  });
  const one = (selector: string): Element => {
    const found = container.querySelector(selector);
    if (found === null) throw new Error(`nothing matches ${selector}`);
    return found;
  };
  const all = (selector: string): readonly Element[] => [
    ...container.querySelectorAll(selector),
  ];
  const hover = (key: string, pointerType = "mouse"): void => {
    const type = pointerType === "mouse" ? "pointermove" : "pointerdown";
    fireEvent(
      one(`[data-hit="${key}"]`),
      new PointerEvent(type, {
        bubbles: true,
        pointerType,
        clientX: 300,
        clientY: 100,
      }),
    );
  };
  return { container, one, all, hover, spotlights };
};

const lossOf = (id: string) =>
  SAMPLE_CATEGORIES.find((c) => c.id === id)?.months.find((m) => m.netCents < 0)
    ?.month;

describe("the marks", () => {
  it("one bar and one marker per category per month: solid in a profit month, an outline in a loss month", () => {
    const c = draw();
    const count = SAMPLE_CATEGORIES.length * SAMPLE_MONTHS.length;
    expect(c.all("[data-bar]")).toHaveLength(count);
    expect(c.all("[data-marker]")).toHaveLength(count);
    expect(
      c.one('[data-marker="roofs|2027-01"]').hasAttribute("data-solid"),
    ).toBe(true);
    expect(
      c
        .one(`[data-marker="gutters|${lossOf("gutters")}"]`)
        .hasAttribute("data-solid"),
    ).toBe(false);
  });
  it("P&L only drops the quiet bars and keeps the slices", () => {
    const kinds = (mode: "full" | "pnl") =>
      new Set(
        draw({ mode })
          .all("[data-seg]")
          .map((s) => s.getAttribute("data-seg")),
      );
    expect(kinds("full")).toEqual(
      new Set(["profit", "loss", "revenue", "expense"]),
    );
    expect(kinds("pnl")).toEqual(new Set(["profit", "loss"]));
  });
  it("series lines join each category's markers, only when asked", () => {
    expect(draw().all("[data-series-line]")).toHaveLength(0);
    expect(
      draw({ seriesLines: true })
        .all("[data-series-line]")
        .map((l) => l.getAttribute("data-series-line")),
    ).toEqual(SAMPLE_CATEGORIES.map((c) => c.id));
  });
  it("a month a category is off in fades its bar and not its marker", () => {
    const c = draw();
    expect(c.one('[data-bar="solar|2027-03"]').getAttribute("opacity")).toBe(
      "0.45",
    );
    expect(c.one('[data-marker="solar|2027-03"]').getAttribute("opacity")).toBe(
      "1",
    );
  });
  it("draws the average the page states, and no line where it states none", () => {
    const c = draw({
      categories: SAMPLE_CATEGORIES.map((one, i) =>
        i === 0 ? { ...one, averageCents: null } : one,
      ),
    });
    expect(
      c.all("[data-average]").map((a) => a.getAttribute("data-average")),
    ).toEqual(["gutters", "solar", "repairs"]);
  });
});

describe("the spotlight and its popover", () => {
  it("a mouse on a bar lights its category and reads the month out in words", () => {
    const c = draw();
    c.hover("solar|2027-01");
    expect(c.spotlights).toEqual(["solar"]);
    expect(c.one('[data-average="solar"]').getAttribute("data-emphasis")).toBe(
      "lit",
    );
    expect(c.one('[data-average="roofs"]').getAttribute("data-emphasis")).toBe(
      "dim",
    );
    const words = c.one('[role="tooltip"]').textContent ?? "";
    expect(words).toContain("Solar panels · Jan 2027");
    expect(words).toContain("Net Profit");
    expect(words).toContain("Solar panels average");
    expect(words).not.toContain("Off this month");
  });
  it("a loss month says Loss, and a month it is off in says so", () => {
    const c = draw();
    c.hover(`gutters|${lossOf("gutters")}`);
    expect(c.one('[role="tooltip"]').textContent).toContain("Net Loss");
    c.hover("solar|2027-03");
    expect(c.one('[role="tooltip"]').textContent).toContain("Off this month");
  });
  it("leaving the bar puts both out", () => {
    const c = draw();
    c.hover("solar|2027-01");
    fireEvent(
      c.one('[data-hit="solar|2027-01"]'),
      new PointerEvent("pointerleave", { pointerType: "mouse" }),
    );
    expect(c.spotlights.at(-1)).toBeNull();
    expect(c.all('[role="tooltip"]')).toHaveLength(0);
  });
  it("a finger's tap lights it, and a second tap puts it out", () => {
    const c = draw();
    c.hover("roofs|2027-02", "touch");
    expect(c.all('[role="tooltip"]')).toHaveLength(1);
    c.hover("roofs|2027-02", "touch");
    expect(c.all('[role="tooltip"]')).toHaveLength(0);
    expect(c.spotlights).toEqual(["roofs", null]);
  });
});

describe("the plot lock", () => {
  it("draws the lead chart's ticks at the lead chart's insets, and its months and segment on them", () => {
    const lock = createPlotLock();
    const lead = lock.join();
    lead.report({ natural: { left: 80, right: 120 }, origin: 0, width: 640 });
    lead.publishTicks([
      { at: Date.UTC(2026, 11, 1), label: "Dec" },
      { at: Date.UTC(2027, 2, 1), label: "Mar" },
    ]);
    const c = draw({
      plotLock: lock,
      selected: { from: "2027-03", until: "2027-06" },
    });
    const x = (month: string): string =>
      String(monthSpanX(month, SAMPLE_SPAN, 80, 520).x0);
    expect(
      c.all("[data-time-tick] line").map((l) => l.getAttribute("x1")),
    ).toEqual([x("2026-12"), x("2027-03")]);
    expect(c.all("[data-month-label]").map((l) => l.textContent)).toEqual([
      "Dec",
      "Mar",
    ]);
    expect(c.one('[data-month-line="2027-03"]').getAttribute("x1")).toBe(
      x("2027-03"),
    );
    const run = segmentSpanX(
      { from: "2027-03", until: "2027-06" },
      SAMPLE_SPAN,
      80,
      520,
    );
    expect(c.one(".sui-pnl-chart__selected").getAttribute("x")).toBe(
      String(run.x0),
    );
    expect(c.one(".sui-pnl-chart__selected").getAttribute("width")).toBe(
      String(run.x1 - run.x0),
    );
  });
  it("leaves the lock when it goes", () => {
    const lock = createPlotLock();
    const leave = vi.fn();
    const join = lock.join;
    const { unmount } = render(() => (
      <MonthlyProfitLossChart
        plotLock={{ ...lock, join: () => ({ ...join(), leave }) }}
        span={SAMPLE_SPAN}
        months={SAMPLE_MONTHS}
        categories={[]}
        domain={domain}
        mode="full"
        seriesLines={false}
        spotlight={null}
        onSpotlight={() => undefined}
        flags={[]}
        selected={null}
        drag={null}
        onPick={() => undefined}
        onSelectFlag={() => undefined}
        onDragPin={() => undefined}
        onMovePin={() => undefined}
        format={sampleFull}
        formatShort={sampleShort}
      />
    ));
    unmount();
    expect(leave).toHaveBeenCalledTimes(1);
  });
});

describe("the words", () => {
  it("a page states its own over the English ones, as data or in a variant", () => {
    const labels = { chart: "Trades by month", off: "Closed for the season" };
    const Trades = createMonthlyProfitLossChart({ labels });
    for (const c of [draw({ labels }), draw({}, Trades)]) {
      expect(c.one("svg[data-mode]").getAttribute("aria-label")).toBe(
        "Trades by month",
      );
      c.hover("solar|2027-03");
      expect(c.one('[role="tooltip"]').textContent).toContain(
        "Closed for the season",
      );
      expect(c.one('[role="tooltip"]').textContent).toContain("Revenue");
    }
  });
  it("a pin names its place and its month", () => {
    const pin = draw({ flags: ["2027-03"] }).one("[data-pin]");
    expect(pin.getAttribute("aria-label")).toBe(
      "Segment 1 starts Mar 2027. Drag it, or use the left and right arrow keys, to move it a month.",
    );
  });
});

describe("ProfitLossSwatch", () => {
  it("shows the loss hatched, and each kind's slice", () => {
    const { container } = render(() => (
      <>
        <ProfitLossSwatch kind="profit" />
        <ProfitLossSwatch kind="loss" />
      </>
    ));
    expect(
      [...container.querySelectorAll("[data-seg]")].map((s) =>
        s.getAttribute("data-seg"),
      ),
    ).toEqual(["profit", "loss"]);
    expect(container.querySelectorAll("pattern")).toHaveLength(1);
  });
});
