import { describe, expect, it } from "vitest";
import { applyRankMove, rankMoveAt, stepRankMove } from "./rankMove";

const ALL = ["a", "b", "c", "d"];
const rows = (ids: string[]) =>
  ids.map((id, i) => ({ id, top: i * 40, bottom: (i + 1) * 40 }));

describe("applyRankMove", () => {
  it("puts the item before or after its target, in either direction", () => {
    expect(
      applyRankMove(ALL, { id: "d", targetId: "b", place: "before" }),
    ).toEqual(["a", "d", "b", "c"]);
    expect(
      applyRankMove(ALL, { id: "a", targetId: "c", place: "after" }),
    ).toEqual(["b", "c", "a", "d"]);
  });

  it("keeps rows a filter hid: a move between visible rows leaves the rest in order", () => {
    // Only a and d are visible; b and c are hidden.
    const move = stepRankMove(["a", "d"], "d", -1);
    expect(move && applyRankMove(ALL, move)).toEqual(["d", "a", "b", "c"]);
  });

  it("changes nothing for an unknown id or an item moved onto itself", () => {
    expect(
      applyRankMove(ALL, { id: "x", targetId: "a", place: "before" }),
    ).toBe(ALL);
    expect(
      applyRankMove(ALL, { id: "a", targetId: "x", place: "before" }),
    ).toBe(ALL);
    expect(applyRankMove(ALL, { id: "a", targetId: "a", place: "after" })).toBe(
      ALL,
    );
  });
});

describe("stepRankMove", () => {
  it("is null past either end and for an id that is not shown", () => {
    expect(stepRankMove(ALL, "a", -1)).toBeNull();
    expect(stepRankMove(ALL, "d", 1)).toBeNull();
    expect(stepRankMove(ALL, "x", 1)).toBeNull();
  });
});

describe("rankMoveAt", () => {
  it("is before a row in its top half and after it in its bottom half", () => {
    expect(rankMoveAt(rows(ALL), "a", 85)).toEqual({
      id: "a",
      targetId: "c",
      place: "before",
    });
    expect(rankMoveAt(rows(ALL), "a", 115)).toEqual({
      id: "a",
      targetId: "c",
      place: "after",
    });
  });

  it("is null wherever the drop would change nothing", () => {
    expect(rankMoveAt(rows(ALL), "b", 60)).toBeNull(); // on itself
    expect(rankMoveAt(rows(ALL), "b", 30)).toBeNull(); // after a, where it is
    expect(rankMoveAt(rows(ALL), "b", 85)).toBeNull(); // before c, where it is
    expect(rankMoveAt([], "b", 10)).toBeNull();
  });

  it("takes points past the ends as the first and last place", () => {
    expect(rankMoveAt(rows(ALL), "c", -5)).toEqual({
      id: "c",
      targetId: "a",
      place: "before",
    });
    expect(rankMoveAt(rows(ALL), "a", 999)).toEqual({
      id: "a",
      targetId: "d",
      place: "after",
    });
  });
});
