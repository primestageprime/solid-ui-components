import { describe, expect, it } from "vitest";
import { nearestLineAt } from "./lineAt";

describe("nearestLineAt", () => {
  const lines = [
    { id: "primary", y: 100 },
    { id: "series:a", y: 110 },
    { id: "series:b", y: null },
  ];
  it("names the nearest line within reach", () => {
    expect(nearestLineAt(lines, 103)).toBe("primary");
    expect(nearestLineAt(lines, 108)).toBe("series:a");
  });
  it("names none past the reach, and skips a line with no value", () => {
    expect(nearestLineAt(lines, 130)).toBeNull();
    expect(nearestLineAt([{ id: "x", y: null }], 0)).toBeNull();
  });
});
