// BalanceTile — one balance as a card, with an optional holdings strip.
import { type Component } from "solid-js";
import { BalanceTile } from "../../src/components/BalanceTile";
import { LooseFillCardGrid } from "../../src/components/Layout";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const HOLDINGS = ["VTI 34%", "VXUS 22%", "BND 18%", "VNQ 12%", "GLD 8%", "Cash 6%"].map((label, i) => ({
  label,
  color: ["#4f9cf9", "#22c55e", "#f5a524", "#a78bfa", "#ec4899", "#14b8a6"][i]!,
  share: [0.34, 0.22, 0.18, 0.12, 0.08, 0.06][i]!,
}));

export const BalanceTileShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>BalanceTile</SectionTitle>
      <MutedBody>
        Data only: institution, kind, name, balance, note, edgeColor, and optional `holdings` (the
        `ProportionPart` shape). `negative` draws the balance in danger. Grid: `LooseFillCardGrid`.
      </MutedBody>
      <div class="balance-tile-demo">
        <LooseFillCardGrid>
          <BalanceTile
            institution="Fidelity"
            kind="Investment"
            name="Brokerage ••1234"
            balance="$529,120.00"
            note="as of Dec 1, 2026"
            edgeColor="#22c55e"
            holdings={HOLDINGS}
          />
          <BalanceTile
            institution="Chase"
            kind="Card"
            name="Sapphire ••9876"
            balance="-$12.00"
            negative
            note="$5,812.00 available credit · as of Dec 1, 2026"
            edgeColor="#f5a524"
          />
          <BalanceTile
            institution="Ally"
            kind="Cash"
            name="Savings"
            balance="$22,084.00"
            note="as of Dec 1, 2026"
            edgeColor="#4f9cf9"
          />
        </LooseFillCardGrid>
      </div>
    </div>
  </div>
);
