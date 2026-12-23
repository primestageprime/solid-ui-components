import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { SlopeTilesPanel, createGaugeTilesPanel } from "./GaugeTilesPanel";

const slot = (root: HTMLElement, name: string) =>
  root.querySelector(`[data-gauge-tiles-slot="${name}"]`)?.textContent;

describe("GaugeTilesPanel", () => {
  it("puts the gauge and both tiles in their slots, under the title", () => {
    const { container, getByText } = render(() => (
      <SlopeTilesPanel title="Gain/Loss Slope" gauge="dial" top="goal" bottom="runway" />
    ));
    expect(getByText("Gain/Loss Slope")).toBeTruthy();
    expect(slot(container, "gauge")).toBe("dial");
    expect(slot(container, "top")).toBe("goal");
    expect(slot(container, "bottom")).toBe("runway");
  });

  it("has a full-screen button that toggles its label", () => {
    const Panel = createGaugeTilesPanel({});
    const { getByRole } = render(() => (
      <Panel title="t" gauge="g" top="a" bottom="b" />
    ));
    const button = getByRole("button", { name: "Full screen" });
    button.click();
    expect(getByRole("button", { name: "Exit full screen" })).toBeTruthy();
  });
});
