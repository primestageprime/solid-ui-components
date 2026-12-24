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
  /** A made-up forecast has a balance on every day. */
  readonly balancesCents: readonly number[];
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

/** What the others are compared with, as a card. */
export const BASELINE_FORECAST = forecast("baseline", "Baseline", 5, 9_000_000, 4_000);

/** Names that don't fit on one line of a card. The second one runs out. */
export const LONG_NAMES = [
  forecast("long-a", "Open the second shop in spring and hire two bakers", 6, 9_000_000, 35_000),
  forecast("long-b", "Raise every price by a tenth and close on Mondays", 7, 9_000_000, -48_000),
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
export const BASELINE: ForecastLine = lineOf(BASELINE_FORECAST);

/** A forecast with a P10–P90 range that starts closed and opens with time. */
export const withRange = (line: ForecastLine): ForecastLine => ({
  ...line,
  rangeCents: line.balancesCents.map((cents, i) =>
    cents === null
      ? null
      : { low: cents - i * 11_000, high: cents + i * 14_000 },
  ),
});

export const GOAL_CENTS = 16_000_000;
export const STARTING_CENTS = 9_000_000;
export const FLOOR_CENTS = 3_000_000;

const MANY_NAMES = [
  "Hire in spring",
  "Hire in autumn",
  "Raise prices",
  "Hold prices",
  "New van",
  "Lease the van",
  "Two shifts",
  "One shift",
  "Bigger kitchen",
  "Online orders",
  "Pay the loan early",
  "Longer loan",
  "Fewer suppliers",
  "Bulk buying",
  "Winter closing",
  "Open on Sundays",
  "Market stall",
  "Gift cards",
  "Solar roof",
  "Move the office",
] as const;

/** Two answers to one question have the same cash until the day they part: the
 *  second one, by its place, with that day. The first is just before it. */
const PARTS_ON: ReadonlyMap<number, number> = new Map([
  [3, 170],
  [7, 240],
]);

/** Up to 20 forecasts whose lines cross: each has its own drift, its own two
 *  waves, and one payment in or out. Some are the same as another at first. */
export const manyForecasts = (count: number): readonly SampleForecast[] =>
  MANY_NAMES.slice(0, count)
    .map(crossing)
    .map((own, k, all) => {
      const partsOn = PARTS_ON.get(k);
      if (partsOn === undefined) return own;
      const first = all[k - 1].balancesCents;
      const step = first[partsOn] - own.balancesCents[partsOn];
      return outcomeOf(own, (cents, i) =>
        i < partsOn ? first[i] : cents + step,
      );
    });

const outcomeOf = (
  forecast: SampleForecast,
  centsOn: (cents: number, day: number) => number,
): SampleForecast => {
  const balancesCents = forecast.balancesCents.map(centsOn);
  const out = balancesCents.findIndex((cents) => cents < 0);
  return {
    ...forecast,
    balancesCents,
    runsOut: out < 0 ? null : DAYS[out].start.toISOString().slice(0, 10),
  };
};

const crossing = (name: string, k: number): SampleForecast => {
  const driftCents = ((k * 7) % 20) * 2_500 - 14_000;
  const paidOn = 40 + ((k * 53) % 280);
  const paidCents = (((k * 11) % 9) - 4) * 500_000;
  const made = forecast(`many-${k}`, name, (k % 8) + 1, 9_000_000, driftCents);
  return outcomeOf(
    made,
    (cents, i) =>
      cents +
      Math.round(
        (Math.sin(i / 25 + k) - Math.sin(k)) * 1_200_000 +
          (Math.sin(i / 9 + k * 2) - Math.sin(k * 2)) * 400_000,
      ) +
      (i < paidOn ? 0 : paidCents),
  );
};
