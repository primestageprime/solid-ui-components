// PrintReport — see COMPONENTS.md.
import type { Component } from "solid-js";
import { MetricCard } from "../../src/components/DataDisplay";
import { SimplePanel } from "../../src/components/Panel";
import {
  PrintReport,
  PrintReportTable,
} from "../../src/components/PrintReport";
import { SectionTitle } from "../../src/components/Text";

export const PrintReportShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>PrintReport</SectionTitle>
      <div class="print-report-demo">
        <PrintReport
          back={{ label: "← Back to scenarios", href: "#print-report" }}
          action={{ label: "Download PDF", onAct: () => window.print() }}
          title="March forecast"
          source="As of March 4 · saved March 4"
          figures={<MetricCard label="Opening balance" value="$42,500" />}
          span="90 days, March 4 to June 2"
          chart={<SimplePanel>A chart that fills its box</SimplePanel>}
          note="A saved report does not change."
        >
          <PrintReportTable title="Opening balances">
            <SimplePanel>A table</SimplePanel>
          </PrintReportTable>
        </PrintReport>
      </div>
    </div>
  </div>
);
