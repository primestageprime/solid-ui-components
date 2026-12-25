// THE AVERAGE LABELS ARE ONE COLOUR, the theme's secondary text. The
// category's colour stays on the lines and the markers, so a label ties to its
// line by position. jsdom lays nothing out, so the chart is its fallback 640
// by 220 and the labels sit inside the plot's right edge, one line each (a
// phone's layout).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "solid-js/web";
import { afterEach, describe, expect, it } from "vitest";
import { categoryLookOf } from "../CategoryMark";
import { createPlotLock } from "../Chart/plotLock";
import { domainOf, extentOf } from "./layout";
import { MonthlyProfitLossChart } from "./MonthlyProfitLossChart";
import type { ProfitLossCategory } from "./types";

const css = readFileSync(
  resolve(__dirname, "MonthlyProfitLossChart.css"),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");
const months = ["2026-11", "2026-12", "2027-01"];
const row = (
  id: string,
  label: string,
  revenue: number,
  place: number,
): ProfitLossCategory => ({
  id,
  label,
  look: categoryLookOf(place),
  averageCents: revenue,
  months: months.map((month) => ({
    month,
    revenueCents: revenue,
    expenseCents: 0,
    netCents: revenue,
  })),
});

let dispose: (() => void) | null = null;
afterEach(() => {
  dispose?.();
  dispose = null;
  document.body.innerHTML = "";
});

const draw = (categories: readonly ProfitLossCategory[]) => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  dispose = render(
    () => (
      <MonthlyProfitLossChart
        plotLock={createPlotLock()}
        span={["2026-11-01", "2027-01-31"]}
        months={months}
        categories={categories}
        domain={domainOf(
          extentOf(
            categories.flatMap((c) => c.months),
            "full",
          ),
        )}
        mode="full"
        seriesLines={false}
        spotlight={null}
        onSpotlight={() => undefined}
        flags={[]}
        selected={null}
        drag={null}
        onDragPin={() => undefined}
        onMovePin={() => undefined}
        onPick={() => undefined}
        onSelectFlag={() => undefined}
        format={String}
        formatShort={(cents) => `$${(cents / 100_000).toFixed(1)}k`}
      />
    ),
    host,
  );
  const labels = [
    ...host.querySelectorAll<SVGGElement>("[data-average-label]"),
  ];
  return { host, labels };
};

// Three averages a few dollars apart: their labels cannot all stand on their own lines.
const close = [
  row("rem", "Remodels", 20_000_00, 0),
  row("cab", "Cabinets", 20_100_00, 1),
  row("dek", "Deck Builds", 20_200_00, 2),
];
// Three averages far apart: every label stands on its own line.
const apart = [
  row("rem", "Remodels", 5_000_00, 0),
  row("cab", "Cabinets", 40_000_00, 1),
  row("dek", "Deck Builds", 70_000_00, 2),
];

describe("the average labels' colour", () => {
  it("every label, name and figure, is the one theme text colour: a variable, no hex", () => {
    const { labels } = draw(apart);
    const texts = labels.flatMap((g) => [...g.querySelectorAll("text")]);
    expect(texts.length).toBeGreaterThanOrEqual(3);
    // No text paints itself: the one rule of its group's class does.
    texts.forEach((t) => {
      expect([
        t.getAttribute("fill"),
        t.getAttribute("class"),
        t.getAttribute("style"),
      ]).toEqual([null, null, null]);
    });
    expect(new Set(labels.map((g) => g.getAttribute("class")))).toEqual(
      new Set(["sui-pnl-chart__average-name"]),
    );
    const fills = [
      ...css.matchAll(/([^{}]*average-name[^{}]*)\{([^{}]*)\}/g),
    ].flatMap((m) =>
      [...(m[2] ?? "").matchAll(/\bfill:\s*([^;]+);/g)].map((d) => d[1]),
    );
    expect(fills).toEqual(["var(--sui-text-secondary)"]);
    fills.forEach((f) => {
      expect(f).not.toMatch(/#[0-9a-f]{3,8}/i);
    });
  });
  it("still names its category in words", () => {
    const { labels } = draw(apart);
    expect(labels.map((g) => g.textContent)).toEqual([
      expect.stringMatching(/^Remo/),
      expect.stringMatching(/^Cabi/),
      expect.stringMatching(/^Deck/),
    ]);
  });
  it("the series colour stays on the average lines and the markers", () => {
    const { host } = draw(apart);
    const lines = [...host.querySelectorAll("[data-average]")].map((l) =>
      l.getAttribute("stroke"),
    );
    expect(lines).toEqual([0, 1, 2].map((i) => categoryLookOf(i).color));
    expect(
      host.querySelector("[data-marker] circle, [data-marker] polygon"),
    ).not.toBeNull();
  });
});

describe("what ties a one-colour label to its line", () => {
  const yOf = (el: Element | null, attr: string): number =>
    Number(el?.getAttribute(attr));

  it("position: a label that was not moved stands just above its own line", () => {
    const { host, labels } = draw(apart);
    labels.forEach((g) => {
      const line = host.querySelector(
        `[data-average="${g.getAttribute("data-average-label")}"]`,
      );
      const gap = yOf(line, "y1") - yOf(g.querySelector("text"), "y");
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThanOrEqual(8);
    });
    expect(host.querySelectorAll("[data-average-leader]")).toHaveLength(0);
  });
  it("labels of close averages still never overlap", () => {
    const { labels } = draw(close);
    const ys = labels
      .map((g) => yOf(g.querySelector("text"), "y"))
      .sort((a, b) => a - b);
    ys.slice(1).forEach((y, i) => {
      expect(y - (ys[i] ?? 0)).toBeGreaterThanOrEqual(13);
    });
  });
  it("a label pushed off its line gets a leader in ITS series colour, from the line to the label", () => {
    const { host, labels } = draw(close);
    const leaders = [...host.querySelectorAll("[data-average-leader]")];
    expect(leaders.length).toBeGreaterThanOrEqual(1);
    leaders.forEach((leader) => {
      const id = leader.getAttribute("data-average-leader");
      const category = close.findIndex((r) => r.id === id);
      const line = host.querySelector(`[data-average="${id}"]`);
      const label = labels.find(
        (g) => g.getAttribute("data-average-label") === id,
      );
      expect(leader.getAttribute("stroke")).toBe(
        categoryLookOf(category).color,
      );
      // it starts on the line and ends at the label
      expect(yOf(leader, "y1")).toBe(yOf(line, "y1"));
      expect(
        Math.abs(
          yOf(leader, "y2") - yOf(label?.querySelector("text") ?? null, "y"),
        ),
      ).toBeLessThanOrEqual(4);
    });
  });
});
