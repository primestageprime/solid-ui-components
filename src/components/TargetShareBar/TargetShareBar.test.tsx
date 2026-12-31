import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { AccentTargetShareBar } from "./index";

const draw = (actual: number, target?: number) => {
  const el = render(() => (
    <AccentTargetShareBar label="Profit" actual={actual} target={target} />
  )).getByRole("meter", { name: "Profit" });
  return {
    el,
    fill: el
      .querySelector(".sui-target-share-bar__fill")
      ?.getAttribute("width"),
    mark: el.querySelector(".sui-target-share-bar__mark")?.getAttribute("x1"),
  };
};

describe("AccentTargetShareBar", () => {
  it.each([
    ["under the target", 5, 10, "5%", "10%"],
    ["over the target", 30, 10, "30%", "10%"],
    ["at the target", 10, 10, "10%", "10%"],
    ["both ends of the scale", 0, 100, "0%", "100%"],
    ["a target of nothing", 100, 0, "100%", "0%"],
    ["outside the scale", 130, -5, "100%", "0%"],
  ])("%s", (_name, actual, target, fill, mark) => {
    const drawn = draw(actual, target);
    expect(drawn.fill).toBe(fill);
    expect(drawn.mark).toBe(mark);
  });

  it("draws no mark and names no target without one", () => {
    const { el, mark } = draw(30);
    expect(mark).toBeUndefined();
    expect(el.getAttribute("aria-valuetext")).toBe("30%");
  });

  it("says the share and the target as they were given", () => {
    const { el } = draw(130, 10);
    expect(el.getAttribute("aria-valuenow")).toBe("100");
    expect(el.getAttribute("aria-valuetext")).toBe("130%, target 10%");
  });
});
