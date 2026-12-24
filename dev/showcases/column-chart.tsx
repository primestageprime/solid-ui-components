// ColumnChart — stacked score buckets, and months with a column per team.
import type { Component } from "solid-js";
import {
  GroupedColumnChart,
  StackedColumnChart,
  type ColumnCategory,
} from "../../src/components/ColumnChart";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { TEAMS, dollars, sample } from "./chart-samples";

const partsOf = (i: number, most: number) =>
  TEAMS.map((t, k) => ({
    id: t.name,
    label: t.name,
    look: t.look,
    value: Math.round(sample(i, k) * most),
  }));
const total = (c: Omit<ColumnCategory, "total">): ColumnCategory => ({
  ...c,
  total: c.parts.reduce((sum, p) => sum + p.value, 0),
});

const BUCKETS = Array.from({ length: 10 }, (_, i) =>
  total({
    id: String(i),
    name: `${i * 10}% to ${i === 9 ? 100 : i * 10 + 9}%`,
    parts: partsOf(i, 90_000),
  }),
);
const NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MONTHS = NAMES.map((name, i) =>
  total({ id: name, name, parts: partsOf(i + 20, 60_000) }),
);

export const ColumnChartShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>StackedColumnChart</SectionTitle>
      <MutedBody>How much in all, and what it is made of.</MutedBody>
      <div class="column-chart-demo">
        <StackedColumnChart
          label="Dollars by score"
          categories={BUCKETS}
          xTicks={[0, 2, 4, 6, 8, 10].map((at) => ({
            at,
            label: `${at * 10}%`,
          }))}
          xTitle="Score"
          yTitle="Dollars"
          yMax={Math.max(...BUCKETS.map((b) => b.total ?? 0))}
          valueFormat={dollars}
        />
      </div>
    </div>
    <div class="example-group">
      <SectionTitle>GroupedColumnChart</SectionTitle>
      <MutedBody>How the teams compare in each month.</MutedBody>
      <div class="column-chart-demo">
        <GroupedColumnChart
          label="Revenue by month"
          categories={MONTHS}
          xTicks={NAMES.map((label, i) => ({
            at: i + 0.5,
            label,
            narrow: i % 2 === 1 ? "" : label,
          }))}
          yTitle="Revenue"
          yMax={60_000}
          valueFormat={dollars}
        />
      </div>
    </div>
  </div>
);
