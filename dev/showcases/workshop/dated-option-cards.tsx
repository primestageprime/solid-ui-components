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
import { Dynamic } from "solid-js/web";
import { FormDialog } from "../../../src/components/FormDialog";
import {
  ClusterRow,
  Column,
  GrowBox,
  NarrowStack,
  TightStack,
  TopSpreadRow,
  createGrid,
} from "../../../src/components/Layout";
import { SmallSegmentedControl } from "../../../src/components/SegmentedControl";
import { CardSurface } from "../../../src/components/Surface";
import {
  MutedBody,
  SectionTitle,
  TextLabel,
  TextSublabel,
} from "../../../src/components/Text";
import { RowDeleteButton } from "../../../src/components/TooltipIconButton";
import {
  type Actions,
  type Aim,
  type Look,
  ValueLineOf,
} from "./dated-option-cards-kit/ValueLineOf";
import {
  NONE_OPEN,
  SCENARIOS,
  SUBJECTS,
  type DatedOption,
  type OptionSubject,
  type Scenario,
  type Open,
  clashWith,
  controlsOf,
  hasOneOption,
  headingOf,
  idsOf,
  without,
} from "./dated-option-cards.model";

export const meta = { label: "Dated option cards" };

/** The columns of the option cards today (ChoiceStacks). */
const OptionColumns = createGrid({
  columns: "repeat(auto-fill, minmax(min(100%, 236px), 1fr))",
  gap: "sm",
});
const LOOKS: readonly { value: Look; label: string }[] = [
  { value: "now", label: "Now" },
  { value: "shapes", label: "Circles and squares" },
  { value: "hover", label: "On hover" },
];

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
            {/* With shapes, the controls are a step further apart than their values. */}
            <Dynamic
              component={props.actions.look() === "shapes" ? NarrowStack : TightStack}
            >
              <For each={controlsOf(at)}>
                {(options) => (
                  <TightStack>
                    <For each={options}>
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
            </Dynamic>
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
  const [look, setLook] = createSignal<Look>("shapes");
  const [aim, setAim] = createSignal<Aim>();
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
    look,
    aim: setAim,
    fadingId: () => {
      const now = aim();
      const isStillOut = now && !scenario()?.members.has(now.id);
      return look() === "hover" && isStillOut ? now.replaces : undefined;
    },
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
        <ClusterRow>
          <TextSublabel>Show which values replace each other</TextSublabel>
          <SmallSegmentedControl
            aria-label="Show which values replace each other"
            options={[...LOOKS]}
            value={look()}
            onValueChange={(value) => {
              const picked = LOOKS.find((l) => l.value === value);
              if (picked) setLook(picked.value);
            }}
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
