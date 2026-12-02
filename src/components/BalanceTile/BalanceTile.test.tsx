import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { BalanceTile } from "./BalanceTile";

const base = {
  institution: "Bank",
  kind: "Card",
  name: "Visa",
  balance: "-$12.00",
  note: "as of Dec 1, 2026",
  edgeColor: "orange",
};

describe("BalanceTile", () => {
  it("draws every line and the kind's left edge", () => {
    const { container } = render(() => <BalanceTile {...base} negative />);
    for (const text of ["Bank", "Card", "Visa", "-$12.00", "as of Dec 1, 2026"])
      expect(container.textContent).toContain(text);
    expect((container.firstElementChild as HTMLElement).style.borderLeft).toBe("4px solid orange");
    expect(container.querySelector(".sui-text-tone--danger")?.textContent).toBe("-$12.00");
  });

  it("draws the holdings strip only when there are holdings", () => {
    const none = render(() => <BalanceTile {...base} />);
    expect(none.container.querySelector(".stacked-progress-bar")).toBeNull();
    const some = render(() => (
      <BalanceTile {...base} holdings={[{ label: "VTI 34%", color: "blue", share: 0.34 }]} />
    ));
    expect(some.container.querySelector(".stacked-progress-bar")).not.toBeNull();
    expect(some.container.textContent).toContain("VTI 34%");
  });
});
