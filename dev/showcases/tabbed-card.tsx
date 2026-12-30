// TabbedCard — a tab strip, a rule from border to border, and the open tab.
// The step note under the rule is StepNote.
import { type Component, Match, Switch } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { SecondaryButton } from "../../src/components/Button";
import { FillColumn, SpreadRow } from "../../src/components/Layout";
import { TabbedCard } from "../../src/components/TabbedCard";
import { CheckboxCell, StripedTable } from "../../src/components/Table";
import { UnderlineTabs } from "../../src/components/Tabs";
import { MutedBody, SectionTitle, StepNote } from "../../src/components/Text";
import { StandardThreePanel } from "../../src/components/ThreePanelLayout";
import { filter } from "../../src/fn";

const TABS = [
  { id: "auto", label: "Auto group" },
  { id: "manual", label: "Manual group" },
];
const ROWS = [
  { id: "a", payee: "Harbor Paper", total: 1200 },
  { id: "b", payee: "Cedar Freight", total: 860 },
];

export const TabbedCardShowcase: Component = () => {
  const [tab, setTab] = createSignal("auto");
  const [checked, setChecked] = createSignal<ReadonlySet<string>>(new Set(["a"]));
  const check = (id: string, on: boolean) =>
    setChecked(
      (now) => new Set([...filter((x: string) => x !== id, [...now]), ...(on ? [id] : [])]),
    );
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>TabbedCard</SectionTitle>
        <div class="stacked-chart-frame-demo">
          <TabbedCard
            tabs={
              <SpreadRow>
                <UnderlineTabs tabs={TABS} activeTab={tab()} onTabChange={setTab} />
                <SecondaryButton>Next</SecondaryButton>
              </SpreadRow>
            }
          >
            <Switch>
              <Match when={tab() === "auto"}>
                <FillColumn>
                  <StepNote>{checked().size} of 2 checked</StepNote>
                  <StripedTable
                    data={ROWS}
                    columns={[
                      {
                        id: "check",
                        header: "",
                        accessor: (r) => (
                          <CheckboxCell
                            value={checked().has(r.id)}
                            onChange={(on) => check(r.id, on)}
                          />
                        ),
                      },
                      { id: "payee", header: "Payee", accessor: (r) => r.payee, sortable: true },
                      { id: "total", header: "Total", accessor: (r) => r.total, align: "right", sortable: true },
                    ]}
                  />
                </FillColumn>
              </Match>
              <Match when={tab() === "manual"}>
                <StandardThreePanel
                  leftPanel={<MutedBody>Groups</MutedBody>}
                  centerPanel={<MutedBody>Payments</MutedBody>}
                />
              </Match>
            </Switch>
          </TabbedCard>
        </div>
        <MutedBody>Without tabs: no rule.</MutedBody>
        <div class="stacked-chart-frame-demo">
          <TabbedCard>
            <MutedBody>Loading…</MutedBody>
          </TabbedCard>
        </div>
      </div>
    </div>
  );
};
