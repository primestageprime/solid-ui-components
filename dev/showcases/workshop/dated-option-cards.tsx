// Dated option cards — a bench of Adlai's paper sketch (2026-12-23).
//
//   ┌───────────────────────────────┐  ┌───────────────────────────────┐
//   │ Name                       🗑 │  │ Name                          │
//   │ Date 1                        │  │ Date                          │
//   │   Value 1             [↗ | 🗑]│  │   Value               [↗ | 🗑]│
//   │   Value 2             [↗ | 🗑]│  └───────────────────────────────┘
//   │ Date 2                        │
//   │   Value 1             [↗ | 🗑]│
//   └───────────────────────────────┘
//
// A card with one option has no "Delete all". The data decides that, not a prop.
import { type Component, For, Show, createSignal } from "solid-js";
import { createDivider } from "../../../src/components/Divider";
import {
  Column,
  GrowBox,
  NarrowStack,
  SpreadRow,
  TightClusterRow,
  TightStack,
  TopSpreadRow,
  createBox,
  createGrid,
} from "../../../src/components/Layout";
import { CardSurface, FlushCardSurface } from "../../../src/components/Surface";
import {
  MutedBody,
  SectionTitle,
  TextLabel,
  TextSublabel,
  WrapSublabel,
} from "../../../src/components/Text";
import {
  RowDeleteButton,
  TooltipIconButton,
} from "../../../src/components/TooltipIconButton";

export const meta = { label: "Dated option cards" };

type NonEmpty<T> = readonly [T, ...T[]];
type Day = `${number}-${number}-${number}`;

interface DatedOption {
  readonly id: string;
  /** What it sets: "$150,000 a year". */
  readonly value: string;
}
/** A day, and what can start on it. There is always something. */
interface OptionDay {
  readonly day: Day;
  readonly options: NonEmpty<DatedOption>;
}
/** One thing that has options, such as a person. It always has one. */
interface OptionSubject {
  readonly id: string;
  readonly name: string;
  readonly days: NonEmpty<OptionDay>;
}

const hasOneOption = ({ days }: OptionSubject): boolean =>
  days.length === 1 && days[0].options.length === 1;

const SUBJECTS: readonly OptionSubject[] = [
  {
    id: "alex",
    name: "Alex Reed",
    days: [
      {
        day: "2027-01-01",
        options: [
          { id: "alex-150", value: "$150,000 a year" },
          { id: "alex-160", value: "$160,000 a year" },
        ],
      },
      { day: "2027-04-01", options: [{ id: "alex-165", value: "$165,000 a year" }] },
    ],
  },
  {
    id: "sam",
    name: "Sam Field",
    days: [{ day: "2027-02-15", options: [{ id: "sam-90", value: "$90,000 a year" }] }],
  },
  {
    id: "long",
    name: "Weekend delivery van with a refrigerated trailer",
    days: [
      { day: "2027-03-01", options: [{ id: "van-rent", value: "Rent it for $1,200 a month" }] },
      { day: "2027-06-01", options: [{ id: "van-buy", value: "Buy it for $38,000" }] },
    ],
  },
  {
    id: "seats",
    name: "Seat price",
    days: [
      {
        day: "2027-01-01",
        options: [
          { id: "seat-24", value: "$24 a seat" },
          { id: "seat-26", value: "$26 a seat" },
          { id: "seat-29", value: "$29 a seat" },
        ],
      },
      { day: "2027-04-01", options: [{ id: "seat-27", value: "$27 a seat" }] },
      {
        day: "2027-07-01",
        options: [
          { id: "seat-30", value: "$30 a seat" },
          { id: "seat-32", value: "$32 a seat" },
        ],
      },
      { day: "2027-10-01", options: [{ id: "seat-34", value: "$34 a seat" }] },
    ],
  },
];

/** The columns of the option cards today (ChoiceStacks). */
const OptionColumns = createGrid({
  columns: "repeat(auto-fill, minmax(min(100%, 236px), 1fr))",
  gap: "sm",
});
/** VerticalDivider gets a margin from the theme, which pushes the halves apart. */
const SegmentLine = createDivider({
  orientation: "vertical",
  style: { margin: "0" },
});
const IndentBox = createBox({ style: { "padding-left": "12px" } });

type Log = (line: string) => void;

const EditOrDelete: Component<{ what: string; log: Log }> = (props) => (
  <FlushCardSurface>
    <TightClusterRow>
      <TooltipIconButton
        icon="arrow-up-right"
        label={`Edit ${props.what}`}
        onClick={() => props.log(`Edit ${props.what}`)}
      />
      <SegmentLine />
      <RowDeleteButton
        label={`Delete ${props.what}`}
        onClick={() => props.log(`Delete ${props.what}`)}
      />
    </TightClusterRow>
  </FlushCardSurface>
);

const DayOptions: Component<{ day: OptionDay; log: Log }> = (props) => (
  <TightStack>
    <TextSublabel>{props.day.day}</TextSublabel>
    <IndentBox>
      <TightStack>
        <For each={props.day.options}>
          {(option) => (
            <SpreadRow class="sui-delete-row">
              <GrowBox>
                <WrapSublabel>{option.value}</WrapSublabel>
              </GrowBox>
              <EditOrDelete
                what={`${option.value} from ${props.day.day}`}
                log={props.log}
              />
            </SpreadRow>
          )}
        </For>
      </TightStack>
    </IndentBox>
  </TightStack>
);

const SubjectCard: Component<{ subject: OptionSubject; log: Log }> = (props) => (
  <CardSurface>
    <NarrowStack>
      <TopSpreadRow class="sui-delete-row">
        <GrowBox>
          <TextLabel>{props.subject.name}</TextLabel>
        </GrowBox>
        <Show when={!hasOneOption(props.subject)}>
          <RowDeleteButton
            label={`Delete all options of ${props.subject.name}`}
            onClick={() => props.log(`Delete all options of ${props.subject.name}`)}
          />
        </Show>
      </TopSpreadRow>
      <For each={props.subject.days}>
        {(day) => <DayOptions day={day} log={props.log} />}
      </For>
    </NarrowStack>
  </CardSurface>
);

const DatedOptionCardsBench: Component = () => {
  const [log, setLog] = createSignal<readonly string[]>([]);
  const add: Log = (line) => setLog((lines) => [line, ...lines].slice(0, 5));
  return (
    <div class="component-section component-section--full">
      <NarrowStack>
        <SectionTitle>Dated option cards</SectionTitle>
        <MutedBody>
          The paper sketch, from the SUI parts of today. The buttons only write
          to the log under the cards.
        </MutedBody>
        <div data-bench-cards>
          <OptionColumns>
            <For each={SUBJECTS}>
              {(subject) => (
                // A box for each cell, so a card keeps its own height.
                <Column>
                  <SubjectCard subject={subject} log={add} />
                </Column>
              )}
            </For>
          </OptionColumns>
        </div>
        <TextSublabel>Log</TextSublabel>
        <For each={log()} fallback={<MutedBody>Nothing pressed yet.</MutedBody>}>
          {(line) => <MutedBody>{line}</MutedBody>}
        </For>
      </NarrowStack>
    </div>
  );
};

export default DatedOptionCardsBench;
