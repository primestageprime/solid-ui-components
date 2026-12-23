import { render } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { SharedRunLine, blockOf } from "./SharedRunLine";
import { toneStrokeOf } from "./lineTone";

const strokes = ["red", "green", "blue"].map((c) => toneStrokeOf("focus", c));
const mount = (points: string, lit = false, of = strokes) =>
  render(() => (
    <svg aria-hidden="true">
      <SharedRunLine points={points} strokes={of} lit={lit} />
    </svg>
  )).container;
const linesIn = (root: Element) => [
  ...root.querySelectorAll(".sui-cashflow-scrub-chart__line"),
];

it("fills the stretch with one block of each colour in turn, over one edge", () => {
  const root = mount("0,0 100,0");
  expect(
    linesIn(root).map((el) =>
      ["stroke", "stroke-dasharray", "stroke-dashoffset"].map((name) =>
        el.getAttribute(name),
      ),
    ),
  ).toEqual([
    ["red", "12 24", "0"],
    ["green", "12 24", "-12"],
    ["blue", "12 24", "-24"],
  ]);
  expect(
    root.querySelectorAll(".sui-cashflow-scrub-chart__outline"),
  ).toHaveLength(1);
});

it("shortens the blocks where the stretch has no room for every colour", () => {
  expect(blockOf(300, 3)).toBe(12);
  expect(blockOf(18, 3)).toBe(6);
});

it("draws one stroke as a whole line", () => {
  const [line, ...rest] = linesIn(
    mount("0,0 100,0", true, [toneStrokeOf("focus", "green")]),
  );
  expect(rest).toEqual([]);
  expect(line.getAttribute("stroke-dasharray")).toBe(
    "var(--sui-chart-focus-dash, none)",
  );
});
