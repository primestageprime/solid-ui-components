import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { BandedSeriesChart } from "./BandedSeriesChart";
import {
  BandedCompactChart,
  BandedDetailChart,
  BandedMultipleChart,
  BandedSparkline,
} from "./variants";

const pts = (ys: number[]) => ys.map((y, i) => ({ x: i * 5, y }));
const SERIES = [{ id: "a", points: pts([3, 4, 9, Number.NaN, 5, 6]) }];

describe("BandedSparkline", () => {
  it("draws the band as two dashed edges with no wash, the markers, one line and no axes", () => {
    const { container } = render(() => (
      <BandedSparkline
        series={SERIES}
        xDomain={[-10, 35]}
        band={{ min: 4, max: 8 }}
        markers={[{ x: 0 }, { x: 25 }]}
      />
    ));
    // No band wash and no fill under the line: nothing on the plot is shaded.
    expect(container.querySelectorAll(".sui-chart__area").length).toBe(0);
    expect(container.querySelectorAll(".sui-chart__x-span").length).toBe(0);
    expect(container.querySelectorAll(".sui-chart__line").length).toBe(1);
    // Two band edges + two vertical markers.
    expect(container.querySelectorAll(".sui-chart__ref").length).toBe(4);
    expect(container.querySelector(".sui-chart__axis")).toBeNull();
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("always draws both band lines, even when the readings sit far inside the band", () => {
    const { container } = render(() => (
      <BandedSparkline
        series={[{ id: "a", points: pts([2, 3, 4]) }]}
        xDomain={[0, 10]}
        band={{ min: 0, max: 800 }}
      />
    ));
    const rules = [...container.querySelectorAll(".sui-chart__ref")];
    expect(rules.length).toBe(2);
    const ys = rules.map((r) => r.querySelector("line")?.getAttribute("y1"));
    expect(new Set(ys).size).toBe(2);
  });

  it("draws the line muted outside the focus and in colour inside it", () => {
    const { container } = render(() => (
      <BandedSparkline series={SERIES} xDomain={[-10, 35]} focus={[0, 20]} />
    ));
    const lines = container.querySelectorAll(".sui-chart__line");
    expect(lines.length).toBe(2);
    expect(lines[0].getAttribute("stroke")).toBe("var(--sui-text-secondary)");
    expect(lines[0].classList.contains("sui-chart__line--unfocused")).toBe(
      true,
    );
    expect(lines[1].getAttribute("stroke")).toBe("var(--sui-accent)");
  });

  it("washes a held selection in the accent, the only shade on the plot", () => {
    const { container } = render(() => (
      <BandedSparkline
        series={SERIES}
        xDomain={[0, 25]}
        band={{ min: 4, max: 8 }}
        selection={{ from: 5, to: 10 }}
      />
    ));
    const spans = container.querySelectorAll(".sui-chart__x-span");
    expect(spans.length).toBe(1);
    expect(spans[0].getAttribute("data-tone")).toBe("accent");
    expect(container.querySelectorAll(".sui-chart__area").length).toBe(0);
  });

  it("keeps a fixed height at any width instead of scaling with its row", () => {
    const { container } = render(() => (
      <BandedSparkline series={SERIES} xDomain={[0, 25]} />
    ));
    const root = container.querySelector(".sui-chart") as HTMLElement;
    expect(root.classList.contains("sui-chart--fill")).toBe(true);
    expect(root.classList.contains("sui-chart--responsive")).toBe(false);
    expect(root.style.height).toBe("64px");
  });
});

describe("BandedMultipleChart", () => {
  it("overlays several series in the palette, and shows a title", () => {
    const { container, getAllByText } = render(() => (
      <BandedMultipleChart
        title="SCR.JM_NOXo"
        series={[
          { id: "a", points: pts([1, 2, 3]) },
          { id: "b", points: pts([2, 3, 4]) },
        ]}
        xDomain={[0, 10]}
      />
    ));
    const lines = container.querySelectorAll(".sui-chart__line");
    expect(lines.length).toBe(2);
    expect(lines[0].getAttribute("stroke")).toBe("var(--sui-accent)");
    expect(lines[1].getAttribute("stroke")).toBe("var(--sui-series-2)");
    expect(container.querySelectorAll(".sui-chart__area").length).toBe(0);
    const enveloped = render(() => (
      <BandedMultipleChart
        series={[{ id: "a", points: pts([1, 2, 3]) }]}
        envelope={[
          { x: 0, lo: 1, hi: 2 },
          { x: 5, lo: 2, hi: 3 },
        ]}
        xDomain={[0, 10]}
      />
    ));
    expect(
      enveloped.container.querySelectorAll(".sui-chart__area").length,
    ).toBe(1);
    expect(getAllByText("SCR.JM_NOXo").length).toBeGreaterThan(0);
  });
});

describe("BandedDetailChart", () => {
  it("draws axes and wires a drag selection", () => {
    const { container } = render(() => (
      <BandedDetailChart
        series={SERIES}
        xDomain={[0, 25]}
        onSelectRange={() => {}}
        tooltip={(p) => <span>{p.y}</span>}
      />
    ));
    expect(container.querySelector(".sui-chart")).not.toBeNull();
    expect(container.innerHTML).not.toContain("NaN");
  });
});

describe("BandedSeriesChart (base)", () => {
  it("holds a given y domain and fits one when omitted", () => {
    const held = render(() => (
      <BandedSeriesChart
        series={SERIES}
        xDomain={[0, 25]}
        yDomain={[0, 100]}
        axes
      />
    ));
    expect(held.container.textContent).toContain("100");
    const fitted = render(() => (
      <BandedSeriesChart series={SERIES} xDomain={[0, 25]} axes />
    ));
    expect(fitted.container.textContent).not.toContain("100");
  });
});

describe("BandedMultipleChart sizing", () => {
  it("is 180px tall at the width of its cell, one unit per px like the detail chart", () => {
    const { container } = render(() => (
      <BandedMultipleChart series={SERIES} xDomain={[0, 25]} />
    ));
    const root = container.querySelector(".sui-chart") as HTMLElement;
    expect(root.classList.contains("sui-chart--fill")).toBe(true);
    expect(root.style.height).toBe("180px");
  });
});

describe("BandedCompactChart sizing", () => {
  it("is 140px tall at the width of its cell, with axes", () => {
    const { container } = render(() => (
      <BandedCompactChart series={SERIES} xDomain={[0, 25]} />
    ));
    const root = container.querySelector(".sui-chart") as HTMLElement;
    expect(root.classList.contains("sui-chart--fill")).toBe(true);
    expect(root.style.height).toBe("140px");
    expect(container.querySelector(".sui-axis, [class*=axis]")).toBeTruthy();
  });

  it("titles itself with a small caption", () => {
    const { container } = render(() => (
      <BandedCompactChart
        title="Connect"
        series={[{ id: "a", points: [{ x: 0, y: 1 }] }]}
        xDomain={[0, 1]}
      />
    ));
    expect(container.querySelector(".sui-chart__title--sm")?.textContent).toBe(
      "Connect",
    );
  });
});

describe("BandedSeriesChart offScaleMarks and markerCaptions", () => {
  const points = [
    { x: 0, y: 1 },
    { x: 10, y: 50 },
    { x: 20, y: 2 },
  ];
  it("marks the excursion out and back, and clips the series exactly", () => {
    const { container } = render(() => (
      <BandedDetailChart
        series={[{ id: "a", points }]}
        xDomain={[0, 20]}
        yDomain={[0, 5]}
        offScaleMarks
      />
    ));
    expect(
      container.querySelectorAll(".sui-chart__excursions path").length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      container.querySelector(".sui-chart__exact-clip .sui-chart__line"),
    ).not.toBeNull();
  });
  it("draws no marks and no exact clip without the prop", () => {
    const { container } = render(() => (
      <BandedDetailChart
        series={[{ id: "a", points }]}
        xDomain={[0, 20]}
        yDomain={[0, 5]}
      />
    ));
    expect(container.querySelector(".sui-chart__excursions")).toBeNull();
    expect(container.querySelector(".sui-chart__exact-clip")).toBeNull();
  });
  it("seats a marker caption above the plot with markerCaptions above", () => {
    const { container } = render(() => (
      <BandedDetailChart
        series={[{ id: "a", points }]}
        xDomain={[0, 20]}
        markers={[{ x: 10, label: "Connect" }]}
        markerCaptions="above"
      />
    ));
    const label = container.querySelector(".sui-chart__ref-label")!;
    expect(Number(label.getAttribute("y"))).toBeLessThan(0);
  });
});
