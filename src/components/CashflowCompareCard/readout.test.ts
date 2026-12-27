// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { ComparedLines, ForecastLine } from "./comparedLines";
import { wholeRange } from "./readings";
import {
  type Readout,
  hoverReadout,
  isTerse,
  restReadout,
  terseReadout,
} from "./readout";

const line = (name: string, ...dollars: number[]): ForecastLine => ({
  id: name,
  name,
  balancesCents: dollars.map((d) => d * 100),
});
const RENT = line("Rent", 3000, 2000);
const HIRE = line("Hire", 1000, 2000);
const VAN = line("Van", 2000, 5000);

// One dollar is 0.01 px, and $10,000 is at the top.
const SCALE = {
  plotLeft: 50,
  plotRight: 250,
  xOf: (day: number) => 100 + day * 100,
  yOf: (cents: number) => 100 - cents / 10_000,
};
const dayText = (day: number) => `2027-01-0${day + 1}`;
const hover = (shown: ComparedLines, day: number) =>
  hoverReadout(shown, day, dayText(day), SCALE);
const rest = (shown: ComparedLines) =>
  restReadout(shown, wholeRange(shown), 2, dayText, SCALE);
const wordsOf = (readout: Readout) =>
  readout.spans.map((s) =>
    s.labels.map((l) => `${l.at}: ${l.before}${l.amount}${l.after}`),
  );

describe("hoverReadout", () => {
  it("names both ends and the distance when lines are compared", () => {
    const readout = hover({ kind: "none", lines: [RENT, HIRE, VAN] }, 0);
    expect(wordsOf(readout)).toEqual([
      ["high: $3,000 Rent", "low: $1,000 Hire", "middle: $2,000 apart"],
    ]);
    expect(readout.spans[0]).toMatchObject({ x: 100, top: 70, bottom: 90 });
    expect(readout).toMatchObject({
      amount: null,
      dots: [],
      levels: [],
      drop: { x: 100, fromY: 90 },
      day: { at: 100, text: "2027-01-01" },
    });
  });

  it("says how far the selected one is below or above the others", () => {
    const readout = hover({ kind: "one", line: VAN, others: [RENT, HIRE] }, 0);
    expect(wordsOf(readout)).toEqual([
      ["high: $1,000 below Rent", "low: $1,000 above Hire"],
    ]);
    expect(readout.dots).toEqual([{ x: 100, y: 80 }]);
    expect(readout.amount).toEqual({
      at: 80,
      text: "$2,000",
      rule: { toX: 100, y: 80 },
    });
  });

  it("reaches the selected line when both others are above it", () => {
    const readout = hover({ kind: "one", line: HIRE, others: [RENT, VAN] }, 0);
    expect(wordsOf(readout)).toEqual([
      ["high: $2,000 below Rent", "low: $1,000 below Van"],
    ]);
    expect(readout.spans[0]).toMatchObject({ top: 70, bottom: 90 });
  });

  it("names a single other once, at its own end", () => {
    const against = (other: ForecastLine) =>
      wordsOf(hover({ kind: "one", line: VAN, others: [other] }, 0));
    expect(against(RENT)).toEqual([["high: $1,000 below Rent"]]);
    expect(against(HIRE)).toEqual([["low: $1,000 above Hire"]]);
    expect(wordsOf(hover({ kind: "one", line: VAN, others: [] }, 0))).toEqual([
      [],
    ]);
  });

  it("has only the distance for a pair, and $0 on the day they cross", () => {
    const pair = { kind: "pair", primary: RENT, secondary: HIRE } as const;
    expect(wordsOf(hover(pair, 0))).toEqual([["middle: $2,000 apart"]]);
    expect(wordsOf(hover(pair, 1))).toEqual([["middle: $0 apart"]]);
    expect(hover(pair, 0).amount).toBeNull();
  });

  it("has only the day where there is nothing to read", () => {
    expect(hover({ kind: "none", lines: [RENT] }, 7)).toMatchObject({
      spans: [],
      drop: null,
      day: { text: "2027-01-08" },
    });
  });
});

describe("restReadout", () => {
  it("reads the last day and all the days, with no chip", () => {
    const readout = rest({ kind: "none", lines: [RENT, HIRE, VAN] });
    expect(wordsOf(readout)).toEqual([
      ["high: $5,000 Van", "low: $2,000 Rent", "middle: $3,000 apart"],
      [
        "high: Highest $5,000 Van, 2027-01-02",
        "low: Lowest $1,000 Hire, 2027-01-01",
        "middle: $4,000 apart",
      ],
    ]);
    expect(readout.levels).toEqual([
      { toX: 200, y: 50 },
      { toX: 100, y: 90 },
    ]);
    expect(readout.dots).toEqual([
      { x: 200, y: 50 },
      { x: 100, y: 90 },
    ]);
    expect(readout).toMatchObject({ day: null, amount: null, drop: null });
  });

  it("reads only the last day for one and for a pair", () => {
    const one = rest({ kind: "one", line: VAN, others: [RENT, HIRE] });
    expect(one.spans).toHaveLength(1);
    expect(one.dots).toEqual([{ x: 200, y: 50 }]);
    expect(one.amount).toBeNull();
    expect(
      rest({ kind: "pair", primary: RENT, secondary: VAN }).levels,
    ).toEqual([]);
  });
});

describe("terseReadout", () => {
  it("keeps the amounts and leaves out the names and the dates", () => {
    const readout = terseReadout(
      rest({ kind: "none", lines: [RENT, HIRE, VAN] }),
    );
    expect(wordsOf(readout)).toEqual([
      ["high: $5,000", "low: $2,000", "middle: $3,000 apart"],
      ["high: Highest $5,000", "low: Lowest $1,000", "middle: $4,000 apart"],
    ]);
  });

  it("says which side of the only other line the selected one is on", () => {
    const against = (other: ForecastLine, day: number) =>
      wordsOf(
        terseReadout(hover({ kind: "one", line: HIRE, others: [other] }, day)),
      );
    expect(against(RENT, 0)).toEqual([["high: $2,000 below Rent"]]);
    expect(against(line("Baseline", 400), 0)).toEqual([
      ["low: $600 above Baseline"],
    ]);
    expect(against(RENT, 1)).toEqual([["high: $0 from Rent"]]);
  });

  it("places the selected line from the highest and the lowest of the others", () => {
    const place = (own: ForecastLine, ...others: ForecastLine[]) =>
      wordsOf(terseReadout(hover({ kind: "one", line: own, others }, 0)));
    expect(place(VAN, RENT, HIRE)).toEqual([
      ["high: $1,000 below highest", "low: $1,000 above lowest"],
    ]);
    expect(place(HIRE, RENT, VAN)).toEqual([
      ["high: $2,000 below highest", "low: $1,000 below lowest"],
    ]);
  });
});

describe("isTerse", () => {
  it("is so with a panel, and at rest under 640px", () => {
    expect(isTerse("panel", true, 900)).toBe(true);
    expect(isTerse("names", false, 639)).toBe(true);
    expect(isTerse("names", false, 640)).toBe(false);
    expect(isTerse("names", true, 639)).toBe(false);
  });
});
