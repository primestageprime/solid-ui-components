import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { VarianceHatch, barFill } from "./VarianceHatch";
import { VarianceMark } from "./VarianceMark";

describe("VarianceMark", () => {
  it("takes the class of its kind of bar", () => {
    const { container } = render(() => <VarianceMark kind="other" />);
    const bar = container.querySelector("rect.sui-variance-strip__bar");
    expect(bar?.classList.contains("sui-variance-strip__bar--other")).toBe(
      true,
    );
    expect(bar?.getAttribute("fill")).toBeNull();
  });

  it("fills a cost mark from its own hatch, so two marks don't share an id", () => {
    const { container } = render(() => (
      <>
        <VarianceMark kind="costs" />
        <VarianceMark kind="costs" />
      </>
    ));
    const ids = [...container.querySelectorAll("pattern")].map((el) => el.id);
    expect(new Set(ids).size).toBe(2);
    expect(
      [...container.querySelectorAll("rect")].map((el) =>
        el.getAttribute("fill"),
      ),
    ).toEqual(ids.map((id) => `url(#${id})`));
  });
});

describe("VarianceHatch", () => {
  it("is the pattern that a cost bar's fill names", () => {
    const { container } = render(() => (
      <svg aria-hidden="true">
        <VarianceHatch id="hatch" />
      </svg>
    ));
    expect(container.querySelector("pattern")?.id).toBe("hatch");
    expect(barFill("costs", "hatch")).toBe("url(#hatch)");
    expect(barFill("revenue", "hatch")).toBeUndefined();
  });
});
