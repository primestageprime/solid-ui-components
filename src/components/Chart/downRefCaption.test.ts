import { describe, expect, it } from "vitest";
import { downRefCaption } from "./downRefCaption";

const plot = { width: 200, height: 400 };

describe("downRefCaption", () => {
  it("sits beside a value rule's lower end, flipping before the right edge", () => {
    expect(downRefCaption("horizontal", 10, 40, plot)).toEqual({ x: 14, y: 396, anchor: "start" });
    expect(downRefCaption("horizontal", 190, 40, plot)).toEqual({ x: 186, y: 396, anchor: "end" });
  });
  it("sits above a time rule, or under it at the very top", () => {
    expect(downRefCaption("vertical", 100, 40, plot)).toEqual({ x: 196, y: 96, anchor: "end" });
    expect(downRefCaption("vertical", 4, 40, plot)).toEqual({ x: 196, y: 16, anchor: "end" });
  });
});
