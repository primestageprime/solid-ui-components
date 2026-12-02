// SignedText — text coloured by the sign of a number. The caller formats the
// text; the component picks success / danger / muted.
import { type Component } from "solid-js";
import { SignedChangeLine, SignedShare } from "../../src/components/SignedText";
import { SectionTitle, MutedBody } from "../../src/components/Text";
import { NarrowStack } from "../../src/components/Layout";

export const SignedTextShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>SignedText</SectionTitle>
      <MutedBody>
        `SignedChangeLine` (14px semibold, under a headline figure) and `SignedShare` (12px, beside a
        value). `value` decides the colour: ≥ 0 success, &lt; 0 danger, null muted.
      </MutedBody>
      <div class="signed-text-demo">
        <NarrowStack>
          <SignedChangeLine value={123400}>▲ $1,234.00 (+2.1%) in the last 90 days</SignedChangeLine>
          <SignedChangeLine value={-5000}>▼ $50.00 (-0.1%) in the last 30 days</SignedChangeLine>
          <SignedShare value={0.124}>+12.4%</SignedShare>
          <SignedShare value={-0.03}>-3.0%</SignedShare>
          <SignedShare value={null}>basis unknown</SignedShare>
        </NarrowStack>
      </div>
    </div>
  </div>
);
