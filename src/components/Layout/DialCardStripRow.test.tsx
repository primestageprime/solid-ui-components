// ============================================
// DialCardStripRow — a no-wrap row of dial cards inside a ScrollXBox (the
// approved payroll prototype, owner 2026-12-02).
// ============================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  DialCardSlotBox,
  DialCardStripRow,
  FillScrollXBox,
  ScrollXBox,
} from "./variants";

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
    // No gap: a 0-wide (slid shut) card would keep it (DialCardSlotBox).
    expect(row?.className).not.toContain("gap");
    expect(row?.style.getPropertyValue("height")).toBe("100%");
    expect(row?.parentElement?.style.getPropertyValue("overflow-x")).toBe(
      "auto",
    );
  });

  it("holds an item's 12px before it inside the item's slot, at full height", () => {
    const { container } = render(() => (
      <DialCardSlotBox>
        <span>a</span>
      </DialCardSlotBox>
    ));
    const slot = container.firstElementChild as HTMLElement;
    expect(slot.style.getPropertyValue("padding-left")).toBe("12px");
    expect(slot.style.getPropertyValue("height")).toBe("100%");
    expect(slot.style.getPropertyValue("box-sizing")).toBe("border-box");
  });

  it("hides the strip box's scrollbar, and still scrolls sideways", () => {
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "Layout.css"),
      "utf8",
    );
    const { container } = render(() => <FillScrollXBox>x</FillScrollXBox>);
    const box = container.firstElementChild as HTMLElement;
    expect(box.classList.contains("box--no-scrollbar")).toBe(true);
    expect(box.style.getPropertyValue("overflow-x")).toBe("auto");
    expect(css).toMatch(/\.box--no-scrollbar \{\s*scrollbar-width: none;/);
    expect(css).toMatch(
      /\.box--no-scrollbar::-webkit-scrollbar \{\s*display: none;/,
    );
  });
});
