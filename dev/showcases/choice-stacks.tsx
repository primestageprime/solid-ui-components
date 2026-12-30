// ChoiceStacks showcase — the whole panel: the options beside the plans they go
// into. The filter button of a plan puts a tag in the box. A press on a plan
// puts its options first, and that order holds until another plan or another
// sort is picked.
import { attrValue } from "../../src/internal/solid-compat";
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { type AssemblyRow, AssemblyTree } from "../../src/components/AssemblyTree";
import { type ChoiceStackGroup, type StackCardSize, ChoiceStacks, type StackedChoice } from "../../src/components/ChoiceStacks";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { createDragTransfer } from "../../src/hooks/createDragTransfer";
import { type Ask, GROUPS, NOTHING_ASKED, type Option, PLANS, SORTS, type SortId, kindsOf, refine } from "./choice-stacks-rules";

const DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const effectOf = (thousands: number) => (thousands === 0 ? undefined : `${thousands > 0 ? "+" : "-"}$${Math.abs(thousands)}K/mo`);
const nameOf = (id: string) => GROUPS.flatMap((g) => g.options).find((o) => o.id === id)?.name ?? id;
const flip = (ids: ReadonlySet<string>, id: string): ReadonlySet<string> => new Set(ids.has(id) ? [...ids].filter((x) => x !== id) : [...ids, id]);

const Panel: Component<{ room?: string }> = (props) => {
  const drag = createDragTransfer<string>();
  const [cardSize, setCardSize] = createSignal<StackCardSize>(2);
  const [plans, setPlans] = createSignal(PLANS);
  const [planId, setPlanId] = createSignal("busy");
  const [lead, setLead] = createSignal<ReadonlySet<string>>(new Set(PLANS[0].options));
  const [ask, setAsk] = createSignal<Ask>(NOTHING_ASKED);
  const [sort, setSort] = createSignal<SortId>("day");
  const [expanded, setExpanded] = createSignal<ReadonlySet<string>>(new Set(["busy"]));
  const [last, setLast] = createSignal("nothing yet");
  const say = (label: string) => ({ label, onClick: () => setLast(label) });
  const optionsIn = (id: string) => plans().find((p) => p.id === id)?.options ?? [];
  const leadWith = (id: string) => setLead(new Set(optionsIn(id)));
  const put = (id: string, option: string, isIn: boolean) =>
    setPlans((all) => all.map((p) => (p.id === id ? { ...p, options: [...p.options.filter((o) => o !== option), ...(isIn ? [option] : [])] } : p)));
  const onlyPlan = (id: string) => ask().plan.length === 1 && ask().plan[0] === id;

  const choice = (o: Option): StackedChoice => {
    const isIn = optionsIn(planId()).includes(o.id);
    return {
      id: o.id,
      name: o.name,
      source: `${o.owner} · from ${DAY.format(new Date(o.day))}`,
      effect: effectOf(o.thousands),
      selected: isIn,
      put: { label: isIn ? `Take out ${o.name}` : `Put in ${o.name}`, onClick: () => put(planId(), o.id, !isIn) },
      edit: say(`Change ${o.name}`),
      remove: { ...say(`Delete ${o.name}`), deletes: true },
      open: say(`Open ${o.name}`),
      drag: drag.source(o.id, o.name),
    };
  };
  const groups = (): readonly ChoiceStackGroup[] =>
    refine(ask(), sort(), plans(), lead()).map((g) => ({
      id: g.id,
      name: g.name,
      note: g.note,
      total: GROUPS.find((all) => all.id === g.id)?.options.length ?? 0,
      choices: g.options.map(choice),
    }));
  const rows = (): readonly AssemblyRow[] =>
    plans().map((plan) => ({
      id: plan.id,
      name: plan.name,
      color: plan.color,
      selected: planId() === plan.id,
      onPress: () => {
        setPlanId(plan.id);
        leadWith(plan.id);
      },
      drop: drag.target({ takes: (id) => !plan.options.includes(id), onDrop: (id) => put(plan.id, id, true) }),
      actions: {
        only: {
          label: onlyPlan(plan.id) ? "Show every option" : `Show only the options in ${plan.name}`,
          pressed: onlyPlan(plan.id),
          onClick: () => setAsk((a) => ({ ...a, plan: onlyPlan(plan.id) ? [] : [plan.id] })),
        },
        remove: { ...say(`Delete ${plan.name}`), deletes: true },
        open: say(`Open ${plan.name}`),
      },
      parts: plan.options.map((id) => ({
        id: `${plan.id}/${id}`,
        name: nameOf(id),
        actions: { remove: { label: `Take ${nameOf(id)} out`, deletes: false, onClick: () => put(plan.id, id, false) } },
      })),
    }));

  return (
    <>
      <MutedBody>Last action: {last()}.</MutedBody>
      <div class="choice-stacks-demo" data-room={attrValue(props.room)}>
        <div class="choice-stacks-demo__tree">
          <AssemblyTree label="Plans" rows={rows()} expanded={expanded()} onToggle={(id) => setExpanded((ids) => flip(ids, id))} />
        </div>
        <div class="choice-stacks-demo__panel">
          <ChoiceStacks
            label="Options"
            hint="Press an option to put it in"
            groups={groups()}
            cardSize={cardSize()}
            onCardSize={setCardSize}
            filter={{
              label: "Filter options",
              placeholder: "Filter",
              words: ask().words,
              kinds: kindsOf(ask(), plans()),
              onWords: (words) => setAsk((a) => ({ ...a, words })),
              onPick: (kind, picked) => setAsk((a) => ({ ...a, [kind]: picked })),
            }}
            sort={{
              options: SORTS,
              picked: sort(),
              onPick: (id) => {
                setSort(id);
                leadWith(planId());
              },
            }}
            empty={{ message: "No option matches the filter.", action: { label: "Clear the filter", onClick: () => setAsk(NOTHING_ASKED) } }}
            topKey={JSON.stringify([ask(), sort(), planId()])}
          />
        </div>
      </div>
    </>
  );
};

export const ChoiceStacksShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ChoiceStacks</SectionTitle>
      <MutedBody>
        Press a stack to open it, and Back or Escape to close it. Press an option to put it in the selected plan, or drag it onto a plan. The filter button of a plan puts a tag in the box. Select a plan to see its options first.
      </MutedBody>
      <Panel />
      <SectionTitle>On a phone</SectionTitle>
      <Panel room="phone" />
    </div>
  </div>
);
