// TooltipIconButton showcase — an icon-only button that names itself in a
// SUI Tooltip. `label` is the tooltip text and the accessible name.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { BarTooltipIconButton, RowDeleteButton, TooltipIconButton } from "../../src/components/TooltipIconButton";
import { ClusterRow } from "../../src/components/Layout";
import { RemovableItemCard } from "../../src/components/Card";
import { TreeTable } from "../../src/components/TreeTable";
import { SectionTitle, MutedBody } from "../../src/components/Text";

export const TooltipIconButtonShowcase: Component = () => {
  const [clicks, setClicks] = createSignal(0);
  const [on, setOn] = createSignal(true);
  const bump = () => setClicks((n) => n + 1);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>TooltipIconButton</SectionTitle>
        <MutedBody>
          Hover a button to see its name. Clicks so far: {clicks()}.
        </MutedBody>
        <div class="tooltip-icon-button-demo">
          <ClusterRow>
            <TooltipIconButton icon="undo" label="Reset to saved" onClick={bump} />
            <TooltipIconButton icon="plus" label="New scenario" onClick={bump} />
            <TooltipIconButton icon="fullscreen" label="Full screen" onClick={bump} />
            <TooltipIconButton
              icon="trash"
              label="Delete (disabled)"
              onClick={bump}
              disabled
            />
            <TooltipIconButton
              icon="filter"
              label={on() ? "Show everything" : "Show only this"}
              pressed={on()}
              onClick={() => setOn(!on())}
            />
          </ClusterRow>
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>BarTooltipIconButton</SectionTitle>
        <MutedBody>An app's own action in its top bar.</MutedBody>
        <ClusterRow>
          <BarTooltipIconButton icon="fullscreen" label="Full screen" onClick={bump} />
        </ClusterRow>
      </div>
      <div class="example-group">
        <SectionTitle>RowDeleteButton</SectionTitle>
        <MutedBody>
          Faint until its row is hovered or the keyboard is in it. A touch screen
          shows it in full. Every list with a delete button follows this rule.
        </MutedBody>
        <TreeTable<{ readonly id: string }>
          data={[{ id: "Rotor" }, { id: "Stator" }, { id: "Bearing" }]}
          columns={[
            { id: "name", header: "Part", accessor: (r) => r.id },
            {
              id: "delete",
              header: "",
              align: "right",
              accessor: (r) => (
                <RowDeleteButton label={`Delete ${r.id}`} onClick={bump} />
              ),
            },
          ]}
          childrenOf={() => undefined}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.id}
          expanded={new Set()}
          onToggle={() => {}}
          compact
          hoverable
        />
        <RemovableItemCard title="A card in a list" onRemove={bump} />
      </div>
    </div>
  );
};
