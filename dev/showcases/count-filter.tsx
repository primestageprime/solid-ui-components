// CountFilter: pick one project. A column in a 190px rail, pills when wider.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { ClientTag, CountFilter, type CountFilterItem, SectionTitle, TagRow } from "../../src";

const ITEMS: CountFilterItem[] = [
  { key: "all", label: "All", count: 8, icon: "layers" },
  { key: "stax", label: "stax", count: 3, icon: "anchor" },
  { key: "rth", label: "rth", count: 1, icon: "wrench" },
  { key: "diddit", label: "diddit", count: 2, icon: "chat-check" },
  { key: "thorcasting", label: "thorcasting", count: 1, icon: "bolt" },
  { key: "sui", label: "sui", count: 1, icon: "grid" },
];

export const CountFilterShowcase: Component = () => {
  const [value, setValue] = createSignal("all");
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>CountFilter, rail</SectionTitle>
        <div class="count-filter-demo--rail">
          <CountFilter label="Project" items={ITEMS} value={value()} onChange={setValue} />
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>Phone width</SectionTitle>
        <div class="count-filter-demo--phone">
          <CountFilter label="Project, phone" items={ITEMS} value={value()} onChange={setValue} />
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>ClientTag with the same icons, and the icon alone</SectionTitle>
        <TagRow>
          {ITEMS.slice(1).map((i) => <ClientTag tag={{ client: i.key, icon: i.icon }} />)}
          {ITEMS.slice(1).map((i) => <ClientTag tag={{ client: i.key, icon: i.icon }} iconOnly />)}
        </TagRow>
      </div>
    </div>
  );
};
