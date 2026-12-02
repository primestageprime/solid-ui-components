// ProportionBar — a whole cut into its parts: a rounded bar and a legend.
import { type Component } from "solid-js";
import { CompactProportionBar, HeadlineProportionBar } from "../../src/components/ProportionBar";
import { SectionTitle, SubsectionTitle, MutedBody } from "../../src/components/Text";

const CLASSES = [
  { label: "Investment $529k · 96%", color: "var(--sui-success)", share: 0.96 },
  { label: "Cash $22k · 4%", color: "var(--sui-accent)", share: 0.04 },
  { label: "Card owed $12.00", color: "var(--sui-warning)", share: 0, tone: "danger" as const },
];

const HOLDINGS = ["VTI 34%", "VXUS 22%", "BND 18%", "VNQ 12%", "GLD 8%", "Cash 6%"].map((label, i) => ({
  label,
  color: ["#4f9cf9", "#22c55e", "#f5a524", "#a78bfa", "#ec4899", "#14b8a6"][i]!,
  share: [0.34, 0.22, 0.18, 0.12, 0.08, 0.06][i]!,
}));

export const ProportionBarShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ProportionBar</SectionTitle>
      <MutedBody>
        Parts of a whole: `{"{ label, color, share, tone? }"}`. An owed part (`tone: "danger"`) draws no
        segment and shows as danger text.
      </MutedBody>
      <SubsectionTitle>HeadlineProportionBar — 16px, every part named</SubsectionTitle>
      <div class="proportion-bar-demo">
        <HeadlineProportionBar parts={CLASSES} />
      </div>
      <SubsectionTitle>CompactProportionBar — 10px, four named, then +N more</SubsectionTitle>
      <div class="proportion-bar-demo">
        <CompactProportionBar parts={HOLDINGS} />
      </div>
    </div>
  </div>
);
