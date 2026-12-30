import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import { type DayMark, type LineY, boxesMeet, placeMarks } from "./dayMarks";
import { placeLabels } from "./placeReadout";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const PLOT = { left: 0, right: 1000, top: 0, bottom: 300, frameRight: 1100 };
const SCALE = {
  plot: PLOT,
  days: DAYS.length,
  xOf: (day: number) => day * 100 + 50,
};
const on = (day: number, label = "Today"): DayMark => ({
  date: new Date(Date.UTC(2026, 4, day)),
  label,
});
const place = (marks: readonly DayMark[], lines: readonly LineY[] = []) =>
  placeMarks(marks, DAYS, () => 60, lines, SCALE);

describe("placeMarks", () => {
  it("puts the name at the top, right of its line", () => {
    expect(place([on(3)])).toEqual([
      {
        label: "Today",
        x: 250,
        side: "right",
        box: { left: 255, top: 0, width: 60, height: 16 },
      },
    ]);
  });

  it("puts it left of a line near the plot's right edge", () => {
    const [mark] = place([on(10)]);
    expect([mark?.side, mark?.box.left]).toEqual(["left", 885]);
  });

  it("goes to the other side of a line of the chart, or under it", () => {
    // Low left of the mark, and at the top right of it.
    const rises: LineY = (day) => (day <= 2 ? 200 : 5);
    const [beside] = placeMarks([on(3)], DAYS, () => 120, [rises], SCALE);
    expect(beside?.side).toBe("left");
    const [under] = place([on(3)], [() => 8]);
    expect(under?.box.top).toBeGreaterThan(8);
  });

  it("does not count a day without a balance as a line", () => {
    expect(place([on(3)], [() => null])[0]?.box.top).toBe(0);
  });

  it("keeps two names, and each name and the other line, apart", () => {
    const [first, second] = place([on(3), on(3, "Forecast made")]);
    if (!first || !second) throw new Error("not placed");
    expect(boxesMeet(first.box, second.box)).toBe(false);
  });

  it("stays at the top when no place is free", () => {
    const everywhere = Array.from({ length: 60 }, (_, i): LineY => () => i * 5);
    expect(place([on(3)], everywhere)[0]?.box.top).toBe(0);
  });

  it("leaves out a day that is not on the chart", () => {
    expect(place([{ date: new Date("2027-01-01"), label: "x" }])).toEqual([]);
  });
});

it("keeps a reading's label off a marked day's name", () => {
  const taken = { left: 100, top: 90, width: 60, height: 16 };
  const label = {
    at: "middle",
    before: "",
    amount: "$5",
    after: " apart",
    terse: " apart",
  } as const;
  const [placed] = placeLabels(
    [{ x: 170, top: 60, bottom: 140, side: "left", labels: [label] }],
    [[50]],
    PLOT,
    { taken: [taken] },
  );
  if (!placed) throw new Error("not placed");
  const box = { left: placed.left, top: placed.y - 8, width: 50, height: 16 };
  expect(boxesMeet(box, taken)).toBe(false);
});

it("draws a marked day over the height of the plot, on whole pixels", () => {
  const { container } = render(() => (
    <CashflowCompareCard
      days={DAYS}
      shown={{
        kind: "none",
        lines: [{ id: "a", name: "Plan a", balancesCents: DAYS.map(() => 5) }],
      }}
      dayMarks={[on(3)]}
    />
  ));
  const line = container.querySelector(".sui-readout__day-mark");
  expect(Number(line?.getAttribute("x1")) % 1).toBe(0.5);
  expect(line?.getAttribute("x1")).toBe(line?.getAttribute("x2"));
  expect(
    container.querySelector(".sui-readout__day-name")?.textContent,
  ).toBe("Today");
});
