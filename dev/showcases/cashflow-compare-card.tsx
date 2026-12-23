// CashflowCompareCard showcase — one line with its range, a pair, all alike,
// every level, and lines with their own colours. The figures are made up.
import { type Component, For, createSignal } from "solid-js";
import {
  CashflowCompareCard,
  type CashflowCompareCardProps,
  type ComparedLines,
} from "../../src/components/CashflowCompareCard";
import { OutcomeCards } from "../../src/components/OutcomeCards";
import { SmallSegmentedControl } from "../../src/components/SegmentedControl";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import {
  BASELINE,
  BUSY,
  DAYS,
  FLOOR_CENTS,
  FORECASTS,
  GOAL_CENTS,
  LEAN,
  QUIET,
  SHOP,
  STARTING_CENTS,
  manyLines,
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
const [TEN_FIRST, ...TEN_REST] = manyLines(10);
const [BUSY_COLOR, QUIET_COLOR] = FORECASTS;

const DEMOS: readonly Demo[] = [
  {
    id: "one",
    title: "One line with its range, against the Baseline",
    note: "The line that leads is solid and bold, with its P10–P90 range. The Baseline is dashed. No gap is shaded.",
    shown: ONE,
    floorCents: FLOOR_CENTS,
  },
  {
    id: "pair",
    title: "Two compared",
    note: "The gap is green where the first has more cash, and striped red where it has less.",
    shown: { kind: "pair", primary: QUIET, secondary: BUSY },
    floorCents: FLOOR_CENTS,
  },
  {
    id: "all",
    title: "All alike",
    note: "Every line has the same weight, and none has a range.",
    shown: { kind: "all", lines: [BUSY, QUIET, LEAN, SHOP] },
    floorCents: FLOOR_CENTS,
  },
  {
    id: "levels",
    title: "Every level on",
    note: "A cash goal, the starting balance and the cash floor. Each has its name at the right edge, and its place in the hover card.",
    shown: ONE,
    goalCents: GOAL_CENTS,
    startingBalanceCents: STARTING_CENTS,
    floorCents: FLOOR_CENTS,
  },
  {
    id: "color",
    title: "Lines with their own colours",
    note: "A line can carry a colour. The width and the dash still say what it is.",
    shown: {
      kind: "one",
      line: withRange(BUSY_COLOR),
      others: [QUIET_COLOR, BASELINE],
    },
    floorCents: FLOOR_CENTS,
  },
  {
    id: "ten",
    title: "Ten lines that cross",
    note: "The hover card puts the highest balance first. When the rows don't fit, it keeps the line nearest the pointer, the levels and the lines next to it.",
    shown: { kind: "one", line: withRange(TEN_FIRST), others: TEN_REST },
    goalCents: GOAL_CENTS,
    startingBalanceCents: STARTING_CENTS,
    floorCents: FLOOR_CENTS,
  },
  {
    id: "twenty",
    title: "Twenty lines that cross",
    note: "The hover card ends with how many it leaves out. Move the pointer up and down to read the others.",
    shown: { kind: "all", lines: manyLines(20) },
    goalCents: GOAL_CENTS,
    startingBalanceCents: STARTING_CENTS,
    floorCents: FLOOR_CENTS,
  },
];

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
          The page passes the lines, the levels and what is compared. The card
          decides each line's look and builds the hover card from the same
          lines. Put the pointer on a chart to read a day.
        </MutedBody>
      </div>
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
        <div class="cashflow-compare-card-demo" data-demo="panel">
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
