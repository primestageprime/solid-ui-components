// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  LEADER_ROOM,
  MAX_LEADER_GUTTER_SHARE,
  MAX_RIGHT_GUTTER_SHARE,
  lineNamesFor,
  reserveLabelSpace,
} from "./labelPlacement";

const LABELS = [
  { width: 70, placement: "right" as const },
  { width: 40, placement: "right" as const },
];
const names = reserveLabelSpace(LABELS).rightGutter;
/** The least chart width at which `gutter` is at most `share` of the plot. */
const leastWidth = (gutter: number, share: number) => gutter / share + gutter;

describe("lineNamesFor", () => {
  it("has leaders down to a fifth of the plot, their room included", () => {
    const least = leastWidth(names + LEADER_ROOM, MAX_LEADER_GUTTER_SHARE);
    expect(lineNamesFor(LABELS, Math.ceil(least))).toBe("leaders");
    expect(lineNamesFor(LABELS, Math.floor(least) - 1)).toBe("names");
  });
  it("has names alone down to a quarter of the plot, then a panel", () => {
    const least = leastWidth(names, MAX_RIGHT_GUTTER_SHARE);
    expect(lineNamesFor(LABELS, Math.ceil(least))).toBe("names");
    expect(lineNamesFor(LABELS, Math.floor(least) - 1)).toBe("panel");
  });
  it("has names before the chart is measured", () => {
    expect(lineNamesFor(LABELS, 0)).toBe("names");
  });
});
