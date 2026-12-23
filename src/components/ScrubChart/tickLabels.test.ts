// tickLabels — the smallest calendar stride whose labels clear each other.
import { describe, expect, it } from "vitest";
import { LABEL_STRIDES, calendarPosition, fitTickLabels } from "./tickLabels";
import type { ResolvedXTickCadence } from "./types";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const width = (label: string): number => label.length * 5;

/** `count` ticks from `first`, `pitch` px apart, labelled as the chart does. */
const axis = (cadence: ResolvedXTickCadence, first: string, count: number, pitch: number) =>
  Array.from({ length: count }, (_, i) => {
    const day = new Date(`${first}T00:00:00Z`);
    if (cadence === "week") day.setUTCDate(day.getUTCDate() + 7 * i);
    if (cadence === "month") day.setUTCMonth(day.getUTCMonth() + i);
    if (cadence === "quarter") day.setUTCMonth(day.getUTCMonth() + 3 * i);
    if (cadence === "year") day.setUTCFullYear(day.getUTCFullYear() + i);
    const yy = `'${String(day.getUTCFullYear()).slice(2)}`;
    const month = MONTHS[day.getUTCMonth()];
    const label = {
      week: `${month} ${day.getUTCDate()}`,
      month: day.getUTCMonth() === 0 ? `${month} ${yy}` : month,
      quarter: `Q${Math.floor(day.getUTCMonth() / 3) + 1} ${yy}`,
      year: String(day.getUTCFullYear()),
    }[cadence];
    return { x: 50 + pitch * i, label, position: calendarPosition(day, cadence) };
  });

const shown = (cadence: ResolvedXTickCadence, first: string, count: number, pitch: number): string =>
  fitTickLabels(axis(cadence, first, count, pitch), LABEL_STRIDES[cadence], width)
    .map((tick) => tick.label || "·")
    .join(" ");

describe("fitTickLabels", () => {
  it.each([
    // cadence, first tick, ticks, px apart, what the axis reads
    ["month", "2026-11-01", 6, 40, "Nov Dec Jan '27 Feb Mar Apr"],
    ["month", "2026-12-01", 12, 21, "· Jan '27 · Mar · May · Jul · Sep · Nov"],
    ["month", "2026-12-01", 12, 14, "· Jan '27 · · Apr · · Jul · · Oct ·"],
    ["month", "2026-12-01", 12, 6, "· Jan '27 · · · · · Jul · · · ·"],
    ["month", "2026-12-01", 14, 3, "· Jan '27 · · · · · · · · · · · Jan '28"],
    // No January in view: a stride of 12 would name nothing.
    ["month", "2027-02-01", 6, 6, "· · · · · Jul"],
    ["quarter", "2026-10-01", 8, 60, "Q4 '26 Q1 '27 Q2 '27 Q3 '27 Q4 '27 Q1 '28 Q2 '28 Q3 '28"],
    ["quarter", "2026-10-01", 8, 30, "· Q1 '27 · Q3 '27 · Q1 '28 · Q3 '28"],
    ["quarter", "2026-10-01", 8, 15, "· Q1 '27 · · · Q1 '28 · ·"],
    ["year", "2026-01-01", 8, 15, "2026 · 2028 · 2030 · 2032 ·"],
    ["year", "2026-01-01", 8, 8, "· · · · 2030 · · ·"],
  ] as const)("%s from %s, %i ticks at %ipx", (cadence, first, count, pitch, reads) => {
    expect(shown(cadence, first, count, pitch)).toBe(reads);
  });

  it("keeps the same labels when the chart pans by one tick", () => {
    const named = (first: string): string[] =>
      shown("month", first, 12, 21).split(" · ").flatMap((s) => s.split("· ")).filter(Boolean);
    expect(named("2027-01-01").slice(0, 5)).toEqual(named("2026-12-01").slice(0, 5));
  });

  it("strides weeks from the calendar, not from the first tick", () => {
    const from = (first: string) =>
      fitTickLabels(axis("week", first, 6, 20), LABEL_STRIDES.week, width)
        .filter((tick) => tick.label !== "")
        .map((tick) => tick.position % 2);
    expect(from("2026-12-07")).toEqual([0, 0, 0]);
    expect(from("2026-12-14")).toEqual([0, 0, 0]);
  });

  it("keeps every tick, and returns no ticks for none", () => {
    expect(fitTickLabels(axis("month", "2026-12-01", 12, 6), LABEL_STRIDES.month, width)).toHaveLength(12);
    expect(fitTickLabels([], LABEL_STRIDES.month, width)).toEqual([]);
  });
});
