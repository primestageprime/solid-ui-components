import { describe, expect, it } from "vitest";
import {
  type Box,
  cascadeDelay,
  doorwayOf,
  type Frame,
  recipe,
  type Scene,
  type Verb,
} from "./recipes";
import { MOTION_THEMES } from "./themes";

const { off, subtle, whimsical } = MOTION_THEMES;

const box = (left: number, top: number, width = 100, height = 40): Box => ({
  left,
  top,
  width,
  height,
});

const VERBS: Verb[] = [
  "create",
  "createIncrementally",
  "insert",
  "emerge",
  "siblingsArrive",
  "edit",
  "sort",
  "remove",
  "delete",
];

// A container with two children to its right, and one sibling pushed down.
const scene = (mapBox: (b: Box) => Box = (b) => b): Scene<string> => ({
  subjects: [
    { item: "far", box: mapBox(box(340, 10)) },
    { item: "near", box: mapBox(box(220, 10)) },
  ],
  origin: mapBox(box(0, 0, 200, 60)),
  moved: [
    { item: "pushed", from: mapBox(box(0, 70)), box: mapBox(box(0, 120)) },
  ],
});

const shifted = (b: Box): Box => ({ ...b, left: b.left + 37, top: b.top - 91 });
const scaledBy = (k: number) => (b: Box): Box =>
  box(b.left * k, b.top * k, b.width * k, b.height * k);

/** Every pixel length in a frame, multiplied by k. */
const scaleFrame = (k: number, frame: Frame): Frame =>
  Object.fromEntries(
    Object.entries(frame).map(([key, v]) => [
      key,
      typeof v === "string"
        ? v.replace(/(-?[\d.]+)px/g, (_, n) => `${Number(n) * k + 0}px`)
        : v,
    ]),
  );

describe("laws of every verb", () => {
  it.each(VERBS)("%s plays nothing when motion is off", (verb) => {
    expect(recipe(verb, scene(), off)).toEqual([]);
  });

  it.each(VERBS)("%s does not depend on where the page is", (verb) => {
    expect(recipe(verb, scene(shifted), subtle)).toEqual(
      recipe(verb, scene(), subtle),
    );
  });

  it.each(VERBS)("%s has no distance of its own: it scales", (verb) => {
    const small = recipe(verb, scene(), subtle);
    const large = recipe(verb, scene(scaledBy(4)), subtle);
    expect(large).toEqual(
      small.map((s) => ({ ...s, frames: s.frames.map((f) => scaleFrame(4, f)) })),
    );
  });

  it.each(VERBS)("%s plays something in subtle and whimsical", (verb) => {
    for (const theme of [subtle, whimsical])
      expect(recipe(verb, scene(), theme).length).toBeGreaterThan(0);
  });

  const arrivals = VERBS.filter((v) => v !== "remove" && v !== "delete");
  const shut = "inset(-100% -100% -100% -100%)";
  it.each(arrivals)("%s ends at rest", (verb) => {
    for (const { frames } of recipe(verb, scene(), whimsical)) {
      const last = frames[frames.length - 1];
      expect(last.opacity ?? 1).toBe(1);
      expect(last.scale ?? 1).toBe(1);
      expect(last.translate ?? "0px 0px").toBe("0px 0px");
      if (verb === "createIncrementally") expect(last.clipPath ?? shut).toBe(shut);
    }
  });
});

describe("doorwayOf", () => {
  const container = box(100, 100, 200, 200);
  it.each([
    ["to the right", box(320, 150), "right", true],
    ["below", box(150, 320), "bottom", true],
    ["to the left", box(-20, 150), "left", true],
    ["above", box(150, 40), "top", true],
    ["beside it, and much taller", box(320, 110, 100, 900), "right", true],
    ["inside, by the left edge", box(110, 180), "left", false],
    ["inside, by the bottom edge", box(150, 255), "bottom", false],
    ["inside, full width", box(110, 110, 180, 180), "right", false],
  ] as const)("a child %s", (_, child, side, outside) => {
    expect(doorwayOf(container, child)).toEqual({ side, outside });
  });
});

describe("emerge", () => {
  const firstFrame = (origin: Box, child: Box) =>
    recipe("emerge", { subjects: [{ item: "c", box: child }], origin, moved: [] }, subtle)[0]
      .frames;

  it("starts flush behind the container's right edge, wholly cut away", () => {
    // Right edge 200; the child rests at 220–320, so it starts 120 back.
    expect(firstFrame(box(0, 0, 200, 60), box(220, 10))).toEqual([
      { translate: "-120px 0px", clipPath: "inset(-100% -100% -100% 100px)" },
      { translate: "0px 0px", clipPath: "inset(-100% -100% -100% -20px)" },
    ]);
  });

  it("slides in through the edge when the child rests inside", () => {
    // Right edge 200; the child rests at 90–190, so it starts 110 to the right.
    expect(firstFrame(box(0, 0, 200, 200), box(90, 80))).toEqual([
      { translate: "110px 0px", clipPath: "inset(-100% 100px -100% -100%)" },
      { translate: "0px 0px", clipPath: "inset(-100% -10px -100% -100%)" },
    ]);
  });

  it("follows the container when it is resized", () => {
    const [start] = firstFrame(box(0, 0, 500, 60), box(520, 10));
    expect(start.translate).toBe("-120px 0px");
    const [further] = firstFrame(box(0, 0, 500, 60), box(600, 10));
    expect(further.translate).toBe("-200px 0px");
  });

  it("ends whole when the child overlaps the edge", () => {
    const [, rest] = firstFrame(box(0, 0, 200, 60), box(160, 10));
    expect(rest.clipPath).toBe("inset(-100% -100% -100% 0px)");
  });

  const doorsOf = (origin: Box, boxes: Box[]) =>
    recipe(
      "emerge",
      { subjects: boxes.map((b, i) => ({ item: i, box: b })), origin, moved: [] },
      subtle,
    )
      .sort((a, b) => a.item - b.item)
      .map((s) => String(s.frames[0].translate).split(" ").map(parseFloat))
      .map(([x, y]) => (x < 0 ? "right" : x > 0 ? "left" : y < 0 ? "bottom" : "top"));

  it("brings a group out of one edge, also when it wraps", () => {
    // On its own the last child is nearer the bottom edge: it is further below
    // the container than it is to the right of it.
    const wrapped = [box(210, 0), box(210, 50), box(210, 300, 20)];
    expect(doorsOf(box(0, 0, 200, 60), [wrapped[2]])).toEqual(["bottom"]);
    expect(doorsOf(box(0, 0, 200, 60), wrapped)).toEqual([
      "right",
      "right",
      "right",
    ]);
  });

  it("lets children on both sides of the container use their own edges", () => {
    const around = [box(-150, 10), box(250, 10)];
    expect(doorsOf(box(0, 0, 200, 60), around)).toEqual(["left", "right"]);
  });

  it("sends the nearest child first", () => {
    const steps = recipe("emerge", { ...scene(), moved: [] }, subtle);
    expect(steps.map((s) => [s.item, s.delayMs])).toEqual([
      ["near", 0],
      ["far", 40],
    ]);
  });

  it("appears in place when there is no container to come from", () => {
    const { subjects } = scene();
    expect(recipe("emerge", { subjects, moved: [] }, subtle)).toEqual(
      recipe("create", { subjects, moved: [] }, subtle),
    );
  });
});

describe("the other verbs", () => {
  it("createIncrementally goes in reading order, whatever the DOM order", () => {
    const subjects = [
      { item: "3", box: box(0, 50) },
      { item: "2", box: box(110, 0) },
      { item: "1", box: box(0, 0) },
    ];
    const steps = recipe("createIncrementally", { subjects, moved: [] }, subtle);
    expect(steps.map((s) => s.item)).toEqual(["1", "2", "3"]);
    expect(steps.map((s) => s.delayMs)).toEqual([0, 180, 360]);
  });

  it("insert slides in from its source's side, after room is made", () => {
    const steps = recipe("insert", scene(), subtle);
    const near = steps.find((s) => s.item === "near");
    expect(near?.frames[0]).toEqual({ translate: "-120px 0px", opacity: 0 });
    expect(near?.delayMs).toBe(130);
  });

  it("siblingsArrive: each grows from its own spot, a beat apart", () => {
    const steps = recipe("siblingsArrive", { ...scene(), moved: [] }, subtle);
    expect(steps.map((s) => s.frames[0].translate)).toEqual([undefined, undefined]);
    expect(steps.map((s) => s.delayMs)).toEqual([0, 40]);
  });

  it("emerge fades the container's side that the children pass through", () => {
    const [fade] = recipe("emerge", { ...scene(), originItem: "box", moved: [] }, subtle);
    expect(fade.item).toBe("box");
    expect(fade.frames[0].maskImage).toContain("to right");
    expect(fade.frames.map((f) => f.maskSize)).toEqual([
      "200% 100%", "100% 100%", "100% 100%", "200% 100%",
    ]);
  });

  it("edit never fades the thing out", () => {
    for (const theme of [subtle, whimsical])
      for (const { frames } of recipe("edit", scene(), theme))
        expect(frames.every((f) => f.opacity === undefined)).toBe(true);
  });

  it("delete sinks in place, and bursts when whimsical", () => {
    const end = (theme: typeof subtle) =>
      recipe("delete", { ...scene(), moved: [] }, theme)[0].frames[1];
    expect(end(subtle)).toEqual({ opacity: 0, scale: 1, translate: "0px 16px" });
    expect(end(whimsical)).toEqual({
      opacity: 0, scale: 1.6, translate: "0px 0px", filter: "blur(8px)",
    });
  });

  it("sort moves only what moved", () => {
    const still = { item: "still", from: box(0, 0), box: box(0, 0.2) };
    const steps = recipe(
      "sort",
      { subjects: [], moved: [still, ...scene().moved] },
      subtle,
    );
    expect(steps.map((s) => [s.item, s.frames[0].translate])).toEqual([
      ["pushed", "0px -50px"],
    ]);
  });

  it("remove is insert backwards", () => {
    const quiet = { ...scene(), moved: [] };
    const framesOf = (verb: Verb) =>
      recipe(verb, quiet, subtle).map((s) => [s.item, s.frames]);
    expect(framesOf("remove")).toEqual(
      framesOf("insert").map(([item, frames]) => [item, [...frames].reverse()]),
    );
  });

  it("remove sends the last one in out first", () => {
    const steps = recipe("remove", scene(), subtle);
    expect(steps.map((s) => [s.item, s.delayMs])).toEqual([
      ["near", 40],
      ["far", 0],
    ]);
  });

  it.each([subtle, whimsical])("no two verbs look alike", (theme) => {
    // `sort` is only the room-making that other verbs also do, so: nothing moved.
    const shows = VERBS.filter((v) => v !== "sort").map((v) =>
      JSON.stringify(recipe(v, { ...scene(), originItem: "box", moved: [] }, theme)),
    );
    expect(new Set(shows).size).toBe(shows.length);
  });
});

describe("cascadeDelay", () => {
  it("steps by the stagger, and never makes the last one wait past the cap", () => {
    expect(cascadeDelay(0, 1, subtle)).toBe(0);
    expect(cascadeDelay(2, 5, subtle)).toBe(80);
    expect(cascadeDelay(99, 100, subtle)).toBeCloseTo(subtle.cascadeMs);
  });
});
