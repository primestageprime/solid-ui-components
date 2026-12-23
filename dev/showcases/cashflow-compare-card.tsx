// CashflowCompareCard showcase — all alike, one over the others, and a pair.
import { type Component, createSignal } from "solid-js";
import {
  CashflowCompareCard,
  type ComparedLines,
} from "../../src/components/CashflowCompareCard";
import { SmallSegmentedControl } from "../../src/components/SegmentedControl";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { DAYS, FLOOR_CENTS, FORECASTS } from "./forecastSample";

const [BUSY, QUIET, LEAN, SHOP] = FORECASTS;
const SHOWN: Record<ComparedLines["kind"], ComparedLines> = {
  all: { kind: "all", lines: FORECASTS },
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
      </div>
    </div>
  );
};
