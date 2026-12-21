import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import {
  CashflowScrubChart,
  FillCashflowScrubChart,
  type CashflowCell,
} from "./CashflowScrubChart";
import { dailyCells } from "../DateAxis";

const d = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const cells: CashflowCell[] = dailyCells(d("2026-05-01"), d("2026-05-20")).map(
  (cell, i) => ({ ...cell, cashflowCents: i * 100, balanceCents: i * 1_000 }),
);

describe("FillCashflowScrubChart", () => {
  it("grows to its container (chartHeight fill curried in); the default hugs at a fixed height", () => {
    const filled = render(() => (
      <FillCashflowScrubChart cells={cells} selected={3} onScrub={() => {}} />
    ));
    const plain = render(() => (
      <CashflowScrubChart cells={cells} selected={3} onScrub={() => {}} />
    ));
    expect(filled.container.querySelector(".sui-scrub-chart--fill")).toBeTruthy();
    expect(plain.container.querySelector(".sui-scrub-chart--fill")).toBeNull();
  });
});
