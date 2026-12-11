// TooltipTable showcase — the content of a wide Tooltip: a title, a sentence
// and a name-first table whose cells can take a colour as data.
import { type Component } from "solid-js";
import { TooltipTable } from "../../src/components/TooltipTable";
import { Tooltip } from "../../src/components/Tooltip";
import { PendingBadge } from "../../src/components/Badge";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const LEAN = "#22d3ee";

const table = () => (
  <TooltipTable
    title="Baseline updates Lean did not take"
    sentence="The Baseline changed these configs. Lean already had its own value for each one, so it kept that value."
    columns={["Config", "Baseline was", "Baseline now", "Lean uses"]}
    rows={[
      { name: "Office rent", cells: ["$4,000", "$4,200", { text: "$3,900", color: LEAN }] },
      { name: "Contractors", cells: ["$12,500", "$14,000", { text: "$9,000", color: LEAN }] },
      { name: "Software", cells: ["$800", "$950", { text: "$700", color: LEAN }] },
    ]}
  />
);

export const TooltipTableShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>TooltipTable</SectionTitle>
      <MutedBody>
        Hover the badge. The last column is in the scenario's colour.
      </MutedBody>
      <div class="tooltip-table-demo">
        <Tooltip content={table}>
          <PendingBadge label="3 Baseline updates skipped" />
        </Tooltip>
      </div>
      <MutedBody>The same content, drawn in place:</MutedBody>
      <div class="tooltip-table-demo">{table()}</div>
    </div>
  </div>
);
