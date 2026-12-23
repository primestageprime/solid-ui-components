// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { ForecastLine } from "./comparedLines";
import { compareSelected, toggleSelected } from "./selection";

const line = (id: string): ForecastLine => ({
  id,
  name: id,
  balancesCents: [1],
});
const LINES = ["a", "b", "c", "d"].map(line);
const [A, B, C, D] = LINES;

describe("toggleSelected", () => {
  it("adds a new id last, and takes out one that is selected", () => {
    expect(toggleSelected(["b"], "a")).toEqual(["b", "a"]);
    expect(toggleSelected(["b", "a"], "b")).toEqual(["a"]);
  });
});

describe("compareSelected", () => {
  it("goes from none to many in the order of the presses", () => {
    expect(compareSelected(LINES, [])).toEqual({ kind: "none", lines: LINES });
    expect(compareSelected(LINES, ["c"])).toEqual({
      kind: "one",
      line: C,
      others: [A, B, D],
    });
    expect(compareSelected(LINES, ["c", "a"])).toEqual({
      kind: "pair",
      primary: C,
      secondary: A,
      others: [B, D],
    });
    expect(compareSelected(LINES, ["d", "c", "a"])).toEqual({
      kind: "many",
      lines: [D, C, A],
      others: [B],
    });
    expect(compareSelected(LINES, ["d", "c", "a", "b"])).toMatchObject({
      lines: [D, C, A, B],
      others: [],
    });
  });

  it("does not count an id that has no line", () => {
    expect(compareSelected(LINES, ["gone", "b"])).toMatchObject({
      kind: "one",
      line: B,
    });
    expect(compareSelected(LINES, ["gone"])).toMatchObject({ kind: "none" });
  });

  it("is null with no lines", () => {
    expect(compareSelected([], ["a"])).toBeNull();
  });
});
