// @vitest-environment node
// ============================================
// BuilderBoard geometry — the headless observation.
//
// The four rects for a viewport, pinned as numbers and PRINTED as a table so
// a wrong split reads as wrong beside its neighbours. The last test reads
// Layout.css so the gap constants the model states cannot drift from the
// stylesheet the frame actually resolves against.
// ============================================
import { readFileSync } from "node:fs";
import { join as joinPath } from "node:path";
import { describe, expect, it } from "vitest";
import { join, map } from "../../fn";
import { NATURAL_GAUGE_WIDTH } from "../RateGauge/geometry";
import {
  BUILDER_BOARD_SINGLE_COLUMN_BELOW,
  CHANGES_PANEL_CHROME,
  DIAL_CARD_ROWS,
  FLOOR_DIAL_HEIGHT,
  LOWER_HALF_CSS_HEIGHT,
  LOWER_HALF_FLOOR,
  LOWER_HALF_SHARE,
  lowerHalfHeight,
  builderBoardLayoutFor,
  builderBoardRects,
  builderBoardTable,
  observeBuilderBoard,
  GAP_PX,
  HALF_GUTTER,
  PAIR_GUTTER,
  RAIL_WIDTH_PX,
} from "./geometry";

const LAPTOP = { width: 1200, height: 700 };

describe("builderBoardRects", () => {
  it("gives the bottom half 46% of the column, the top half the rest, and halves the top", () => {
    const tall = { width: 1200, height: 1400 };
    const r = builderBoardRects(tall);
    expect(r.c.height).toBe(LOWER_HALF_SHARE * (1400 - HALF_GUTTER));
    expect(r.a.height + PAIR_GUTTER + r.b.height + HALF_GUTTER + r.c.height).toBe(1400);
    expect(r.a.height).toBe(r.b.height);
    // The column is exactly consumed: nothing left over, nothing overflowing.
    expect(r.c.y + r.c.height).toBe(1400);
  });

  it("holds the bottom half at its 384px floor on a short board", () => {
    const r = builderBoardRects(LAPTOP);
    expect(LOWER_HALF_FLOOR).toBe(384);
    expect(r.c.height).toBe(LOWER_HALF_FLOOR);
    expect(r.d.height).toBe(LOWER_HALF_FLOOR);
    expect(r.c.y + r.c.height).toBe(700);
    expect(r.a.height + PAIR_GUTTER + r.b.height).toBe(700 - HALF_GUTTER - 384);
  });

  it("derives the floor from the dial card's rows, the dial it keeps and the panel chrome", () => {
    expect(DIAL_CARD_ROWS).toBe(130);
    expect(DIAL_CARD_ROWS + FLOOR_DIAL_HEIGHT + CHANGES_PANEL_CHROME).toBe(LOWER_HALF_FLOOR);
    expect(lowerHalfHeight(500)).toBe(LOWER_HALF_FLOOR);
    expect(lowerHalfHeight(2008)).toBe(920);
  });

  it("states the same rule as CSS for the bottom half's box", () => {
    expect(LOWER_HALF_CSS_HEIGHT).toBe("max(384px, calc((100% - 8px) * 0.46))");
  });

  it("holds the rail to the gauge's natural width and hands the pane the rest", () => {
    const r = builderBoardRects(LAPTOP);
    expect(r.d.width).toBe(NATURAL_GAUGE_WIDTH);
    expect(r.c.width + HALF_GUTTER + r.d.width).toBe(1200);
    expect(r.d.x).toBe(r.c.width + HALF_GUTTER);
    expect(r.d.height).toBe(r.c.height);
  });

  it("gives A and B the full width", () => {
    const r = builderBoardRects(LAPTOP);
    expect(r.a.width).toBe(1200);
    expect(r.b.width).toBe(1200);
    expect(r.a.x).toBe(0);
    expect(r.b.y).toBe(r.a.height + PAIR_GUTTER);
  });

  it("keeps the rail the same width at every viewport — only the pane moves", () => {
    const narrow = builderBoardRects({ width: 1000, height: 600 });
    const wide = builderBoardRects({ width: 2000, height: 1000 });
    expect(narrow.d.width).toBe(wide.d.width);
    expect(wide.c.width - narrow.c.width).toBe(1000);
  });

  it("names every rail token's width", () => {
    expect(RAIL_WIDTH_PX.gauge).toBe(NATURAL_GAUGE_WIDTH);
  });
});

describe("builderBoardTable — the printed observation", () => {
  it("prints one row per panel with whole-px numbers", () => {
    const table = builderBoardTable({ width: 1439, height: 801 });
    console.log(`\n${table}\n`);
    const lines = table.split("\n");
    expect(lines).toHaveLength(5);
    expect(lines[0]).toMatch(/^panel\s+x\s+y\s+width\s+height$/);
    expect(lines[1]).toMatch(/^A cashflow\s+0\s+0\s+1439\s+203$/);
    expect(lines[2]).toMatch(/^B series\s+0\s+207\s+1439\s+203$/);
    expect(lines[3]).toMatch(/^C changes\s+0\s+417\s+1139\s+384$/);
    expect(lines[4]).toMatch(/^D rail\s+1147\s+417\s+292\s+384$/);
  });
});

describe("single column below 600px — the printed observation", () => {
  it("prints phone, tablet and desktop", () => {
    const printed = map(
      (v: { width: number; height: number }) => observeBuilderBoard(v),
      [
        { width: 390, height: 760 },
        { width: 768, height: 900 },
        { width: 1440, height: 900 },
      ],
    );
    expect(join("\n\n", printed)).toMatchInlineSnapshot(`
      "layout stacked (390x760)
      panel            x     y  width  height
      A cashflow       0     0    390     240
      B series         0   248    390     240
      C changes        0   496    390     236
      D rail           0   740    390     216

      layout split (768x900)
      panel            x     y  width  height
      A cashflow       0     0    768     239
      B series         0   243    768     239
      C changes        0   490    468     410
      D rail         476   490    292     410

      layout split (1440x900)
      panel            x     y  width  height
      A cashflow       0     0   1440     239
      B series         0   243   1440     239
      C changes        0   490   1140     410
      D rail        1148   490    292     410"
    `);
  });

  it("stacks only a laid-out board narrower than the breakpoint", () => {
    expect(BUILDER_BOARD_SINGLE_COLUMN_BELOW).toBe(600);
    expect(builderBoardLayoutFor(0)).toBe("split"); // unmeasured: as before
    expect(builderBoardLayoutFor(390)).toBe("stacked");
    expect(builderBoardLayoutFor(599)).toBe("stacked");
    expect(builderBoardLayoutFor(600)).toBe("split");
  });
});

describe("GAP_PX agrees with Layout.css", () => {
  const css = readFileSync(joinPath(__dirname, "..", "Layout", "Layout.css"), "utf8");
  const gapOf = (step: string): number => {
    const m = css.match(new RegExp(`\\.stack--gap-${step}\\s*\\{\\s*gap:\\s*(\\d+)px`));
    if (m === null) throw new Error(`no .stack--gap-${step} rule in Layout.css`);
    return Number(m[1]);
  };
  it("xs", () => expect(GAP_PX.xs).toBe(gapOf("xs")));
  it("sm", () => expect(GAP_PX.sm).toBe(gapOf("sm")));
});
