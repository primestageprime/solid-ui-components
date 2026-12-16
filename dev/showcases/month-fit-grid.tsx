// MonthFitGrid — the layout under MonthHeatCalendar: three month columns
// whose MonthHeatGrid squares fit the box's width (a container query, no
// measuring). Here it holds three bare heat months, each day's fill its
// day-of-month over 31; MonthHeatCalendar adds captions and year rows.
import type { Component } from "solid-js";
import { MonthFitGrid } from "../../src/components/MonthFitGrid";
import {
  MonthHeatGrid,
  type MonthDayState,
} from "../../src/components/MonthDayGrid";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const ramp = (month: string, n: number): Record<string, MonthDayState> =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [
      `${month}-${String(i + 1).padStart(2, "0")}`,
      { fill: (i + 1) / 31 },
    ]),
  );

const Q1 = () => (
  <MonthFitGrid label="2026 Q1">
    <MonthHeatGrid month="2026-01" days={ramp("2026-01", 31)} />
    <MonthHeatGrid month="2026-02" days={ramp("2026-02", 28)} />
    <MonthHeatGrid month="2026-03" days={ramp("2026-03", 31)} dimmed />
  </MonthFitGrid>
);

export const MonthFitGridShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>MonthFitGrid</SectionTitle>
      <MutedBody>Wide box: squares grow to fit, capped at 50px.</MutedBody>
      <div class="month-fit-grid-demo">
        <Q1 />
      </div>
      <MutedBody>
        Narrow box (360px): the same three months, squares shrunk to fit.
      </MutedBody>
      <div class="month-fit-grid-demo month-fit-grid-demo--narrow">
        <Q1 />
      </div>
    </div>
  </div>
);
