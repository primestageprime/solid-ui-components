// SlotStackChart `lockedTime` — the chart stands on the lead chart's time axis:
// the lock's insets, the lead chart's ticks, and each period on its own days.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { SlotStackChart } from "./index";

const ms = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const SERIES = [
  { id: "r", label: "Remodels", slots: [{ period: 0, expected: 10, filled: 10, unfilled: 0, overflow: 0 }] },
];

const mount = (lock: ReturnType<typeof createPlotLock>) =>
  render(() => (
    <SlotStackChart
      series={SERIES}
      periods={[0, 1]}
      periodLabel={(p) => ["Feb", "Mar"][p] ?? ""}
      valueFormat={(v) => `${v}`}
      lockedTime={{
        plotLock: lock,
        xDomain: [new Date(ms("2027-02-01")), new Date(ms("2027-03-31"))],
        periodStarts: [ms("2027-02-01"), ms("2027-03-01")],
      }}
    />
  ));

describe("SlotStackChart lockedTime", () => {
  it("draws its plot at the lock's insets", () => {
    const lock = createPlotLock();
    lock.join().report({ natural: { left: 150, right: 100 }, origin: 0, width: 640 });
    const { container } = mount(lock);
    expect(container.querySelector("svg g[transform^='translate(']")?.getAttribute("transform")).toMatch(/^translate\(150,/);
  });

  it("draws the lead chart's tick labels in place of its period labels", () => {
    const lock = createPlotLock();
    lock.join().publishTicks([{ at: ms("2027-03-01"), label: "MARCH" }]);
    const { container } = mount(lock);
    expect(container.textContent).toContain("MARCH");
  });
});
