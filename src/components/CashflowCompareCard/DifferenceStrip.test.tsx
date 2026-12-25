import { render } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { dailyCells } from "../DateAxis";
import { DifferenceLegend, DifferenceStrip } from "./DifferenceStrip";
import type { DayDifference } from "./differences";

const [first, ...rest] = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-05T00:00:00Z"),
);
const COST: DayDifference = {
  date: new Date("2026-05-02T00:00:00Z"),
  cents: -40_000,
  kind: "costs",
};

it("labels the scale with at least $1k, so a small difference looks small", () => {
  if (first === undefined) throw new Error("no days");
  const { container } = render(() => (
    <DifferenceStrip
      days={[first, ...rest]}
      differences={[COST]}
      lock={createPlotLock({ fullScreen: "together" })}
    />
  ));
  expect(container.textContent).toContain("+$1k");
  expect(container.querySelectorAll(".sui-variance-strip__bar")).toHaveLength(
    1,
  );
});

it("names only the kinds that have a bar", () => {
  const { container } = render(() => <DifferenceLegend days={[COST]} />);
  expect(container.textContent).toBe("Costs");
});
