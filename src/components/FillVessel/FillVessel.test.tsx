import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { fillPoints, filledShare } from "./geometry";
import { AccentFillVessel } from "./index";

describe("filledShare", () => {
  it.each([
    ["empty", 0, 200, 0],
    ["part full", 50, 200, 0.25],
    ["full", 200, 200, 1],
    ["over capacity stops at the rim", 300, 200, 1],
    ["below zero is empty", -20, 200, 0],
    ["no capacity is empty", 50, 0, 0],
  ])("%s", (_name, level, capacity, expected) => {
    expect(filledShare(level, capacity)).toBe(expected);
  });
});

describe("fillPoints", () => {
  it("is flat on the floor when empty, and reaches the rim when full", () => {
    expect(fillPoints(0)).toBe("12,60 52,60 52,60 12,60");
    expect(fillPoints(1)).toBe("12,60 52,60 60,4 4,4");
  });

  it("rises in equal steps of height and stays on the walls", () => {
    expect(fillPoints(0.5)).toBe("12,60 52,60 56,32 8,32");
  });
});

describe("AccentFillVessel", () => {
  const meter = (level: number, capacity: number, valueText?: string) =>
    render(() => (
      <AccentFillVessel
        label="Tax"
        level={level}
        capacity={capacity}
        valueText={valueText}
      />
    )).getByRole("meter", { name: "Tax" });

  it("draws the level on the scale of its capacity", () => {
    const el = meter(50, 200);
    expect(el.getAttribute("aria-valuenow")).toBe("50");
    expect(el.getAttribute("aria-valuemax")).toBe("200");
    expect(el.getAttribute("aria-valuetext")).toBe("50 of 200");
    expect(
      el.querySelector(".sui-fill-vessel__fill")?.getAttribute("points"),
    ).toBe(fillPoints(0.25));
  });

  it("keeps the true figure in words when the level is over capacity", () => {
    const el = meter(300, 200);
    expect(el.getAttribute("aria-valuenow")).toBe("200");
    expect(el.getAttribute("aria-valuetext")).toBe("300 of 200");
  });

  it("says the words it is given", () => {
    expect(meter(50, 200, "$50 of $200").getAttribute("aria-valuetext")).toBe(
      "$50 of $200",
    );
  });
});
