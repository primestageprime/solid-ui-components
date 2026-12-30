import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { GhostLineChart } from "./GhostLineChart";
import type { GhostPoint } from "./timeTicks";

const MIN = 60_000;
const T0 = new Date(2026, 10, 25, 7).getTime(); // Wed 7:00
const W5: [number, number] = [T0, T0 + 300 * MIN];
const series = (f: (m: number) => number, until = 300): GhostPoint[] =>
  Array.from({ length: until / 10 + 1 }, (_, i) => ({
    time: T0 + i * 10 * MIN,
    value: f(i * 10),
  }));
const ghost = series((m) => 100 - m / 4);
const actual = series((m) => 100 - m / 3.5);
const NOW = T0 + 150 * MIN; // 9:30

const mount = (extra: Partial<Parameters<typeof GhostLineChart>[0]> = {}) =>
  render(() => (
    <GhostLineChart
      actual={actual}
      ghost={ghost}
      domain={W5}
      now={NOW}
      ticks="hourly"
      bands={[{ from: T0 + 60 * MIN, to: T0 + 120 * MIN, label: "focus" }]}
      ariaLabel="5-hour credits"
      {...extra}
    />
  ));

describe("GhostLineChart renders", () => {
  it("a solid actual path and a dashed ghost path", () => {
    const { container } = mount();
    const actualPath = container.querySelector(".sui-ghost-line-chart__actual");
    const ghostPath = container.querySelector(".sui-ghost-line-chart__ghost");
    expect(actualPath).not.toBeNull();
    expect(ghostPath?.getAttribute("stroke-dasharray")).toBe("5 4");
    expect(actualPath?.getAttribute("stroke-dasharray")).toBeNull();
  });
  it("draws the actual line only up to now", () => {
    const { container } = mount();
    const d = container.querySelector(".sui-ghost-line-chart__actual")?.getAttribute("d") ?? "";
    const g = container.querySelector(".sui-ghost-line-chart__ghost")?.getAttribute("d") ?? "";
    // 16 points to 9:30 vs 31 points over the window: fewer segments.
    expect(d.split("L").length).toBe(16);
    expect(g.split("L").length).toBe(31);
  });
  it("hourly ticks 7 AM to 12 PM", () => {
    const { container } = mount();
    const labels = Array.from(
      container.querySelectorAll(".sui-chart__x-axis .sui-chart__axis-label, .sui-chart__axis-label"),
    ).map((n) => n.textContent);
    for (const l of ["7 AM", "8 AM", "11 AM", "12 PM"]) expect(labels).toContain(l);
  });
  it("percent y ticks 0, 50, 100", () => {
    const { container } = mount();
    const labels = Array.from(container.querySelectorAll(".sui-chart__axis-label")).map(
      (n) => n.textContent,
    );
    for (const l of ["0%", "50%", "100%"]) expect(labels).toContain(l);
  });
  it("one shaded band per focus block, plus the future wash", () => {
    const { container } = mount();
    expect(container.querySelectorAll(".sui-ghost-line-chart__band")).toHaveLength(1);
    expect(container.querySelectorAll(".sui-ghost-line-chart__future")).toHaveLength(1);
    expect(container.textContent).toContain("focus");
  });
  it("marks now with a rule, a dot and the value as a word", () => {
    const { container } = mount();
    expect(container.querySelector(".sui-ghost-line-chart__now-rule")).not.toBeNull();
    expect(container.querySelector(".sui-ghost-line-chart__now-dot")).not.toBeNull();
    // actual at 150 min = 100 - 150/3.5 ≈ 57%
    expect(container.querySelector(".sui-ghost-line-chart__now-label")?.textContent).toBe("57%");
  });
  it("no now marker and no future wash when now is past the domain", () => {
    const { container } = mount({ now: W5[1] + 60 * MIN });
    expect(container.querySelector(".sui-ghost-line-chart__now-rule")).toBeNull();
    expect(container.querySelector(".sui-ghost-line-chart__future")).toBeNull();
  });
  it("is focusable and named", () => {
    const { container } = mount();
    const root = container.querySelector(".sui-ghost-line-chart");
    expect(root?.getAttribute("tabindex")).toBe("0");
    expect(root?.getAttribute("aria-label")).toBe("5-hour credits");
  });
});
