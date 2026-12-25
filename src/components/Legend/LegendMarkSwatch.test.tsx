import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Legend } from "./Legend";
import { LegendMarkSwatch } from "./LegendMarkSwatch";

describe("LegendMarkSwatch", () => {
  it("draws today as a dashed rule and a figure as a bar", () => {
    const today = render(() => <LegendMarkSwatch mark="now" />).container;
    const bar = render(() => <LegendMarkSwatch mark="solid" />).container;
    expect(today.querySelector("line")?.getAttribute("stroke-dasharray")).toBe("3 2");
    expect(today.querySelector("rect")).toBeNull();
    expect(bar.querySelectorAll("rect")).toHaveLength(1);
  });
});

describe("Legend marks", () => {
  const MARKS = ["outline", "solid", "translucent", "lighter", "hatched", "missing", "now"] as const;

  it("draws one sample for each named mark, and no color box", () => {
    const { container } = render(() => (
      <Legend items={MARKS.map((mark) => ({ mark, label: mark }))} />
    ));
    const drawn = [...container.querySelectorAll(".sui-legend__sample")];
    expect(drawn.map((el) => el.getAttribute("data-mark"))).toEqual([...MARKS]);
    expect(container.querySelector(".sui-legend__swatch")).toBeNull();
  });

  it("takes the color of a series, and neutral grey without one", () => {
    const { container } = render(() => (
      <Legend
        items={[
          { mark: "solid", color: "var(--sui-series-2)", label: "Roofs" },
          { mark: "solid", label: "Invoiced" },
        ]}
      />
    ));
    const fills = [...container.querySelectorAll(".sui-legend__sample rect")].map((el) => el.getAttribute("fill"));
    expect(fills).toEqual(["var(--sui-series-2)", "var(--sui-text-secondary)"]);
  });

  it("gives each hatch its own pattern, so two legends on a page do not share one", () => {
    const { container } = render(() => (
      <Legend items={[{ mark: "hatched", label: "a" }, { mark: "missing", label: "b" }]} />
    ));
    const ids = [...container.querySelectorAll("pattern")].map((el) => el.id);
    expect(new Set(ids).size).toBe(3);
    const painted = [...container.querySelectorAll('.sui-legend__sample g > rect[fill^="url"]')].map((el) => el.getAttribute("fill"));
    expect(painted).toEqual(ids.map((id) => `url(#${id})`));
  });
});
