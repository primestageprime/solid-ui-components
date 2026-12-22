import { afterEach, describe, expect, it } from "vitest";
import {
  formatShortDateRange,
  formatSpokenDateRange,
} from "./formatShortDateRange";

const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const short = (start: string, end: string): string =>
  formatShortDateRange(day(start), day(end));

const CASES: readonly (readonly [string, string, string, string])[] = [
  ["a whole year", "2027-01-01", "2027-12-31", "Jan–Dec 2027"],
  ["one whole month", "2027-01-01", "2027-01-31", "Jan 2027"],
  ["whole months across years", "2027-07-01", "2028-06-30", "Jul ’27 – Jun ’28"],
  ["February, 28 days", "2027-02-01", "2027-02-28", "Feb 2027"],
  ["February, 29 days", "2028-02-01", "2028-02-29", "Feb 2028"],
  ["February short of its leap day", "2028-02-01", "2028-02-28", "Feb 1–28 ’28"],
  ["days in one year", "2027-01-01", "2027-04-01", "Jan 1 – Apr 1 ’27"],
  ["days across years", "2027-01-01", "2028-12-30", "Jan 1 ’27 – Dec 30 ’28"],
  ["days in one month", "2027-01-01", "2027-01-14", "Jan 1–14 ’27"],
  ["the same month of two years", "2027-01-05", "2028-01-05", "Jan 5 ’27 – Jan 5 ’28"],
  ["one day", "2027-01-01", "2027-01-01", "Jan 1 ’27"],
  ["one day, the last of a month", "2027-01-31", "2027-01-31", "Jan 31 ’27"],
  ["a last-of-month end only", "2027-01-15", "2027-03-31", "Jan 15 – Mar 31 ’27"],
];

// HorizonPicker's lengths. The last day is inclusive: start + days - 1.
const HORIZONS: readonly (readonly [number, string])[] = [
  [91, "Jan 1 – Apr 1 ’27"],
  [182, "Jan 1 – Jul 1 ’27"],
  [365, "Jan–Dec 2027"],
  [730, "Jan 1 ’27 – Dec 30 ’28"],
];

const ambientZone = process.env.TZ;
afterEach(() => {
  if (ambientZone === undefined) delete process.env.TZ;
  else process.env.TZ = ambientZone;
});

describe.each([
  ["America/Los_Angeles", 480],
  ["UTC", 0],
  ["Pacific/Auckland", -780],
])("formatShortDateRange in %s", (zone, januaryOffset) => {
  it("reads the UTC calendar day", () => {
    process.env.TZ = zone;
    // Proves the zone took effect, so the cases below are not all one zone.
    expect(day("2027-01-01").getTimezoneOffset()).toBe(januaryOffset);
    for (const [name, start, end, text] of CASES)
      expect(short(start, end), name).toBe(text);
    for (const [days, text] of HORIZONS) {
      const start = day("2027-01-01");
      const last = new Date(start.getTime() + (days - 1) * 86_400_000);
      expect(formatShortDateRange(start, last), `${days} days`).toBe(text);
    }
    expect(formatSpokenDateRange(day("2027-07-01"), day("2028-06-30"))).toBe(
      "July 1, 2027 to June 30, 2028",
    );
  });
});

describe("total on odd input", () => {
  it("reads an end before the start in calendar order", () => {
    expect(short("2027-04-01", "2027-01-01")).toBe("Jan 1 – Apr 1 ’27");
    expect(short("2027-12-31", "2027-01-01")).toBe("Jan–Dec 2027");
    expect(formatSpokenDateRange(day("2027-04-01"), day("2027-01-01"))).toBe(
      "January 1, 2027 to April 1, 2027",
    );
  });

  it("reads an invalid Date as a missing value", () => {
    const invalid = new Date("not a date");
    expect(formatShortDateRange(invalid, day("2027-01-01"))).toBe("—");
    expect(formatShortDateRange(day("2027-01-01"), invalid)).toBe("—");
    expect(formatSpokenDateRange(invalid, invalid)).toBe("—");
  });

  it("says one day once", () => {
    expect(formatSpokenDateRange(day("2027-01-01"), day("2027-01-01"))).toBe(
      "January 1, 2027",
    );
  });
});
