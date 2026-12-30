// ============================================
// Accordion — single-open reducer laws (Algebra Driven Design, written first)
// The reducer is pure: a list of sections, the open id (or null) and a click
// produce the next open id. The laws are the Prompt's three plus the ones
// that make them composable:
//   1. at most one open, and only an openable section can be it;
//   2. opening an empty section (count 0) is identity;
//   3. opening the open section is identity;
//   4. opening an openable section yields that section, so a click is idempotent;
//   5. normalizeOpen is idempotent and a no-op on any openSection result;
//   6. splitAround partitions the sections around the open one in order.
// ============================================
import { describe, expect, it } from "vitest";
import {
  type OpenId,
  type SingleOpenSection,
  isOpenable,
  normalizeOpen,
  openSection,
  splitAround,
} from "./singleOpen";

const S = (id: string, count?: number): SingleOpenSection => ({ id, count });

const QUEUE: SingleOpenSection[] = [
  S("questions", 3),
  S("acceptance", 1),
  S("consent", 0),
  S("blocked", 2),
  S("late", 0),
  S("stuck", 1),
];

/** Every section list a small accordion can be in: 0..4 sections, counts 0/1/undefined. */
const CASES: SingleOpenSection[][] = [];
const COUNTS: (number | undefined)[] = [0, 1, undefined];
for (let n = 0; n <= 4; n++) {
  const total = COUNTS.length ** n;
  for (let k = 0; k < total; k++) {
    let rest = k;
    const list: SingleOpenSection[] = [];
    for (let i = 0; i < n; i++) {
      list.push(S(`s${i}`, COUNTS[rest % COUNTS.length]));
      rest = Math.floor(rest / COUNTS.length);
    }
    CASES.push(list);
  }
}
const openStates = (sections: SingleOpenSection[]): OpenId[] => [
  null,
  "missing",
  ...sections.map((s) => s.id),
];
const clicks = (sections: SingleOpenSection[]): string[] => [
  "missing",
  ...sections.map((s) => s.id),
];

describe("isOpenable", () => {
  it("is false only for a count of exactly 0", () => {
    expect(isOpenable(S("a", 0))).toBe(false);
    expect(isOpenable(S("a", 1))).toBe(true);
    expect(isOpenable(S("a", 12))).toBe(true);
    expect(isOpenable(S("a"))).toBe(true);
  });
});

describe("openSection laws", () => {
  it("law 1: the result is null or the id of exactly one openable section", () => {
    for (const sections of CASES) {
      for (const open of openStates(sections)) {
        for (const id of clicks(sections)) {
          const next = openSection(sections, open, id);
          if (next === null) continue;
          const matches = sections.filter((s) => s.id === next);
          expect(matches).toHaveLength(1);
          expect(isOpenable(matches[0])).toBe(true);
        }
      }
    }
  });

  it("law 2: opening an empty section is identity", () => {
    expect(openSection(QUEUE, "questions", "consent")).toBe("questions");
    expect(openSection(QUEUE, null, "late")).toBe(null);
    for (const sections of CASES) {
      for (const open of openStates(sections)) {
        for (const s of sections.filter((s) => !isOpenable(s))) {
          expect(openSection(sections, open, s.id)).toBe(
            normalizeOpen(sections, open),
          );
        }
      }
    }
  });

  it("law 3: opening the open section is identity", () => {
    expect(openSection(QUEUE, "blocked", "blocked")).toBe("blocked");
    for (const sections of CASES) {
      for (const s of sections.filter(isOpenable)) {
        expect(openSection(sections, s.id, s.id)).toBe(s.id);
      }
    }
  });

  it("law 4: opening an openable section yields it, so a click is idempotent", () => {
    expect(openSection(QUEUE, "questions", "stuck")).toBe("stuck");
    for (const sections of CASES) {
      for (const open of openStates(sections)) {
        for (const s of sections.filter(isOpenable)) {
          const once = openSection(sections, open, s.id);
          expect(once).toBe(s.id);
          expect(openSection(sections, once, s.id)).toBe(once);
        }
      }
    }
  });

  it("an unknown id is identity (after normalising)", () => {
    expect(openSection(QUEUE, "late", "nope")).toBe(null);
    expect(openSection(QUEUE, "stuck", "nope")).toBe("stuck");
  });
});

describe("normalizeOpen laws", () => {
  it("drops an open id that is missing or empty, keeps an openable one", () => {
    expect(normalizeOpen(QUEUE, "consent")).toBe(null);
    expect(normalizeOpen(QUEUE, "nope")).toBe(null);
    expect(normalizeOpen(QUEUE, null)).toBe(null);
    expect(normalizeOpen(QUEUE, "acceptance")).toBe("acceptance");
  });

  it("law 5: idempotent, and a no-op on every openSection result", () => {
    for (const sections of CASES) {
      for (const open of openStates(sections)) {
        const once = normalizeOpen(sections, open);
        expect(normalizeOpen(sections, once)).toBe(once);
        for (const id of clicks(sections)) {
          const next = openSection(sections, open, id);
          expect(normalizeOpen(sections, next)).toBe(next);
        }
      }
    }
  });
});

describe("splitAround laws", () => {
  it("law 6: above ++ [open] ++ below is the input, in order", () => {
    for (const sections of CASES) {
      for (const open of openStates(sections)) {
        const { above, open: current, below } = splitAround(sections, open);
        const joined = current
          ? [...above, current, ...below]
          : [...above, ...below];
        expect(joined).toEqual(sections);
        if (current) expect(current.id).toBe(open);
      }
    }
  });

  it("with nothing open, everything is above and nothing pins below", () => {
    const parts = splitAround(QUEUE, null);
    expect(parts.open).toBeUndefined();
    expect(parts.above).toEqual(QUEUE);
    expect(parts.below).toEqual([]);
  });

  it("the sections below the open one are the ones that pin", () => {
    const parts = splitAround(QUEUE, "blocked");
    expect(parts.below.map((s) => s.id)).toEqual(["late", "stuck"]);
  });
});
