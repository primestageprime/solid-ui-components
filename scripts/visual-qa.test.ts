// @vitest-environment node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { THEMES } from "../src/themes/manifest";
import { CHECKED_THEMES, boxChanges, changeText, chosen, exceptionFor, judgeClick, judgeDeleteMark, pickItems, shardOf, spread, themesFor } from "./visual-qa-rules.mjs";
import { judgePhonePage, judgeWidePage } from "./visual-qa-phone.mjs";

const box = (name: string, width: number, x = 0, item = true) => ({ name, item, x, y: 0, width, height: 20 });
const shot = (state: string, boxes: unknown[], expanded: string | null = null) => ({ state, expanded, boxes });

describe("judgeClick", () => {
  it("reports an item that grows, and the sibling it pushes", () => {
    const changes = judgeClick({
      before: shot("a", [box("One", 40), box("Two", 40, 40)]),
      after: shot("b", [box("One", 42), box("Two", 40, 42)]),
    });
    expect(changes).toEqual([
      { name: "One", by: { width: 2 } },
      { name: "Two", by: { x: 2 } },
    ]);
  });

  it("passes when nothing moves, and allows sub-pixel rounding", () => {
    expect(judgeClick({ before: shot("a", [box("One", 40)]), after: shot("b", [box("One", 40.4)]) })).toEqual([]);
  });

  it("ignores a click that selects nothing, or that opens a section", () => {
    const grown = [box("One", 90)];
    expect(judgeClick({ before: shot("a", [box("One", 40)]), after: shot("a", grown) })).toEqual([]);
    expect(judgeClick({ before: shot("a", [box("One", 40)], "false"), after: shot("b", grown, "true") })).toEqual([]);
    expect(judgeClick({ before: shot("a", [box("One", 40)]), after: null })).toEqual([]);
  });

  it("judges only the items when a readout beside them shows new text", () => {
    const readout = (text: string, width: number) => box(text, width, 100, false);
    expect(judgeClick({ before: shot("a", [box("One", 40), readout("Payroll", 50)]), after: shot("b", [box("One", 40), readout("CapEx", 30)]) })).toEqual([]);
    expect(judgeClick({ before: shot("a", [box("One", 40), readout("Payroll", 50)]), after: shot("b", [box("One", 44), readout("CapEx", 30)]) })).toHaveLength(1);
  });
});

describe("judgeDeleteMark", () => {
  const good = { rest: 0.4, hover: 1, keyboard: 1, touch: 1 };

  it("passes a button that is muted at rest and in full otherwise", () => {
    expect(judgeDeleteMark(good)).toEqual([]);
  });

  it.each([
    [{ rest: 0 }, "hidden until its row is hovered"],
    [{ rest: 1 }, "not muted at rest"],
    [{ hover: 0.4 }, "not in full when its row is hovered"],
    [{ keyboard: 0.4 }, "not in full when the keyboard is in its row"],
    [{ touch: 0.4 }, "not in full on a touch screen"],
  ])("reports %o", (change, wrong) => {
    expect(judgeDeleteMark({ ...good, ...change })).toEqual([wrong]);
  });
});

describe("boxChanges", () => {
  it("leaves out a box that is gone", () => {
    expect(boxChanges([box("One", 40), box("Two", 40)], [null, box("Two", 40)])).toEqual([]);
  });
});

describe("pickItems", () => {
  const item = (group: string, n: number, selected = false) => ({ group, path: `${group}${n}`, selected });

  it("clicks the selected item last", () => {
    expect(pickItems([item("g", 0, true), item("g", 1), item("g", 2)]).map((i) => i.path)).toEqual(["g1", "g2", "g0"]);
  });

  it("spreads its clicks over a long group, first and last included", () => {
    const many = Array.from({ length: 100 }, (_, i) => item("g", i));
    const picked = pickItems(many, { perGroup: 3, perShowcase: 60 });
    expect(picked.map((i) => i.path)).toEqual(["g0", "g50", "g99"]);
    expect(pickItems(many.concat(item("h", 0)), { perGroup: 3, perShowcase: 60 })).toHaveLength(4);
  });

  it("spread returns a short list as it is", () => {
    expect(spread([1, 2], 3)).toEqual([1, 2]);
  });
});

describe("filters", () => {
  it("shards cover every job once", () => {
    const jobs = Array.from({ length: 10 }, (_, i) => i);
    const all = ["1/3", "2/3", "3/3"].flatMap((s) => shardOf(jobs, s));
    expect(all.sort((a, b) => a - b)).toEqual(jobs);
    for (const bad of ["0/3", "4/3", "x", "1"]) expect(() => shardOf(jobs, bad)).toThrow(/--shard/);
  });

  it("a wrong name is an error, not an empty run", () => {
    expect(chosen(["hud", "default"], "hud", "--theme")).toEqual(["hud"]);
    expect(chosen(["hud", "default"], null, "--theme")).toEqual(["hud", "default"]);
    expect(() => chosen(["hud"], "hudd", "--theme")).toThrow(/hudd/);
  });
});

describe("themesFor", () => {
  const all = Object.keys(THEMES);

  it("checks the themes SUI keeps, unless --theme names others", () => {
    expect([...themesFor(all, null)].sort()).toEqual([...CHECKED_THEMES].sort());
    expect(themesFor(all, "default")).toEqual(["default"]);
    expect(themesFor(all, "all")).toEqual(all);
  });

  it("fails when a checked theme leaves the manifest", () => {
    expect(() => themesFor(["hud"], null)).toThrow(/m3-light/);
  });
});

describe("exceptions", () => {
  const fault = { showcase: "tabs", theme: "hud", text: 'selecting button.t "Nav"' };

  it("match by showcase, text and theme", () => {
    expect(exceptionFor(fault, [{ showcase: "tabs", match: "button.t", reason: "r" }])).toBeDefined();
    expect(exceptionFor(fault, [{ showcase: "other", match: "button.t", reason: "r" }])).toBeUndefined();
    expect(exceptionFor(fault, [{ showcase: "tabs", match: "button.t", themes: ["default"], reason: "r" }])).toBeUndefined();
  });

  it("each exception in the file has a showcase, a match and a real reason", () => {
    const file = join(dirname(fileURLToPath(import.meta.url)), "visual-qa-exceptions.json");
    for (const e of JSON.parse(readFileSync(file, "utf8")).exceptions) {
      expect(e.showcase).toBeTruthy();
      expect(e.match).toBeTruthy();
      expect(e.reason.length, `${e.showcase}: say why`).toBeGreaterThan(20);
    }
  });
});

it("changeText is readable", () => {
  expect(changeText({ width: 2, x: -1.04 })).toBe("width +2, x −1");
});

describe("judgePhonePage", () => {
  const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom });
  const good = {
    screen: { width: 390, height: 844 },
    slide: 0,
    pane: box(20, 16, 370, 656),
    rail: box(20, 664, 370, 1084),
    charts: [box(20, 16, 370, 352), box(20, 360, 370, 656)],
    card: box(20, 1092, 370, 1676),
    bar: box(0, 787, 390, 844),
    openTab: box(271, 787, 350, 819),
    toolbar: box(33, 1105, 357, 1165),
    note: box(33, 1137, 357, 1165),
  };
  const end = { ...good, card: box(20, 204, 370, 788) };

  it("passes a stacked page with its bar in view", () => {
    expect(judgePhonePage({ top: good, end })).toEqual([]);
  });

  it("names a rail beside its pane, a page that slides, and a bar out of view", () => {
    const top = { ...good, slide: 403, rail: box(78, 16, 370, 435), bar: box(20, 1700, 813, 1740) };
    const wrong = judgePhonePage({ top, end });
    expect(wrong).toContain("the page slides sideways by 403px");
    expect(wrong).toContain("the rail is not under its pane");
    expect(wrong).toContain("the tab bar is not at the bottom of the screen");
  });

  it("names a last card behind the bar, and a note that is cut", () => {
    const top = { ...good, toolbar: box(33, 1105, 357, 1135) };
    expect(judgePhonePage({ top, end: { ...end, card: box(20, 260, 370, 844) } })).toEqual([
      "the last card ends behind the tab bar",
      "the note of the changes bar is cut",
    ]);
  });

  it("at 600px the rail stands beside its pane", () => {
    expect(judgeWidePage({ ...good, pane: box(20, 16, 280, 435), rail: box(288, 16, 580, 435) })).toEqual([]);
    expect(judgeWidePage(good)).toHaveLength(1);
  });
});
