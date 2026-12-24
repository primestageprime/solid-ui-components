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
// out. A value that is in has a tint and a check mark. Two values that set
// one control from one start clash, so the second one asks which to keep. The scenario
// is the one that is open. With none open, no value can be pressed, and says why.
import { type Component, For, Show, createMemo, createSignal } from "solid-js";
import { CardSelectButton, createButton } from "../../../src/components/Button";
import { createDivider } from "../../../src/components/Divider";
import { FormDialog } from "../../../src/components/FormDialog";
import { Icon } from "../../../src/components/Icon";
import {
  ClusterRow,
  Column,
  GrowBox,
  NarrowStack,
  TightClusterRow,
  TightStack,
  TopSpreadRow,
  createBox,
  createGrid,
  createRow,
} from "../../../src/components/Layout";
import { SmallSegmentedControl } from "../../../src/components/SegmentedControl";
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
  createText,
} from "../../../src/components/Text";
import { Tooltip } from "../../../src/components/Tooltip";
import {
  RowDeleteButton,
  TooltipIconButton,
} from "../../../src/components/TooltipIconButton";
import {
  NONE_OPEN,
  SCENARIOS,
  SUBJECTS,
  type DatedOption,
  type OptionStart,
  type OptionSubject,
  type Scenario,
  type Open,
  clashWith,
  hasOneOption,
  headingOf,
  idsOf,
  whatOf,
  without,
} from "./dated-option-cards.model";

export const meta = { label: "Dated option cards" };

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
/** The line of a value's text, and of the check mark beside it. */
const LINE = "20px";
/** A value: the prominent text of the card, under the quiet heading of its day. */
const ValueText = createText({
  variant: "body",
  color: "var(--sui-text-primary)",
  style: {
    "line-height": LINE,
    "white-space": "normal",
    "overflow-wrap": "anywhere",
  },
});
/** The check mark and the value start on one line, also when the value wraps. */
const MarkedValueRow = createRow({
  align: "start",
  gap: "xs",
  style: { flex: "1", "min-width": "0" },
});
const MARK_SLOT = {
  display: "flex",
  "align-items": "center",
  height: LINE,
  flex: "none",
} as const;
const ShownMarkSlot = createBox({ style: MARK_SLOT });
const HiddenMarkSlot = createBox({
  style: { ...MARK_SLOT, visibility: "hidden" },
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
  // It reaches past the day on each side, so the padding takes no text width.
  style: {
    position: "relative",
    padding: "var(--sui-space-1-5) var(--sui-space-2)",
    margin: "0 calc(-1 * var(--sui-space-1-5))",
  },
});

/** The cover of a value that can't be pressed now. It takes the pointer and the
 *  keyboard, so its hint can be read, and it doesn't light up. */
const ClosedCover = createButton({
  variant: "ghost",
  size: "sm",
  class: "sui-btn--cover",
  style: {
    position: "absolute",
    inset: "0",
    "z-index": "-1",
    padding: "0",
    "border-width": "0",
    "border-radius": "inherit",
    "min-width": "0",
    background: "transparent",
    cursor: "default",
  },
});

interface Actions {
  /** The open scenario, or undefined with none open. */
  readonly open: () => Scenario | undefined;
  readonly press: (option: DatedOption, at: OptionStart, subject: OptionSubject) => void;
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
      <HiddenMarkSlot>
        <Icon name="check" size="sm" />
      </HiddenMarkSlot>
    }
  >
    <ShownMarkSlot>
      <Icon name="check" size="sm" />
    </ShownMarkSlot>
  </Show>
);

const ValueLineOf: Component<{
  option: DatedOption;
  at: OptionStart;
  subject: OptionSubject;
  actions: Actions;
}> = (props) => {
  const what = () => whatOf(props.option, props.at);
  const isIn = () => props.actions.open()?.members.has(props.option.id) ?? false;
  return (
    <ValueLine class="sui-delete-row" data-pass-through active={isIn()}>
      <Show
        when={props.actions.open()}
        fallback={
          <Tooltip
            content="Open a scenario to add this"
            triggerAs={(trigger: object) => (
              <ClosedCover {...trigger} aria-disabled="true" aria-label={what()} />
            )}
          >
            {null}
          </Tooltip>
        }
      >
        {(scenario) => (
          <CardSelectButton
            aria-pressed={isIn()}
            aria-label={`${what()}, in ${scenario().name}`}
            onClick={() => props.actions.press(props.option, props.at, props.subject)}
          />
        )}
      </Show>
      <MarkedValueRow>
        <InMark shown={isIn()} />
        <GrowBox>
          <ValueText>{props.option.value}</ValueText>
        </GrowBox>
      </MarkedValueRow>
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
      <For each={props.subject.starts}>
        {(at) => (
          <TightStack>
            <TextSublabel>{headingOf(at.start)}</TextSublabel>
            <For each={at.options}>
              {(option) => (
                <ValueLineOf
                  option={option}
                  at={at}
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
  readonly into: Scenario;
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
    subtitle={`Only one of these can be in ${props.clash.into.name}. Pick the one to keep.`}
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
  const [scenarios, setScenarios] = createSignal(SCENARIOS);
  const [open, setOpen] = createSignal<Open>({ kind: "open", id: "growth" });
  const [clash, setClash] = createSignal<Clash>();
  const [log, setLog] = createSignal<readonly string[]>([]);
  const say = (line: string) => setLog((lines) => [line, ...lines].slice(0, 5));

  const scenario = createMemo((): Scenario | undefined => {
    const now = open();
    return now.kind === "open"
      ? scenarios().find((s) => s.id === now.id)
      : undefined;
  });
  const changeMembers = (
    which: (s: Scenario) => boolean,
    change: (ids: readonly string[]) => readonly string[],
  ) =>
    setScenarios((all) =>
      all.map((s) =>
        which(s) ? { ...s, members: new Set(change([...s.members])) } : s,
      ),
    );
  /** A deleted option leaves every scenario, not only the open one. */
  const forget = (gone: readonly string[]) =>
    changeMembers(
      () => true,
      (ids) => ids.filter((id) => !gone.includes(id)),
    );

  const actions: Actions = {
    open: scenario,
    press: (option, at, subject) => {
      const into = scenario();
      if (!into) return;
      const isInto = (s: Scenario) => s.id === into.id;
      if (into.members.has(option.id)) {
        changeMembers(isInto, (ids) => ids.filter((id) => id !== option.id));
        return say(`Took ${option.value} out of ${into.name}`);
      }
      const inNow = clashWith(option, at, into.members);
      if (inNow)
        return setClash({
          into,
          inNow,
          pressed: option,
          about: `${subject.name}, ${option.control}: ${headingOf(at.start)}`,
        });
      changeMembers(isInto, (ids) => [...ids, option.id]);
      say(`Put ${option.value} in ${into.name}`);
    },
    edit: (what) => say(`Edit ${what}`),
    remove: (option, what) => {
      setSubjects((all) => without(all, option.id));
      forget([option.id]);
      say(`Delete ${what}`);
    },
    removeAll: (subject) => {
      setSubjects((all) => all.filter((s) => s.id !== subject.id));
      forget(idsOf(subject));
      say(`Delete all options of ${subject.name}`);
    },
  };
  const swap = ({ into, inNow, pressed }: Clash) => {
    changeMembers(
      (s) => s.id === into.id,
      (ids) => ids.map((id) => (id === inNow.id ? pressed.id : id)),
    );
    setClash(undefined);
    say(`Swapped ${inNow.value} for ${pressed.value} in ${into.name}`);
  };

  return (
    <div class="component-section component-section--full">
      <NarrowStack>
        <SectionTitle>Dated option cards</SectionTitle>
        <ClusterRow>
          <TextSublabel>Open scenario (stands in for the tree)</TextSublabel>
          <SmallSegmentedControl
            aria-label="Open scenario"
            options={[
              ...SCENARIOS.map((s) => ({ value: s.id, label: s.name })),
              { value: NONE_OPEN, label: "None open" },
            ]}
            value={scenario()?.id ?? NONE_OPEN}
            onValueChange={(id) =>
              setOpen(id === NONE_OPEN ? { kind: "none" } : { kind: "open", id })
            }
          />
        </ClusterRow>
        <MutedBody>
          {scenario()
            ? "Press a value to put it in, and again to take it out."
            : "Open a scenario to add options to it."}
        </MutedBody>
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
        <TextSublabel>Log. Reload the page to get deleted options back.</TextSublabel>
        <For each={log()} fallback={<MutedBody>Nothing pressed yet.</MutedBody>}>
          {(line) => <MutedBody>{line}</MutedBody>}
        </For>
      </NarrowStack>
      <Show when={clash()} keyed>
        {(asked) => (
          <KeepOne
            clash={asked}
            onClose={() => setClash(undefined)}
            onSwap={() => swap(asked)}
          />
        )}
      </Show>
    </div>
  );
};

export default DatedOptionCardsBench;
