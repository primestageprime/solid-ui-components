import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ControlCard, SeriesMark } from "./ControlCard";

describe("ControlCard", () => {
  it("shows the name, the badge, the actions, the controls and the note", () => {
    const { container, getByText } = render(() => (
      <ControlCard id="roof" name="Roofing" nameHint="All roofs" mark={{ color: "red" }} badge="Changed" actions={<button type="button">Reset</button>} note="12 a year" noteHint="Every year">
        <p>dial</p>
      </ControlCard>
    ));
    expect(container.querySelector("[data-control-card=roof]")).not.toBeNull();
    expect(getByText("Roofing").title).toBe("All roofs");
    expect(getByText("12 a year").title).toBe("Every year");
    for (const words of ["Changed", "Reset", "dial"]) expect(getByText(words)).toBeTruthy();
    expect(container.querySelector(".scenario-glyph")).not.toBeNull();
  });
  it("has no mark, badge or note without them", () => {
    const { container } = render(() => <ControlCard id="roof" name="Roofing" badge="" note="" />);
    expect(container.querySelector(".scenario-glyph, .status-badge")).toBeNull();
    expect(container.textContent).toBe("Roofing");
  });
});

describe("SeriesMark", () => {
  it("is solid in its colour, and an outline when the chart draws none", () => {
    const solid = render(() => <SeriesMark color="red" />).container.innerHTML;
    const hollow = render(() => <SeriesMark color={null} />).container.innerHTML;
    expect(solid).toContain('fill="red"');
    expect(hollow).toContain("--sui-text-muted");
    expect(hollow).not.toContain('fill="var(--sui-text-muted)"');
  });
});
