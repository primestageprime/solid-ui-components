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
// SUI's DatedChoiceCards draws the cards. This page holds the rest: which scenario
// is open, which options replace each other, and the question of which to keep.
import { type Component, For, Show, createMemo, createSignal } from "solid-js";
import { FormDialog } from "../../../src/components/FormDialog";
import type { StackCardSize } from "../../../src/components/ChoiceStacks";
import {
  type ChoiceTarget,
  DatedChoiceCards,
} from "../../../src/components/DatedChoiceCards";
import { ClusterRow, NarrowStack } from "../../../src/components/Layout";
import { SmallSegmentedControl } from "../../../src/components/SegmentedControl";
import {
  MutedBody,
  SectionTitle,
  TextSublabel,
} from "../../../src/components/Text";
import {
  type DatedOption,
  NONE_OPEN,
  type Open,
  SCENARIOS,
  SUBJECTS,
  type Scenario,
  cardOf,
  clashWith,
  headingOf,
  idsOf,
  placeOf,
  without,
} from "./dated-option-cards.model";

export const meta = { label: "Dated option cards" };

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
  const [size, setSize] = createSignal<StackCardSize>(4);
  const [words, setWords] = createSignal("");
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

  const press = (id: string) => {
    const into = scenario();
    const place = placeOf(subjects(), id);
    if (!into || !place) return;
    const { option, at, subject } = place;
    const isInto = (s: Scenario) => s.id === into.id;
    if (into.members.has(id)) {
      changeMembers(isInto, (ids) => ids.filter((each) => each !== id));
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
    changeMembers(isInto, (ids) => [...ids, id]);
    say(`Put ${option.value} in ${into.name}`);
  };
  const removeAll = (id: string) => {
    const subject = subjects().find((s) => s.id === id);
    if (!subject) return;
    setSubjects((all) => all.filter((s) => s.id !== id));
    forget(idsOf(subject));
    say(`Delete all options of ${subject.name}`);
  };
  const nameOf = (id: string) => placeOf(subjects(), id)?.option.value ?? id;
  const target = (): ChoiceTarget => {
    const now = scenario();
    return now
      ? { kind: "open", chosen: now.members }
      : { kind: "closed", hint: "Open a scenario to add this" };
  };
  const only = createMemo(() => {
    const text = words().trim().toLowerCase();
    if (text === "") return undefined;
    return new Set(
      subjects().flatMap((subject) =>
        idsOf(subject).filter((id) =>
          `${subject.name} ${nameOf(id)}`.toLowerCase().includes(text),
        ),
      ),
    );
  });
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
              setOpen(
                id === NONE_OPEN ? { kind: "none" } : { kind: "open", id },
              )
            }
          />
        </ClusterRow>
        <div data-bench-cards>
          <DatedChoiceCards
            label="Options"
            hint={
              scenario()
                ? "Press an option to put it in"
                : "Open a scenario to add options to it"
            }
            filter={{
              label: "Filter options",
              placeholder: "Filter",
              words: words(),
              kinds: [],
              onWords: setWords,
              onPick: () => {},
            }}
            sort={{
              options: [{ id: "given", label: "As planned" }],
              picked: "given",
              onPick: () => {},
            }}
            cardSize={size()}
            onCardSize={setSize}
            empty={{
              message: "No option matches the filter.",
              action: { label: "Show all", onClick: () => setWords("") },
            }}
            topKey={words()}
            cards={subjects().map(cardOf)}
            target={target()}
            only={only()}
            onPress={press}
            onEdit={(id) => say(`Edit ${nameOf(id)}`)}
            onDelete={(id) => {
              say(`Delete ${nameOf(id)}`);
              setSubjects((all) => without(all, id));
              forget([id]);
            }}
            onDeleteAll={removeAll}
          />
        </div>
        <TextSublabel>
          Log. Reload the page to get deleted options back.
        </TextSublabel>
        <For
          each={log()}
          fallback={<MutedBody>Nothing pressed yet.</MutedBody>}
        >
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
