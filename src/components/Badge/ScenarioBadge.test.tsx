import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { ScenarioBadge } from "./ScenarioBadge";

describe("ScenarioBadge", () => {
  it("draws the glyph and the name, and is not a control", () => {
    const { container } = render(() => (
      <ScenarioBadge color="#4f8cff" shape="circle" label="Baseline" />
    ));
    const badge = container.querySelector(".sui-scenario-badge") as HTMLElement;
    expect(badge.textContent).toBe("Baseline");
    expect(badge.querySelector("svg")).not.toBeNull();
    expect(container.querySelector("button")).toBeNull();
    expect(badge.getAttribute("tabindex")).toBeNull();
  });
});
