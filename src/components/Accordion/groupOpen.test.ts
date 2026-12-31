import { describe, expect, it } from "vitest";
import { openGroups, pressGroup } from "./groupOpen";

const sections = [
  { id: "a", count: 2 },
  { id: "b", count: 1 },
  { id: "empty", count: 0 },
  { id: "c", count: 3 },
];
const open = { selected: "a", collapsed: false };
const shut = { selected: "a", collapsed: true };

describe("openGroups", () => {
  it("opens the selected group alone", () => expect(openGroups(sections, open)).toEqual(["a"]));
  it("opens every other openable group when the selected one is collapsed", () =>
    expect(openGroups(sections, shut)).toEqual(["b", "c"]));
  it("opens every openable group when nothing openable is selected", () => {
    expect(openGroups(sections, { selected: null, collapsed: false })).toEqual(["a", "b", "c"]);
    expect(openGroups(sections, { selected: "empty", collapsed: false })).toEqual(["a", "b", "c"]);
  });
});

describe("pressGroup", () => {
  it("collapses the selected group, and a second press restores it", () => {
    expect(pressGroup(sections, open, "a")).toEqual(shut);
    expect(pressGroup(sections, shut, "a")).toEqual(open);
  });
  it("selects another group and opens it", () => {
    expect(pressGroup(sections, open, "b")).toEqual({ selected: "b", collapsed: false });
    expect(pressGroup(sections, shut, "c")).toEqual({ selected: "c", collapsed: false });
  });
  it("ignores an empty or unknown group", () => {
    expect(pressGroup(sections, open, "empty")).toBe(open);
    expect(pressGroup(sections, open, "zzz")).toBe(open);
  });
});
