// @vitest-environment node
/**
 * NavTabs' two pure decisions, as printed tables, plus seeded runs of the
 * rules a reader relies on: the current tab shows, and the order never changes.
 */
import { describe, expect, it } from "vitest";
import { join, map } from "../../fn";
import { type NavFoldInput, navFold, tabForKey } from "./fold";

const PAGES = [100, 100, 100, 100, 100, 100];
const GAP = 8;
const MENU = 48;

const row = (width: number, current: number, menuOnly: number[], widths = PAGES): string => {
  const fold = navFold({
    containerWidth: width,
    tabWidths: widths,
    gapPx: GAP,
    kebabReservePx: MENU,
    activeIndex: current,
    menuOnly,
  });
  const list = (xs: number[]) => `[${join(",", map(String, xs))}]`;
  return join("  ", [
    String(width).padStart(5),
    String(current).padStart(7),
    list(menuOnly).padEnd(8),
    `strip ${list(fold.inline)}  menu ${list(fold.overflow)}`,
  ]);
};

describe("navFold — table", () => {
  it("prints the fold table", () => {
    const table = join("\n", [
      "width  current  menuOnly  decision",
      row(640, 0, []),
      row(639, 0, []),
      row(520, 0, []),
      row(520, 5, []),
      row(300, 0, []),
      row(300, 4, []),
      row(100, 4, []),
      row(0, 4, []),
      row(0, -1, []),
      // Two closed pages: the menu is always there, so its 48px always counts.
      row(640, 0, [2, 3]),
      row(471, 0, [2, 3]),
      // A closed page that is current shows, in its own place.
      row(640, 3, [2, 3]),
      row(300, 3, [2, 3]),
      // No layout: only the closed pages are in the menu.
      row(640, 0, [2, 3], [0, 0, 0, 0, 0, 0]),
      row(640, -1, [], []),
    ]);
    expect(table).toMatchInlineSnapshot(`
      "width  current  menuOnly  decision
        640        0  []        strip [0,1,2,3,4,5]  menu []
        639        0  []        strip [0,1,2,3,4]  menu [5]
        520        0  []        strip [0,1,2,3]  menu [4,5]
        520        5  []        strip [0,1,2,5]  menu [3,4]
        300        0  []        strip [0,1]  menu [2,3,4,5]
        300        4  []        strip [0,4]  menu [1,2,3,5]
        100        4  []        strip [4]  menu [0,1,2,3,5]
          0        4  []        strip [4]  menu [0,1,2,3,5]
          0       -1  []        strip []  menu [0,1,2,3,4,5]
        640        0  [2,3]     strip [0,1,4,5]  menu [2,3]
        471        0  [2,3]     strip [0,1,4]  menu [2,3,5]
        640        3  [2,3]     strip [0,1,3,4,5]  menu [2]
        300        3  [2,3]     strip [0,3]  menu [1,2,4,5]
        640        0  [2,3]     strip [0,1,4,5]  menu [2,3]
        640       -1  []        strip []  menu []"
    `);
  });
});

const rng = (seed: number) => {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
};

const arbitrary = (seed: number): NavFoldInput => {
  const next = rng(seed);
  const n = Math.floor(next() * 10);
  const tabWidths = Array.from({ length: n }, () => 20 + Math.floor(next() * 200));
  return {
    containerWidth: Math.floor(next() * 1400),
    tabWidths,
    gapPx: GAP,
    kebabReservePx: MENU,
    activeIndex: Math.floor(next() * (n + 1)) - 1,
    menuOnly: tabWidths.flatMap((_, i) => (next() < 0.25 ? [i] : [])),
  };
};

const forAll = (check: (input: NavFoldInput) => void) => {
  for (let seed = 1; seed <= 2000; seed++) check(arbitrary(seed));
};

describe("navFold — rules", () => {
  it("puts every tab in exactly one list, and never reorders", () => {
    forAll((input) => {
      const { inline, overflow } = navFold(input);
      const ascending = (xs: number[]) => xs.every((x, i) => i === 0 || xs[i - 1] < x);
      expect(ascending(inline) && ascending(overflow)).toBe(true);
      expect([...inline, ...overflow].sort((a, b) => a - b)).toEqual(
        input.tabWidths.map((_, i) => i),
      );
    });
  });

  it("always shows the current tab, menu-only or not", () => {
    forAll((input) => {
      if (input.activeIndex < 0) return;
      expect(navFold(input).inline).toContain(input.activeIndex);
    });
  });

  it("never shows another menu-only tab", () => {
    forAll((input) => {
      for (const i of navFold(input).inline)
        expect(i === input.activeIndex || !input.menuOnly.includes(i)).toBe(true);
    });
  });

  it("the strip fits beside the menu, unless it holds only the current tab", () => {
    forAll((input) => {
      const { inline, overflow } = navFold(input);
      if (inline.length === 0) return;
      if (inline.length === 1 && inline[0] === input.activeIndex) return;
      const used =
        inline.reduce((sum, i) => sum + input.tabWidths[i], 0) +
        GAP * (inline.length - 1);
      const room = input.containerWidth - (overflow.length > 0 ? MENU : 0);
      expect(used).toBeLessThanOrEqual(room);
    });
  });
});

describe("tabForKey — table", () => {
  it("prints the keyboard table", () => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End", "Enter"];
    const line = (from: string) =>
      join("  ", [
        from.padEnd(4),
        ...map((k: string) => String(tabForKey(k, ["a", "b", "c"], from) ?? "-").padEnd(k.length), keys),
      ]).trimEnd();
    expect(
      join("\n", [join("  ", ["from", ...keys]), line("a"), line("b"), line("c"), line("?")]),
    ).toMatchInlineSnapshot(`
      "from  ArrowRight  ArrowLeft  Home  End  Enter
      a     b           c          a     c    -
      b     c           a          a     c    -
      c     a           b          a     c    -
      ?     b           c          a     c    -"
    `);
    expect(tabForKey("End", [], "a")).toBeUndefined();
  });
});
