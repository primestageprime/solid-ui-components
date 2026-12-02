// ============================================
// DialCardStripRow — a no-wrap row of dial cards inside a ScrollXBox (the
// approved payroll prototype, owner 2026-12-02).
// ============================================
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DialCardStripRow, ScrollXBox } from "./variants";

describe("DialCardStripRow", () => {
  it("lays cards out in one line that never wraps, scrolled by its box", () => {
    const { container } = render(() => (
      <ScrollXBox>
        <DialCardStripRow>
          <span>a</span>
          <span>b</span>
        </DialCardStripRow>
      </ScrollXBox>
    ));
    const row = container.firstElementChild
      ?.firstElementChild as HTMLElement | null;
    expect(row?.className).not.toContain("wrap");
    expect(row?.style.getPropertyValue("height")).toBe("100%");
    expect(row?.parentElement?.style.getPropertyValue("overflow-x")).toBe(
      "auto",
    );
  });
});
