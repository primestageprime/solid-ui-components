// DatedChoiceCards showcase — a live panel that works as a page would, then a
// long card, and the lines without a figure and with one on its way.
import { type Component, type JSX, createSignal } from "solid-js";
import { type AssemblyRow, AssemblyTree } from "../../src/components/AssemblyTree";
import {
  type ChoiceTarget,
  type DatedChoice,
  type DatedChoiceCard,
  DatedChoiceCards,
} from "../../src/components/DatedChoiceCards";
import { ClusterRow } from "../../src/components/Layout";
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

/** What this page does on a press: out if it is in, or in without what it
 *  excludes. Another page can ask which one to keep. */
const pressed = (ids: Ids, id: string, cards: readonly DatedChoiceCard[]): Ids => {
  if (ids.has(id)) return new Set([...ids].filter((x) => x !== id));
  const all = allOf(cards);
  const isOut = (x: string) =>
    all.some((c) => (c.id === id && c.excludes.includes(x)) || (c.id === x && c.excludes.includes(id)));
  return new Set([...[...ids].filter((x) => !isOut(x)), id]);
};

const LIMITS = ["2", "4", "8", "All"].map((value) => ({ value, label: value }));

const Panel: Component<{
  name: string;
  cards: readonly DatedChoiceCard[];
  start: readonly string[];
  limit: string;
  draw?: (cards: readonly DatedChoiceCard[]) => readonly DatedChoiceCard[];
}> = (props) => {
  const drag = createDragTransfer<string>();
  const [cards, setCards] = createSignal(props.cards);
  const [plans, setPlans] = createSignal<Record<PlanId, Ids>>({ growth: new Set(props.start), lean: new Set() });
  const [open, setOpen] = createSignal<PlanId | "none">("growth");
  const [limit, setLimit] = createSignal(props.limit);
  const [filter, setFilter] = createSignal("all");
  const [last, setLast] = createSignal("nothing yet");
  const put = (plan: PlanId, id: string) =>
    setPlans((all) => ({ ...all, [plan]: pressed(all[plan], id, cards()) }));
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
  const priced = () => new Set(allOf(cards()).filter((c) => c.name.startsWith("$")).map((c) => c.id));
  const rows = (): readonly AssemblyRow[] =>
    PLANS.map((plan) => ({
      ...plan,
      selected: open() === plan.id,
      note: `${plans()[plan.id].size} in`,
      onPress: () => setOpen(plan.id),
      actions: {},
      drop: drag.target({
        takes: (id) => !plans()[plan.id].has(id),
        onDrop: (id) => put(plan.id, id),
      }),
    }));
  return (
    <div class="dated-choice-cards-demo">
      <ClusterRow>
        <SmallSegmentedControl
          aria-label={`Open plan, ${props.name}`}
          options={[...PLANS.map((p) => ({ value: p.id, label: p.name })), { value: "none", label: "None open" }]}
          value={open()}
          onValueChange={(id) => setOpen(PLANS.find((p) => p.id === id)?.id ?? "none")}
        />
        <TextSublabel>Per card</TextSublabel>
        <SmallSegmentedControl aria-label={`Per card, ${props.name}`} options={LIMITS} value={limit()} onValueChange={setLimit} />
        <SmallSegmentedControl
          aria-label={`Filter, ${props.name}`}
          options={[{ value: "all", label: "No filter" }, { value: "price", label: "Only pay and prices" }]}
          value={filter()}
          onValueChange={setFilter}
        />
      </ClusterRow>
      <AssemblyTree label="Plans (drop a choice here)" rows={rows()} expanded={new Set()} onToggle={() => {}} />
      <DatedChoiceCards
        cards={withDrag((props.draw ?? ((same) => same))(cards()), (c) => drag.source(c.id, c.name))}
        target={target()}
        only={filter() === "price" ? priced() : undefined}
        perCard={limit() === "All" ? undefined : Number(limit())}
        onPress={(id) => {
          const plan = open();
          if (plan !== "none") put(plan, id);
        }}
        onEdit={(id) => setLast(`edit ${id}`)}
        onDelete={(id) => forget((choice) => choice.id === id)}
        onDeleteAll={(id) => forget((_, card) => card.id === id)}
      />
      <TextSublabel>{`Last edit: ${last()}`}</TextSublabel>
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
        about="Press a choice to put it in the open plan, or drag it onto a plan. A circle excludes another choice. The van excludes the courier and the truck, which go together. Working from home excludes a desk on another card."
      >
        <Panel name="main" cards={CARDS} start={["alex-150", "courier", "rental", "alex-desk"]} limit="All" />
      </Group>
      <Group title="No figure for a choice" about="The same cards without an effect.">
        <Panel name="no figure" cards={CARDS} start={["alex-160", "van"]} limit="All" draw={withoutEffect} />
      </Group>
      <Group title="Figures on their way" about="A figure takes the room that was kept for it, so nothing moves.">
        <SmallSegmentedControl
          aria-label="Figures"
          options={[{ value: "waiting", label: "Working out" }, { value: "here", label: "Arrived" }]}
          value={arrived()}
          onValueChange={setArrived}
        />
        <Panel
          name="figures"
          cards={CARDS}
          start={["alex-four"]}
          limit="All"
          draw={(cards) => (arrived() === "here" ? cards : workingOut(cards))}
        />
      </Group>
      <Group
        title="A long card"
        about="24 choices. It shows the first ones and each one that is in, then how many more there are."
      >
        <Panel name="long" cards={LONG} start={["price-0-2", "price-2-3", "extra-3-1"]} limit="4" />
      </Group>
    </div>
  );
};
