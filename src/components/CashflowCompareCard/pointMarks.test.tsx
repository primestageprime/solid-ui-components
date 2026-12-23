import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import { boxesMeet } from "./dayMarks";
import type { LineExtent, LinesUnder } from "./linesUnder";
import { LABEL_HEIGHT } from "./placeReadout";
import { PointCaptions } from "./PointCaptions";
import {
  type PlacedCaption,
  leaderMeets,
  placeCaptions,
  pointsOn,
} from "./pointMarks";

const PLOT = { left: 0, right: 600, top: 0, bottom: 300, frameRight: 700 };
const FREE: LinesUnder = () => [];
const place = (
  points: readonly { readonly x: number; readonly y: number }[],
  lines: LinesUnder = FREE,
  { width = 100, taken = [], plot = PLOT }: {
    width?: number;
    taken?: Parameters<typeof placeCaptions>[3]["taken"];
    plot?: typeof PLOT;
  } = {},
) => placeCaptions(points, points.map(() => width), plot, { taken, lines });
const given = (caption: PlacedCaption | null | undefined): PlacedCaption => {
  if (!caption) throw new Error("no caption");
  return caption;
};
const level = (y: number): LineExtent => ({ top: y, bottom: y, selected: true });
const isOff = ({ box }: PlacedCaption, y: number): boolean =>
  box.top >= y || box.top + LABEL_HEIGHT <= y;

describe("placeCaptions", () => {
  it("puts a caption right beside its dot, with no leader", () => {
    const { box, leader } = given(place([{ x: 200, y: 100 }])[0]);
    expect(leader).toBeNull();
    expect(box.left).toBe(208);
    expect([box.top <= 100, box.top + box.height >= 100]).toEqual([true, true]);
  });

  it("keeps a caption off the line that its dot is on", () => {
    expect(isOff(given(place([{ x: 200, y: 100 }], () => [level(100)])[0]), 100)).toBe(true);
  });

  it("joins a caption that has moved away to its dot", () => {
    // A thick block around the dot: the caption goes past it.
    const block: LinesUnder = () => [{ top: 70, bottom: 135, selected: true }];
    const { box, leader } = given(place([{ x: 200, y: 100 }], block)[0]);
    expect(box.top >= 135 || box.top + LABEL_HEIGHT <= 70).toBe(true);
    expect(leader?.to.y).toBe(box.top > 100 ? box.top : box.top + LABEL_HEIGHT);
  });

  it("keeps the captions of near dots apart, and off the boxes that are there", () => {
    const taken = [{ left: 205, top: 80, width: 90, height: 16 }];
    const placed = place(
      [{ x: 200, y: 100 }, { x: 212, y: 104 }, { x: 224, y: 98 }],
      () => [level(100)],
      { taken },
    ).map(given);
    const boxes = [...placed.map(({ box }) => box), ...taken];
    const meeting = boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => boxesMeet(a, b)));
    expect(meeting).toEqual([]);
    const crossed = placed.flatMap(({ leader }) =>
      leader ? placed.filter(({ box }) => box.top !== leader.to.y && leaderMeets(leader, box)) : [],
    );
    expect(crossed).toEqual([]);
  });

  it("stays in the plot at its edges", () => {
    const placed = place([{ x: 2, y: 2 }, { x: 598, y: 298 }]).map(given);
    for (const { box } of placed) {
      expect(box.left).toBeGreaterThanOrEqual(PLOT.left);
      expect(box.left + box.width).toBeLessThanOrEqual(PLOT.right);
      expect(box.top).toBeGreaterThanOrEqual(PLOT.top);
      expect(box.top + box.height).toBeLessThanOrEqual(PLOT.bottom);
    }
  });

  it("leaves out the last captions where the chart is small", () => {
    const plot = { ...PLOT, right: 110, bottom: 60 };
    const placed = place(
      [{ x: 40, y: 30 }, { x: 55, y: 30 }, { x: 70, y: 30 }],
      FREE,
      { plot },
    );
    expect(placed[0]).not.toBeNull();
    expect(placed[2]).toBeNull();
  });

  it("moves a caption that would take the only place of another", () => {
    // Between a wall and the right edge there is room for one caption only.
    const taken = [{ left: 495, top: 0, width: 2, height: 300 }];
    const placed = place(
      [{ x: 480, y: 100 }, { x: 510, y: 100 }],
      () => [level(100), level(125)],
      { taken, plot: { ...PLOT, bottom: 145 } },
    );
    expect(placed).not.toContain(null);
  });

  it("stands near captions like stairs, so that all of them fit", () => {
    const placed = place(
      [{ x: 460, y: 100 }, { x: 510, y: 100 }, { x: 485, y: 100 }],
      () => [level(100)],
      { width: 135, plot: { ...PLOT, top: 90, right: 570 } },
    );
    expect(placed).not.toContain(null);
  });

  it("covers the upright line of a day only when it must", () => {
    const at = (uprights: readonly number[]) =>
      given(
        placeCaptions([{ x: 200, y: 100 }], [100], PLOT, {
          taken: [],
          lines: FREE,
          uprights,
        })[0],
      ).box;
    expect(at([250]).left + 100).toBeLessThan(200);
    expect(at(Array.from({ length: 60 }, (_, i) => i * 10)).left).toBe(208);
  });

  it("leaves out a caption that is wider than the plot", () => {
    expect(place([{ x: 50, y: 20 }], FREE, { width: 900 })).toEqual([null]);
  });
});

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-05T00:00:00Z"),
);
const ACTUAL = {
  id: "actual",
  name: "Actual",
  color: "teal",
  balancesCents: [100, 200, null, 400, 500],
};
const on = (day: number, lineId = "actual") => ({
  date: new Date(Date.UTC(2026, 4, day)),
  lineId,
  label: "Truck repair",
  cents: -1_250_000,
});

describe("pointsOn", () => {
  const points = (...marks: Parameters<typeof pointsOn>[0]) =>
    pointsOn(
      marks,
      DAYS,
      [{ line: ACTUAL, tone: "focus", withRange: false }],
      { xOf: (day) => day * 10, yOf: (cents) => cents },
    );

  it("puts the dot on the line on that day, with the amount and its sign", () => {
    expect(points(on(2))).toEqual([
      { x: 10, y: 200, color: "teal", label: "Truck repair", amount: "−$12,500" },
    ]);
  });

  it("leaves out a day without a balance, a day past the chart and a line that is not selected", () => {
    expect(points(on(3), on(20), on(2, "other"))).toEqual([]);
  });
});

it("draws a dot and a caption on the card, and adds none without a mark", () => {
  const shown = { kind: "one", line: ACTUAL, others: [] } as const;
  const marked = render(() => (
    <CashflowCompareCard days={DAYS} shown={shown} pointMarks={[on(2)]} />
  ));
  expect(marked.container.querySelectorAll(".sui-point-captions__dot")).toHaveLength(1);
  expect(
    marked.container.querySelector(".sui-point-captions__caption")?.textContent,
  ).toBe("Truck repair −$12,500");
  const plain = render(() => <CashflowCompareCard days={DAYS} shown={shown} />);
  expect(plain.container.querySelector(".sui-point-captions__dot")).toBeNull();
});

describe("PointCaptions", () => {
  const points = [
    { x: 100, y: 50, color: "teal", label: "Truck repair", amount: "−$12,500" },
    { x: 200, y: 60, color: undefined, label: "A month ago", amount: null },
  ];
  const placed: readonly (PlacedCaption | null)[] = [
    {
      box: { left: 80, top: 90, width: 100, height: 16 },
      leader: { from: { x: 100, y: 56 }, to: { x: 100, y: 90 } },
    },
    null,
  ];
  const draw = (hovered: boolean) =>
    render(() => (
      <PointCaptions points={points} placed={placed} hovered={hovered} onMeasure={() => {}} />
    )).container;

  it("draws each dot, the leader, and no caption where it has no room", () => {
    const root = draw(false);
    expect(root.querySelectorAll("circle")).toHaveLength(2);
    expect(root.querySelectorAll("line")).toHaveLength(1);
    expect(root.querySelectorAll(".sui-point-captions__caption--no-room")).toHaveLength(1);
  });

  it("fades the captions and keeps the dots while a day is read", () => {
    const root = draw(true);
    expect(root.querySelectorAll(".sui-point-captions--away")).toHaveLength(3);
    expect(root.querySelectorAll("circle.sui-point-captions--away")).toHaveLength(0);
  });
});
