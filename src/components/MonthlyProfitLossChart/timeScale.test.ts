// Where the chart draws a day, a month, a segment and a tick: on the scrub
// chart's pixels. A day sits at its cell's CENTRE, so a month's column starts
// on the lead chart's month tick.
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { filter } from "../../fn";
import { describe, expect, it } from "vitest";
import { lockedInsets } from "../Chart/plotLock";
import {
  monthSpanX,
  monthStartsOf,
  segmentSpanX,
  ticksOf,
  timeScaleOf,
} from "./timeScale";

// 2026-11-15 .. 2027-01-14: 61 days; a 610 px plot from 0 gives 10 px a day.
// 1 Dec is day 16, so its centre is at 165; 1 Jan is day 47, at 475.
const shortSpan = ["2026-11-15", "2027-01-14"] as const;
const L = 0;
const R = 610;

describe("monthSpanX", () => {
  it("a whole month runs from its first day's centre to the next month's", () => {
    expect(monthSpanX("2026-12", shortSpan, L, R)).toEqual({
      x0: 165,
      x1: 475,
    });
  });
  it("a month the span cuts into runs to the plot's edge", () => {
    expect(monthSpanX("2026-11", shortSpan, L, R)).toEqual({ x0: 0, x1: 165 });
    expect(monthSpanX("2027-01", shortSpan, L, R)).toEqual({
      x0: 475,
      x1: 610,
    });
  });
  it("a month outside the span has no width", () => {
    expect(monthSpanX("2026-09", shortSpan, L, R)).toEqual({ x0: 0, x1: 0 });
    expect(monthSpanX("2027-03", shortSpan, L, R)).toEqual({
      x0: 610,
      x1: 610,
    });
  });
});

describe("segmentSpanX", () => {
  it("from its flag's month tick to the next flag's", () => {
    expect(
      segmentSpanX({ from: "2026-12", until: "2027-01" }, shortSpan, L, R),
    ).toEqual({ x0: 165, x1: 475 });
  });
  it("an open segment runs to the plot's end", () => {
    expect(
      segmentSpanX({ from: "2026-12", until: null }, shortSpan, L, R),
    ).toEqual({ x0: 165, x1: 610 });
  });
});

// ── against the scrub chart's own rule ─────────────────────────────────────
const DAY = 86_400_000;
const ms = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);

// A year that opens and closes inside a month: 365 days from 20 Oct.
const span = ["2026-10-20", "2027-10-19"] as const;

/** The cash chart's own rule, written out: cell `i` of `n` at its centre. */
const scrubChartX = (iso: string, left: number, right: number): number => {
  const n = Math.round((ms(span[1]) - ms(span[0])) / DAY) + 1;
  const i = Math.round((ms(iso) - ms(span[0])) / DAY);
  return left + (i + 0.5) * ((right - left) / n);
};

const firsts = [
  "2026-11-01",
  "2026-12-01",
  "2027-01-01",
  "2027-02-01",
  "2027-03-01",
  "2027-04-01",
  "2027-05-01",
  "2027-06-01",
  "2027-07-01",
  "2027-08-01",
  "2027-09-01",
  "2027-10-01",
];

describe("the plot both charts draw in", () => {
  it("is one span: the widest inset at each end wins for every member", () => {
    // The cash chart needs 55 px left and 86 right; this chart 56 and 8.
    const insets = lockedInsets([
      { natural: { left: 55, right: 86 }, origin: 48, width: 2483 },
      { natural: { left: 56, right: 8 }, origin: 48, width: 2483 },
    ]);
    expect(insets).toEqual([
      { left: 56, right: 86 },
      { left: 56, right: 86 },
    ]);
  });
});

describe.each([
  ["a desktop plot", 104, 2445],
  ["a phone plot", 104, 349],
  ["a plot whose pitch is no round number", 56.5, 1001.25],
])("the shared time scale on %s", (_name, left, right) => {
  const scale = timeScaleOf(span, left, right);

  it("puts every day where the cash chart puts it, to the pixel", () => {
    for (let at = ms(span[0]); at <= ms(span[1]); at += DAY) {
      const iso = new Date(at).toISOString().slice(0, 10);
      expect(scale.x(iso)).toBe(scrubChartX(iso, left, right));
    }
  });

  it("puts each month tick on the cash chart's month tick: zero difference", () => {
    // The lock's ticks are the cash chart's own, as dates and labels.
    const published = firsts.map((iso) => ({
      at: ms(iso),
      label: iso.slice(5, 7),
    }));
    const ticks = ticksOf(scale, published);
    expect(ticks.map((t) => t.x - scrubChartX(t.iso, left, right))).toEqual(
      firsts.map(() => 0),
    );
    expect(ticks.map((t) => t.label)).toEqual(published.map((p) => p.label));
  });

  it("with no chart publishing ticks, ticks the first of each month at the same places", () => {
    const ticks = ticksOf(scale, undefined);
    expect(ticks.map((t) => t.iso)).toEqual(firsts);
    expect(ticks.map((t) => t.x)).toEqual(
      firsts.map((iso) => scrubChartX(iso, left, right)),
    );
    expect(ticks.map((t) => t.label).slice(0, 3)).toEqual([
      "Nov",
      "Dec",
      "Jan",
    ]);
  });

  it("a month's column runs from its own tick to the next month's, clipped to the plot", () => {
    expect(monthSpanX("2027-06", span, left, right)).toEqual({
      x0: scrubChartX("2027-06-01", left, right),
      x1: scrubChartX("2027-07-01", left, right),
    });
    // The window opens and closes inside a month: those columns stop at the plot's edges.
    expect(monthSpanX("2026-10", span, left, right)).toEqual({
      x0: left,
      x1: scrubChartX("2026-11-01", left, right),
    });
    expect(monthSpanX("2027-10", span, left, right)).toEqual({
      x0: scrubChartX("2027-10-01", left, right),
      x1: right,
    });
  });

  it("a segment starts on its month's tick", () => {
    expect(
      segmentSpanX({ from: "2027-03", until: "2027-06" }, span, left, right),
    ).toEqual({
      x0: scrubChartX("2027-03-01", left, right),
      x1: scrubChartX("2027-06-01", left, right),
    });
    expect(
      segmentSpanX({ from: "2027-03", until: null }, span, left, right).x1,
    ).toBe(right);
  });
});

describe("the days of a window", () => {
  it("names the first of every month after the window opens", () => {
    expect(monthStartsOf(span)).toEqual(firsts);
    expect(monthStartsOf(["2026-11-01", "2026-12-31"])).toEqual([
      "2026-11-01",
      "2026-12-01",
    ]);
  });
});

// A STATIC GUARD: a date becomes a pixel in `./timeScale` and nowhere else.
describe("no second time scale in this folder", () => {
  const read = (file: string): string =>
    readFileSync(resolve(__dirname, file), "utf8");
  const others = filter(
    (f) =>
      /\.tsx?$/.test(f) && !/\.test\.|^sample\.|^timeScale\.|^index\./.test(f),
    readdirSync(__dirname),
  );
  it("the scale is the plot lock's own day-cell rule", () => {
    expect(read("timeScale.ts")).toMatch(
      /import \{[^}]*\bdayCellX\b[^}]*\} from "\.\.\/Chart\/plotLock"/,
    );
  });
  it("no other file reads a date or counts days", () => {
    expect(others).toContain("MonthlyProfitLossChart.tsx");
    for (const file of others)
      expect([file, read(file)]).not.toEqual([
        file,
        expect.stringMatching(
          /Date\.parse|86_400_000|getUTC|new Date\(|dayCellX/,
        ),
      ]);
  });
  it("only the chart asks the scale; its parts are handed each x", () => {
    const asks = filter(
      (f) => /\b(timeScaleOf|monthSpanX|segmentSpanX)\(/.test(read(f)),
      others,
    );
    expect(asks).toEqual(["MonthlyProfitLossChart.tsx"]);
  });
  it("the chart draws the lock's ticks and joins the lock", () => {
    const chart = read("MonthlyProfitLossChart.tsx");
    expect(chart).toContain("props.plotLock.ticks()");
    expect(chart).toContain("props.plotLock.join()");
  });
});
