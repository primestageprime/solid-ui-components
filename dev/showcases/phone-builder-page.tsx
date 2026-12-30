// A builder's page: two charts beside a gauge, then a tray with its tabs under
// it. Below 600px the gauge goes under the charts, the page scrolls, and the tab
// bar stays at the bottom of the screen. `npm run visual-qa` opens this page at
// a phone's width and measures it (scripts/visual-qa-phone.mjs).
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  AppMain,
  FillPaneRailGrid,
  ProportionalItem,
  ProportionalStack,
  ViewportColumn,
} from "../../src/components/Layout";
import { ChangesToolbar } from "../../src/components/MutationToolbar";
import { StackedChartFrame } from "../../src/components/StackedChartFrame";
import { FillCardSurface } from "../../src/components/Surface";
import { TabTray, type TabTrayTab } from "../../src/components/TabTray";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const lead: readonly TabTrayTab[] = [
  { id: "compare", label: "Compare", color: "#94a3b8" },
];
const builders: readonly TabTrayTab[] = [
  { id: "payroll", label: "Payroll", color: "#2dd4bf" },
  { id: "contracts", label: "Simple contracts", color: "#f472b6" },
  { id: "hourly", label: "Hourly", color: "#a78bfa" },
  { id: "licenses", label: "Licenses", color: "#a3e635" },
  { id: "divisions", label: "Divisions", color: "#fde047" },
  { id: "capex", label: "CapEx", color: "#7dd3fc" },
];

export const PhoneBuilderPageShowcase: Component = () => {
  const [tab, setTab] = createSignal("capex");
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>Phone builder page</SectionTitle>
        <MutedBody>
          Make the window narrower than 600px: the gauge goes under the charts,
          and the tab bar stays in view.
        </MutedBody>
        <div class="phone-builder-page-demo" data-phone-page="">
          <AppMain padded>
            <ViewportColumn>
              <ProportionalStack>
                <ProportionalItem weight={3} scrollWhenSmall={false}>
                  <FillPaneRailGrid>
                    <StackedChartFrame
                      title="Cash Flow"
                      split={{ lowerBorder: "#7dd3fc" }}
                      lower={{
                        title: "Spend",
                        body: <MutedBody>Lower chart</MutedBody>,
                      }}
                    >
                      <MutedBody>Upper chart</MutedBody>
                    </StackedChartFrame>
                    <FillCardSurface>
                      <MutedBody>Gauge</MutedBody>
                    </FillCardSurface>
                  </FillPaneRailGrid>
                </ProportionalItem>
                <ProportionalItem weight={2} scrollWhenSmall={false}>
                  <TabTray
                    aria-label="Builder"
                    placement="bottom"
                    lead={lead}
                    label="Builders"
                    tabs={builders}
                    value={tab()}
                    onChange={setTab}
                  >
                    <ChangesToolbar
                      title="Changes"
                      changes={[]}
                      selected={null}
                      onSelect={() => {}}
                      emptyNote="To change a service, click the Work Mix chart to say which week"
                      onAdd={() => {}}
                      onReset={() => {}}
                    />
                  </TabTray>
                </ProportionalItem>
              </ProportionalStack>
            </ViewportColumn>
          </AppMain>
        </div>
      </div>
    </div>
  );
};
