import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { RangedSparkline } from "./RangedSparkline";

const RANGES = [
  { value: "30", label: "30d" },
  { value: "90", label: "90d" },
];

describe("RangedSparkline", () => {
  it("draws the area strip, the range switch and the caption", () => {
    const onRangeChange = vi.fn();
    const { container, getByText } = render(() => (
      <RangedSparkline
        values={[1, 2, 3]}
        label="Net worth"
        ranges={RANGES}
        range="90"
        onRangeChange={onRangeChange}
        caption="Low $1 · high $3"
        fallback="none yet"
      />
    ));
    expect(container.querySelector("polygon.sui-sparkline__area")).not.toBeNull();
    expect(container.querySelector("[role='img']")?.getAttribute("aria-label")).toBe("Net worth");
    expect(container.textContent).toContain("Low $1 · high $3");
    fireEvent.click(getByText("30d"));
    expect(onRangeChange).toHaveBeenCalledWith("30");
  });

  it("shows the fallback with fewer than two values", () => {
    const { container } = render(() => (
      <RangedSparkline
        values={[1]}
        label="Net worth"
        ranges={RANGES}
        range="90"
        onRangeChange={() => {}}
        caption="c"
        fallback="The chart starts once two pull days have stored a balance."
      />
    ));
    expect(container.textContent).toBe("The chart starts once two pull days have stored a balance.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("passes derivedCount on: leading values draw dashed, the rest solid", () => {
    const { container } = render(() => (
      <RangedSparkline
        values={[1, 2, 3, 4]}
        derivedCount={2}
        label="Net worth"
        ranges={RANGES}
        range="90"
        onRangeChange={() => {}}
        caption="c"
        fallback="f"
      />
    ));
    expect(container.querySelector(".sui-sparkline__line--derived")).not.toBeNull();
    expect(container.querySelector(".sui-sparkline__line:not(.sui-sparkline__line--derived)")).not.toBeNull();
  });
});
