// Invented data for the ScatterChart and ColumnChart pages.
import type { CategoryLook } from "../../src/components/CategoryMark";

export const TEAMS: readonly {
  readonly name: string;
  readonly look: CategoryLook;
}[] = [
  { name: "North", look: { shape: "triangle", color: "var(--sui-series-1)" } },
  { name: "Harbor", look: { shape: "circle", color: "var(--sui-series-5)" } },
  { name: "Cedar", look: { shape: "diamond", color: "var(--sui-series-2)" } },
  { name: "Summit", look: { shape: "square", color: "var(--sui-series-3)" } },
];

/** A stable number from 0 to 1 for a pair of integers. */
export const sample = (i: number, k: number): number => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export const dollars = (v: number): string =>
  v >= 1_000_000
    ? `$${(v / 1_000_000).toFixed(1)}M`
    : v >= 1000
      ? `$${Math.round(v / 1000)}k`
      : `$${Math.round(v)}`;
