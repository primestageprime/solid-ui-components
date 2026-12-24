// DatedChoiceCards showcase — a live panel that works as a page would, then a
// long card, and the lines without a figure and with one on its way.
import { type Component, type JSX, createMemo, createSignal } from "solid-js";
import { type AssemblyRow, AssemblyTree } from "../../src/components/AssemblyTree";
import {
  type ChoiceTarget,
  type DatedChoice,
  type DatedChoiceCard,
  DatedChoiceCards,
} from "../../src/components/DatedChoiceCards";
import type { StackCardSize } from "../../src/components/ChoiceStacks";
import { SmallSegmentedControl } from "../../src/components/SegmentedControl";
import { MutedBody, SectionTitle, TextSublabel } from "../../src/components/Text";
import { createDragTransfer } from "../../src/hooks/createDragTransfer";
import { CARDS, LONG, withDrag, without, withoutEffect, workingOut } from "./dated-choice-cards-sample";

type Ids = ReadonlySet<string>;
const CLOSED: ChoiceTarget = { kind: "closed", hint: "Open a plan to add this" };
const PLANS = [
  { id: "growth", name: "Growth plan" },
  { id: "lean", name: "Lean plan" },
] as const;
type PlanId = (typeof PLANS)[number]["id"];
const allOf = (cards: readonly DatedChoiceCard[]): readonly DatedChoice[] =>
  cards.flatMap((card) => card.starts.flatMap((at) => [...at.choices]));

/** What a press does: a choice that is in goes out. Any other goes in straight
 *  away, and every choice that is in and that it excludes goes out. */
const pressed = (ids: Ids, id: string, cards: readonly DatedChoiceCard[]): { ids: Ids; log: string } => {
  const all = allOf(cards);
  const isOut = (x: string) =>
    ids.has(id)
      ? x === id
      : all.some((c) => (c.id === id && c.excludes.includes(x)) || (c.id === x && c.excludes.includes(id)));
  const out = [...ids].filter(isOut);
  const names = (of: readonly string[]) =>
    of.map((x) => all.find((c) => c.id === x)?.name ?? x).join(" and ");
  const left = [...ids].filter((x) => !isOut(x));
  if (ids.has(id)) return { ids: new Set(left), log: `took out ${names(out)}` };
  const swap = out.length > 0 ? `, took out ${names(out)}` : "";
  return { ids: new Set([...left, id]), log: `put in ${names([id])}${swap}` };
};

const SORTS = [
  { id: "given", label: "As planned" },
  { id: "name", label: "Name" },
] as const;
type SortId = (typeof SORTS)[number]["id"];
const sorted = (cards: readonly DatedChoiceCard[], by: SortId) =>
  by === "name" ? [...cards].sort((a, b) => a.name.localeCompare(b.name)) : cards;

const Panel: Component<{
  cards: readonly DatedChoiceCard[];
  start: readonly string[];
  size: StackCardSize;
  draw?: (cards: readonly DatedChoiceCard[]) => readonly DatedChoiceCard[];
}> = (props) => {
  const drag = createDragTransfer<string>();
  const [cards, setCards] = createSignal(props.cards);
  const [plans, setPlans] = createSignal<Record<PlanId, Ids>>({ growth: new Set(props.start), lean: new Set() });
  const [open, setOpen] = createSignal<PlanId | "none">("growth");
  const [size, setSize] = createSignal(props.size);
  const [sort, setSort] = createSignal<SortId>("given");
  const [words, setWords] = createSignal("");
  const [inPlans, setInPlans] = createSignal<readonly string[]>([]);
  const [last, setLast] = createSignal("nothing yet");
  const put = (plan: PlanId, id: string) => {
    const next = pressed(plans()[plan], id, cards());
    setPlans((all) => ({ ...all, [plan]: next.ids }));
    setLast(next.log);
  };
  const target = (): ChoiceTarget => {
    const now = open();
    return now === "none" ? CLOSED : { kind: "open", chosen: plans()[now] };
  };
  const forget = (isGone: (choice: DatedChoice, card: DatedChoiceCard) => boolean) => {
    const left = without(cards(), isGone);
    const ids = new Set(allOf(left).map((c) => c.id));
    const kept = (from: Ids): Ids => new Set([...from].filter((id) => ids.has(id)));
    setCards(left);
    setPlans((all) => ({ growth: kept(all.growth), lean: kept(all.lean) }));
  };
  /** The words are in the card's name or in the choice's. */
  const only = createMemo((): Ids | undefined => {
    const text = words().trim().toLowerCase();
    if (text === "" && inPlans().length === 0) return undefined;
    const isIn = (id: string) =>
      inPlans().length === 0 || PLANS.some((p) => inPlans().includes(p.id) && plans()[p.id].has(id));
    return new Set(
      cards().flatMap((card) =>
        allOf([card])
          .filter((c) => `${card.name} ${c.name}`.toLowerCase().includes(text) && isIn(c.id))
          .map((c) => c.id),
      ),
    );
  });
  const showAll = () => {
    setWords("");
    setInPlans([]);
  };
  const rows = (): readonly AssemblyRow[] =>
    PLANS.map((plan) => ({
      ...plan,
      selected: open() === plan.id,
      note: `${plans()[plan.id].size} in`,
      // A second press closes the plan, so that none is open.
      onPress: () => setOpen((now) => (now === plan.id ? "none" : plan.id)),
      actions: {},
      drop: drag.target({
        takes: (id) => !plans()[plan.id].has(id),
        onDrop: (id) => put(plan.id, id),
      }),
    }));
  return (
    <div class="dated-choice-cards-demo">
      <div class="dated-choice-cards-demo__tree">
        <AssemblyTree label="Plans" rows={rows()} expanded={new Set()} onToggle={() => {}} />
        <TextSublabel>{`Last edit: ${last()}`}</TextSublabel>
      </div>
      <div class="dated-choice-cards-demo__panel">
        <DatedChoiceCards
          label="Options"
          hint="Press an option to put it in"
          filter={{
            label: "Filter options",
            placeholder: "Filter",
            words: words(),
            kinds: [
              {
                id: "plan",
                label: "In a plan",
                several: (n) => `In ${n} plans`,
                choices: PLANS.map((p) => ({ value: p.id, label: p.name, tag: `In ${p.name}` })),
                picked: inPlans(),
              },
            ],
            onWords: setWords,
            onPick: (_, picked) => setInPlans(picked),
          }}
          sort={{ options: SORTS, picked: sort(), onPick: setSort }}
          cardSize={size()}
          onCardSize={setSize}
          empty={{ message: "No option matches the filter.", action: { label: "Show all", onClick: showAll } }}
          topKey={JSON.stringify([words(), inPlans(), sort()])}
          cards={withDrag((props.draw ?? ((same) => same))(sorted(cards(), sort())), (c) => drag.source(c.id, c.name))}
          target={target()}
          only={only()}
          onPress={(id) => {
            const plan = open();
            if (plan !== "none") put(plan, id);
          }}
          onEdit={(id) => setLast(`edit ${id}`)}
          onDelete={(id) => forget((choice) => choice.id === id)}
          onDeleteAll={(id) => forget((_, card) => card.id === id)}
        />
      </div>
    </div>
  );
};

const Group: Component<{ title: string; about: string; children: JSX.Element }> = (props) => (
  <div class="example-group">
    <SectionTitle>{props.title}</SectionTitle>
    <MutedBody>{props.about}</MutedBody>
    {props.children}
  </div>
);

export const DatedChoiceCardsShowcase: Component = () => {
  const [arrived, setArrived] = createSignal("waiting");
  return (
    <div class="component-section component-section--full">
      <Group
        title="DatedChoiceCards"
        about="Press a choice to put it in the open plan, or drag it onto a plan. Press the open plan to close it. A circle excludes another choice, and a press swaps them straight away. The van excludes the courier and the truck, which go together. Working from home excludes a desk on another card."
      >
        <Panel cards={CARDS} start={["alex-150", "alex-laptop", "courier", "rental", "alex-desk"]} size={4} />
      </Group>
      <Group title="No figure for a choice" about="The same cards without an effect.">
        <Panel cards={CARDS} start={["alex-160", "van"]} size={4} draw={withoutEffect} />
      </Group>
      <Group title="Figures on their way" about="A figure takes the room that was kept for it, so nothing moves.">
        <SmallSegmentedControl
          aria-label="Figures"
          options={[{ value: "waiting", label: "Working out" }, { value: "here", label: "Arrived" }]}
          value={arrived()}
          onValueChange={setArrived}
        />
        <Panel
          cards={CARDS}
          start={["alex-four"]}
          size={4}
          draw={(cards) => (arrived() === "here" ? cards : workingOut(cards))}
        />
      </Group>
      <Group
        title="A long card"
        about="24 choices. It shows the first ones and each one that is in, then how many more there are."
      >
        <Panel cards={LONG} start={["price-0-2", "price-2-3", "extra-3-1"]} size={2} />
      </Group>
    </div>
  );
};
