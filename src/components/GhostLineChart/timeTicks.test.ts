// Laws for the GhostLineChart time model, written before the functions
// (Algebra Driven Design). Local time throughout: the HUD reads a wall clock.
import { describe, expect, it } from "vitest";
import {
  type ResolvedTickStrategy,
  formatTick,
  inDomain,
  nearestPoint,
  resolveTickStrategy,
  snapTime,
  stepTime,
  tickTimes,
} from "./timeTicks";

const at = (y: number, mo: number, d: number, h = 0, mi = 0): number =>
  new Date(y, mo - 1, d, h, mi).getTime();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

// A Wednesday. 7:00 to 12:00 is the mockup's 5-hour window.
const W5: [number, number] = [at(2026, 11, 25, 7), at(2026, 11, 25, 12)];
const WEEK: [number, number] = [at(2026, 11, 23), at(2026, 11, 30)];

const isSortedStrict = (xs: number[]): boolean =>
  xs.every((x, i) => i === 0 || xs[i - 1] < x);

describe("tickTimes laws", () => {
  const cases: [string, [number, number], ResolvedTickStrategy][] = [
    ["hourly over 5 hours", W5, "hourly"],
    ["daily over a week", WEEK, "daily"],
    ["hourly over a week", WEEK, "hourly"],
    ["daily over 5 hours", W5, "daily"],
  ];
  for (const [name, domain, strategy] of cases) {
    it(`${name}: every tick lies inside the domain`, () => {
      for (const t of tickTimes(domain, strategy)) {
        expect(t).toBeGreaterThanOrEqual(domain[0]);
        expect(t).toBeLessThanOrEqual(domain[1]);
      }
    });
    it(`${name}: ticks are strictly increasing`, () => {
      expect(isSortedStrict(tickTimes(domain, strategy))).toBe(true);
    });
  }

  it("hourly ticks sit on the whole hour", () => {
    for (const t of tickTimes(W5, "hourly")) {
      const d = new Date(t);
      expect(d.getMinutes()).toBe(0);
      expect(d.getSeconds()).toBe(0);
    }
  });
  it("hourly over 7:00..12:00 yields 7, 8, 9, 10, 11, 12", () => {
    expect(tickTimes(W5, "hourly").map((t) => new Date(t).getHours())).toEqual(
      [7, 8, 9, 10, 11, 12],
    );
  });
  it("daily ticks sit on local midnight", () => {
    for (const t of tickTimes(WEEK, "daily")) {
      const d = new Date(t);
      expect(d.getHours()).toBe(0);
      expect(d.getMinutes()).toBe(0);
    }
  });
  it("daily over a 7-day window yields 8 midnights (both ends included)", () => {
    expect(tickTimes(WEEK, "daily")).toHaveLength(8);
  });
  it("daily over a 5-hour mid-day window yields no tick", () => {
    expect(tickTimes(W5, "daily")).toEqual([]);
  });
  it("monotone in the domain: a wider domain's ticks contain a narrower one's", () => {
    const narrow = tickTimes(W5, "hourly");
    const wide = tickTimes([W5[0] - DAY, W5[1] + DAY], "hourly");
    for (const t of narrow) expect(wide).toContain(t);
  });
  it("an inverted or empty domain yields no ticks", () => {
    expect(tickTimes([W5[1], W5[0]], "hourly")).toEqual([]);
  });
  it("daily may carry an offset so a tick can sit at noon (label mid-day)", () => {
    const noon = tickTimes(WEEK, "daily", { offsetMs: 12 * HOUR });
    expect(noon).toHaveLength(7);
    for (const t of noon) expect(new Date(t).getHours()).toBe(12);
  });
});

describe("resolveTickStrategy", () => {
  it("passes an explicit strategy through unchanged", () => {
    expect(resolveTickStrategy("hourly", WEEK)).toBe("hourly");
    expect(resolveTickStrategy("daily", W5)).toBe("daily");
  });
  it("auto picks hourly up to 36 hours and daily beyond", () => {
    expect(resolveTickStrategy("auto", W5)).toBe("hourly");
    expect(resolveTickStrategy("auto", [W5[0], W5[0] + 36 * HOUR])).toBe(
      "hourly",
    );
    expect(resolveTickStrategy("auto", [W5[0], W5[0] + 37 * HOUR])).toBe(
      "daily",
    );
    expect(resolveTickStrategy("auto", WEEK)).toBe("daily");
  });
});

describe("formatTick", () => {
  it("hourly reads as a 12-hour clock without minutes", () => {
    expect(formatTick(at(2026, 11, 25, 7), "hourly")).toBe("7 AM");
    expect(formatTick(at(2026, 11, 25, 12), "hourly")).toBe("12 PM");
    expect(formatTick(at(2026, 11, 25, 0), "hourly")).toBe("12 AM");
    expect(formatTick(at(2026, 11, 25, 23), "hourly")).toBe("11 PM");
  });
  it("daily reads as the short weekday", () => {
    expect(formatTick(at(2026, 11, 23), "daily")).toBe("Mon");
    expect(formatTick(at(2026, 11, 25, 12), "daily")).toBe("Wed");
  });
});

describe("snapTime laws", () => {
  const origin = W5[0];
  const cadence = 10 * MIN;
  const samples = [0, 1, 4.9, 5, 5.1, 9, 10, 37.5, 123.4].map(
    (m) => origin + m * MIN,
  );
  it("is idempotent", () => {
    for (const t of samples) {
      const s = snapTime(t, cadence, origin);
      expect(snapTime(s, cadence, origin)).toBe(s);
    }
  });
  it("lands on the cadence grid anchored at origin", () => {
    for (const t of samples) {
      expect((snapTime(t, cadence, origin) - origin) % cadence).toBe(0);
    }
  });
  it("moves by at most half a cadence", () => {
    for (const t of samples) {
      expect(Math.abs(snapTime(t, cadence, origin) - t)).toBeLessThanOrEqual(
        cadence / 2,
      );
    }
  });
  it("a grid point is its own snap", () => {
    expect(snapTime(origin + 30 * MIN, cadence, origin)).toBe(origin + 30 * MIN);
  });
});

describe("stepTime laws", () => {
  const cadence = 10 * MIN;
  const t0 = W5[0] + 60 * MIN;
  it("zero steps is the identity", () => {
    expect(stepTime(t0, 0, cadence, W5)).toBe(t0);
  });
  it("a step forward then back returns home when neither end clamps", () => {
    expect(stepTime(stepTime(t0, 1, cadence, W5), -1, cadence, W5)).toBe(t0);
    expect(stepTime(stepTime(t0, 6, cadence, W5), -6, cadence, W5)).toBe(t0);
  });
  it("never leaves the domain", () => {
    expect(stepTime(W5[1] - MIN, 1, cadence, W5)).toBe(W5[1]);
    expect(stepTime(W5[0] + MIN, -1, cadence, W5)).toBe(W5[0]);
    expect(stepTime(t0, 1000, cadence, W5)).toBe(W5[1]);
    expect(stepTime(t0, -1000, cadence, W5)).toBe(W5[0]);
  });
  it("one step moves exactly one cadence inside the domain", () => {
    expect(stepTime(t0, 1, cadence, W5) - t0).toBe(cadence);
    expect(t0 - stepTime(t0, -1, cadence, W5)).toBe(cadence);
  });
  it("snaps an off-grid start to the grid before stepping", () => {
    const off = W5[0] + 63 * MIN; // 8:03 → grid 8:00 → +1 = 8:10
    expect(stepTime(off, 1, cadence, W5)).toBe(W5[0] + 70 * MIN);
  });
});

describe("inDomain", () => {
  it("is inclusive at both ends and false outside", () => {
    expect(inDomain(W5[0], W5)).toBe(true);
    expect(inDomain(W5[1], W5)).toBe(true);
    expect(inDomain(W5[0] - 1, W5)).toBe(false);
    expect(inDomain(W5[1] + 1, W5)).toBe(false);
  });
});

describe("nearestPoint", () => {
  const pts = [0, 10, 20, 30].map((m) => ({ time: W5[0] + m * MIN, value: m }));
  it("returns null for no points", () => {
    expect(nearestPoint([], W5[0])).toBeNull();
  });
  it("returns the point with the smallest time distance", () => {
    expect(nearestPoint(pts, W5[0] + 14 * MIN)?.value).toBe(10);
    expect(nearestPoint(pts, W5[0] + 16 * MIN)?.value).toBe(20);
  });
  it("an exact time returns that point", () => {
    expect(nearestPoint(pts, W5[0] + 20 * MIN)?.value).toBe(20);
  });
  it("is the identity on its own point's time", () => {
    for (const p of pts) expect(nearestPoint(pts, p.time)).toBe(p);
  });
});
