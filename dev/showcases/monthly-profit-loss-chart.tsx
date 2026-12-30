// MonthlyProfitLossChart — revenue, expense and profit or loss per category
// and month. The showcase plays the page: it holds the pins, the drag, the
// spotlight and the held y-domain. Click to add a pin, drag it, or focus it and
// press the arrow keys.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { CategoryMark } from "../../src/components/CategoryMark";
import { createPlotLock } from "../../src/components/Chart";
import { FillChartFrame } from "../../src/components/ChartFrame";
import { FlexRow } from "../../src/components/Layout";
import { Legend } from "../../src/components/Legend";
import {
  createHeldProfitLossDomain,
  type HoldReach,
  MonthlyProfitLossChart,
  type PinDrag,
  type ProfitLossMode,
  ProfitLossSwatch,
  REVENUE_EXPENSE_COLOR,
} from "../../src/components/MonthlyProfitLossChart";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_MONTHS,
  SAMPLE_SPAN,
  sampleFull,
  sampleShort,
} from "../../src/components/MonthlyProfitLossChart/sample";
import { TruthToggle } from "../../src/components/Toggle";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { flatMap, map } from "../../src/fn";

/** The sample's figures never move, so each reach is held as it stands. */
const hold: HoldReach = (_name, ask) => ({ top: ask, refit: () => undefined });

export const MonthlyProfitLossChartShowcase: Component = () => {
  const [mode, setMode] = createSignal<ProfitLossMode>("full");
  const [seriesLines, setSeriesLines] = createSignal(false);
  const [spotlight, setSpotlight] = createSignal<string | null>(null);
  const [flags, setFlags] = createSignal<readonly string[]>([
    "2027-02",
    "2027-05",
  ]);
  const [picked, setPicked] = createSignal<string | null>("2027-02");
  const [drag, setDrag] = createSignal<PinDrag | null>(null);
  const axis = createHeldProfitLossDomain(
    () => flatMap((c) => c.months, SAMPLE_CATEGORIES),
    mode,
    hold,
  );
  const shown = (pin: string): string =>
    drag()?.from === pin ? (drag()?.to ?? pin) : pin;
  const selected = () => {
    const pin = picked();
    if (pin === null) return null;
    const next = flags().find((f) => f > pin);
    return { from: shown(pin), until: next === undefined ? null : shown(next) };
  };
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>MonthlyProfitLossChart</SectionTitle>
        <MutedBody>
          Click to add a pin. Drag a pin, or focus it and press the arrow keys.
        </MutedBody>
        <FlexRow>
          <TruthToggle
            label="P&L only"
            checked={mode() === "pnl"}
            onCheckedChange={(on) => setMode(on ? "pnl" : "full")}
          />
          <TruthToggle
            label="Series lines"
            checked={seriesLines()}
            onCheckedChange={setSeriesLines}
          />
        </FlexRow>
        <div class="monthly-profit-loss-chart-demo">
          <FillChartFrame title="Trades by month">
            <MonthlyProfitLossChart
              plotLock={createPlotLock()}
              span={SAMPLE_SPAN}
              months={SAMPLE_MONTHS}
              categories={SAMPLE_CATEGORIES}
              domain={axis.domain()}
              mode={mode()}
              seriesLines={seriesLines()}
              spotlight={spotlight()}
              onSpotlight={setSpotlight}
              flags={flags()}
              selected={selected()}
              drag={drag()}
              onDragPin={setDrag}
              onPick={(month) => {
                setFlags([...flags(), month].sort());
                setPicked(month);
              }}
              onSelectFlag={(month) =>
                setPicked(picked() === month ? null : month)
              }
              onMovePin={(from, to) => {
                setFlags(map((f) => (f === from ? to : f), flags()));
                if (picked() === from) setPicked(to);
              }}
              format={sampleFull}
              formatShort={sampleShort}
            />
          </FillChartFrame>
        </div>
        <Legend
          items={[
            ...map(
              (c) => ({
                label: c.label,
                swatch: <CategoryMark look={c.look} />,
              }),
              SAMPLE_CATEGORIES,
            ),
            {
              label: "Profit (solid marker)",
              swatch: <ProfitLossSwatch kind="profit" />,
            },
            {
              label: "Loss (outline marker)",
              swatch: <ProfitLossSwatch kind="loss" />,
            },
            {
              label: "Revenue above $0, expense below",
              color: REVENUE_EXPENSE_COLOR,
            },
          ]}
        />
      </div>
    </div>
  );
};
