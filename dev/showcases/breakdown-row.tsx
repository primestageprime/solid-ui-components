// BreakdownRow — an expandable row: a total, a bar of its parts, and the
// parts under it on a click.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { BreakdownRow } from "../../src/components/BreakdownRow";
import { NarrowStack } from "../../src/components/Layout";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const FUNDS = [
  {
    title: "VTI",
    subtitle: "Vanguard Total Stock Market ETF",
    value: "$180,200.00",
    share: "33%",
    parts: [
      { label: "Brokerage ••1234", color: "#4f9cf9", share: 0.7, value: "$126,140.00", change: 0.124, changeText: "+12.4%" },
      { label: "Roth IRA", color: "#22c55e", share: 0.3, value: "$54,060.00", change: -0.02, changeText: "-2.0%" },
    ],
  },
  {
    title: "BND",
    subtitle: "Vanguard Total Bond Market ETF",
    value: "$64,000.00",
    share: "12%",
    parts: [{ label: "401(k)", color: "#4f9cf9", share: 0.355, value: "$64,000.00", change: null, changeText: "basis unknown" }],
  },
];

export const BreakdownRowShowcase: Component = () => {
  const [open, setOpen] = createSignal<string | null>("VTI");
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>BreakdownRow</SectionTitle>
        <MutedBody>
          Controlled: the caller keeps which row is open. Part widths are shares of the LARGEST row, so
          rows compare.
        </MutedBody>
        <MutedBody>
          The parts bar must fill the space between the name and the value at any width: the row
          button (`RowToggleButton`) bakes `fill`, so its content spans the whole row. Without it the
          bar's `1fr` track collapses to 0px.
        </MutedBody>
        <div class="breakdown-row-demo">
          <NarrowStack>
            <For each={FUNDS}>
              {(f) => (
                <BreakdownRow
                  {...f}
                  open={open() === f.title}
                  onToggle={() => setOpen(open() === f.title ? null : f.title)}
                />
              )}
            </For>
          </NarrowStack>
        </div>
      </div>
    </div>
  );
};
