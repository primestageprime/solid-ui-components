// ScatterChart — the two variants over the same invented jobs.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  AmountScatterChart,
  PercentScatterChart,
  type ScatterPoint,
} from "../../src/components/ScatterChart";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { TEAMS, dollars, sample } from "./chart-samples";

const JOBS = Array.from({ length: 60 }, (_, i) => {
  const score =
    i % 9 === 0 ? 0 : i % 7 === 0 ? 100 : Math.round(sample(i, 1) * 18) * 5;
  const days = 3 + Math.round(sample(i, 2) ** 2 * 120);
  return {
    id: `J-${100 + i}`,
    team: TEAMS[i % TEAMS.length]!,
    score,
    days,
    revenue: days * (900 + sample(i, 3) * 2600),
  };
});
const point = (
  j: (typeof JOBS)[number],
  x: number,
  y: number,
  faded = false,
): ScatterPoint => ({
  id: j.id,
  x,
  y,
  look: j.team.look,
  faded,
  readout: {
    title: j.id,
    rows: [
      { label: "Team", value: j.team.name, look: j.team.look },
      { label: "Score", value: `${j.score}%` },
      { label: "Revenue", value: dollars(j.revenue) },
      { label: "Days", value: String(j.days) },
    ],
  },
});

export const ScatterChartShowcase: Component = () => {
  const [cutoff] = createSignal(50);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>PercentScatterChart</SectionTitle>
        <MutedBody>
          The marks on 0% and on 100% fan out, so a pile reads as many.
        </MutedBody>
        <div class="scatter-chart-demo">
          <PercentScatterChart
            label="Revenue per day by score"
            points={JOBS.map((j) => point(j, j.score, j.revenue / j.days))}
            xTitle="Score"
            yTitle="Dollars per day"
            yMax={3000}
            yFormat={dollars}
            yLine={{ at: 2100, caption: "median $2.1k a day" }}
            ends={["lost", "signed"]}
          />
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>AmountScatterChart</SectionTitle>
        <MutedBody>
          The jobs under a 50% score are faint, and stay in their places.
        </MutedBody>
        <div class="scatter-chart-demo">
          <AmountScatterChart
            label="Revenue by days"
            points={JOBS.map((j) =>
              point(j, j.days, j.revenue, j.score < cutoff()),
            )}
            xTitle="Days"
            yTitle="Revenue"
            xMax={120}
            yMax={320_000}
            yFormat={dollars}
            xLine={{ at: 34, caption: "median 34 days" }}
            yLine={{ at: 68_000, caption: "median $68k" }}
            quarters={{
              topLeft: "Short, high revenue",
              topRight: "Long, high revenue",
              bottomLeft: "Short, low revenue",
              bottomRight: "Long, low revenue",
            }}
            trend={{ from: { x: 0, y: 4000 }, to: { x: 120, y: 262_000 } }}
          />
        </div>
      </div>
    </div>
  );
};
