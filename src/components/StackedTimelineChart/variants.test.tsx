// WeeklyHoursChart and MonthlyMoneyChart: the mark, the units, the readout, and
// the shared plot lock that puts them under a Cash Flow chart.
import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { MonthlyMoneyChart, WeeklyHoursChart } from ".";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const X: [Date, Date] = [day("2027-01-01"), day("2027-03-31")];
const MONTHS = ["2027-01-01", "2027-02-01", "2027-03-01"].map(day);
const HOURS = [{ id: "a", label: "Survey", points: [{ at: X[0], value: 20 }] }];
const MONEY = [{ id: "a", label: "Loader", points: MONTHS.map((at) => ({ at, value: 1_250_000 })) }];

const origin = (el: HTMLElement) =>
  el.querySelector("svg g[transform^='translate(']")?.getAttribute("transform") ?? "";

describe("WeeklyHoursChart", () => {
  it("draws bands with hours on the axis", () => {
    const { container } = render(() => <WeeklyHoursChart series={HOURS} xDomain={X} yDomain={[0, 40]} />);
    expect(container.querySelector(".sui-chart__stacked-area-band")).not.toBeNull();
    expect(container.querySelector(".sui-chart__bar")).toBeNull();
    expect(container.textContent).toContain("40h");
  });
});

describe("MonthlyMoneyChart", () => {
  it("draws a column a month with money on the axis, cents in", () => {
    const { container } = render(() => (
      <MonthlyMoneyChart series={MONEY} xDomain={X} yDomain={[0, 2_000_000]} columns={MONTHS} />
    ));
    expect(container.querySelectorAll(".sui-chart__bar")).toHaveLength(3);
    expect(container.querySelector(".sui-chart__stacked-area-band")).toBeNull();
    expect(container.textContent).toContain("$20k");
  });

  it("reads a title and a line per series under the pointer", () => {
    const { container } = render(() => (
      <MonthlyMoneyChart
        series={MONEY}
        xDomain={X}
        yDomain={[0, 2_000_000]}
        columns={MONTHS}
        hoverLabel={() => ({ title: "2027-01", lines: [{ label: "Loader", value: "$12,500" }, { label: "Nothing else" }] })}
      />
    ));
    const svg = container.querySelector("svg") as SVGSVGElement;
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, right: 640, bottom: 220, width: 640, height: 220, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.pointerMove(svg, { clientX: 300, clientY: 100 });
    const lines = [...container.querySelectorAll(".sui-chart__readout > div")].map((el) => el.textContent);
    expect(lines).toEqual(["2027-01", "Loader: $12,500", "Nothing else"]);
  });
});

describe("on a shared plot lock", () => {
  it("both draw their plot at the lock's insets", () => {
    const lock = createPlotLock();
    lock.join().report({ natural: { left: 140, right: 110 }, origin: 0, width: 640 });
    const hours = render(() => <WeeklyHoursChart series={HOURS} xDomain={X} yDomain={[0, 40]} plotLock={lock} />);
    const money = render(() => (
      <MonthlyMoneyChart series={MONEY} xDomain={X} yDomain={[0, 2_000_000]} columns={MONTHS} plotLock={lock} />
    ));
    expect(origin(hours.container)).toMatch(/^translate\(140,/);
    expect(origin(money.container)).toMatch(/^translate\(140,/);
  });
});
