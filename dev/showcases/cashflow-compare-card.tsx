// CashflowCompareCard showcase — any number of scenarios selected among 10 and
// among 20, then a range, every level, and a panel. The figures are made up.
import { attrValue } from "../../src/internal/solid-compat";
import { type Component, For, createMemo } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  CashflowCompareCard,
  type CashflowCompareCardProps,
  type ComparedLines,
  compareSelected,
  toggleSelected,
} from "../../src/components/CashflowCompareCard";
import { OutcomeCards, placeAmong } from "../../src/components/OutcomeCards";
import { SmallSegmentedControl } from "../../src/components/SegmentedControl";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { MODEL_AND_ACTUAL, PAST_AND_FORECAST, WHERE_WE_ARE } from "./briefingSample";
import { Collapsing, SharedHeight, SharedTimeScale } from "./compareCardPanels";
import {
  BASELINE,
  BASELINE_SCENARIO,
  BUSY,
  DAYS,
  FLOOR_CENTS,
  FORECASTS,
  GOAL_CENTS,
  STARTING_CENTS,
  type SampleForecast,
  manyForecasts,
  withRange,
} from "./forecastSample";

interface Demo
  extends Pick<
    CashflowCompareCardProps,
    "goalCents" | "startingBalanceCents" | "floorCents"
  > {
  readonly shown: ComparedLines | null;
  readonly id: string;
  readonly title: string;
  readonly note: string;
}

const ONE: ComparedLines = {
  kind: "one",
  line: withRange(BUSY),
  others: [],
};

const DEMOS: readonly Demo[] = [
  {
    id: "range",
    title: "One line with its range, among many",
    note: "Two shades: the selected line's own P10–P90 range takes its color, and the neutral one behind it runs from the lowest to the highest of the others.",
    shown: { kind: "one", line: withRange(BUSY), others: manyForecasts(10) },
    floorCents: FLOOR_CENTS,
  },
  {
    id: "one",
    title: "One line with its range, against the Baseline",
    note: "The selected line is solid and bold, with its P10–P90 range. The Baseline is always there, in a look of its own.",
    shown: ONE,
    floorCents: FLOOR_CENTS,
  },
  {
    id: "baseline-alone",
    title: "The Baseline alone",
    note: "With no scenario yet, the Baseline is the only line.",
    shown: null,
    floorCents: FLOOR_CENTS,
  },
  {
    id: "levels",
    title: "Every level on",
    note: "A cash goal, the starting balance and the cash floor. Each has its name at the right edge. A level is never the highest or the lowest.",
    shown: ONE,
    goalCents: GOAL_CENTS,
    startingBalanceCents: STARTING_CENTS,
    floorCents: FLOOR_CENTS,
  },
];

const LOOKING_BACK = [
  {
    id: "where-we-are",
    title: "What happened, against an older forecast",
    note: "The forecast starts on the day it was made. Before that day there is nothing to compare, so no gap is shaded. The strip has a bar for each day that differs. Point at a bar or at the chart: both read that day, and the card gives the reason.",
    card: WHERE_WE_ARE,
  },
  {
    id: "model-and-actual",
    title: "What happened, against a model with its range",
    note: "The model's range is under the shaded gap, so the chart shows how far apart the two are, and whether what happened is inside the range. The hover card gives both.",
    card: MODEL_AND_ACTUAL,
  },
  {
    id: "past-and-forecast",
    title: "The past, and the forecast after today",
    note: "One line. Its range starts today. The cash floor is the bottom of the chart, and its line is on top of the axis.",
    card: PAST_AND_FORECAST,
  },
];

const COUNTS = [
  { value: "0", label: "None" },
  { value: "1", label: "One" },
  { value: "2", label: "Two" },
  { value: "3", label: "Three" },
  { value: "7", label: "Seven" },
];

const WIDTHS = [
  { value: "full", label: "Full" },
  { value: "medium", label: "Medium" },
  { value: "narrow", label: "Narrow" },
];

/** A chart over the cards that select its lines. */
const Selecting: Component<{
  id: string;
  forecasts: readonly SampleForecast[];
}> = (props) => {
  const [selected, setSelected] = createSignal<readonly string[]>([]);
  const [width, setWidth] = createSignal("full");
  const [lit, setLit] = createSignal<string | null>(null);
  const cards = createMemo(() => [BASELINE_SCENARIO, ...props.forecasts]);
  const shown = createMemo(() => compareSelected(cards(), selected()));
  return (
    <div class="example-group" data-demo={attrValue(props.id)}>
      <SectionTitle>{`${props.forecasts.length} scenarios`}</SectionTitle>
      <MutedBody>
        Press any number of cards, and press one again to let it go. Put the
        pointer on the chart to read a day. The Baseline is on the chart whether
        or not it is selected.
      </MutedBody>
      <SmallSegmentedControl
        aria-label={`Selected of ${props.forecasts.length}`}
        value={String(selected().length)}
        options={COUNTS}
        onValueChange={(count) =>
          setSelected(
            props.forecasts.slice(1, Number(count) + 1).map((f) => f.id),
          )
        }
      />
      <SmallSegmentedControl
        aria-label={`Width of ${props.forecasts.length}`}
        value={width()}
        options={WIDTHS}
        onValueChange={setWidth}
      />
      <div
        class={`cashflow-compare-card-demo cashflow-compare-card-demo--${width()}`}
      >
        <CashflowCompareCard
          days={DAYS}
          shown={shown()}
          baseline={BASELINE_SCENARIO}
          litId={lit()}
          onLit={setLit}
          floorCents={FLOOR_CENTS}
        />
      </div>
      <OutcomeCards
        outcomes={cards().map((f) => ({
          ...f,
          kind: "figures",
          place: placeAmong(selected(), f.id),
        }))}
        onPress={(id) => setSelected((ids) => toggleSelected(ids, id))}
        onHover={setLit}
        litId={lit()}
      />
    </div>
  );
};

export const CashflowCompareCardShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>CashflowCompareCard</SectionTitle>
      <MutedBody>
        The page passes the lines and the ids that are selected. The card
        decides each line's look and what it reads from them. With none
        selected, it reads how far apart they are. With one, it reads where that
        one is among the others. With two, it reads the gap between them.
      </MutedBody>
    </div>
    <Selecting id="ten" forecasts={manyForecasts(10)} />
    <Selecting id="twenty" forecasts={manyForecasts(20)} />
    <For each={DEMOS}>
      {(demo) => (
        <div class="example-group">
          <SectionTitle>{demo.title}</SectionTitle>
          <MutedBody>{demo.note}</MutedBody>
          <div class="cashflow-compare-card-demo" data-demo={attrValue(demo.id)}>
            <CashflowCompareCard
              days={DAYS}
              shown={demo.shown}
              baseline={BASELINE}
              goalCents={demo.goalCents}
              startingBalanceCents={demo.startingBalanceCents}
              floorCents={demo.floorCents}
            />
          </div>
        </div>
      )}
    </For>
    <For each={LOOKING_BACK}>
      {(demo) => (
        <div class="example-group">
          <SectionTitle>{demo.title}</SectionTitle>
          <MutedBody>{demo.note}</MutedBody>
          <div class="cashflow-compare-card-demo" data-demo={attrValue(demo.id)}>
            <CashflowCompareCard {...demo.card} />
          </div>
        </div>
      )}
    </For>
    <div class="example-group">
      <SectionTitle>With a panel under the chart</SectionTitle>
      <MutedBody>
        The panel is in the same card and takes the height it needs.
      </MutedBody>
      <div class="cashflow-compare-card-demo" data-demo="panel">
        <CashflowCompareCard
          days={DAYS}
          shown={{ kind: "none", lines: FORECASTS }}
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
    <SharedTimeScale />
    <SharedHeight />
    <Collapsing />
  </div>
);
