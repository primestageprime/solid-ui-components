import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { bodyHeight, filledShare, vesselDrawing } from "./geometry";
import { AccentFillTank, AccentFillVessel } from "./index";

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

describe("bodyHeight", () => {
  it.each([
    ["the full scale stands full height", 200, 200, 150],
    ["half the capacity is half as tall", 100, 200, 75],
    ["more than the scale stands taller", 400, 200, 300],
    ["nothing keeps a sliver", 0, 200, 3],
    ["no scale keeps a sliver", 100, 0, 3],
  ])("%s", (_name, capacity, fullScale, expected) => {
    expect(bodyHeight(capacity, fullScale, 150)).toBe(expected);
  });
});

describe("vesselDrawing", () => {
  it("has no water when empty", () => {
    expect(vesselDrawing(64, 100, 0).water).toBe("");
  });

  it("puts the surface on the walls at the filled height", () => {
    expect(vesselDrawing(64, 100, 0.5).surface).toEqual({
      x1: 5,
      x2: 59,
      y: 66,
    });
  });

  it("tapers a short bucket less than a tall one", () => {
    expect(vesselDrawing(64, 25, 1).shell).toBe("M0 16L64 16L61 41L3 41Z");
    expect(vesselDrawing(64, 150, 1).shell).toBe("M0 16L64 16L54 166L10 166Z");
  });
});

describe("AccentFillVessel", () => {
  const meter = (
    level: number,
    capacity: number,
    extra: { valueText?: string; fullScale?: number } = {},
  ) =>
    render(() => (
      <AccentFillVessel
        label="Tax"
        level={level}
        capacity={capacity}
        {...extra}
      />
    )).getByRole("meter", { name: "Tax" });

  it("says the level against its capacity", () => {
    const el = meter(50, 200);
    expect(el.getAttribute("aria-valuenow")).toBe("50");
    expect(el.getAttribute("aria-valuemax")).toBe("200");
    expect(el.getAttribute("aria-valuetext")).toBe("50 of 200");
  });

  it("stands as tall as its share of the scale", () => {
    const tall = Number(
      meter(0, 200, { fullScale: 200 }).getAttribute("height"),
    );
    document.body.innerHTML = "";
    const short = Number(
      meter(0, 100, { fullScale: 200 }).getAttribute("height"),
    );
    expect(tall - short).toBe(75);
  });

  it("keeps the true figure in words when the level is over capacity", () => {
    const el = meter(300, 200);
    expect(el.getAttribute("aria-valuenow")).toBe("200");
    expect(el.getAttribute("aria-valuetext")).toBe("300 of 200");
  });

  it("says the words it is given", () => {
    const el = meter(50, 200, { valueText: "$50 of $200" });
    expect(el.getAttribute("aria-valuetext")).toBe("$50 of $200");
  });

  it("has a wide tank beside it", () => {
    const el = render(() => (
      <AccentFillTank label="Income" level={1} capacity={2} />
    )).getByRole("meter", { name: "Income" });
    expect(el.getAttribute("width")).toBe("110");
  });
});
