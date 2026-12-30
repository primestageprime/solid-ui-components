import { describe, expect, it } from "vitest";
import { PHONE_MAX_WIDTH_PX, timeDirection } from "./timeDirection";

const at = (width: number) => width <= PHONE_MAX_WIDTH_PX;

describe("timeDirection", () => {
  it("runs down on a phone and right on a wide screen", () => {
    expect(timeDirection(at(360))).toBe("down");
    expect(timeDirection(at(640))).toBe("down");
    expect(timeDirection(at(641))).toBe("right");
    expect(timeDirection(at(1200))).toBe("right");
  });

  it("does what the caller asks", () => {
    expect(timeDirection(at(360), "right")).toBe("right");
    expect(timeDirection(at(1200), "down")).toBe("down");
  });
});
