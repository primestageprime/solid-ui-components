// The demo die lives in demos/gestures. Its test sits here, not under src, so the published types stay flat.
import { describe, expect, it } from "vitest";
import { MAX_ZOOM, MIN_ZOOM, moveDie, SPEED, STILL_DIE } from "../demos/gestures/dieMotion";

const spinning = moveDie(STILL_DIE, ["left hand swipe left"], null);

describe("moveDie", () => {
  it("spins the way the swiping hand went, from either hand", () => {
    expect(spinning.spin).toEqual({ x: 0, y: -SPEED });
    expect(moveDie(STILL_DIE, ["right hand swipe right"], null).spin).toEqual({ x: 0, y: SPEED });
    expect(moveDie(STILL_DIE, ["left hand swipe up"], null).spin).toEqual({ x: SPEED, y: 0 });
    expect(moveDie(STILL_DIE, ["right hand swipe down"], null).spin).toEqual({ x: -SPEED, y: 0 });
  });

  it("keeps spinning until a newer swipe replaces the spin", () => {
    expect(moveDie(spinning, [], null).spin).toEqual(spinning.spin);
    expect(moveDie(spinning, ["right hand swipe up"], null).spin).toEqual({ x: SPEED, y: 0 });
  });

  it("stops on a right fist alone", () => {
    expect(moveDie(spinning, ["right fist"], null).spin).toEqual({ x: 0, y: 0 });
    expect(moveDie(spinning, ["left fist"], null).spin).toEqual(spinning.spin);
    expect(moveDie(spinning, ["left palm + right fist"], null).spin).toEqual(spinning.spin);
  });

  it("zooms between its limits while the picture frame is up, then holds", () => {
    const held = (span: number) => {
      let die = moveDie(STILL_DIE, [], 0.2);
      for (let frame = 0; frame < 60; frame++) die = moveDie(die, [], span);
      return die;
    };
    expect(held(2).zoom).toBeCloseTo(MAX_ZOOM);
    expect(held(0.01).zoom).toBeCloseTo(MIN_ZOOM);
    const released = moveDie(held(0.3), [], null);
    expect(released.zooming).toBeNull();
    expect(released.zoom).toBeCloseTo(1.5);
  });
});

describe("moveDie with the head", () => {
  it("spins the way the head turned or looked", () => {
    expect(moveDie(STILL_DIE, ["head turn left"], null).spin).toEqual(moveDie(STILL_DIE, ["left hand swipe left"], null).spin);
    expect(moveDie(STILL_DIE, ["head up"], null).spin).toEqual(moveDie(STILL_DIE, ["left hand swipe up"], null).spin);
  });
});
