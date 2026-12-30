// AssemblyTree showcase — every row button, a row that refuses, and a drag of
// one row onto another.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { type AssemblyRow, AssemblyTree } from "../../src/components/AssemblyTree";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { createDragTransfer } from "../../src/hooks/createDragTransfer";

const PLANS = [
  { id: "busy", name: "Busy summer", color: "var(--sui-series-1)", items: ["Hire a cook", "$24 a seat"] },
  { id: "quiet", name: "Quiet winter", color: "var(--sui-series-2)", items: ["Close on Mondays", "Site visits: 20 hours a week from 2027-03-01"] },
  { id: "empty", name: "New plan", color: "var(--sui-series-3)", items: [] },
] as const;

export const AssemblyTreeShowcase: Component = () => {
  const drag = createDragTransfer<string>();
  const [open, setOpen] = createSignal<ReadonlySet<string>>(new Set(["busy", "quiet"]));
  const [selected, setSelected] = createSignal("busy");
  const [pinned, setPinned] = createSignal<ReadonlySet<string>>(new Set(["busy"]));
  const [only, setOnly] = createSignal<string | null>(null);
  const [last, setLast] = createSignal("nothing yet");
  const flip = (ids: ReadonlySet<string>, id: string): ReadonlySet<string> => {
    const next = new Set(ids);
    if (!next.delete(id)) next.add(id);
    return next;
  };
  const say = (label: string) => ({ label, onClick: () => setLast(label) });
  const rows = (): readonly AssemblyRow[] =>
    PLANS.map((plan) => ({
      id: plan.id,
      name: plan.name,
      color: plan.color,
      selected: selected() === plan.id,
      onPress: () => setSelected(plan.id),
      drag: drag.source(plan.id, plan.name),
      drop: drag.target({
        takes: (id) => id !== plan.id && id !== "empty",
        onDrop: (id) => setLast(`put ${id} into ${plan.id}`),
      }),
      actions: {
        only: {
          label: only() === plan.id ? "Show everything" : `Show only what is in ${plan.name}`,
          pressed: only() === plan.id,
          onClick: () => setOnly((id) => (id === plan.id ? null : plan.id)),
        },
        putIn: {
          ...say(selected() === plan.id ? "This is the selected plan" : `Put all of ${plan.name} in`),
          disabled: selected() === plan.id,
        },
        remove: { ...say(`Delete ${plan.name}`), deletes: true },
        pin: {
          label: plan.items.length === 0 ? "It's empty, so there is nothing to pin" : "Pinned for everyone",
          pinned: pinned().has(plan.id),
          disabled: plan.items.length === 0,
          onClick: () => setPinned((ids) => flip(ids, plan.id)),
        },
        open: say(`Open ${plan.name}`),
      },
      parts: plan.items.map((name) => ({
        id: `${plan.id}/${name}`,
        name,
        note: name === "Hire a cook" ? "In 2 places here, counted once" : undefined,
        actions: {
          edit: say(`Change ${name}`),
          remove: { ...say(`Take ${name} out`), deletes: false },
          open: say(`Open ${name}`),
        },
      })),
    }));
  const tree = (list: readonly AssemblyRow[]) => (
    <AssemblyTree
      label="Plans"
      rows={list}
      add={{ label: "New plan", onAdd: () => setLast("New plan") }}
      expanded={open()}
      onToggle={(id) => setOpen((ids) => flip(ids, id))}
      emptyMessage="No plans yet."
    />
  );
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>AssemblyTree</SectionTitle>
        <MutedBody>
          Press a name to select it, or the rest of the row to open it. Drag one
          plan onto another. Last action: {last()}.
        </MutedBody>
        <div class="assembly-tree-demo">{tree(rows())}</div>
        <div class="assembly-tree-demo" data-room="phone">{tree(rows())}</div>
        <div class="assembly-tree-demo">{tree([])}</div>
      </div>
    </div>
  );
};
