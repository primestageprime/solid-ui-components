import { describe, expect, it } from "vitest";
import {
  boardCellFromKey,
  boardStatus,
  isPastDay,
  boardCellKey,
  boardTick,
  boardTime,
} from "./boardCell";

const DAYS = [{ key: "mon" }, { key: "tue" }, { key: "wed" }];
const BLOCKS = [{ key: "am" }, { key: "pm" }];
const NOW = { day: "tue", block: "am" };
const at = (day: string, block: string, now: typeof NOW | null = NOW) =>
  boardTime(DAYS, BLOCKS, now, { day, block });

describe("boardTime", () => {
  it("has exactly one now, with everything before it past and after it future", () => {
    const week = DAYS.flatMap((d) => BLOCKS.map((b) => at(d.key, b.key)));
    expect(week).toEqual(["past", "past", "now", "future", "future", "future"]);
  });
  it("has no past and no now in a week that is not the current one", () => {
    expect(at("mon", "am", null)).toBe("future");
  });
});

describe("boardTick", () => {
  it("meets the current and the slipped, undoes the met, and leaves other plans alone", () => {
    expect(boardTick("planned", "now")).toBe("meet");
    expect(boardTick("slipped", "past")).toBe("meet");
    expect(boardTick("met", "past")).toBe("unmeet");
    expect(boardTick("met", "now")).toBe("unmeet");
    expect(boardTick("planned", "future")).toBeUndefined();
    expect(boardTick("planned", "past")).toBeUndefined();
  });
});

it("boardCellKey never joins two different cells", () => {
  expect(boardCellKey({ day: "a|b", block: "c", lane: "d" })).not.toBe(
    boardCellKey({ day: "a", block: "b|c", lane: "d" }),
  );
});

it("boardCellFromKey gives back the cell, whatever is in its keys", () => {
  const cell = { day: "2026-12-02", block: 'a"|b', lane: "Sara, [x]" };
  expect(boardCellFromKey(boardCellKey(cell))).toEqual(cell);
});

it("isPastDay: only days before today, and none without a now", () => {
  const days = [{ key: "mon" }, { key: "tue" }, { key: "wed" }];
  const past = (now: { day: string; block: string } | null) =>
    days.filter((d) => isPastDay(days, now, d.key)).map((d) => d.key);
  expect(past({ day: "tue", block: "am" })).toEqual(["mon"]);
  expect(past(null)).toEqual([]);
});

it("boardStatus: planned work is in progress only in the current block", () => {
  expect(
    (["past", "now", "future"] as const).map((t) => boardStatus("planned", t)),
  ).toEqual(["planned", "progress", "planned"]);
  expect([boardStatus("met", "now"), boardStatus("slipped", "past")]).toEqual([
    "done",
    "slipped",
  ]);
});
