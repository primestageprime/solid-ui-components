// CashflowCompareCard showcase — any number of scenarios selected among 10 and
// among 20, then a range, every level, and a panel. The figures are made up.
import { type Component, For, Show, createMemo, createSignal } from "solid-js";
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
import {
  BASELINE,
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

interface Demo extends Omit<CashflowCompareCardProps, "days"> {
  readonly id: string;
  readonly title: string;
  readonly note: string;
}

const ONE: ComparedLines = {
  kind: "one",
  line: withRange(BUSY),
  others: [BASELINE],
};

const DEMOS: readonly Demo[] = [
  {
    id: "one",
    title: "One line with its range, against the Baseline",
    note: "The selected line is solid and bold, with its P10–P90 range. The Baseline is dashed and grey.",
    shown: ONE,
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

// Choices for the grey dashed lines, each a class in dev/main.css that sets a
// SUI token. "Now" sets none, so the theme's own value shows. Both charts follow one choice.
const NOW = "now";
const THICKNESSES = [
  { value: NOW, label: "1.6 now" },
  { value: "medium", label: "1.25" },
  { value: "thin", label: "1" },
  { value: "hairline", label: "0.75" },
];
const DASHES = [
  { value: NOW, label: "Now" },
  { value: "shorter", label: "Shorter" },
  { value: "short", label: "Short" },
  { value: "tiny", label: "Tiny" },
];
const [thickness, setThickness] = createSignal("thin");
const [dash, setDash] = createSignal("short");

const DashChoices: Component<{ of: number }> = (props) => (
  <div class="cashflow-compare-card-choices">
    <MutedBody>Line thickness</MutedBody>
    <SmallSegmentedControl
      aria-label={`Line thickness of ${props.of}`}
      value={thickness()}
      options={THICKNESSES}
      onValueChange={setThickness}
    />
    <MutedBody>Dashes</MutedBody>
    <SmallSegmentedControl
      aria-label={`Dashes of ${props.of}`}
      value={dash()}
      options={DASHES}
      onValueChange={setDash}
    />
  </div>
);

/** A chart over the cards that select its lines. */
const Selecting: Component<{
  id: string;
  forecasts: readonly SampleForecast[];
}> = (props) => {
  const [selected, setSelected] = createSignal<readonly string[]>([]);
  const [width, setWidth] = createSignal("full");
  const [lit, setLit] = createSignal<string | null>(null);
  const shown = createMemo(() => compareSelected(props.forecasts, selected()));
  return (
    <div class="example-group" data-demo={props.id}>
      <SectionTitle>{`${props.forecasts.length} scenarios`}</SectionTitle>
      <MutedBody>
        Press any number of cards, and press one again to let it go. Put the
        pointer on the chart to read a day.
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
      <DashChoices of={props.forecasts.length} />
      <div
        class={`cashflow-compare-card-demo cashflow-compare-card-demo--${width()} context-line--${thickness()} context-dash--${dash()}`}
      >
        <Show when={shown()}>
          {(lines) => (
            <CashflowCompareCard
              days={DAYS}
              shown={lines()}
              litId={lit()}
              onLit={setLit}
              floorCents={FLOOR_CENTS}
            />
          )}
        </Show>
      </div>
      <OutcomeCards
        outcomes={props.forecasts.map((f) => ({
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
          <div class="cashflow-compare-card-demo" data-demo={demo.id}>
            <CashflowCompareCard
              days={DAYS}
              shown={demo.shown}
              goalCents={demo.goalCents}
              startingBalanceCents={demo.startingBalanceCents}
              floorCents={demo.floorCents}
            />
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
  </div>
);
