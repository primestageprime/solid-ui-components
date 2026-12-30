import { describe, expect, it } from "vitest";
import { type MoveKey, moveTabIndex } from "./move";

const COUNTS = [1, 2, 3, 5, 8];
const indices = (count: number) => Array.from({ length: count }, (_, i) => i);

describe("moveTabIndex — laws", () => {
  it("stays in range for every key, index and mode", () => {
    const keys: MoveKey[] = [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
    ];
    for (const count of COUNTS)
      for (const i of indices(count))
        for (const key of keys)
          for (const wrap of [true, false]) {
            const next = moveTabIndex(count, i, key, { wrap });
            expect(next).toBeGreaterThanOrEqual(0);
            expect(next).toBeLessThan(count);
          }
  });

  it("wrap: left and right are inverses everywhere", () => {
    for (const count of COUNTS)
      for (const i of indices(count)) {
        const right = moveTabIndex(count, i, "ArrowRight", { wrap: true });
        expect(moveTabIndex(count, right, "ArrowLeft", { wrap: true })).toBe(i);
        const left = moveTabIndex(count, i, "ArrowLeft", { wrap: true });
        expect(moveTabIndex(count, left, "ArrowRight", { wrap: true })).toBe(i);
      }
  });

  it("wrap: right from the last tab lands on the first, and back", () => {
    expect(moveTabIndex(3, 2, "ArrowRight", { wrap: true })).toBe(0);
    expect(moveTabIndex(3, 0, "ArrowLeft", { wrap: true })).toBe(2);
  });

  it("clamp: left and right are inverses away from the bounds", () => {
    for (const count of COUNTS)
      for (const i of indices(count)) {
        if (i < count - 1) {
          const right = moveTabIndex(count, i, "ArrowRight", { wrap: false });
          expect(moveTabIndex(count, right, "ArrowLeft", { wrap: false })).toBe(
            i,
          );
        }
        if (i > 0) {
          const left = moveTabIndex(count, i, "ArrowLeft", { wrap: false });
          expect(moveTabIndex(count, left, "ArrowRight", { wrap: false })).toBe(
            i,
          );
        }
      }
  });

  it("clamp: idempotent at the bounds", () => {
    for (const count of COUNTS) {
      const last = count - 1;
      expect(moveTabIndex(count, last, "ArrowRight", { wrap: false })).toBe(
        last,
      );
      expect(moveTabIndex(count, 0, "ArrowLeft", { wrap: false })).toBe(0);
    }
  });

  it("Home and End are idempotent and absorb every other move's result", () => {
    for (const count of COUNTS)
      for (const i of indices(count))
        for (const wrap of [true, false]) {
          expect(moveTabIndex(count, i, "Home", { wrap })).toBe(0);
          expect(moveTabIndex(count, i, "End", { wrap })).toBe(count - 1);
        }
  });

  it("Up behaves as Left and Down as Right", () => {
    for (const count of COUNTS)
      for (const i of indices(count))
        for (const wrap of [true, false]) {
          expect(moveTabIndex(count, i, "ArrowUp", { wrap })).toBe(
            moveTabIndex(count, i, "ArrowLeft", { wrap }),
          );
          expect(moveTabIndex(count, i, "ArrowDown", { wrap })).toBe(
            moveTabIndex(count, i, "ArrowRight", { wrap }),
          );
        }
  });

  it("a single tab is a fixed point for every key", () => {
    for (const key of ["ArrowLeft", "ArrowRight", "Home", "End"] as MoveKey[])
      for (const wrap of [true, false])
        expect(moveTabIndex(1, 0, key, { wrap })).toBe(0);
  });

  it("wrap is the default", () => {
    expect(moveTabIndex(3, 2, "ArrowRight")).toBe(0);
  });

  it("an unknown key or an empty group is identity", () => {
    expect(moveTabIndex(3, 1, "Enter")).toBe(1);
    expect(moveTabIndex(0, 0, "ArrowRight")).toBe(0);
  });

  it("an out-of-range starting index is brought into range first", () => {
    expect(moveTabIndex(3, -1, "ArrowRight")).toBe(1);
    expect(moveTabIndex(3, 7, "ArrowLeft", { wrap: false })).toBe(1);
  });
});
