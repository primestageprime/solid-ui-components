/**
 * Recurrence pickers — DayOfWeekPicker, DayOfMonthPicker, MonthOfYearPicker.
 *
 * Three compact grid pickers that share one visual language: uniform cell
 * buttons in a fixed-column grid, one selected at a time. Controlled via
 * value/onChange. The grid container composes the Layout `Grid` primitive; the
 * cells stay intrinsic (each centers its own label).
 */
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  CompactDayOfWeekPicker,
  DayOfWeekPicker,
} from "../../src/components/DayOfWeekPicker";
import { DayOfMonthPicker } from "../../src/components/DayOfMonthPicker";
import {
  CompactMonthOfYearPicker,
  MonthOfYearPicker,
} from "../../src/components/MonthOfYearPicker";
import { NarrowStack } from "../../src/components/Layout";

export const PickersShowcase: Component = () => {
  const [dow, setDow] = createSignal<number | null>(1);
  const [dom, setDom] = createSignal<number | "last" | null>(9);
  const [moy, setMoy] = createSignal<number | null>(4);

  return (
    <div class="component-section">
      <h2>Recurrence pickers</h2>
      <p class="text-meta">
        Compact grid pickers (day-of-week, day-of-month, month-of-year). Uniform
        cell buttons in a fixed-column grid; controlled via value/onChange. The
        grid container composes the Layout Grid primitive; cells stay intrinsic.
      </p>

      <div class="example-group">
        <h3>DayOfWeekPicker (7 cells)</h3>
        <NarrowStack>
          <DayOfWeekPicker value={dow()} onChange={setDow} />
          <div class="text-meta">selected: {String(dow())}</div>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>DayOfMonthPicker (1..31 + last)</h3>
        <NarrowStack>
          <DayOfMonthPicker
            value={dom()}
            onChange={setDom}
            onSelectLast={() => setDom("last")}
          />
          <div class="text-meta">selected: {String(dom())}</div>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>MonthOfYearPicker (12 cells, 4 columns)</h3>
        <NarrowStack>
          <MonthOfYearPicker value={moy()} onChange={setMoy} />
          <div class="text-meta">selected: {String(moy())}</div>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>In small cells, for a form column</h3>
        <NarrowStack>
          <CompactDayOfWeekPicker value={dow()} onChange={setDow} />
          <CompactMonthOfYearPicker value={moy()} onChange={setMoy} />
        </NarrowStack>
      </div>
    </div>
  );
};
