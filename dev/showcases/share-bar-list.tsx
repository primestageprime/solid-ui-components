// ShareBarList — what two totals are made of, side by side.
import type { Component } from "solid-js";
import {
  QuietShareBarList,
  ShareBarColumns,
  StrongShareBarList,
} from "../../src/components/ShareBarList";
import { SectionTitle } from "../../src/components/Text";

const IN = [
  { label: "Retainers", size: 30, value: "$30k", share: "60%" },
  { label: "Projects", size: 15, value: "$15k", share: "30%" },
  { label: "A stream with a long name", size: 5, value: "$5k", share: "10%" },
];
const OUT = [
  {
    label: "Payroll",
    size: 31,
    value: "$31k",
    share: "76%",
    parts: [
      {
        label: "Crews",
        size: 24,
        value: "$24k",
        share: "59%",
        parts: [
          { label: "Field crew", size: 16, value: "$16k", share: "39%" },
          { label: "Shop crew", size: 8, value: "$8k", share: "20%" },
        ],
      },
      { label: "Taxes and benefits", size: 7, value: "$7k", share: "17%" },
    ],
  },
  { label: "Rent", size: 10, value: "$10k", share: "24%" },
];

export const ShareBarListShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ShareBarList</SectionTitle>
      <div class="share-bar-list-demo">
        <ShareBarColumns>
          <StrongShareBarList
            title="Revenue by stream"
            total="$50k /mo"
            parts={IN}
          />
          <QuietShareBarList
            title="Expenses by category"
            total="$41k /mo"
            parts={OUT}
          />
        </ShareBarColumns>
      </div>
    </div>
  </div>
);
