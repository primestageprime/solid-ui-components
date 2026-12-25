import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { BreakdownRow, type BreakdownPart } from "./BreakdownRow";

const PARTS: BreakdownPart[] = [
  { label: "Brokerage", color: "blue", share: 0.6, value: "$600.00", change: 0.1, changeText: "+10.0%" },
  { label: "IRA", color: "green", share: 0.2, value: "$200.00", change: null, changeText: "basis unknown" },
];

const row = (open: boolean, onToggle = () => {}) =>
  render(() => (
    <BreakdownRow
      title="VTI"
      subtitle="Total market"
      value="$800.00"
      share="33%"
      parts={PARTS}
      open={open}
      onToggle={onToggle}
    />
  ));

describe("BreakdownRow", () => {
  it("closed: one button row with the bar, value and share; no lines", () => {
    const { container } = row(false);
    const button = container.querySelector("button")!;
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelectorAll(".stacked-progress-bar__segment")).toHaveLength(2);
    expect(container.textContent).toContain("$800.00");
    expect(container.textContent).toContain("33%");
    expect(container.textContent).not.toContain("Brokerage");
  });

  it("open: one line per part with a signed change", () => {
    const { container } = row(true);
    expect(container.textContent).toContain("Brokerage");
    expect(container.querySelector(".sui-text-tone--success")?.textContent).toBe("+10.0%");
    expect(container.querySelector(".sui-text-tone--muted")?.textContent).toBe("basis unknown");
  });

  it("a click on the row asks to toggle", () => {
    const onToggle = vi.fn();
    const { container } = row(false, onToggle);
    fireEvent.click(container.querySelector("button")!);
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("the row button's content fills the button, so the bar's 1fr track gets width", () => {
    const { container } = row(false);
    const button = container.querySelector("button")!;
    expect(button.classList.contains("sui-btn--fill")).toBe(true);
    const grid = button.querySelector(".sui-btn__content > *") as HTMLElement;
    expect(grid.style.gridTemplateColumns).toBe("180px minmax(0, 1fr) 120px 56px");
  });
});
