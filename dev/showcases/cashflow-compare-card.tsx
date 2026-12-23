// CashflowCompareCard showcase — all alike, one over the others, and a pair.
import { type Component, createSignal } from "solid-js";
import {
  CashflowCompareCard,
  type ComparedLines,
} from "../../src/components/CashflowCompareCard";
import { OutcomeCards } from "../../src/components/OutcomeCards";
import { SmallSegmentedControl } from "../../src/components/SegmentedControl";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { BUSY, DAYS, FLOOR_CENTS, FORECASTS, LEAN, QUIET, SHOP } from "./forecastSample";

const SHOWN: Record<ComparedLines["kind"], ComparedLines> = {
  all: { kind: "all", lines: [BUSY, QUIET, LEAN, SHOP] },
  one: { kind: "one", line: QUIET, others: [BUSY, LEAN, SHOP] },
  pair: { kind: "pair", primary: QUIET, secondary: BUSY },
};

export const CashflowCompareCardShowcase: Component = () => {
  const [kind, setKind] = createSignal<ComparedLines["kind"]>("pair");
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>CashflowCompareCard</SectionTitle>
        <MutedBody>
          The page passes the lines and what is compared. The card decides each
          line's look, and shades the gap between a pair.
        </MutedBody>
        <SmallSegmentedControl
          aria-label="Chart shows"
          value={kind()}
          options={[
            { value: "all", label: "All" },
            { value: "one", label: "One" },
            { value: "pair", label: "A pair" },
          ]}
          onValueChange={(v) => setKind(v as ComparedLines["kind"])}
        />
        <div class="cashflow-compare-card-demo">
          <CashflowCompareCard
            days={DAYS}
            shown={SHOWN[kind()]}
            floorCents={FLOOR_CENTS}
          />
        </div>
        <MutedBody>
          With a panel under the chart, in the same card. The panel takes the
          height it needs.
        </MutedBody>
        <div class="cashflow-compare-card-demo">
          <CashflowCompareCard
            days={DAYS}
            shown={SHOWN[kind()]}
            floorCents={FLOOR_CENTS}
            lower={{
              title: "Pinned",
              body: (
                <OutcomeCards
                  outcomes={FORECASTS.map((f) => ({ ...f, kind: "figures" }))}
                  onPress={() => {}}
                />
              ),
            }}
          />
        </div>
      </div>
    </div>
  );
};
