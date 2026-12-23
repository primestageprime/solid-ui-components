import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { CashRow } from "./CashRow";
import { Placed } from "./Placed";
import { UnderChartPanel } from "./UnderChartPanel";

describe("UnderChartPanel", () => {
  it("draws its content outside the chart, and takes it away with the chart", () => {
    const { container, unmount } = render(() => (
      <UnderChartPanel under="chart">{() => <span>the lines</span>}</UnderChartPanel>
    ));
    expect(container.textContent).toBe("");
    expect(document.querySelector(".sui-under-chart-panel")?.textContent).toBe("the lines");
    unmount();
    expect(document.querySelector(".sui-under-chart-panel")).toBeNull();
  });
});

describe("Placed", () => {
  it("is at its point, and as wide as it is told", () => {
    const { container } = render(() => (
      <>
        <Placed x={3} y={4} />
        <Placed x={3} y={4} width={50} />
      </>
    ));
    const styles = [...container.children].map((el) => el.getAttribute("style"));
    expect(styles[0]).not.toContain("width");
    expect(styles[1]).toMatch(/left: 3px; ?top: 4px; ?width: 50px/);
  });
});

describe("CashRow", () => {
  it("has the name, the balance and the range", () => {
    const { container } = render(() => (
      <CashRow
        row={{
          id: "a",
          name: "Plan a",
          stroke: { stroke: "teal", "stroke-width": "2" },
          balanceCents: 120_000,
          rangeCents: { low: 100_000, high: 150_000 },
        }}
      />
    ));
    expect(container.textContent).toBe("Plan a$1,200range $1,000 – $1,500");
  });
});
