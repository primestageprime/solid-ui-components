// CashflowChartCard — the cash flow chart in its card, in a box of definite
// height. The buttons sit OUTSIDE the card: they change the data, as a page
// does. Every control inside the card is the card's own.
import { type Component, createMemo } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { SmallButton } from "../../src/components/Button";
import { CashflowChartCard } from "../../src/components/CashflowChartCard";
import type {
  CashflowBalanceSeries,
  CashflowCell,
  CashflowChartMarker,
} from "../../src/components/CashflowScrubChart";
import { dailyCells } from "../../src/components/DateAxis";
import { ClusterRow } from "../../src/components/Layout";
import { MutedBody, SectionTitle } from "../../src/components/Text";

/** Sample scenarios: an opening balance and a daily drift, in cents. */
const SCENARIOS = {
  steady: { name: "Steady", openingCents: 12_000_000, driftCents: 40_000 },
  hiring: { name: "Hiring", openingCents: 5_000_000, driftCents: -45_000 },
} as const;
type ScenarioId = keyof typeof SCENARIOS;

const TODAY = new Date("2026-05-01T00:00:00Z");
const DAYS = dailyCells(TODAY, new Date("2026-09-30T00:00:00Z"));

/** One day's net flow: the drift, a wave, and a payroll every 14th day. */
const flowCents = (i: number, driftCents: number): number =>
  driftCents +
  Math.round(Math.sin(i / 3) * 220_000) +
  (i % 14 === 13 ? -900_000 : 70_000);

const cellsOf = (id: ScenarioId, scale: number): CashflowCell[] => {
  const { openingCents, driftCents } = SCENARIOS[id];
  let running = openingCents * scale;
  return DAYS.map((day, i) => {
    const cashflowCents = Math.round(flowCents(i, driftCents) * scale);
    running += cashflowCents;
    return { ...day, cashflowCents, balanceCents: Math.round(running) };
  });
};

const STEP = 1.5;
const PAYDAYS = [27, 55, 83, 111];

const day = (date: Date): string =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const dollars = (cents: number): string =>
  `$${Math.round(cents / 100).toLocaleString("en-US")}`;

export const CashflowChartCardShowcase: Component = () => {
  // One signal, so a new scenario and its cells arrive together.
  const [shown, setShown] = createSignal<{ id: ScenarioId; scale: number }>({
    id: "steady",
    scale: 1,
  });
  const [selected, setSelected] = createSignal(10);
  const [centerOn, setCenterOn] = createSignal<{ index: number } | null>(null);
  const cells = createMemo(() => cellsOf(shown().id, shown().scale));
  const lowCase: CashflowBalanceSeries = {
    id: "low",
    label: "Low case",
    labelPlacement: "right",
    tone: "edge",
    balanceCents: (cell) => Math.round(cell.balanceCents * 0.8),
  };
  const markers = createMemo((): CashflowChartMarker[] =>
    PAYDAYS.map((index) => ({ index, selected: index === selected() })),
  );
  const pick = (id: ScenarioId) => setShown({ id, scale: 1 });
  const scaleBy = (factor: number) =>
    setShown((s) => ({ ...s, scale: s.scale * factor }));

  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>CashflowChartCard</SectionTitle>
        <MutedBody>
          The card holds the y-axis state and draws the axis button, full screen
          and the lock dialog. The page passes data and callbacks. A new
          scenario fits the axis again. Bigger values grow the axis; smaller
          values leave it alone until “Shrink y-axis to fit current values”.
        </MutedBody>
        <ClusterRow>
          <SmallButton onClick={() => pick("steady")}>Steady scenario</SmallButton>
          <SmallButton onClick={() => pick("hiring")}>Hiring scenario</SmallButton>
          <SmallButton onClick={() => scaleBy(STEP)}>Scale values up</SmallButton>
          <SmallButton onClick={() => scaleBy(1 / STEP)}>
            Scale values down
          </SmallButton>
        </ClusterRow>
        <MutedBody data-demo-state="">
          {SCENARIOS[shown().id].name}, values × {shown().scale.toFixed(2)}
        </MutedBody>
        <div class="cashflow-chart-card-demo">
          <CashflowChartCard
            datasetId={shown().id}
            cells={cells()}
            balanceSeries={[lowCase]}
            lineLabel={SCENARIOS[shown().id].name}
            lineLabelPlacement="right"
            today={TODAY}
            selected={selected()}
            onScrub={setSelected}
            centerOn={centerOn()}
            markers={markers()}
            onMarkerClick={(index) => {
              setSelected(index);
              setCenterOn({ index });
            }}
            renderHoverTooltip={(cell) => (
              <MutedBody>
                {day(cell.start)}: {dollars(cell.balanceCents)}
              </MutedBody>
            )}
          />
        </div>
      </div>
    </div>
  );
};
