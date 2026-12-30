import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { NarrowStack } from "../../src/components/Layout";
import {
  NameAmountGroup,
  RangeAmountGroup,
  SchedulePickerGroup,
} from "../../src/components/RangeAmountGroup";

/**
 * RangeAmountGroup showcase — a responsive row of labeled amount inputs,
 * any number of them. Each example flips from one line to one-per-line
 * below its break width (10rem per slot), never a partial wrap such as 2+1.
 * The "Mid" box is 360px: wide enough for a pair (20rem) on one line, too
 * narrow for a trio (30rem), so the two side by side show the per-count break.
 */
export const RangeAmountGroupShowcase: Component = () => {
  const [min, setMin] = createSignal<number | undefined>(2000);
  const [typical, setTypical] = createSignal<number | undefined>(5000);
  const [max, setMax] = createSignal<number | undefined>(40000);
  const [p10, setP10] = createSignal<number | undefined>(3000);
  const [p90, setP90] = createSignal<number | undefined>(20000);

  const trio = () => [
    { label: "Min", value: min(), onChange: setMin },
    { label: "p95", value: typical(), onChange: setTypical },
    { label: "Max", value: max(), onChange: setMax },
  ];
  // Empty labels: a pair falls back to Min / Max.
  const pair = () => [
    { label: "", value: min(), onChange: setMin },
    { label: "", value: max(), onChange: setMax },
  ];
  const four = () => [
    { label: "Min", value: min(), onChange: setMin },
    { label: "p10", value: p10(), onChange: setP10 },
    { label: "p90", value: p90(), onChange: setP90 },
    { label: "Max", value: max(), onChange: setMax },
  ];

  return (
    <div class="component-section">
      <h2>RangeAmountGroup — Atomic (Depth 2)</h2>
      <p class="text-meta">
        A responsive row of labeled amount inputs, any number of them. All on
        one line when there is room; otherwise each on its own line — never a
        partial wrap. The break width is 10rem per slot.
      </p>

      <div class="example-group">
        <h3>Pair (Min / Max) — wide</h3>
        <div class="range-amount-group-demo__wide">
          <RangeAmountGroup slots={pair()} name="pair-wide" />
        </div>
      </div>

      <div class="example-group">
        <h3>Mid (360px): a pair stays on one line, a trio stacks</h3>
        <div class="range-amount-group-demo__mid">
          <RangeAmountGroup slots={pair()} name="pair-mid" />
        </div>
        <div class="range-amount-group-demo__mid">
          <RangeAmountGroup slots={trio()} name="trio-mid" />
        </div>
      </div>

      <div class="example-group">
        <h3>Trio — wide (all on one line)</h3>
        <div class="range-amount-group-demo__wide">
          <RangeAmountGroup slots={trio()} name="wide" />
        </div>
      </div>

      <div class="example-group">
        <h3>Trio — narrow (stacks one-per-line)</h3>
        <NarrowStack class="range-amount-group-demo__narrow">
          <RangeAmountGroup slots={trio()} name="narrow" />
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>Four slots — wide (one line), mid (stacks)</h3>
        <div class="range-amount-group-demo__wide">
          <RangeAmountGroup slots={four()} name="four-wide" />
        </div>
        <div class="range-amount-group-demo__mid">
          <RangeAmountGroup slots={four()} name="four-mid" />
        </div>
      </div>

      <div class="example-group">
        <h3>NameAmountGroup (from 26rem), SchedulePickerGroup (from 34rem)</h3>
        <div class="range-amount-group-demo__wide">
          <NameAmountGroup>
            <div>Name</div>
            <div>Amount</div>
          </NameAmountGroup>
          <SchedulePickerGroup>
            <div>Month</div>
            <div>Day</div>
          </SchedulePickerGroup>
        </div>
      </div>
    </div>
  );
};
