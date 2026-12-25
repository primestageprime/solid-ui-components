// Made-up figures for the two charts that look back as well as ahead: what
// happened against an older forecast, and the past with the forecast after it.
import type {
  CashflowCompareCardProps,
  ForecastLine,
} from "../../src/components/CashflowCompareCard";
import { dailyCells } from "../../src/components/DateAxis";

const utc = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const dayOf = (days: readonly { start: Date }[], iso: string): number =>
  days.findIndex((day) => day.start.getTime() === utc(iso).getTime());

/** A shop's cash: it falls on the 1st and 15th, and comes in on Thursdays. */
const shopCash = (
  days: readonly { start: Date }[],
  openingCents: number,
): readonly number[] => {
  let cents = openingCents;
  return days.map(({ start }) => {
    if (start.getUTCDate() === 1 || start.getUTCDate() === 15)
      cents -= 5_600_000;
    if (start.getUTCDay() === 4) cents += 2_750_000;
    if (start.getUTCDate() === 22) cents -= 300_000;
    return cents;
  });
};

const FLOOR_CENTS = 20_000_000;

const PAST = dailyCells(utc("2026-09-23"), utc("2026-12-23"));
const MADE_ON = "2026-11-23";
const MADE = dayOf(PAST, MADE_ON);
const EXPECTED = shopCash(PAST, 41_000_000);

const DIFFERENCES = [
  { date: "2026-11-26", cents: -420_000, kind: "revenue", reason: "" },
  { date: "2026-11-28", cents: 260_000, kind: "costs", reason: "" },
  { date: "2026-12-01", cents: -650_000, kind: "revenue", reason: "" },
  { date: "2026-12-03", cents: 310_000, kind: "other", reason: "" },
  {
    date: "2026-12-08",
    cents: -3_100_000,
    kind: "revenue",
    reason: "Client paid late",
  },
  {
    date: "2026-12-11",
    cents: -1_250_000,
    kind: "costs",
    reason: "Truck repair",
  },
  {
    date: "2026-12-15",
    cents: 2_400_000,
    kind: "revenue",
    reason: "Client paid",
  },
  { date: "2026-12-18", cents: 220_000, kind: "costs", reason: "" },
  { date: "2026-12-22", cents: -590_000, kind: "revenue", reason: "" },
] as const;

/** What happened: the forecast and every difference up to that day. */
const ACTUAL_CENTS = EXPECTED.map((cents, day) =>
  DIFFERENCES.reduce(
    (sum, d) => (dayOf(PAST, d.date) <= day ? sum + d.cents : sum),
    cents,
  ),
);
const ACTUAL: ForecastLine = {
  id: "actual",
  name: "Actual",
  color: "var(--sui-series-1)",
  balancesCents: ACTUAL_CENTS,
};
const OLDER: ForecastLine = {
  id: "older",
  name: `Forecast of ${MADE_ON}`,
  color: "var(--sui-series-2)",
  balancesCents: EXPECTED.map((cents, day) => (day < MADE ? null : cents)),
};

/** What happened, against a forecast that was made later than the first day. */
export const WHERE_WE_ARE: CashflowCompareCardProps = {
  days: PAST,
  shown: { kind: "pair", primary: OLDER, secondary: ACTUAL },
  startingBalanceCents: ACTUAL_CENTS[ACTUAL_CENTS.length - 1],
  startingBalanceName: "Current balance",
  floorCents: FLOOR_CENTS,
  dayMarks: [{ date: utc(MADE_ON), label: "Forecast made" }],
  differences: {
    title: "Difference from the forecast, by day",
    days: DIFFERENCES.map(({ date, cents, kind }) => ({
      date: utc(date),
      cents,
      kind,
    })),
  },
  // The three largest, the largest first.
  pointMarks: [
    ...DIFFERENCES.filter(({ reason }) => reason !== "")
      .sort((a, b) => Math.abs(b.cents) - Math.abs(a.cents))
      .map(({ date, cents, reason }) => ({
        date: utc(date),
        lineId: ACTUAL.id,
        label: reason,
        cents,
      })),
    { date: utc("2026-11-23"), lineId: ACTUAL.id, label: "A month ago" },
  ],
  dayRows: DIFFERENCES.map(({ date, cents, reason }) => ({
    date: utc(date),
    label: reason === "" ? "Difference that day" : reason,
    cents,
  })),
};

/** What happened, against a model of the same days with its range. */
export const MODEL_AND_ACTUAL: CashflowCompareCardProps = {
  days: PAST,
  shown: {
    kind: "pair",
    primary: {
      id: "model",
      name: "Modelled",
      color: "var(--sui-series-2)",
      balancesCents: EXPECTED,
      rangeCents: EXPECTED.map((cents, day) => ({
        low: cents - day * 60_000,
        high: cents + day * 70_000,
      })),
    },
    secondary: ACTUAL,
    range: "primary",
  },
  floorCents: FLOOR_CENTS,
};

const YEAR = dailyCells(utc("2026-09-23"), utc("2027-06-22"));
const TODAY = "2026-12-23";
const TODAY_AT = dayOf(YEAR, TODAY);
const CASH = shopCash(YEAR, 41_000_000);

/** The past, and after today the forecast with its range. */
export const PAST_AND_FORECAST: CashflowCompareCardProps = {
  days: YEAR,
  shown: {
    kind: "one",
    line: {
      id: "baseline",
      name: "Baseline",
      color: "var(--sui-series-1)",
      balancesCents: CASH,
      rangeCents: CASH.map((cents, day) =>
        day < TODAY_AT
          ? null
          : {
              low: cents - (day - TODAY_AT) * 38_000,
              high: cents + (day - TODAY_AT) * 44_000,
            },
      ),
    },
    others: [],
  },
  startingBalanceCents: CASH[TODAY_AT],
  startingBalanceName: "Current balance",
  floorCents: FLOOR_CENTS,
  dayMarks: [{ date: utc(TODAY), label: "Today" }],
};
