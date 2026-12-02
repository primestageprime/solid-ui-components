// ============================================
// AddDialStack — the add column at the end of a card of dials runs the
// card's full height (Peter, 2026-12-02): the dashed rule reaches the bottom
// edge of the dials beside it, and the plus sits at its vertical middle.
// ============================================
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { AddDialStack } from "./variants";

describe("AddDialStack", () => {
  it("fills the card's height and centres its buttons", () => {
    const { container } = render(() => (
      <AddDialStack>
        <button type="button">+</button>
      </AddDialStack>
    ));
    const column = container.firstElementChild as HTMLElement;
    expect(column.style.getPropertyValue("height")).toBe("100%");
    expect(column.style.getPropertyValue("align-self")).toBe("stretch");
    expect(column.style.getPropertyValue("border-left")).toContain("dashed");
    expect(column.className).toContain("stack--justify-center");
  });
});
