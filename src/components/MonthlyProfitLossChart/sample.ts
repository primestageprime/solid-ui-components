// Made-up categories, for the showcase and the tests.
import { map, mean, pluck } from "../../fn";
import { categoryLookOf } from "../CategoryMark";
import type { ProfitLossCategory } from "./types";

export const SAMPLE_SPAN = ["2026-11-15", "2027-11-14"] as const;
export const SAMPLE_MONTHS: readonly string[] = [
  "2026-11",
  "2026-12",
  "2027-01",
  "2027-02",
  "2027-03",
  "2027-04",
  "2027-05",
  "2027-06",
  "2027-07",
  "2027-08",
  "2027-09",
  "2027-10",
  "2027-11",
];

/** One category: a level, a swing over the year, and the months it is off in. */
const categoryOf = (
  place: number,
  id: string,
  label: string,
  revenue: number,
  expense: number,
  off: readonly string[] = [],
): ProfitLossCategory => {
  const months = map((month, i) => {
    const on = off.includes(month) ? 0.2 : 1;
    const revenueCents = Math.round(
      revenue * on * (1 + 0.35 * Math.sin((i + place) / 2)),
    );
    const expenseCents = Math.round(
      expense * on * (1 + 0.2 * Math.cos((i + place) / 3)),
    );
    return {
      month,
      revenueCents,
      expenseCents,
      netCents: revenueCents - expenseCents,
      off: off.includes(month),
    };
  }, SAMPLE_MONTHS);
  return {
    id,
    label,
    look: categoryLookOf(place),
    months,
    averageCents: mean(pluck("netCents", months)),
  };
};

export const SAMPLE_CATEGORIES: readonly ProfitLossCategory[] = [
  categoryOf(0, "roofs", "Roofs", 6_800_000, 4_100_000),
  categoryOf(1, "gutters", "Gutters", 2_400_000, 2_600_000),
  categoryOf(2, "solar", "Solar panels", 5_200_000, 3_300_000, [
    "2027-02",
    "2027-03",
    "2027-04",
  ]),
  categoryOf(3, "repairs", "Repairs", 1_900_000, 1_100_000),
];

/** "$19.6k", with a true minus sign. */
export const sampleShort = (cents: number): string => {
  const thousands = Math.round(Math.abs(cents) / 10_000) / 10;
  return `${cents < 0 && thousands !== 0 ? "−" : ""}$${thousands}${thousands === 0 ? "" : "k"}`;
};
export const sampleFull = (cents: number): string =>
  `${cents < 0 ? "-" : ""}$${Math.round(Math.abs(cents) / 100).toLocaleString("en-US")}`;
