// The Cash Flow card with another chart of the page on its days: in a card of
// its own, and as a second panel that shares the card's height.
import { attrValue } from "../../src/internal/solid-compat";
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { createPlotLock } from "../../src/components/Chart/plotLock";
import { CashflowCompareCard } from "../../src/components/CashflowCompareCard";
import { type Level, LevelsTimeline } from "../../src/components/LevelsTimeline";
import { FillCardSurface } from "../../src/components/Surface";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import {
  BASELINE,
  BUSY,
  DAYS,
  FLOOR_CENTS,
  QUIET,
  withRange,
} from "./forecastSample";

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

export const SharedHeight: Component = () => {
  const lock = createPlotLock({ fullScreen: "together" });
  return (
    <div class="example-group">
      <SectionTitle>With a second chart in the card</SectionTitle>
      <MutedBody>
        The two charts share the height, here in equal parts. Full screen shows
        both.
      </MutedBody>
      <div class="cashflow-compare-card-demo" data-demo="shared-height">
        <CashflowCompareCard
          days={DAYS}
          shown={SHOWN}
          baseline={BASELINE}
          floorCents={FLOOR_CENTS}
          plotLock={lock}
          split={{ lowerBorder: "var(--sui-accent)" }}
          weights={[1, 1]}
          lower={{
            title: "Pay levels",
            height: "share",
            body: (
              <LevelsTimeline
                levels={LEVELS}
                mutations={[]}
                domain={[FIRST, LAST]}
                plotLock={lock}
              />
            ),
          }}
        />
      </div>
    </div>
  );
};

const COLLAPSING = [
  { id: "collapse", shown: SHOWN },
  {
    id: "collapse-pair",
    shown: { kind: "pair", primary: QUIET, secondary: BUSY },
  },
] as const;

export const Collapsing: Component = () => {
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <div class="example-group">
      <SectionTitle>With a collapse</SectionTitle>
      <MutedBody>
        The chevron folds the card to its header, with the last balance and the
        dates. The balance of a pair is its solid line's. The page holds the
        state and gives back the height.
      </MutedBody>
      <For each={COLLAPSING}>
        {({ id, shown }) => (
          <div
            class={collapsed() ? undefined : "cashflow-compare-card-demo"}
            data-demo={attrValue(id)}
          >
            <CashflowCompareCard
              days={DAYS}
              shown={shown}
              baseline={BASELINE}
              floorCents={FLOOR_CENTS}
              collapse={{ collapsed: collapsed(), onChange: setCollapsed }}
            />
          </div>
        )}
      </For>
    </div>
  );
};
