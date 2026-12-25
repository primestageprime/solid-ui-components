// A framed chart draws no surface of its own: the frame around it is the card.
import { describe, expect, it } from "vitest";
import { render } from "@solidjs/testing-library";
import { CashflowScrubChart, FramedCashflowScrubChart, type CashflowCell } from "./CashflowScrubChart";
import { dailyCells } from "../DateAxis";

const cells: CashflowCell[] = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
).map((cell, i) => ({ ...cell, cashflowCents: 100, balanceCents: 100 * (i + 1) }));

describe("ScrubChart surface under chrome: frame", () => {
  it("marks the framed chart, so it paints no background or border", () => {
    const { container } = render(() => <FramedCashflowScrubChart cells={cells} scrub={false} />);
    expect(container.querySelector(".sui-scrub-chart.sui-scrub-chart--framed")).toBeTruthy();
  });

  it("leaves a chart with its own chrome on its own surface", () => {
    const { container } = render(() => <CashflowScrubChart cells={cells} scrub={false} />);
    expect(container.querySelector(".sui-scrub-chart")).toBeTruthy();
    expect(container.querySelector(".sui-scrub-chart--framed")).toBeNull();
  });
});
