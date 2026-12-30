// ListHeader showcase — the label line of a list, above cards and in a table.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { EntityCard } from "../../src/components/EntityCard";
import { NarrowStack } from "../../src/components/Layout";
import { ListHeader } from "../../src/components/ListHeader";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { RowDeleteButton } from "../../src/components/TooltipIconButton";
import { TreeTable } from "../../src/components/TreeTable";
import { filter } from "../../src/fn";

interface Part {
  readonly id: string;
  readonly name: string;
}

/** A list a person can add to and delete from. */
const createParts = () => {
  const [parts, setParts] = createSignal<readonly Part[]>([
    { id: "1", name: "Rotor" },
    { id: "2", name: "Stator" },
    { id: "3", name: "Bearing" },
  ]);
  let next = 4;
  return {
    parts,
    add: {
      label: "New part",
      onAdd: () => {
        const id = String(next++);
        setParts((now) => [{ id, name: `Part ${id}` }, ...now]);
      },
    },
    remove: (id: string) =>
      setParts((now) => filter((p: Part) => p.id !== id, now)),
  };
};

export const ListHeaderShowcase: Component = () => {
  const cards = createParts();
  const rows = createParts();
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>Above a list of cards</SectionTitle>
        <MutedBody>
          The label is at the left. The add button is at the far right of the
          same line. A card's remove button is faint until the card is hovered.
        </MutedBody>
        <div class="list-header-demo">
          <NarrowStack>
            <ListHeader label="Parts" add={cards.add} />
            <For each={cards.parts()}>
              {(part) => (
                <EntityCard
                  identifier={part.name}
                  status="In stock"
                  timing="From 2026-12-22"
                  counts="$140"
                  onClick={() => {}}
                  onRemove={() => cards.remove(part.id)}
                />
              )}
            </For>
          </NarrowStack>
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>In a table</SectionTitle>
        <MutedBody>
          A table's header row is its label line, so TreeTable takes `add` and
          draws the same button there. The line stays when the last row goes.
        </MutedBody>
        <div class="list-header-demo">
          <TreeTable<Part>
            data={rows.parts()}
            add={rows.add}
            columns={[
              { id: "name", header: "Parts", accessor: (r) => r.name },
              {
                id: "delete",
                header: "",
                align: "right",
                accessor: (r) => (
                  <RowDeleteButton
                    label={`Delete ${r.name}`}
                    onClick={() => rows.remove(r.id)}
                  />
                ),
              },
            ]}
            childrenOf={() => undefined}
            getRowId={(r) => r.id}
            getRowLabel={(r) => r.name}
            expanded={new Set()}
            onToggle={() => {}}
            emptyMessage="No parts yet"
            compact
            hoverable
          />
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>A list a person can't add to</SectionTitle>
        <div class="list-header-demo">
          <ListHeader label="Suppliers" />
        </div>
      </div>
    </div>
  );
};
