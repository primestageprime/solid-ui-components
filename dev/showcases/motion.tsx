// motion — the animation algebra. Every verb and pattern, in every theme, on
// three layouts. The verbs measure the page, so no layout needs its own settings.
import { type Component, createSignal, For, onCleanup } from "solid-js";
import { SmallOutlinedButton } from "../../src/components/Button";
import { ChipChoice } from "../../src/components/ChipChoice";
import { ClusterRow, NarrowStack } from "../../src/components/Layout";
import { SegmentedControl } from "../../src/components/SegmentedControl";
import { CompactSurface } from "../../src/components/Surface";
import { SectionTitle, TextBody, TextLabel } from "../../src/components/Text";
import { filter } from "../../src/fn";
import * as motion from "../../src/motion";

type Layout = "beside" | "below" | "inside";

const SCENARIOS = [
  { id: "beside", label: "Order and its lines, beside", title: "Order 1042", items: ["Pump", "Gasket", "Flange", "Valve"] },
  { id: "below", label: "Crew and its people, below", title: "Night crew", items: ["Ana", "Ben", "Cy", "Dee"] },
  { id: "inside", label: "Tray and its files, inside", title: "Inbox", items: ["Invoice", "Permit", "Photo", "Quote"] },
] satisfies { id: Layout; label: string; title: string; items: string[] }[];

const THEMES = [
  { value: "off", label: "Off" },
  { value: "subtle", label: "Subtle" },
  { value: "whimsical", label: "Whimsical" },
];

const WIDTHS = [
  { value: "narrow", label: "Narrow" },
  { value: "wide", label: "Wide" },
];

type Play = motion.Verb | "typeIn" | "reformat" | "derive" | "queue";

const VERBS: { id: Play; label: string }[] = [
  { id: "create", label: "Create" },
  { id: "createIncrementally", label: "Create incrementally" },
  { id: "insert", label: "Insert" },
  { id: "emerge", label: "Emerge from container" },
  { id: "siblingsArrive", label: "Siblings arrive" },
  { id: "edit", label: "Edit" },
  { id: "sort", label: "Sort" },
  { id: "remove", label: "Remove" },
  { id: "delete", label: "Delete" },
  { id: "typeIn", label: "Type in" },
  { id: "reformat", label: "Reformat" },
  { id: "derive", label: "Provenance" },
  { id: "queue", label: "Serial reveal" },
];

const CONTAINER = "motion-container";
const ITEMS = ".motion-demo__item";
const idOf = (name: string) => `motion-${name}`;

/** How long the "before" picture holds, so that the eye has it. */
const BEFORE_MS = 400;

export const MotionShowcase: Component = () => {
  const [scenarioId, setScenarioId] = createSignal<string>("beside");
  const [verb, setVerb] = createSignal<Play>("emerge");
  const [width, setWidth] = createSignal("wide");
  const [shown, setShown] = createSignal<string[]>(SCENARIOS[0].items);
  const [edited, setEdited] = createSignal(false);

  const scenario = () =>
    SCENARIOS.find((s) => s.id === scenarioId()) ?? SCENARIOS[0];

  const textOf = (name: string) => {
    if (verb() === "reformat" && !edited())
      return `um, so the ${name.toLowerCase()}, I think`;
    return edited() && name === scenario().items[1] ? `${name} ✓` : name;
  };

  /** For each verb: the page before it, and the call an app would write. */
  const script = (): Record<Play, [string[], () => Promise<unknown>]> => {
    const all = scenario().items;
    const [first, second] = all;
    const rest = filter((name: string) => name !== second, all);
    const showAll = () => setShown(all);
    const dropSecond = () => setShown(rest);
    return {
      create: [[], () => motion.create(ITEMS, showAll)],
      createIncrementally: [[], () => motion.createIncrementally(ITEMS, showAll)],
      insert: [
        rest,
        () => motion.insert(idOf(second), CONTAINER, ITEMS, showAll),
      ],
      emerge: [[], () => motion.emerge(CONTAINER, ITEMS, showAll)],
      siblingsArrive: [
        [first],
        () => motion.siblingsArrive(all.slice(1).map(idOf), showAll),
      ],
      edit: [all, () => motion.edit(idOf(second), () => setEdited(true))],
      sort: [all, () => motion.sort(ITEMS, () => setShown([...all].reverse()))],
      remove: [all, () => motion.remove(idOf(second), CONTAINER, ITEMS, dropSecond)],
      delete: [all, () => motion.delete(idOf(second), ITEMS, dropSecond)],
      typeIn: [[], () => motion.typeIn(ITEMS, showAll)],
      reformat: [all, () => motion.reformat(ITEMS, () => setEdited(true))],
      derive: [[], () => motion.derive(CONTAINER, ITEMS, showAll)],
      queue: [
        [],
        () => {
          const next = motion.queue();
          const mine = plays;
          return Promise.all(
            all.map((name) =>
              next(async () => {
                // Another verb was picked: the rest of this queue is stale.
                if (mine !== plays) return;
                await motion.derive(CONTAINER, idOf(name), () =>
                  setShown((names) => [...names, name]),
                );
              }),
            ),
          );
        },
      ],
    };
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  let plays = 0;
  onCleanup(() => clearTimeout(timer));
  const play = () => {
    clearTimeout(timer);
    plays++;
    const [before, run] = script()[verb()];
    setEdited(false);
    setShown(before);
    timer = setTimeout(() => void run(), BEFORE_MS);
  };

  const Items = () => (
    <div class="motion-demo__items">
      <For each={shown()}>
        {(name) => (
          <CompactSurface id={idOf(name)} class="motion-demo__item">
            <TextBody>{textOf(name)}</TextBody>
          </CompactSurface>
        )}
      </For>
    </div>
  );
  const inside = () => scenarioId() === "inside";

  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>motion — the animation algebra</SectionTitle>
        <NarrowStack>
          <ChipChoice
            aria-label="Scenario"
            options={SCENARIOS}
            value={scenarioId()}
            onChange={(id) => {
              setScenarioId(id);
              play();
            }}
          />
          <ChipChoice
            aria-label="Verb"
            options={VERBS}
            value={verb()}
            onChange={(id) => {
              setVerb(id as Play);
              play();
            }}
          />
          <ClusterRow>
            <SegmentedControl
              aria-label="Motion theme"
              options={THEMES}
              value={motion.motionTheme()}
              onValueChange={(value) => {
                motion.setMotionTheme(value as motion.MotionThemeName);
                play();
              }}
            />
            <SegmentedControl
              aria-label="Width"
              options={WIDTHS}
              value={width()}
              onValueChange={(value) => {
                setWidth(value);
                play();
              }}
            />
            <SmallOutlinedButton onClick={play}>Play</SmallOutlinedButton>
          </ClusterRow>
          <div
            class={`motion-demo motion-demo--${scenarioId()} motion-demo--${width()}`}
          >
            <CompactSurface id={CONTAINER} class="motion-demo__container">
              <TextLabel>{scenario().title}</TextLabel>
              {inside() && <Items />}
            </CompactSurface>
            {!inside() && <Items />}
          </div>
        </NarrowStack>
      </div>
    </div>
  );
};
