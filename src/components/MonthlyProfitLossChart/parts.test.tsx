// The chart's parts on their own, on a plot of 100 to 500 by 30 to 130 where a
// cent is a pixel.
import { render } from "@solidjs/testing-library";
import { createRoot } from "solid-js";
import { describe, expect, it } from "vitest";
import { categoryLookOf } from "../CategoryMark";
import { ENGLISH } from "./labels";
import { averagesOf, barsOf, type MonthBand } from "./marks";
import { PinsLayer } from "./PinsLayer";
import { type Plot, PlotFrame } from "./PlotFrame";
import { AverageLabels, PlotMarks } from "./PlotMarks";
import { createPinPointer } from "./pinPointer";
import { Readout } from "./Readout";
import type { ProfitLossCategory } from "./types";

const MONTHS = ["2027-01", "2027-02", "2027-03", "2027-04"];
const monthX = (month: string): MonthBand => {
  const at = MONTHS.indexOf(month);
  return { x0: 100 + at * 100, x1: 200 + at * 100 };
};
const plot: Plot = {
  left: () => 100,
  right: () => 500,
  top: 30,
  height: () => 100,
  width: () => 510,
  monthX,
  y: (cents) => 80 - cents,
};
const TRADES: readonly ProfitLossCategory[] = [
  {
    id: "a",
    label: "Alpha",
    look: categoryLookOf(0),
    averageCents: 10,
    months: [
      { month: "2027-01", revenueCents: 30, expenseCents: 10, netCents: 20 },
    ],
  },
  {
    id: "b",
    label: "Beta",
    look: categoryLookOf(1),
    averageCents: 9,
    months: [
      {
        month: "2027-01",
        revenueCents: 10,
        expenseCents: 30,
        netCents: -20,
        off: true,
      },
    ],
  },
];
const bars = barsOf(TRADES, "full", monthX, plot.y);
const names = TRADES.map((t) => ({
  name: t.label,
  short: t.label,
  abbreviation: t.label,
}));
const averages = averagesOf(TRADES, names, plot.y, {
  outside: false,
  room: 180,
  top: 30,
  plotH: 100,
  bottom: 22,
  format: (cents) => `$${cents}`,
});
const svg = (children: () => unknown) =>
  render(() => <svg>{children() as never}</svg>).container;

describe("PlotFrame", () => {
  const draw = (flags: readonly string[]) =>
    svg(() => (
      <PlotFrame
        plot={plot}
        months={MONTHS}
        domain={{ lo: -50, hi: 50, step: 50, ticks: [-50, 0, 50] }}
        ticks={[{ iso: "2027-01-01", x: 100, label: "Jan" }]}
        selected={{ x0: 200, x1: 300 }}
        flags={flags}
        formatShort={String}
        labels={ENGLISH}
      />
    ));
  it("rules $0 apart, and starts a season with a stronger line and its name", () => {
    const c = draw([]);
    expect([...c.querySelectorAll("[data-zero]")]).toHaveLength(1);
    expect(
      [...c.querySelectorAll("[data-season-line]")].map((l) =>
        l.getAttribute("data-month-line"),
      ),
    ).toEqual(["2027-03"]);
    expect(
      [...c.querySelectorAll("[data-season-label]")].map((l) => l.textContent),
    ).toEqual(["WINTER", "SPRING"]);
  });
  it("a season's name steps aside for a pin on its month", () => {
    const x = (flags: readonly string[]) =>
      draw(flags)
        .querySelector('[data-season-label="2027-03"]')
        ?.getAttribute("x");
    expect([x([]), x(["2027-03"])]).toEqual(["305", "313"]);
  });
});

describe("PlotMarks and AverageLabels", () => {
  it("hatches a loss slice, and fades the categories out of the spotlight", () => {
    const c = svg(() => (
      <PlotMarks
        plot={plot}
        bars={bars}
        averages={averages}
        traces={[]}
        emphasis={(id) => (id === "a" ? "lit" : "dim")}
      />
    ));
    const fills = [...c.querySelectorAll('[data-bar="b|2027-01"] rect')].map(
      (r) => r.getAttribute("fill"),
    );
    expect(fills.filter((f) => f?.startsWith("url(#"))).toHaveLength(1);
    expect(
      c.querySelector('[data-bar="a|2027-01"]')?.getAttribute("opacity"),
    ).toBe("1");
    expect(
      c.querySelector('[data-marker="b|2027-01"]')?.getAttribute("opacity"),
    ).toBe("0.16");
  });
  it("a leader ties back only the label a close neighbour pushed off its line", () => {
    const c = svg(() => (
      <AverageLabels
        plot={plot}
        averages={averages}
        outside={false}
        emphasis={() => undefined}
      />
    ));
    expect(c.querySelectorAll("[data-average-label]")).toHaveLength(2);
    expect(
      [...c.querySelectorAll("[data-average-leader]")].map((l) =>
        l.getAttribute("data-average-leader"),
      ),
    ).toEqual(["b"]);
  });
});

describe("PinsLayer", () => {
  it("numbers the pins in order and lights the selected one", () =>
    createRoot((dispose) => {
      const pins = createPinPointer({
        host: () => undefined,
        left: plot.left,
        right: plot.right,
        top: 30,
        plotH: plot.height,
        monthX,
        isMouse: () => true,
        chart: {
          months: MONTHS,
          flags: ["2027-02", "2027-03"],
          drag: null,
          onPick: () => undefined,
          onSelectFlag: () => undefined,
          onDragPin: () => undefined,
          onMovePin: () => undefined,
        },
        onDragStart: () => undefined,
      });
      const c = svg(() => (
        <PinsLayer
          pins={pins}
          flags={["2027-02", "2027-03"]}
          selected={{ from: "2027-03", until: null }}
          monthX={monthX}
          top={30}
          plotH={100}
          labels={ENGLISH}
        />
      ));
      expect(
        [...c.querySelectorAll("[data-pin] text")].map((t) => t.textContent),
      ).toEqual(["1", "2"]);
      expect(
        [...c.querySelectorAll("[data-on]")].map((p) =>
          p.getAttribute("data-pin"),
        ),
      ).toEqual(["2027-03"]);
      dispose();
    }));
});

describe("Readout", () => {
  it("reads one month out: its figures, its loss, its average and why it is quiet", () => {
    const [, loss] = bars;
    if (loss === undefined) throw new Error("no bar");
    const { container } = render(() => (
      <Readout
        bar={loss}
        average={averages[1]}
        format={(cents) => `$${cents}`}
        labels={ENGLISH}
      />
    ));
    const words = container.textContent ?? "";
    for (const part of [
      "Beta · Jan 2027",
      "Revenue$10",
      "Expense$30",
      "Net Loss",
      "$-20",
      "Beta average$9/mo",
      ENGLISH.off,
    ])
      expect(words).toContain(part);
  });
});
