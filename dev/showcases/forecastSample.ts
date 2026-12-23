// Made-up forecasts for the showcases of the parts that compare them:
// OutcomeCards, CashflowCompareCard and NamedPair.
import type { ForecastLine } from "../../src/components/CashflowCompareCard";
import { dailyCells } from "../../src/components/DateAxis";

export const DAYS = dailyCells(
  new Date("2026-01-01T00:00:00Z"),
  new Date("2026-12-31T00:00:00Z"),
);

/** A drift each day, a wave, and a pay day every 14th day. */
const balances = (openingCents: number, driftCents: number): number[] =>
  DAYS.map((_, i) =>
    Math.round(
      openingCents +
        driftCents * i +
        Math.sin(i / 40) * 2_500_000 -
        (i % 14) * 60_000,
    ),
  );

export interface SampleForecast extends ForecastLine {
  readonly color: string;
  readonly monthlyCents: number;
  readonly runsOut: string | null;
}

const forecast = (
  id: string,
  name: string,
  series: number,
  openingCents: number,
  driftCents: number,
): SampleForecast => {
  const balancesCents = balances(openingCents, driftCents);
  const out = balancesCents.findIndex((cents) => cents < 0);
  return {
    id,
    name,
    color: `var(--sui-series-${series})`,
    balancesCents,
    monthlyCents: Math.round((driftCents * 365) / 12),
    runsOut: out < 0 ? null : DAYS[out].start.toISOString().slice(0, 10),
  };
};

export const FORECASTS = [
  forecast("busy", "Busy summer", 1, 9_000_000, 35_000),
  forecast("quiet", "Quiet winter", 2, 11_000_000, -12_000),
  forecast("lean", "Lean plan", 3, 9_000_000, 12_000),
  forecast("shop", "Second shop", 4, 9_000_000, -48_000),
] as const;

/** The same forecasts with no colour of their own, for a chart that draws them
 *  in the theme's colour. */
const lineOf = ({ id, name, balancesCents }: SampleForecast): ForecastLine => ({
  id,
  name,
  balancesCents,
});
export const [BUSY, QUIET, LEAN, SHOP] = [
  lineOf(FORECASTS[0]),
  lineOf(FORECASTS[1]),
  lineOf(FORECASTS[2]),
  lineOf(FORECASTS[3]),
];

/** What the others are compared with. */
export const BASELINE: ForecastLine = {
  id: "baseline",
  name: "Baseline",
  balancesCents: balances(9_000_000, 4_000),
};

/** A forecast with a P10–P90 range that starts closed and opens with time. */
export const withRange = (line: ForecastLine): ForecastLine => ({
  ...line,
  rangeCents: line.balancesCents.map((cents, i) => ({
    low: cents - i * 11_000,
    high: cents + i * 14_000,
  })),
});

export const GOAL_CENTS = 16_000_000;
export const STARTING_CENTS = 9_000_000;
export const FLOOR_CENTS = 3_000_000;
