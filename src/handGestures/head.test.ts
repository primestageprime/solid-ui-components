import { describe, expect, it } from "vitest";
import { describeHead, type Head, HEAD_MOVES, headFrom, INITIAL_HEAD, recognizeHead, replayHead } from "./head";

const rad = (d: number) => (d * Math.PI) / 180;
/** A column-major transform rotating by one axis, in MediaPipe's picture frame. */
const rotY = (d: number) => [Math.cos(rad(d)), 0, -Math.sin(rad(d)), 0, 0, 1, 0, 0, Math.sin(rad(d)), 0, Math.cos(rad(d)), 0];
const rotX = (d: number) => [1, 0, 0, 0, 0, Math.cos(rad(d)), Math.sin(rad(d)), 0, 0, -Math.sin(rad(d)), Math.cos(rad(d)), 0];
const rotZ = (d: number) => [Math.cos(rad(d)), Math.sin(rad(d)), 0, 0, -Math.sin(rad(d)), Math.cos(rad(d)), 0, 0, 0, 0, 1, 0];

const face = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
face[1] = { x: 0.3, y: 0.6 };
face[33] = { x: 0.4, y: 0.5 };
face[263] = { x: 0.6, y: 0.5 };

const head = (pose: Partial<Head> = {}): Head => ({ turn: 0, tilt: 0, nod: 0, x: 0.5, y: 0.5, size: 0.2, ...pose });

/** Frames 50 ms apart: [how long, the head]. */
function frames(...parts: [number, Head | null][]) {
  const out: { t: number; head: Head | null }[] = [];
  let t = 0;
  for (const [ms, h] of parts) for (let end = t + ms; t < end; t += 50) out.push({ t, head: h });
  return out;
}
const moves = (...parts: [number, Head | null][]) => replayHead(frames(...parts)).map((l) => l.replace(/^\d+ /, ""));
const still = head();

describe("headFrom", () => {
  it("turns a nose toward the picture's left into a turn to the user's right", () => {
    expect(headFrom(rotY(-30), face).turn).toBeCloseTo(30);
    expect(headFrom(rotY(30), face).turn).toBeCloseTo(-30);
  });

  it("reads looking up and leaning to the user's right as positive", () => {
    expect(headFrom(rotX(-20), face).nod).toBeCloseTo(20);
    expect(headFrom(rotZ(25), face).tilt).toBeCloseTo(25);
  });

  it("mirrors the nose and measures the eyes", () => {
    const read = headFrom(rotY(0), face);
    expect([read.x, read.y]).toEqual([0.7, 0.6]);
    expect(read.size).toBeCloseTo(0.2);
  });
});

describe("recognizeHead", () => {
  it.each([
    ["head turn left", { turn: -30 }],
    ["head turn right", { turn: 30 }],
    ["head tilt left", { tilt: -25 }],
    ["head tilt right", { tilt: 25 }],
    ["head up", { nod: 20 }],
    ["head down", { nod: -20 }],
  ] as const)("hears %s once however long it is held", (move, pose) => {
    expect(moves([1000, still], [1500, head(pose)])).toEqual([move]);
  });

  it("measures from how the user sits, not from dead ahead", () => {
    const low = head({ nod: -15 });
    expect(moves([1000, low], [1000, head({ nod: -20 })])).toEqual([]);
    expect(moves([1000, low], [1000, head({ nod: -30 })])).toEqual(["head down"]);
  });

  it("hears nothing while it learns the rest pose", () => {
    expect(moves([300, head({ turn: 30 })])).toEqual([]);
  });

  it("hears a move again only after a return to rest", () => {
    const left = head({ turn: -30 });
    expect(moves([1000, still], [500, left], [500, head({ turn: -14 })], [500, left])).toEqual(["head turn left"]);
    expect(moves([1000, still], [500, left], [500, still], [500, left])).toEqual(["head turn left", "head turn left"]);
  });

  it("ignores a glance shorter than the hold", () => {
    expect(moves([1000, still], [150, head({ turn: -30 })], [500, still])).toEqual([]);
  });

  it("names the axis furthest past its start", () => {
    expect(moves([1000, still], [500, head({ turn: 22, nod: 30 })])).toEqual(["head up"]);
  });

  it("takes a pose held for seconds as the new rest, without firing on the way back far", () => {
    const moved = head({ turn: 25 });
    expect(moves([1000, still], [6000, moved], [500, head({ turn: 40 })])).toEqual(["head turn right"]);
    expect(moves([1000, still], [6000, moved], [500, head({ turn: 50 })])).toEqual(["head turn right", "head turn right"]);
  });

  it.each([
    ["head turn right", { turn: 25 }],
    ["head turn right", { turn: 45 }],
    ["head tilt left", { tilt: -30 }],
    ["head down", { nod: -30 }],
  ] as const)("hears nothing on the way back from a long-held %s %o", (move, pose) => {
    expect(moves([1000, still], [6000, head(pose)], [1500, still])).toEqual([move]);
  });

  it("stays quiet through a slow way back, then hears moves again", () => {
    const moved = head({ turn: 45 });
    const half = head({ turn: 22 });
    const left = head({ turn: -30 });
    expect(moves([1000, still], [6000, moved], [600, half], [1000, still], [500, left])).toEqual([
      "head turn right",
      "head turn left",
    ]);
  });

  it("mutes a way back only once when the user has really moved", () => {
    const moved = head({ turn: 25 });
    // Back toward the old rest but short of it, then to the new one: the next such move counts.
    expect(moves([1000, still], [6000, head({ turn: 45 })], [500, moved], [500, head({ turn: 45 })], [500, moved])).toEqual([
      "head turn right",
      "head turn left",
    ]);
  });

  it("forgets a lost face without firing, but rides out a missed frame", () => {
    const left = head({ turn: -30 });
    expect(moves([1000, still], [500, left], [100, null], [500, left])).toEqual(["head turn left"]);
    expect(moves([1000, still], [1000, null], [1000, left])).toEqual([]);
  });

  it("shows the held move lit and the angles from rest", () => {
    let state = INITIAL_HEAD;
    let reading = recognizeHead(state, 0, null)[1];
    expect(reading.head).toBeNull();
    for (const f of frames([1000, head({ nod: -10 })], [500, head({ nod: 10 })])) {
      [state, reading] = recognizeHead(state, f.t, f.head);
    }
    expect(reading.lit).toEqual(["head up"]);
    expect(reading.head?.nod).toBeCloseTo(20, 0);
  });

  it("knows six moves", () => {
    expect(HEAD_MOVES).toHaveLength(6);
  });
});

describe("describeHead", () => {
  it("says which way", () => {
    expect(describeHead(head({ turn: -12.4, tilt: 0.2, nod: 8 }))).toEqual({
      turn: "12° left",
      tilt: "0°",
      nod: "8° up",
      at: "50% across, 50% down",
      size: "20% of the width",
    });
  });
});
