// ChoiceCards showcase — press a card to put it in, or drag it to the tree on
// the AssemblyTree page.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { type Choice, ChoiceCards } from "../../src/components/ChoiceCards";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { createDragTransfer } from "../../src/hooks/createDragTransfer";

const GROUPS = [
  {
    id: "price",
    label: "Seat price · pick one",
    choices: [
      { id: "p24", name: "$24 a seat", source: "License · from May 1", effect: "+$4K/mo" },
      { id: "p29", name: "$29 a seat", source: "License · from May 1", effect: "+$9K/mo" },
    ],
  },
  {
    id: "hires",
    label: "New hires · pick any",
    choices: [
      { id: "h1", name: "Hire a cook", source: "Payroll · from Jun 1", effect: "-$5K/mo" },
      { id: "h2", name: "Hire two waiters for the summer season", source: "Payroll · from Jun 15", effect: "-$7K/mo" },
      { id: "h3", name: "Hire a manager", source: "Payroll · from Sep 1", effect: undefined },
    ],
  },
] as const;

export const ChoiceCardsShowcase: Component = () => {
  const drag = createDragTransfer<string>();
  const [picked, setPicked] = createSignal<ReadonlySet<string>>(new Set(["p24"]));
  const [last, setLast] = createSignal("nothing yet");
  const press = (id: string) =>
    setPicked((ids) => {
      const next = new Set(ids);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const groups = () =>
    GROUPS.map((group) => ({
      ...group,
      choices: group.choices.map(
        (c): Choice => ({
          ...c,
          selected: picked().has(c.id),
          edit: { label: `Change ${c.name}`, onClick: () => setLast(`change ${c.name}`) },
          remove: { label: group.id === "price" ? `Take out ${c.name}` : `Delete ${c.name}`, deletes: group.id !== "price", onClick: () => setLast(`remove ${c.name}`) },
          open: { label: `Open ${c.name}`, onClick: () => setLast(`open ${c.name}`) },
          drag: drag.source(c.id, c.name),
        }),
      ),
    }));
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>ChoiceCards</SectionTitle>
        <MutedBody>
          Press a card to put it in or take it out. The buttons don't press
          the card. A trash can deletes the option, and a minus takes the line
          out. Last button: {last()}.
        </MutedBody>
        <div class="choice-cards-demo">
          <ChoiceCards groups={groups()} onPress={press} />
        </div>
        <div class="choice-cards-demo" data-room="phone">
          <ChoiceCards groups={groups()} onPress={press} />
        </div>
      </div>
    </div>
  );
};
