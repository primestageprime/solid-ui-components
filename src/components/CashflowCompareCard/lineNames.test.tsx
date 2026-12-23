// How the lines are named, by the chart's width.
import { render } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils/fakeSizer";
import { pointer } from "../../test-utils/pointer";
import { createPlotLock } from "../Chart/plotLock";
import { type CashflowCell, CashflowScrubChart } from "../CashflowScrubChart";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import type { ComparedLines, ForecastLine } from "./comparedLines";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const line = (id: string, cents: number): ForecastLine => ({
  id,
  name: `Scenario ${id}`,
  balancesCents: DAYS.map(() => cents),
});
const ONE: ComparedLines = {
  kind: "one",
  line: line("low", 100_000),
  others: [line("mid", 200_000), line("top", 300_000)],
};

let sizer: FakeSizer;
beforeEach(() => {
  sizer = installFakeSizer();
});
afterEach(() => sizer.restore());

const frameOf = (root: HTMLElement): HTMLElement => {
  const frame = root.querySelector<HTMLElement>(".sui-scrub-chart__frame");
  if (!frame) throw new Error("no chart");
  return frame;
};
const cardAt = async (width: number, shown: ComparedLines = ONE) => {
  const { container } = render(() => (
    <CashflowCompareCard days={DAYS} shown={shown} floorCents={50_000} />
  ));
  await sizer.resize(frameOf(container), { width, height: 300 });
  return container;
};
const namesOf = (root: HTMLElement) =>
  [...root.querySelectorAll(".sui-cashflow-scrub-chart__label")].map((el) => el.textContent);
const leadersOf = (root: HTMLElement) =>
  root.querySelectorAll(".sui-cashflow-scrub-chart__leader").length;
const hover = (root: HTMLElement) =>
  pointer(frameOf(root)).move({ clientX: 200, clientY: 60 });
const panelOf = () => document.querySelector(".sui-under-chart-panel");

describe("the names of the lines, by the chart's width", () => {
  it("joins each line and each level to its name on a wide chart", async () => {
    const root = await cardAt(1200);
    expect(namesOf(root)).toHaveLength(4);
    expect(leadersOf(root)).toBe(4);
  });

  it("has the names alone on a narrower chart", async () => {
    const widths = [600, 560, 520, 480, 440, 400];
    const cases = [];
    for (const width of widths) {
      const root = await cardAt(width);
      cases.push(`${namesOf(root).length} names, ${leadersOf(root)} leaders`);
    }
    expect(new Set(cases)).toContain("4 names, 0 leaders");
  });

  it("lists every line under a chart too narrow for names, in place of the card", async () => {
    const root = await cardAt(240);
    expect(namesOf(root)).toEqual([]);
    expect(panelOf()).toBeNull();
    hover(root);
    expect(root.querySelector("[data-hover-row]")).toBeNull();
    const rows = [...(panelOf()?.querySelectorAll("[data-hover-row]") ?? [])];
    // The selected line first, then the most cash.
    expect(rows.map((row) => row.textContent)).toEqual([
      "Scenario low$1,000",
      "Scenario top$3,000",
      "Scenario mid$2,000",
    ]);
    const labels = [...root.querySelectorAll("[data-readout-label]")];
    expect(labels.map((el) => el.textContent)).toEqual(["+$2,000", "+$1,000"]);
  });

  it("has one case for every chart on a lock with shared names", async () => {
    const lock = createPlotLock({ labels: "shared" });
    const cells: CashflowCell[] = DAYS.map((day) => ({
      ...day,
      cashflowCents: 0,
      balanceCents: 100_000,
    }));
    const seen: Record<string, string> = {};
    const chart = (id: string, label: string) => (
      <CashflowScrubChart
        cells={cells}
        selected={0}
        onScrub={() => {}}
        lineLabel={label}
        lineLabelPlacement="right"
        plotLock={lock}
        namesByWidth
        renderReadout={(_, names) => {
          seen[id] = names;
          return null;
        }}
      />
    );
    const { container } = render(() => (
      <>
        {chart("short", "A")}
        {chart("long", "A scenario with a long name")}
      </>
    ));
    await sizer.resizeAll({ width: 1400, height: 300 });
    expect(seen).toEqual({ short: "names", long: "names" });
    await sizer.resizeAll({ width: 300, height: 300 });
    expect(seen).toEqual({ short: "panel", long: "panel" });
    expect(leadersOf(container)).toBe(0);
  });
});
