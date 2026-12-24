import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { PercentSliderBeside } from "./index";

const draw = (value: number, onChange = vi.fn()) =>
  render(() => (
    <PercentSliderBeside
      title="Cutoff"
      label="Score cutoff"
      value={value}
      figure={`${value}%+`}
      valueText={`${value}% or more`}
      onChange={onChange}
    >
      <p>content</p>
    </PercentSliderBeside>
  ));

describe("PercentSliderBeside", () => {
  it("shows the content, then the word, the slider and its figure", () => {
    const { container, getByRole } = draw(50);
    expect(container.textContent).toMatch(/^contentCutoff.*50%\+$/);
    const thumb = getByRole("slider", { name: "Score cutoff" });
    expect(thumb.getAttribute("aria-valuetext")).toBe("50% or more");
    expect([
      thumb.getAttribute("aria-valuemin"),
      thumb.getAttribute("aria-valuemax"),
    ]).toEqual(["0", "100"]);
  });
  it("steps by 5 from the keyboard", () => {
    const onChange = vi.fn();
    const { getByRole } = draw(50, onChange);
    fireEvent.keyDown(getByRole("slider", { name: "Score cutoff" }), {
      key: "ArrowUp",
    });
    expect(onChange).toHaveBeenCalledWith(55);
  });
});
