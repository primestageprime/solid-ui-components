import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { CashflowScrubChart } from "../CashflowScrubChart";
import { dailyCells } from "../DateAxis";
import { CompareReadout } from "./CompareReadout";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const line = (id: string, cents: number) => ({
  id,
  name: `Plan ${id}`,
  balancesCents: DAYS.map(() => cents),
});

describe("CompareReadout", () => {
  it("reads the lines it is given over any cash flow chart", () => {
    const [low, setLow] = createSignal(10_000);
    const { container } = render(() => (
      <CashflowScrubChart
        cells={DAYS.map((day) => ({
          ...day,
          cashflowCents: 0,
          balanceCents: 50_000,
        }))}
        selected={0}
        onScrub={() => {}}
        renderReadout={(ctx) => (
          <CompareReadout
            ctx={ctx}
            days={DAYS}
            shown={{
              kind: "pair",
              primary: line("a", 50_000),
              secondary: line("b", low()),
            }}
            selected={[]}
            unselected={[]}
            baseline={null}
            levels={[]}
            marks={[]}
            points={[]}
          rows={[]}
            under="chart"
          names="names"
          />
        )}
      />
    ));
    expect(container.querySelector(".sui-readout")?.textContent).toBe(
      "$400 apart",
    );
    setLow(20_000);
    expect(container.querySelector(".sui-readout")?.textContent).toBe(
      "$300 apart",
    );
  });
});
