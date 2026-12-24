import { describe, expect, it } from "vitest";
import {
  type ChoiceBlock,
  blocksOf,
  exclusionsOf,
  foldedTo,
  isStartLabel,
  replacedNames,
  shapeOf,
  showing,
} from "./rules";
import type { DatedChoice } from "./types";

const choice = (id: string, ...excludes: string[]): DatedChoice => ({
  id,
  name: id.toUpperCase(),
  excludes,
  editable: true,
});
const drawn = (blocks: readonly ChoiceBlock[]) =>
  blocks.map((b) => `${b.shape} ${b.choices.map((c) => c.id).join("")}`);
const blocks = (choices: readonly DatedChoice[]) =>
  drawn(blocksOf(choices, exclusionsOf(choices)));

describe("exclusionsOf", () => {
  it("reads one-sided data both ways, so both are circles", () => {
    const exclusions = exclusionsOf([choice("a", "b"), choice("b"), choice("c")]);
    expect(["a", "b", "c"].map((id) => shapeOf(id, exclusions))).toEqual([
      "circle",
      "circle",
      "square",
    ]);
  });

  it("ignores a choice that excludes itself", () => {
    expect(shapeOf("a", exclusionsOf([choice("a", "a")]))).toBe("square");
  });

  it("keeps a circle for an id that isn't in the data", () => {
    expect(shapeOf("a", exclusionsOf([choice("a", "gone")]))).toBe("circle");
  });
});

describe("blocksOf", () => {
  it("brings connected circles together at the first one, in order", () => {
    expect(
      blocks([choice("a", "d"), choice("s"), choice("b", "c"), choice("c"), choice("d")]),
    ).toEqual(["circle ad", "square s", "circle bc"]);
  });

  it("joins circles that are only connected through a third one", () => {
    // x excludes a and b, and a and b go together.
    expect(blocks([choice("a"), choice("s"), choice("b"), choice("x", "a", "b")])).toEqual([
      "circle abx",
      "square s",
    ]);
  });

  it("gives a circle whose others are elsewhere a block of its own", () => {
    expect(blocks([choice("a", "far"), choice("b", "away"), choice("s")])).toEqual([
      "circle a",
      "circle b",
      "square s",
    ]);
  });

  it("puts squares in a row in one block, also when a circle between them moved up", () => {
    expect(blocks([choice("a", "b"), choice("s"), choice("b"), choice("t")])).toEqual([
      "circle ab",
      "square st",
    ]);
  });
});

describe("showing", () => {
  const all = [choice("s"), choice("a", "b"), choice("b"), choice("t")];
  const from = (...ids: string[]) =>
    drawn(showing(blocksOf(all, exclusionsOf(all)), new Set(ids)));

  it("keeps the shape of a circle that stands alone now", () => {
    expect(from("a", "t")).toEqual(["circle a", "square t"]);
  });
  it("joins squares with nothing between them, and drops empty blocks", () => {
    expect(from("s", "t")).toEqual(["square st"]);
    expect(from()).toEqual([]);
  });
});

describe("replacedNames", () => {
  const all = [choice("x", "a", "b", "gone"), choice("a"), choice("b")];
  const names = new Map(all.map((c) => [c.id, c.name]));
  const replaced = (id: string, ...chosen: string[]) =>
    replacedNames(id, new Set(chosen), exclusionsOf(all), names);

  it("names each one that is in, and leaves out an id with no name", () => {
    expect(replaced("x", "a", "b", "gone")).toEqual(["A", "B"]);
    expect(replaced("a", "x")).toEqual(["X"]);
  });
  it("names nothing for one that is in, or that goes with what is in", () => {
    expect(replaced("x", "x", "a")).toEqual([]);
    expect(replaced("a", "b")).toEqual([]);
  });
});

describe("foldedTo", () => {
  it("shows the first ones and each one that has to show, in order", () => {
    expect(foldedTo(["a", "b", "c", "d"], 2, (id) => id === "d")).toEqual(["a", "b", "d"]);
  });
  it.each([0, -3, 1.9])("shows one at a limit of %s", (limit) => {
    expect(foldedTo(["a", "b"], limit, () => false)).toEqual(["a"]);
  });
});

it("isStartLabel refuses blank text", () => {
  expect(["Always", "«When»", "", "  "].map(isStartLabel)).toEqual([true, true, false, false]);
});
