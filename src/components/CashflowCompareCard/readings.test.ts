// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { ForecastLine } from "./comparedLines";
import { dayReading, lastReadDay, wholeRange } from "./readings";

const line = (id: string, ...balancesCents: number[]): ForecastLine => ({
  id,
  name: id,
  balancesCents,
});
// a and b cross on day 1, and c is lowest until day 2.
const A = line("a", 100, 300, 500);
const B = line("b", 400, 300, 200);
const C = line("c", -50, 0, 900);
const SHORT = line("short", 1000);

const p = (name: string, cents: number) => ({ name, cents });

describe("dayReading", () => {
  it("reads the highest and the lowest of the lines that are compared", () => {
    const none = { kind: "none", lines: [A, B, C] } as const;
    expect(dayReading(none, 0)).toEqual({
      kind: "range",
      high: p("b", 400),
      low: p("c", -50),
    });
    expect(dayReading(none, 2)).toEqual({
      kind: "range",
      high: p("c", 900),
      low: p("b", 200),
    });
    const many = { kind: "many", lines: [A, B, B], others: [C] } as const;
    expect(dayReading(many, 0)).toEqual({
      kind: "range",
      high: p("b", 400),
      low: p("a", 100),
    });
  });

  it("takes the first line where lines cross", () => {
    expect(dayReading({ kind: "none", lines: [A, B] }, 1)).toEqual({
      kind: "range",
      high: p("a", 300),
      low: p("a", 300),
    });
  });

  it("reads one line against the others, which can both be above it", () => {
    const one = { kind: "one", line: C, others: [A, B] } as const;
    expect(dayReading(one, 0)).toEqual({
      kind: "place",
      own: p("c", -50),
      others: { high: p("b", 400), low: p("a", 100) },
    });
    expect(dayReading({ kind: "one", line: C, others: [] }, 0)).toEqual({
      kind: "place",
      own: p("c", -50),
      others: null,
    });
  });

  it("reads the gap of a pair, whichever is higher", () => {
    const pair = { kind: "pair", primary: A, secondary: B } as const;
    expect(dayReading(pair, 0)).toEqual({
      kind: "gap",
      high: p("b", 400),
      low: p("a", 100),
    });
    expect(dayReading(pair, 2)).toEqual({
      kind: "gap",
      high: p("a", 500),
      low: p("b", 200),
    });
  });

  it("leaves out a line that has ended, and is null when it was needed", () => {
    expect(dayReading({ kind: "none", lines: [SHORT, A] }, 1)).toMatchObject({
      high: p("a", 300),
    });
    expect(dayReading({ kind: "one", line: SHORT, others: [A] }, 1)).toBeNull();
    expect(
      dayReading({ kind: "pair", primary: SHORT, secondary: A }, 1),
    ).toBeNull();
    expect(dayReading({ kind: "none", lines: [A] }, 9)).toBeNull();
  });
});

describe("wholeRange", () => {
  it("has the highest and the lowest point of all the days, with their days", () => {
    expect(wholeRange({ kind: "none", lines: [A, B, C] })).toEqual({
      high: { ...p("c", 900), day: 2 },
      low: { ...p("c", -50), day: 0 },
    });
  });
  it("is null for one line and for a pair", () => {
    expect(wholeRange({ kind: "one", line: A, others: [B] })).toBeNull();
    expect(wholeRange({ kind: "pair", primary: A, secondary: B })).toBeNull();
  });
});

describe("lastReadDay", () => {
  it("is the last day on which every line it needs has a balance", () => {
    expect(lastReadDay({ kind: "pair", primary: SHORT, secondary: A }, 3)).toBe(
      0,
    );
    expect(lastReadDay({ kind: "none", lines: [SHORT, A] }, 5)).toBe(2);
    expect(lastReadDay({ kind: "none", lines: [line("empty")] }, 5)).toBeNull();
  });
});
