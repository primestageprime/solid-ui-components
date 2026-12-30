import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard, type ComparedLines } from "./index";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-05T00:00:00Z"),
);
const COLORS = { a: "red", b: "blue", d: "green" };
const line = (id: keyof typeof COLORS, balancesCents: readonly number[]) => ({
  id,
  name: id,
  color: COLORS[id],
  balancesCents,
});
const A = line("a", [100, 200, 300, 400, 500]);
const B = line("b", [100, 200, 300, 900, 900]);
const D = line("d", [700, 700, 700, 700, 700]);

/** The stroke of each block, for each stretch that lines share. */
const strokesIn = (root: Element) =>
  [...root.querySelectorAll("[data-shared-run]")].map((run) =>
    [...run.querySelectorAll(".sui-cashflow-scrub-chart__line")].map((el) =>
      el.getAttribute("stroke"),
    ),
  );
const runsIn = (shown: ComparedLines) =>
  strokesIn(
    render(() => <CashflowCompareCard days={DAYS} shown={shown} />).container,
  );
const MANY: ComparedLines = { kind: "many", lines: [A, B, D], others: [] };

it("draws the days on which selected lines are equal in both colours", () => {
  expect(runsIn(MANY)).toEqual([["red", "blue"]]);
});

it("draws a lit line whole in its own colour, and no run without it", () => {
  const [lit, setLit] = createSignal<string | null>(null);
  const { container } = render(() => (
    <>
      <style>{".sui-cashflow-scrub-chart__line { stroke: rgb(9, 9, 9); }"}</style>
      <CashflowCompareCard days={DAYS} shown={MANY} litId={lit()} />
    </>
  ));
  setLit("a");
  expect(strokesIn(container)).toEqual([["red"]]);
  setLit("d");
  expect(strokesIn(container)).toEqual([]);
});

it("does the same for a pair, where a dash over the other line would not show", () => {
  expect(runsIn({ kind: "pair", primary: A, secondary: B })).toEqual([
    ["blue", "red"],
  ]);
});

it("leaves grey lines alone", () => {
  expect(runsIn({ kind: "none", lines: [A, B, D] })).toEqual([]);
});
