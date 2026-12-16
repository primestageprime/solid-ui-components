// MonthHeatCalendar — months as heat calendars, three to a row, day squares
// fitted to the width (MonthFitGrid), a year head when the run spans years.
//
// The showcase plays the consumer (the Thorcasting import progress Month
// calendar, diddit #4978): each day's density is its record count against the
// busiest day, and `fill` rises from a quarter of that density to all of it
// as the day's records resolve, the mockup's formula. Months done, the one in
// flight, and the ones still waiting (dimmed). Two frames show the squares
// fitting a wide and a narrow box.
import type { Component } from "solid-js";
import {
  type HeatMonth,
  MonthHeatCalendar,
} from "../../src/components/MonthHeatCalendar";
import type { MonthDayState } from "../../src/components/MonthDayGrid";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const pad = (n: number) => String(n).padStart(2, "0");
const dim = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
// A deterministic density per day, 0..1.
const density = (y: number, m: number, d: number) =>
  ((y * 31 + m * 17 + d * 7) % 13) / 12;

const monthOf = (
  y: number,
  m: number,
  resolved: number,
): HeatMonth<Readonly<Record<string, MonthDayState>>> => {
  const key = `${y}-${pad(m)}`;
  const days: Record<string, MonthDayState> = {};
  for (let d = 1; d <= dim(y, m); d++) {
    const h = density(y, m, d);
    const done = Math.min(1, Math.max(0, resolved * dim(y, m) - (d - 1)));
    days[`${key}-${pad(d)}`] =
      h === 0 ? { enabled: false } : { fill: h * (0.25 + 0.75 * done) };
  }
  const caption =
    resolved > 0 && resolved < 1
      ? `${key.slice(5)} · 412 / 980 resolved`
      : undefined;
  return { month: key, caption, days, dimmed: resolved === 0 };
};

// Fourteen months: eight done, one half way, five waiting.
const months = Array.from({ length: 14 }, (_, i) => {
  const y = 2025 + Math.floor((i + 10) / 12);
  const m = ((i + 10) % 12) + 1;
  return monthOf(y, m, i < 8 ? 1 : i === 8 ? 0.5 : 0);
});

export const MonthHeatCalendarShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>MonthHeatCalendar</SectionTitle>
      <MutedBody>Wide box: the squares grow to fit (up to 50px).</MutedBody>
      <div class="month-heat-calendar-demo">
        <MonthHeatCalendar months={months} />
      </div>
      <MutedBody>
        Narrow box (360px): the same months, squares shrunk to fit (down to
        5px).
      </MutedBody>
      <div class="month-heat-calendar-demo month-heat-calendar-demo--narrow">
        <MonthHeatCalendar months={months} />
      </div>
    </div>
  </div>
);
