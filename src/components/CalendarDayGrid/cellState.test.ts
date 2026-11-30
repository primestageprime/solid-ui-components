// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  type BlockRange,
  type Clock,
  cellKind,
  cellState,
  progressStep,
} from "./cellState";

// Algebra Driven Design: the laws come first, the arithmetic is whatever satisfies them.
// cellState : (day, block, now) -> past | current(progress) | future
//   totality     every (day, block, now) lands in exactly one of the three
//   day order    day < now.day => past;  day > now.day => future  (whatever the minute)
//   same day     end <= minute => past;  start <= minute < end => current;  minute < start => future
//   progress     current => 0 <= progress < 1, and progress grows with the minute
//   monotone     advancing `now` never moves a cell backwards (future -> current -> past only)
//   empty block  end <= start is never current
// cellKind     : a cell with a reason is "n/a" whatever the clock; otherwise the state
// progressStep : (fraction, steps) -> 0..steps, monotone, 0 at 0, steps at 1

const MORNING: BlockRange = { start: 540, end: 720 }; // 9-12
const AFTERNOON: BlockRange = { start: 780, end: 960 }; // 1-4
const BLOCKS = [MORNING, AFTERNOON];
const DAYS = [0, 1, 2, 3, 4];
const MINUTES = [0, 539, 540, 541, 630, 719, 720, 750, 780, 900, 959, 960, 1439];
const RANK = { past: 0, current: 1, future: 2 } as const;

const clocks = (): Clock[] => DAYS.flatMap((day) => MINUTES.map((minute) => ({ day, minute })));

describe("cellState laws", () => {
  it("totality: every input lands in exactly one of past | current | future", () => {
    for (const now of clocks())
      for (const day of DAYS)
        for (const block of BLOCKS) {
          const s = cellState(day, block, now);
          expect(["past", "current", "future"]).toContain(s.state);
          if (s.state === "current") expect(typeof s.progress).toBe("number");
        }
  });

  it("day order: an earlier day is past and a later day is future, whatever the minute", () => {
    for (const now of clocks())
      for (const block of BLOCKS) {
        if (now.day > 0) expect(cellState(now.day - 1, block, now).state).toBe("past");
        expect(cellState(now.day + 1, block, now).state).toBe("future");
      }
  });

  it("same day: the block's own bounds decide, end exclusive and start inclusive", () => {
    const now = (minute: number): Clock => ({ day: 2, minute });
    expect(cellState(2, MORNING, now(539)).state).toBe("future");
    expect(cellState(2, MORNING, now(540)).state).toBe("current");
    expect(cellState(2, MORNING, now(719)).state).toBe("current");
    expect(cellState(2, MORNING, now(720)).state).toBe("past");
    expect(cellState(2, AFTERNOON, now(720)).state).toBe("future");
    expect(cellState(2, AFTERNOON, now(780)).state).toBe("current");
    expect(cellState(2, AFTERNOON, now(960)).state).toBe("past");
  });

  it("progress: current cells carry 0 <= progress < 1 that grows with the minute", () => {
    let last = -1;
    for (let minute = MORNING.start; minute < MORNING.end; minute++) {
      const s = cellState(2, MORNING, { day: 2, minute });
      expect(s.state).toBe("current");
      if (s.state !== "current") continue;
      expect(s.progress).toBeGreaterThanOrEqual(0);
      expect(s.progress).toBeLessThan(1);
      expect(s.progress).toBeGreaterThan(last);
      last = s.progress;
    }
    const mid = cellState(2, MORNING, { day: 2, minute: 630 });
    expect(mid.state === "current" && mid.progress).toBeCloseTo(0.5, 10);
  });

  it("monotone: advancing the clock never moves a cell backwards", () => {
    const sorted = clocks().sort((a, b) => a.day - b.day || a.minute - b.minute);
    for (const day of DAYS)
      for (const block of BLOCKS) {
        let rank = 2;
        for (const now of sorted) {
          const r = RANK[cellState(day, block, now).state];
          expect(r).toBeLessThanOrEqual(rank);
          rank = r;
        }
      }
  });

  it("empty block: a block that ends when it starts is never current", () => {
    const empty: BlockRange = { start: 600, end: 600 };
    for (const now of clocks()) expect(cellState(now.day, empty, now).state).not.toBe("current");
  });
});

describe("cellKind", () => {
  it("a reason makes the cell n/a whatever the clock; otherwise the state passes through", () => {
    for (const now of clocks())
      for (const block of BLOCKS) {
        const s = cellState(now.day, block, now);
        expect(cellKind({ reason: "Out" }, s)).toBe("n/a");
        expect(cellKind({ client: "acme", what: "x" }, s)).toBe(s.state);
      }
  });
});

describe("progressStep laws", () => {
  const STEPS = 20;
  it("bounds: 0 at 0, steps at 1, and never outside 0..steps", () => {
    expect(progressStep(0, STEPS)).toBe(0);
    expect(progressStep(1, STEPS)).toBe(STEPS);
    expect(progressStep(-3, STEPS)).toBe(0);
    expect(progressStep(7, STEPS)).toBe(STEPS);
    expect(progressStep(Number.NaN, STEPS)).toBe(0);
  });
  it("monotone and integer across the unit interval", () => {
    let last = -1;
    for (let i = 0; i <= 1000; i++) {
      const step = progressStep(i / 1000, STEPS);
      expect(Number.isInteger(step)).toBe(true);
      expect(step).toBeGreaterThanOrEqual(last);
      last = step;
    }
  });
  it("rounds down: a fill never runs ahead of the clock", () => {
    expect(progressStep(0.049, STEPS)).toBe(0);
    expect(progressStep(0.05, STEPS)).toBe(1);
    expect(progressStep(0.999, STEPS)).toBe(19);
  });
});
