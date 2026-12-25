import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { StatHeadline } from "./StatHeadline";

describe("StatHeadline", () => {
  it("draws the label, the figure and a signed change line", () => {
    const { container } = render(() => (
      <StatHeadline label="Net worth" value="$551,204.00" change={-120} changeText="▼ $1.20 (-0.1%) in the last 90 days" />
    ));
    expect(container.textContent).toContain("Net worth");
    expect(container.textContent).toContain("$551,204.00");
    expect(container.querySelector(".sui-text-tone--danger")?.textContent).toBe("▼ $1.20 (-0.1%) in the last 90 days");
  });

  it("draws no change line without changeText", () => {
    const { container } = render(() => <StatHeadline label="Net worth" value="$1.00" />);
    expect(container.querySelector("[class*='sui-text-tone--']")).toBeNull();
  });
});
