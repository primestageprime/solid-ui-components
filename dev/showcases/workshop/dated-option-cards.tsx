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
// A press on a value's line puts it in the scenario, and a second press takes it
// out. A value that is in has a tint and a check mark. Two values of one thing on
// one day exclude each other, so the second one asks which to keep.
import { type Component, For, Show, createSignal } from "solid-js";
import { CardSelectButton } from "../../../src/components/Button";
import { createDivider } from "../../../src/components/Divider";
import { FormDialog } from "../../../src/components/FormDialog";
import { Icon } from "../../../src/components/Icon";
import {
  Column,
  GrowBox,
  HiddenSlotBox,
  NarrowStack,
  ShownSlotBox,
  TightClusterRow,
  TightStack,
  TopSpreadRow,
  createGrid,
} from "../../../src/components/Layout";
import {
  CardSurface,
  FlushCardSurface,
  createSurface,
} from "../../../src/components/Surface";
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

const nonEmpty = <T,>(items: readonly T[]): NonEmpty<T> | undefined =>
  items.length > 0 ? (items as NonEmpty<T>) : undefined;

/** Without one option. A day or a thing that has no option left goes too. */
const without = (
  subjects: readonly OptionSubject[],
  id: string,
): readonly OptionSubject[] =>
  subjects.flatMap((subject) => {
    const days = nonEmpty(
      subject.days.flatMap((day) => {
        const options = nonEmpty(day.options.filter((o) => o.id !== id));
        return options ? [{ ...day, options }] : [];
      }),
    );
    return days ? [{ ...subject, days }] : [];
  });

const idsOf = (subject: OptionSubject): readonly string[] =>
  subject.days.flatMap((day) => day.options.map((o) => o.id));

const hasOneOption = ({ days }: OptionSubject): boolean =>
  days.length === 1 && days[0].options.length === 1;

const SCENARIO = "Growth plan";
const FIRST_IN = ["alex-150", "alex-165", "van-rent", "seat-26", "seat-27"];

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
/** The line of a value: clear, or in the theme's selected tint when `active`. */
const ValueLine = createSurface({
  padding: "none",
  radius: "sm",
  bg: "transparent",
  borderColor: "transparent",
  direction: "row",
  align: "center",
  gap: "xs",
  style: { position: "relative", "padding-left": "2px" },
});

interface Actions {
  readonly isIn: (id: string) => boolean;
  readonly press: (option: DatedOption, day: OptionDay, subject: OptionSubject) => void;
  readonly edit: (what: string) => void;
  readonly remove: (option: DatedOption, what: string) => void;
  readonly removeAll: (subject: OptionSubject) => void;
}

const EditOrDelete: Component<{
  what: string;
  onEdit: () => void;
  onDelete: () => void;
}> = (props) => (
  // It takes the pointer, so a press on its line doesn't reach the toggle.
  <FlushCardSurface data-takes-pointer>
    <TightClusterRow>
      <TooltipIconButton
        icon="arrow-up-right"
        label={`Edit ${props.what}`}
        onClick={props.onEdit}
      />
      <SegmentLine />
      <RowDeleteButton label={`Delete ${props.what}`} onClick={props.onDelete} />
    </TightClusterRow>
  </FlushCardSurface>
);

/** The room of the check mark is there also when the value is out. */
const InMark: Component<{ shown: boolean }> = (props) => (
  <Show
    when={props.shown}
    fallback={
      <HiddenSlotBox>
        <Icon name="check" size="sm" />
      </HiddenSlotBox>
    }
  >
    <ShownSlotBox>
      <Icon name="check" size="sm" />
    </ShownSlotBox>
  </Show>
);

const ValueToggle: Component<{
  option: DatedOption;
  day: OptionDay;
  subject: OptionSubject;
  actions: Actions;
}> = (props) => {
  const what = () => `${props.option.value} from ${props.day.day}`;
  const isIn = () => props.actions.isIn(props.option.id);
  return (
    <ValueLine class="sui-delete-row" data-pass-through active={isIn()}>
      <CardSelectButton
        aria-pressed={isIn()}
        aria-label={`${what()}, in ${SCENARIO}`}
        onClick={() => props.actions.press(props.option, props.day, props.subject)}
      />
      <InMark shown={isIn()} />
      <GrowBox>
        <WrapSublabel>{props.option.value}</WrapSublabel>
      </GrowBox>
      <EditOrDelete
        what={what()}
        onEdit={() => props.actions.edit(what())}
        onDelete={() => props.actions.remove(props.option, what())}
      />
    </ValueLine>
  );
};

const SubjectCard: Component<{ subject: OptionSubject; actions: Actions }> = (
  props,
) => (
  <CardSurface>
    <NarrowStack>
      <TopSpreadRow class="sui-delete-row">
        <GrowBox>
          <TextLabel>{props.subject.name}</TextLabel>
        </GrowBox>
        <Show when={!hasOneOption(props.subject)}>
          <RowDeleteButton
            label={`Delete all options of ${props.subject.name}`}
            onClick={() => props.actions.removeAll(props.subject)}
          />
        </Show>
      </TopSpreadRow>
      <For each={props.subject.days}>
        {(day) => (
          <TightStack>
            <TextSublabel>{day.day}</TextSublabel>
            <For each={day.options}>
              {(option) => (
                <ValueToggle
                  option={option}
                  day={day}
                  subject={props.subject}
                  actions={props.actions}
                />
              )}
            </For>
          </TightStack>
        )}
      </For>
    </NarrowStack>
  </CardSurface>
);

/** The value that is in, and the one that was pressed. Only one can stay. */
interface Clash {
  readonly inNow: DatedOption;
  readonly pressed: DatedOption;
  readonly about: string;
}

const KeepOne: Component<{
  clash: Clash;
  onClose: () => void;
  onSwap: () => void;
}> = (props) => (
  <FormDialog
    open
    title="Pick one to keep"
    subtitle={`Only one of these can be in ${SCENARIO}. Pick the one to keep.`}
    fields={{
      keep: {
        kind: "choice",
        label: props.clash.about,
        options: [props.clash.inNow, props.clash.pressed].map((o) => ({
          id: o.id,
          label: o.value,
        })),
        start: props.clash.pressed.id,
      },
    }}
    check={({ keep }) =>
      keep === props.clash.inNow.id
        ? `${props.clash.inNow.value} is in already.`
        : undefined
    }
    action="Swap"
    onClose={props.onClose}
    onSubmit={async () => {
      props.onSwap();
      return { kind: "done" };
    }}
  />
);

const DatedOptionCardsBench: Component = () => {
  const [subjects, setSubjects] = createSignal(SUBJECTS);
  const [members, setMembers] = createSignal<ReadonlySet<string>>(new Set(FIRST_IN));
  const [clash, setClash] = createSignal<Clash>();
  const [log, setLog] = createSignal<readonly string[]>([]);
  const say = (line: string) => setLog((lines) => [line, ...lines].slice(0, 5));
  const put = (id: string) => setMembers((ids) => new Set([...ids, id]));
  const takeOut = (gone: readonly string[]) =>
    setMembers((ids) => new Set([...ids].filter((id) => !gone.includes(id))));

  const actions: Actions = {
    isIn: (id) => members().has(id),
    press: (option, day, subject) => {
      if (members().has(option.id)) {
        takeOut([option.id]);
        return say(`Took ${option.value} out of ${SCENARIO}`);
      }
      const inNow = day.options.find((o) => members().has(o.id));
      if (inNow)
        return setClash({
          inNow,
          pressed: option,
          about: `${subject.name}, ${day.day}`,
        });
      put(option.id);
      say(`Put ${option.value} in ${SCENARIO}`);
    },
    edit: (what) => say(`Edit ${what}`),
    remove: (option, what) => {
      setSubjects((all) => without(all, option.id));
      takeOut([option.id]);
      say(`Delete ${what}`);
    },
    removeAll: (subject) => {
      setSubjects((all) => all.filter((s) => s.id !== subject.id));
      takeOut(idsOf(subject));
      say(`Delete all options of ${subject.name}`);
    },
  };
  const swap = ({ inNow, pressed }: Clash) => {
    takeOut([inNow.id]);
    put(pressed.id);
    setClash(undefined);
    say(`Swapped ${inNow.value} for ${pressed.value} in ${SCENARIO}`);
  };

  return (
    <div class="component-section component-section--full">
      <NarrowStack>
        <SectionTitle>Dated option cards</SectionTitle>
        <MutedBody>
          Press a value to put it in the scenario, and again to take it out.
          Reload the page to get deleted options back.
        </MutedBody>
        <TextLabel>{`Editing scenario: ${SCENARIO} · ${members().size} in`}</TextLabel>
        <div data-bench-cards>
          <OptionColumns>
            <For each={subjects()}>
              {(subject) => (
                // A box for each cell, so a card keeps its own height.
                <Column>
                  <SubjectCard subject={subject} actions={actions} />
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
      <Show when={clash()} keyed>
        {(open) => (
          <KeepOne
            clash={open}
            onClose={() => setClash(undefined)}
            onSwap={() => swap(open)}
          />
        )}
      </Show>
    </div>
  );
};

export default DatedOptionCardsBench;
