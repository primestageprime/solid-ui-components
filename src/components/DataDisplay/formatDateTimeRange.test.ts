// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { formatDateTimeRange } from "./formatDateTimeRange";

describe("formatDateTimeRange", () => {
  it("datetime mode, same day, both endpoints — collapses to single date with two times", () => {
    // Local-time construction: one local day in every host zone.
    const start = new Date(2026, 1, 13, 8, 30).toISOString();
    const end = new Date(2026, 1, 13, 14, 15).toISOString();
    expect(formatDateTimeRange(start, end)).toBe("2026-02-13 08:30 — 14:15");
  });

  it("datetime mode, cross-day, both endpoints — keeps both dates with both times", () => {
    expect(
      formatDateTimeRange("2026-02-13T08:30:00Z", "2026-02-15T14:15:00Z"),
    ).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} — \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/,
    );
  });

  it("datetime mode, no end — appends 'ongoing' suffix", () => {
    expect(formatDateTimeRange("2026-02-13T08:30:00Z")).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} — ongoing$/,
    );
    expect(formatDateTimeRange("2026-02-13T08:30:00Z", null)).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} — ongoing$/,
    );
  });

  it("date mode, both endpoints — renders dates only, no times", () => {
    expect(
      formatDateTimeRange(
        "2026-02-13T08:30:00Z",
        "2026-02-15T14:15:00Z",
        "date",
      ),
    ).toMatch(/^\d{4}-\d{2}-\d{2} — \d{4}-\d{2}-\d{2}$/);
  });

  it("date mode, no end — appends 'ongoing' suffix", () => {
    expect(
      formatDateTimeRange("2026-02-13T08:30:00Z", undefined, "date"),
    ).toMatch(/^\d{4}-\d{2}-\d{2} — ongoing$/);
  });

  it("zero-pads single-digit month / day / hour / minute", () => {
    // Use a local-time-construction ISO so different host TZs all see the
    // same wall-clock date/time, since the formatter reads via getMonth()
    // / getHours() etc. (host-local).
    const localIso = new Date(2026, 0, 5, 7, 3).toISOString();
    const out = formatDateTimeRange(localIso);
    expect(out).toMatch(/2026-01-05 07:03/);
  });
});

const ambientZone = process.env.TZ;
afterEach(() => {
  if (ambientZone === undefined) delete process.env.TZ;
  else process.env.TZ = ambientZone;
});

describe.each([
  [
    "America/Los_Angeles",
    480,
    "2026-12-31 22:00 — 2027-01-01 02:30",
    "2026-12-31 22:00 — ongoing",
  ],
  ["UTC", 0, "2027-01-01 06:00 — 10:30", "2027-01-01 06:00 — ongoing"],
  [
    "Pacific/Auckland",
    -780,
    "2027-01-01 19:00 — 23:30",
    "2027-01-01 19:00 — ongoing",
  ],
])("formatDateTimeRange in %s", (zone, januaryOffset, closed, open) => {
  const inZone = (): void => {
    process.env.TZ = zone;
    // Proves the zone took effect, so the cases below are not all one zone.
    expect(new Date("2027-01-01T00:00:00Z").getTimezoneOffset()).toBe(
      januaryOffset,
    );
  };

  it("date mode prints each day as written", () => {
    inZone();
    for (const time of [
      "",
      "T00:00:00Z",
      "T00:00:00.000Z",
      "T00:00:00",
      "T23:30:00-08:00",
    ]) {
      const start = `2027-01-01${time}`;
      expect(
        formatDateTimeRange(start, `2027-12-31${time}`, "date"),
        `time part "${time}"`,
      ).toBe("2027-01-01 — 2027-12-31");
      expect(
        formatDateTimeRange(start, null, "date"),
        `time part "${time}", no end`,
      ).toBe("2027-01-01 — ongoing");
    }
  });

  it("datetime mode shows points in time in local time", () => {
    inZone();
    const start = "2027-01-01T06:00:00Z";
    expect(formatDateTimeRange(start, "2027-01-01T10:30:00Z")).toBe(closed);
    expect(formatDateTimeRange(start)).toBe(open);
  });
});

describe("date mode without a leading ISO day", () => {
  it.each([
    ["start", "not a date", "2027-12-31"],
    ["start, no end", "Jan 1, 2027", null],
    ["end", "2027-01-01", "12/31/2027"],
  ])("shows the missing-value mark for a bad %s", (_name, start, end) => {
    expect(formatDateTimeRange(start, end, "date")).toBe("—");
  });
});
