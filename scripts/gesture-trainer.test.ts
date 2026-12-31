// The flashcard trainer lives in demos/gestures. Its test sits here, not under src, so the published types stay flat.
import { describe, expect, it } from "vitest";
import {
  addCard,
  current,
  HIT_MS,
  parseVocabulary,
  removeCard,
  see,
  skip,
  startTrainer,
  type Trainer,
} from "../demos/gestures/trainer";

const run = (from: Trainer, frames: [number, Parameters<typeof see>[1]][]) =>
  frames.reduce((trainer, [t, lit]) => see(trainer, lit, t), from);

describe("see", () => {
  const one = startTrainer(["right palm"]);

  it("turns the card green only for its own gesture", () => {
    expect(run(one, [[0, ["left palm"]]]).hitAt).toBeNull();
    expect(run(one, [[0, ["left palm + right palm"]]]).hitAt).toBeNull();
    expect(
      run(one, [
        [0, []],
        [10, ["right palm"]],
      ]).hitAt,
    ).toBe(10);
  });

  it("stays green for a moment, then moves to the next card", () => {
    const two = startTrainer(["right palm", "left fist"]);
    const hit = run(two, [[0, ["right palm"]]]);
    expect(current(run(hit, [[HIT_MS - 1, []]]))).toBe("right palm");
    const next = run(hit, [[HIT_MS, []]]);
    expect([current(next), next.hitAt]).toEqual(["left fist", null]);
  });

  it("wants the hand lowered before the same gesture counts again", () => {
    const held = run(one, [
      [0, ["right palm"]],
      [HIT_MS, ["right palm"]],
      [HIT_MS + 100, ["right palm"]],
    ]);
    expect(held.hitAt).toBeNull();
    const again = run(held, [
      [HIT_MS + 200, []],
      [HIT_MS + 300, ["right palm"]],
    ]);
    expect(again.hitAt).toBe(HIT_MS + 300);
  });

  it("counts a different next gesture at once", () => {
    const two = startTrainer(["right palm", "left fist"]);
    const next = run(two, [
      [0, ["right palm"]],
      [HIT_MS, []],
      [HIT_MS + 1, ["left fist"]],
    ]);
    expect(next.hitAt).toBe(HIT_MS + 1);
  });

  it("does not count a next gesture already held when its card comes up", () => {
    const two = startTrainer(["right palm", "left fist"]);
    const next = run(two, [
      [0, ["right palm"]],
      [HIT_MS, ["left fist"]],
      [HIT_MS + 1, ["left fist"]],
    ]);
    expect(next.hitAt).toBeNull();
  });
});

describe("the vocabulary", () => {
  it("shows an added gesture at once, and adds none twice", () => {
    const added = addCard(startTrainer(["right palm"]), "left fist");
    expect([added.vocabulary, current(added)]).toEqual([
      ["right palm", "left fist"],
      "left fist",
    ]);
    expect(addCard(added, "left fist").vocabulary).toHaveLength(2);
  });

  it("keeps the card on show when another is removed, and never empties", () => {
    const three = skip(
      startTrainer(["right palm", "left fist", "picture frame"]),
    );
    expect(current(removeCard(three, "right palm"))).toBe("left fist");
    expect(current(removeCard(three, "left fist"))).toBe("picture frame");
    expect(
      removeCard(startTrainer(["right palm"]), "right palm").vocabulary,
    ).toEqual(["right palm"]);
  });

  it("skips round to the first card", () => {
    const two = startTrainer(["right palm", "left fist"]);
    expect(current(skip(skip(two)))).toBe("right palm");
  });

  it("reads back what was saved, and starts with one gesture otherwise", () => {
    expect(parseVocabulary('["left fist","nonsense","left fist"]')).toEqual([
      "left fist",
    ]);
    for (const saved of [null, "", "{", "[]", "3"])
      expect(parseVocabulary(saved)).toEqual(["right palm"]);
  });
});
