// The average labels: every label names its category, shortens to fit, and
// never overlaps another.
import { describe, expect, it } from "vitest";
import {
  abbreviationsOf,
  averageLabelOf,
  labelNudged,
  shortNamesOf,
  spreadOf,
  spreadWithin,
} from "./averageLabels";

describe("shortNamesOf", () => {
  it("shortens each name to its first word while the first words tell the categories apart", () => {
    expect(shortNamesOf(["Remodels", "Cabinets", "Deck Builds"])).toEqual([
      "Remodels",
      "Cabinets",
      "Deck",
    ]);
  });
  it("keeps the whole names when two categories share a first word", () => {
    expect(shortNamesOf(["Deck Builds", "Deck Repairs", "Cabinets"])).toEqual([
      "Deck Builds",
      "Deck Repairs",
      "Cabinets",
    ]);
  });
  it("never shortens a name to nothing", () => {
    expect(shortNamesOf(["", "  ", "A"])).toEqual(["", "  ", "A"]);
  });
});

describe("abbreviationsOf", () => {
  it("cuts each name to four letters and a full stop while that still tells them apart", () => {
    expect(abbreviationsOf(["Remodels", "Cabinets", "Deck Builds"])).toEqual([
      "Remo.",
      "Cabi.",
      "Deck",
    ]);
  });
  it("falls back to the short names when the cut would make two alike", () => {
    expect(abbreviationsOf(["Remodels East", "Remodels West"])).toEqual([
      "Remodels East",
      "Remodels West",
    ]);
  });
});

describe("averageLabelOf", () => {
  const names = { name: "Deck Builds", short: "Deck", abbreviation: "Deck" };
  const rem = { name: "Remodels", short: "Remodels", abbreviation: "Remo." };

  it("one line with room: the whole name, the figure and /mo", () => {
    expect(averageLabelOf(names, "$11.5k", 30, 1)).toEqual([
      "Deck Builds avg $11.5k/mo",
    ]);
  });
  it("one line, shortening in a stated order: the short name, then the cut name, then without /mo", () => {
    // "Deck Builds avg $11.5k/mo" is 25 characters, "Deck avg $11.5k/mo" 18
    expect(averageLabelOf(names, "$11.5k", 24, 1)).toEqual([
      "Deck avg $11.5k/mo",
    ]);
    // "Remodels avg $19.6k/mo" is 22, "Remo. avg $19.6k/mo" 19, "Remo. avg $19.6k" 16
    expect(averageLabelOf(rem, "$19.6k", 22, 1)).toEqual([
      "Remodels avg $19.6k/mo",
    ]);
    expect(averageLabelOf(rem, "$19.6k", 20, 1)).toEqual([
      "Remo. avg $19.6k/mo",
    ]);
    expect(averageLabelOf(rem, "$19.6k", 17, 1)).toEqual(["Remo. avg $19.6k"]);
  });
  it("never drops the category's name, even with no room at all", () => {
    expect(averageLabelOf(rem, "$19.6k", 3, 1)).toEqual(["Remo. avg $19.6k"]);
    expect(averageLabelOf(rem, "$19.6k", 0, 2)).toEqual([
      "Remo.",
      "avg $19.6k",
    ]);
  });
  it("two lines (the right gutter): the name over the figure, each shortened by itself", () => {
    expect(averageLabelOf(names, "$11.5k", 13, 2)).toEqual([
      "Deck Builds",
      "avg $11.5k/mo",
    ]);
    expect(averageLabelOf(names, "$11.5k", 10, 2)).toEqual([
      "Deck",
      "avg $11.5k",
    ]);
    expect(averageLabelOf(rem, "−$119.6k", 13, 2)).toEqual([
      "Remodels",
      "avg −$119.6k",
    ]);
  });
});

describe("labelNudged", () => {
  it("a label standing where its line puts it needs no leader", () => {
    expect(labelNudged(100, 100)).toBe(false);
    expect(labelNudged(100, 101.5)).toBe(false);
  });
  it("a label pushed away from its line, up or down, needs one", () => {
    expect(labelNudged(100, 113)).toBe(true);
    expect(labelNudged(100, 74)).toBe(true);
  });
  it("of three close averages, only the labels that were moved need one", () => {
    const natural = [100, 103, 106];
    const placed = spreadWithin(natural, 13, 20, 300);
    expect(placed.map((y, i) => labelNudged(natural[i] ?? 0, y))).toEqual([
      false,
      true,
      true,
    ]);
  });
});

describe("spreadWithin", () => {
  it("labels of close averages never overlap: each stands the least gap under the one above", () => {
    // three averages within 6 px of each other, labels 26 px tall
    const ys = spreadWithin([100, 103, 106], 26, 20, 300);
    expect(ys).toEqual([100, 126, 152]);
    ys.slice(1).forEach((y, i) => {
      expect(y - (ys[i] ?? 0)).toBeGreaterThanOrEqual(26);
    });
  });
  it("keeps each label with its own line when the lines come out of order", () => {
    expect(spreadWithin([106, 100, 103], 26, 20, 300)).toEqual([152, 100, 126]);
  });
  it("labels pushed past the bottom move up together, still apart", () => {
    const ys = spreadWithin([180, 182, 184], 26, 20, 200);
    expect(ys).toEqual([148, 174, 200]);
  });
  it("too many labels for the room start at the top and keep their gap", () => {
    expect(spreadWithin([50, 50, 50], 26, 20, 60)).toEqual([20, 46, 72]);
  });
  it("labels already apart and inside stay where they are; none, none", () => {
    expect(spreadWithin([40, 120], 26, 20, 300)).toEqual([40, 120]);
    expect(spreadWithin([], 26, 20, 300)).toEqual([]);
  });
});

describe("spreadOf", () => {
  it("pushes labels apart to the least gap, in order, keeping the ones already clear", () => {
    expect(spreadOf([10, 14, 100], 26)).toEqual([10, 36, 100]);
  });
  it("keeps each label with its own line when they come out of order", () => {
    expect(spreadOf([50, 10], 26)).toEqual([50, 10]);
    expect(spreadOf([20, 10], 26)).toEqual([36, 10]);
  });
});
