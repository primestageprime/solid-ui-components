// BrandMark — the app's name after its mark, drawn by the theme's
// `--sui-brand-*` treatment tokens (a rounded square, or M3's scalloped badge).
import { type Component } from "solid-js";
import { HeaderBrandMark } from "../../src/components/BrandMark";
import { SectionTitle, MutedBody } from "../../src/components/Text";

export const BrandMarkShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>BrandMark</SectionTitle>
      <MutedBody>The header's app name. Switch the theme to Material 3 to see the scalloped badge.</MutedBody>
      <div class="brand-mark-demo">
        <HeaderBrandMark name="thorcasting" />
        <HeaderBrandMark name="thorcasting" href="#" />
      </div>
    </div>
  </div>
);
