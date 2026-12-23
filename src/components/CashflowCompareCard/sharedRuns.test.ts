// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { ForecastLine } from "./comparedLines";
import { equalRuns } from "./sharedRuns";

const line = (
  id: string,
  balancesCents: readonly (number | null)[],
): ForecastLine => ({ id, name: id, balancesCents });
const runsOf = (...lines: readonly ForecastLine[]) => equalRuns(lines, 5);

describe("equalRuns", () => {
  it("equal from the start, then parting", () => {
    expect(
      runsOf(line("a", [1, 2, 3, 4, 5]), line("b", [1, 2, 3, 9, 9])),
    ).toEqual([{ from: 0, to: 2, ids: ["a", "b"] }]);
  });
  it("meeting for one day is a crossing, not a run", () => {
    expect(
      runsOf(line("a", [1, 2, 3, 4, 5]), line("b", [5, 4, 3, 2, 1])),
    ).toEqual([]);
  });
  it("one cent apart is not equal", () => {
    expect(
      runsOf(line("a", [100, 100, 100, 100, 100]), line("b", [101, 101, 101, 101, 101])),
    ).toEqual([]);
  });
  it("three equal, then one parts", () => {
    expect(
      runsOf(
        line("a", [1, 1, 1, 1, 1]),
        line("b", [1, 1, 1, 7, 8]),
        line("c", [1, 1, 1, 1, 1]),
      ),
    ).toEqual([
      { from: 0, to: 2, ids: ["a", "b", "c"] },
      { from: 2, to: 4, ids: ["a", "c"] },
    ]);
  });
  it("two separate pairs on the same days", () => {
    expect(
      runsOf(
        line("a", [1, 1, 1, 1, 1]),
        line("b", [5, 5, 5, 5, 5]),
        line("c", [1, 1, 1, 1, 1]),
        line("d", [5, 5, 5, 6, 6]),
      ),
    ).toEqual([
      { from: 0, to: 2, ids: ["b", "d"] },
      { from: 0, to: 4, ids: ["a", "c"] },
    ]);
  });
  it("a line that starts late, and one that ends early", () => {
    expect(
      runsOf(line("a", [1, 1, 1, 1, 1]), line("b", [null, null, 1, 1, 1])),
    ).toEqual([{ from: 2, to: 4, ids: ["a", "b"] }]);
    expect(
      runsOf(line("a", [1, 1, 1, 1, 1]), line("b", [1, 1, 1, null, null])),
    ).toEqual([{ from: 0, to: 2, ids: ["a", "b"] }]);
  });
  it("two days without a balance are not equal", () => {
    expect(
      runsOf(line("a", [null, null, null, 1, 2]), line("b", [null, null, null, 3, 4])),
    ).toEqual([]);
  });
  it("equal again after they part", () => {
    expect(
      runsOf(line("a", [1, 1, 1, 1, 1]), line("b", [1, 1, 2, 1, 1])),
    ).toEqual([
      { from: 0, to: 1, ids: ["a", "b"] },
      { from: 3, to: 4, ids: ["a", "b"] },
    ]);
  });
});
