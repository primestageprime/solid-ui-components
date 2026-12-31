import { describe, expect, it } from "vitest";
import type { Span } from "./readout";
import { stackDown } from "./stackDown";

const span = (x: number, n: number): Span => ({
  x,
  top: 0,
  bottom: 10,
  side: "right",
  labels: Array.from({ length: n }, (_, i) => ({
    at: "middle",
    before: "",
    amount: `${x}-${i}`,
    after: "",
    terse: "",
  })),
});
const ys = (spans: readonly Span[]) => stackDown(spans, 18, 0, 200).map((r) => r.y);

describe("stackDown", () => {
  it("puts rows under their day", () => {
    expect(ys([span(50, 2)])).toEqual([59, 77]);
  });
  it("moves a later span's row below the one before", () => {
    expect(ys([span(50, 1), span(52, 1)])).toEqual([59, 77]);
  });
  it("holds the last row inside the plot, lifting the ones above", () => {
    expect(ys([span(195, 2)])).toEqual([173, 191]);
  });
});
