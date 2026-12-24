// ArticlePage — one long text to read, with a notice and a way out.
import type { Component } from "solid-js";
import { ArticlePage } from "../../src/components/ArticlePage";
import { SectionTitle } from "../../src/components/Text";

const RULES = [
  "These rules are for everyone who works in the shop.",
  "## Tools",
  "Put each tool back on its hook. Tell the lead when one breaks.",
  "## Doors",
  "- The front door opens at 8.\n- The last person out locks both doors.",
].join("\n\n");

export const ArticlePageShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ArticlePage</SectionTitle>
      <div class="article-page-demo">
        <ArticlePage
          title="House rules"
          notice="Draft. The team has not read it yet."
          source={RULES}
          back={{ href: "#article-page", label: "Back to the app" }}
        />
      </div>
    </div>
  </div>
);
