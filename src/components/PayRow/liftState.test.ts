import { describe, expect, it } from "vitest";
import {
  dropOf,
  dropStateOf,
  edgeScrollStep,
  holdDone,
  IDLE,
  type LiftState,
  liftOffsetOf,
  movedTo,
  pressed,
} from "./liftState";

const ANA = { roleId: "ana", groupId: "field" };
const held = pressed(1, ANA, { x: 100, y: 100 });
const lifted = holdDone(held);
const over = (group: string | null): LiftState =>
  movedTo(lifted, { x: 120, y: 300 }, group);

describe("a hold", () => {
  it("lets a finger move 8px, and ends past that", () => {
    expect(movedTo(held, { x: 108, y: 100 }, null).phase).toBe("held");
    expect(movedTo(held, { x: 100, y: 109 }, null)).toBe(IDLE);
  });

  it("lifts a held role only", () => {
    expect(lifted.phase).toBe("lifted");
    expect(holdDone(IDLE)).toBe(IDLE);
  });

  it("offers no group and drops nowhere before it lifts", () => {
    expect(dropStateOf(held, "office")).toBe("none");
    expect(dropOf(held)).toBeNull();
    expect(liftOffsetOf(held, "ana")).toBeNull();
  });
});

describe("a lifted role", () => {
  it("follows the pointer, and no other role does", () => {
    expect(liftOffsetOf(over(null), "ana")).toEqual({ x: 20, y: 200 });
    expect(liftOffsetOf(over(null), "bo")).toBeNull();
  });

  it("offers every group but its own, and marks the one under the pointer", () => {
    const s = over("office");
    expect(["field", "office", "shop"].map((g) => dropStateOf(s, g))).toEqual([
      "none",
      "over",
      "open",
    ]);
    expect(dropOf(s)).toEqual({ roleId: "ana", groupId: "office" });
  });

  it("drops nowhere over its own group or over none", () => {
    expect(dropOf(over("field"))).toBeNull();
    expect(dropOf(over(null))).toBeNull();
  });
});

describe("edgeScrollStep", () => {
  it("scrolls only near an edge, faster toward it", () => {
    expect(edgeScrollStep(300, 0, 600)).toBe(0);
    expect(edgeScrollStep(28, 0, 600)).toBe(-5);
    expect(edgeScrollStep(-20, 0, 600)).toBe(-10);
    expect(edgeScrollStep(572, 0, 600)).toBe(5);
    expect(edgeScrollStep(700, 0, 600)).toBe(10);
  });
});
