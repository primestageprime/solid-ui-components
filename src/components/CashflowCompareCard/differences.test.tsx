import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import {
  CashflowCompareCard,
  type DayDifference,
  type DayRow,
} from "./index";
import { barsOf, fmtDifference, kindsIn } from "./differences";
import { rowsOn } from "./dayRows";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const on = (day: number): Date => new Date(Date.UTC(2026, 4, day));
const LATE: DayDifference = { date: on(3), cents: -3_100_000, kind: "revenue" };
const REPAIR: DayDifference = { date: on(6), cents: -1_250_000, kind: "costs" };
const ROWS: readonly DayRow[] = [
  { date: on(6), label: "Truck repair", cents: -1_250_000 },
];

const mount = (days: () => readonly DayDifference[]) =>
  render(() => (
    <CashflowCompareCard
      days={DAYS}
      shown={{
        kind: "none",
        lines: [
          { id: "a", name: "Plan a", balancesCents: DAYS.map(() => 5_000) },
          { id: "b", name: "Plan b", balancesCents: DAYS.map(() => 9_000) },
        ],
      }}
      differences={{ title: "Difference, by day", days: days() }}
      dayRows={ROWS}
    />
  )).container;
const barsIn = (root: Element) => [
  ...root.querySelectorAll(".sui-chart .sui-variance-strip__bar"),
];

describe("the strip of differences", () => {
  it("has a bar for each day and a legend entry for each kind that has one", () => {
    const root = mount(() => [LATE, REPAIR]);
    expect(barsIn(root)).toHaveLength(2);
    expect(root.textContent).toContain("Difference, by day");
    expect(
      [...root.querySelectorAll("[data-variance-mark]")].map((el) =>
        el.getAttribute("data-variance-mark"),
      ),
    ).toEqual(["revenue", "costs"]);
  });

  it("puts each bar on its day in the chart above", () => {
    const root = mount(() => [LATE, REPAIR]);
    const axis = [
      ...root.querySelectorAll(".sui-scrub-chart__axis-line"),
    ].at(-1);
    const [left, right] = ["x1", "x2"].map((x) =>
      Number(axis?.getAttribute(x)),
    );
    const zero = root.querySelector(".sui-variance-strip__zero");
    expect(Number(zero?.getAttribute("x2"))).toBeCloseTo(right - left, 3);
    const pitch = (right - left) / DAYS.length;
    const middles = barsIn(root).map(
      (bar) =>
        Number(bar.getAttribute("x")) + Number(bar.getAttribute("width")) / 2,
    );
    expect(middles[0]).toBeCloseTo(2.5 * pitch, 0);
    expect(middles[1]).toBeCloseTo(5.5 * pitch, 0);
  });

  it("reads the day of the pointer on both charts, and gives its reason", () => {
    const root = mount(() => [LATE, REPAIR]);
    const svg = root.querySelector(".sui-chart__svg");
    const [, bar] = barsIn(root);
    if (!svg || !bar) throw new Error("no strip");
    const left = Number(
      root
        .querySelector(".sui-scrub-chart__axis-line")
        ?.getAttribute("x1"),
    );
    fireEvent.pointerMove(svg, {
      clientX: left + Number(bar.getAttribute("x")) + 2,
      clientY: 20,
    });
    expect(bar.classList.contains("sui-variance-strip__bar--lit")).toBe(true);
    expect(root.querySelector(".sui-readout__chip--day")?.textContent).toBe(
      "2026-05-06",
    );
    // Nothing is selected, so the card has only the day's own row.
    expect(root.querySelector("[data-hover-extra]")?.textContent).toBe(
      "Truck repair−$12,500",
    );
    fireEvent.pointerLeave(svg);
    expect(root.querySelector(".sui-readout__chip--day")).toBeNull();
  });

  it("keeps the strip when its data changes", () => {
    const [days, setDays] = createSignal<readonly DayDifference[]>([LATE]);
    const root = mount(days);
    const svg = root.querySelector(".sui-chart__svg");
    setDays([LATE, REPAIR]);
    expect(root.querySelector(".sui-chart__svg")).toBe(svg);
    expect(barsIn(root)).toHaveLength(2);
  });
});

it("writes a difference with its sign", () => {
  expect([3_100_000, -3_100_000, 0].map(fmtDifference)).toEqual([
    "+$31k",
    "−$31k",
    "$0",
  ]);
});

it("counts a time in the day as that day", () => {
  const late = { ...LATE, date: new Date("2026-05-03T18:00:00Z") };
  expect(barsOf([late])[0]?.at).toBe(on(3).getTime());
  expect(kindsIn([late]).map(({ label }) => label)).toEqual(["Revenue"]);
});

it("gives the rows of one day", () => {
  expect(rowsOn(ROWS, DAYS[5])).toEqual([
    { label: "Truck repair", amount: "−$12,500" },
  ]);
  expect(rowsOn(ROWS, DAYS[4])).toEqual([]);
  expect(rowsOn(ROWS, undefined)).toEqual([]);
});
