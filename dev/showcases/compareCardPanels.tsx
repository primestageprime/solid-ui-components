// The Cash Flow card with a chart in another card, on the same days.
import type { Component } from "solid-js";
import { createPlotLock } from "../../src/components/Chart/plotLock";
import { CashflowCompareCard } from "../../src/components/CashflowCompareCard";
import { type Level, LevelsTimeline } from "../../src/components/LevelsTimeline";
import { FillCardSurface } from "../../src/components/Surface";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { BASELINE, BUSY, DAYS, FLOOR_CENTS, withRange } from "./forecastSample";

const FIRST = DAYS[0].start;
const LAST = DAYS[DAYS.length - 1].start;
const LEVELS: readonly Level[] = [
  { id: "low", label: "$50k", value: 50_000, points: [{ at: FIRST, count: 3 }] },
  { id: "high", label: "$90k", value: 90_000, points: [{ at: FIRST, count: 2 }] },
];
const SHOWN = { kind: "one", line: withRange(BUSY), others: [] } as const;

export const SharedTimeScale: Component = () => {
  const lock = createPlotLock();
  return (
    <div class="example-group">
      <SectionTitle>On the page's time scale</SectionTitle>
      <MutedBody>
        The two cards have one plot lock, so a day is at the same x on both.
      </MutedBody>
      <div class="cashflow-compare-card-demo" data-demo="shared-lock">
        <CashflowCompareCard
          days={DAYS}
          shown={SHOWN}
          baseline={BASELINE}
          floorCents={FLOOR_CENTS}
          plotLock={lock}
        />
      </div>
      <div class="cashflow-compare-card-demo" data-demo="shared-lock-other">
        <FillCardSurface>
          <LevelsTimeline
            levels={LEVELS}
            mutations={[]}
            domain={[FIRST, LAST]}
            plotLock={lock}
          />
        </FillCardSurface>
      </div>
    </div>
  );
};
