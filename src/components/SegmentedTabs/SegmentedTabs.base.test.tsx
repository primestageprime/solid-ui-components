import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { SegmentedTabs } from "./SegmentedTabs";

const RANGES = [
  { id: "week", label: "Week" },
  { id: "today", label: "Today" },
  { id: "six", label: "6 h", hint: "live" },
];

describe("SegmentedTabs base (uncurried)", () => {
  it("mounts with size and wrap passed inline and renders hints", () => {
    const { container } = render(() => (
      <SegmentedTabs
        tabs={RANGES}
        value="week"
        onChange={() => {}}
        label="Chart range"
        size="compact"
        wrap={false}
      />
    ));
    expect(container.querySelectorAll("[aria-pressed]")).toHaveLength(3);
    expect(container.firstElementChild?.className).toMatch(/--compact/);
    expect(
      container.querySelector(".sui-segmented-tabs__hint")?.textContent,
    ).toBe("live");
  });
});
