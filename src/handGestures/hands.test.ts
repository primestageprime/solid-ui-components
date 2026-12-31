import { describe, expect, it } from "vitest";
import { hand, PHOTO_PALM, type Placed, playAll, type Scene, seen } from "./hands.test.fixtures";
import { INITIAL_HANDS, stepHands } from "./hands";
import { classifyPose, isSpread } from "./pose";
import { DEFAULT_GESTURE_CONFIG as config, type HandsFrame } from "./types";

const RIGHT_X = 0.25;
const LEFT_X = 0.75;
const up = (x: number): Placed => ({ shape: "open", x });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const pose: [Scene, number] = [() => ({ right: up(RIGHT_X), left: up(LEFT_X) }), 1000];
/** Both hands loosely in view, doing nothing. */
const rest = (right = RIGHT_X, left = LEFT_X): [Scene, number] => [
  () => ({ right: { shape: "point", x: right }, left: { shape: "point", x: left } }),
  400,
];
/** Both hands move, in one shape, from one pair of places to another. */
const move = (from: [number, number], to: [number, number], ms = 600, change: Change = (s) => s) =>
  [
    (k) =>
      change(
        {
          right: { shape: "point", x: lerp(from[0], to[0], k), y: 0.48 },
          left: { shape: "point", x: lerp(from[1], to[1], k), y: 0.52 },
        },
        k,
      ),
    ms,
  ] as [Scene, number];
type Change = (s: ReturnType<Scene>, k: number) => ReturnType<Scene>;

function run(frames: HandsFrame[]) {
  let state = INITIAL_HANDS;
  const events: string[] = [];
  for (const frame of frames) {
    const [next, out] = stepHands(state, frame, config);
    state = next;
    for (const e of out) {
      if (e.type === "point") continue;
      const name = e.type === "swipe" ? `swipe-${e.direction}` : e.type;
      events.push(e.hand ? `${e.hand} ${name}` : name);
    }
  }
  return { state, events, sides: state.sides };
}

/** Where the library thinks each hand is. */
const places = (frames: HandsFrame[]) => {
  const { right, left } = run(frames).sides;
  return [right?.landmarks?.[9].x, left?.landmarks?.[9].x];
};
const CROSSED = [LEFT_X, RIGHT_X];
const HOME = [RIGHT_X, LEFT_X];
const near = (at: (number | undefined)[]) => at.map((x) => x && Math.round(x * 100) / 100);

const cross = (change?: Change) => move([RIGHT_X, LEFT_X], [LEFT_X, RIGHT_X], 600, change);
const uncross = (change?: Change) => move([LEFT_X, RIGHT_X], [RIGHT_X, LEFT_X], 600, change);
/** The detector finds only one of two overlapping hands. */
const hideLeft: Change = (s, k) => (Math.abs(k - 0.5) < 0.25 ? { ...s, left: null } : s);
const hideRight: Change = (s, k) => (Math.abs(k - 0.5) < 0.25 ? { ...s, right: null } : s);
const noLabels: Change = ({ right, left }) => ({
  right: right && { ...right, lean: 0 },
  left: left && { ...left, lean: 0 },
});

describe("the calibration pose", () => {
  it("is an upright, open, spread hand", () => {
    expect(isSpread(hand("open"), 4 / 3, config)).toBe(true);
    expect(isSpread(PHOTO_PALM, 4 / 3, config)).toBe(true);
    expect(isSpread(hand("three"), 4 / 3, config)).toBe(false);
    const upsideDown = hand("open").map((p) => ({ x: p.x, y: 1 - p.y }));
    expect(isSpread(upsideDown, 4 / 3, config)).toBe(false);
    const together = hand("open").map((p, i, all) =>
      i === 8 || i === 20 ? { x: all[i - 3].x, y: p.y } : p,
    );
    expect(classifyPose(together, 4 / 3, false, config)).toBe("open");
    expect(isSpread(together, 4 / 3, config)).toBe(false);
  });

  it("sets right and left", () => {
    expect(near(places(playAll(pose)))).toEqual(HOME);
    expect(run(playAll(pose)).sides.calibrated).toBe(true);
  });

  it("still shows a hand while it is held", () => {
    const { state } = run(playAll([pose[0], 500]));
    expect(state.sides.progress).toBeGreaterThan(0);
    expect(state.lead.landmarks).toHaveLength(21);
  });

  it("needs both hands, held", () => {
    const short: [Scene, number] = [pose[0], 500];
    const one: [Scene, number] = [() => ({ right: up(RIGHT_X), left: null }), 2000];
    const lazy: [Scene, number] = [
      () => ({ right: up(RIGHT_X), left: { shape: "fist", x: LEFT_X } }),
      2000,
    ];
    const moving: [Scene, number] = [
      (k) => ({ right: up(lerp(0.1, 0.4, k)), left: up(lerp(0.6, 0.9, k)) }),
      1200,
    ];
    for (const scene of [short, one, lazy, moving]) {
      expect(run(playAll(scene)).sides.calibrated).toBe(false);
    }
  });

  it("rides over a dropped frame", () => {
    const frames = playAll(pose);
    frames[10] = { ...frames[10], hands: [] };
    expect(run(frames).sides.calibrated).toBe(true);
  });

  it("does nothing else, and lowering the hands does nothing either", () => {
    const lower: [Scene, number] = [
      (k) => ({
        right: { ...up(RIGHT_X), y: lerp(0.5, 0.95, k) },
        left: { ...up(LEFT_X), y: lerp(0.5, 0.95, k) },
      }),
      250,
    ];
    const gone: [Scene, number] = [() => ({ right: null, left: null }), 500];
    // Held well past the end of the pose, so a swipe would have been armed.
    expect(run(playAll([pose[0], 1800], lower, gone)).events).toEqual([]);
  });

  it("does not swipe when it is given up halfway", () => {
    const apart: [Scene, number] = [
      (k) => ({ right: up(lerp(RIGHT_X, 0, k)), left: up(lerp(LEFT_X, 1, k)) }),
      200,
    ];
    const { events, sides } = run(playAll([pose[0], 600], apart));
    expect(sides.calibrated).toBe(false);
    expect(events).toEqual([]);
  });
});

describe("crossing over and back", () => {
  const changes: [string, Change | undefined][] = [
    ["both hands in sight", undefined],
    ["the left hand hidden at the overlap", hideLeft],
    ["the right hand hidden at the overlap", hideRight],
    ["no labels from the detector", noLabels],
    ["no labels, and one hand hidden", (s, k) => noLabels(hideLeft(s, k), k)],
    [
      "labels that flicker at the overlap",
      ({ right, left }, k) => {
        const wrong = Math.abs(k - 0.5) < 0.2 && Math.round(k * 18) % 2 === 0;
        return wrong
          ? { right: right && { ...right, lean: -0.9 }, left: left && { ...left, lean: 0.9 } }
          : { right, left };
      },
    ],
    [
      "one hand found twice at the overlap",
      (s, k) => (Math.abs(k - 0.5) < 0.2 && s.left ? { left: s.left, right: null } : s),
    ],
  ];
  it.each(changes)("keeps right and left with %s", (_, change) => {
    expect(near(places(playAll(pose, rest(), cross(change))))).toEqual(CROSSED);
    const back = playAll(pose, rest(), cross(change), rest(LEFT_X, RIGHT_X), uncross(change));
    expect(near(places(back))).toEqual(HOME);
  });

  it("stays right when the hands are held up crossed", () => {
    const held: [Scene, number] = [() => ({ right: up(LEFT_X), left: up(RIGHT_X) }), 3000];
    expect(near(places(playAll(pose, rest(), cross(), held)))).toEqual(CROSSED);
  });

  it("knows a bounce from a cross", () => {
    // They meet, one is hidden, and each goes back the way it came.
    const meet = move([RIGHT_X, LEFT_X], [0.48, 0.52], 300);
    const hidden = move([0.48, 0.52], [0.48, 0.52], 200, (s) => ({ ...s, left: null }));
    const part = move([0.48, 0.52], [RIGHT_X, LEFT_X], 300);
    const frames = playAll(pose, rest(), meet, hidden, part, rest());
    expect(near(places(frames))).toEqual(HOME);
  });

  it("knows a bounce from a cross when both are hidden", () => {
    // They were heading across, so motion alone would say that they crossed.
    const meet = move([RIGHT_X, LEFT_X], [0.42, 0.58], 150);
    const hidden: [Scene, number] = [() => ({ right: null, left: null }), 90];
    const part = move([0.42, 0.58], [RIGHT_X, LEFT_X], 300);
    expect(near(places(playAll(pose, rest(), meet, hidden, part, rest())))).toEqual(HOME);
  });

  it("ignores wrong labels on hands it never lost sight of", () => {
    const mislabelled: [Scene, number] = [
      () => ({
        right: { shape: "point", x: RIGHT_X, lean: -0.9 },
        left: { shape: "point", x: LEFT_X, lean: 0.9 },
      }),
      3000,
    ];
    expect(near(places(playAll(pose, rest(), mislabelled)))).toEqual(HOME);
  });
});

describe("hands that leave and come back", () => {
  const gone: [Scene, number] = [() => ({ right: null, left: null }), 3000];

  it("knows them when they come back crossed", () => {
    expect(near(places(playAll(pose, rest(), gone, rest(LEFT_X, RIGHT_X))))).toEqual(CROSSED);
  });

  it("knows one that comes back alone, on the other side", () => {
    const alone: [Scene, number] = [
      () => ({ right: { shape: "point", x: LEFT_X }, left: null }),
      400,
    ];
    expect(near(places(playAll(pose, rest(), gone, alone)))).toEqual([LEFT_X, undefined]);
  });

  it("corrects itself when the first labels were wrong", () => {
    const wrongFirst: [Scene, number] = [
      (k) => ({
        right: { shape: "point", x: LEFT_X, lean: k < 0.1 ? -0.9 : 0.9 },
        left: { shape: "point", x: RIGHT_X, lean: k < 0.1 ? 0.9 : -0.9 },
      }),
      1500,
    ];
    expect(near(places(playAll(pose, rest(), gone, wrongFirst)))).toEqual(CROSSED);
  });
});

describe("a detector that names the hands the other way round", () => {
  it("is learned from the pose", () => {
    const frames = playAll(pose, rest(), cross(hideLeft));
    const flipped = frames.map((f) => ({
      ...f,
      hands: f.hands.map((h) => ({ ...h, lean: -(h.lean ?? 0) })),
    }));
    expect(near(places(flipped))).toEqual(CROSSED);
  });
});

describe("gestures", () => {
  const pinchWith = (side: "right" | "left", right: number, left: number): [Scene, number] => [
    () => ({
      right: { shape: side === "right" ? "pinch" : "point", x: right },
      left: { shape: side === "left" ? "pinch" : "point", x: left },
    }),
    500,
  ];

  it("say which hand made them", () => {
    const frames = playAll(
      pose,
      rest(),
      pinchWith("right", RIGHT_X, LEFT_X),
      rest(),
      pinchWith("left", RIGHT_X, LEFT_X),
    );
    expect(run(frames).events).toEqual(["right pinch", "left pinch"]);
  });

  it("say it correctly while the hands are crossed", () => {
    const frames = playAll(
      pose,
      rest(),
      cross(hideRight),
      rest(LEFT_X, RIGHT_X),
      pinchWith("right", LEFT_X, RIGHT_X),
    );
    expect(run(frames).events).toEqual(["right pinch"]);
  });

  it("wait while it is not sure whose they are", () => {
    // Back from out of sight pinching, with the labels wrong at first.
    const gone: [Scene, number] = [() => ({ right: null, left: null }), 3000];
    const back: [Scene, number] = [
      (k) => ({ right: { shape: "pinch", x: 0.5, lean: k < 0.02 ? -0.9 : 0.9 }, left: null }),
      1500,
    ];
    expect(run(playAll(pose, rest(), gone, back)).events).toEqual(["right pinch"]);
  });

  it("take no swipe from putting right and left right", () => {
    const gone: [Scene, number] = [() => ({ right: null, left: null }), 3000];
    // Back crossed, held still, and the detector cannot tell which is which at first.
    const back: [Scene, number] = [
      (k) => {
        const lean = k < 0.3 ? 0 : undefined;
        return { right: { ...up(LEFT_X), lean }, left: { ...up(RIGHT_X), lean } };
      },
      1500,
    ];
    const { events, sides } = run(playAll(pose, rest(), gone, back));
    expect(sides.right?.landmarks?.[9].x).toBeCloseTo(LEFT_X, 1);
    expect(events).toEqual([]);
  });

  it("come from both hands at once", () => {
    const both: [Scene, number] = [
      () => ({ right: { shape: "pinch", x: RIGHT_X }, left: { shape: "fist", x: LEFT_X } }),
      900,
    ];
    expect(run(playAll(pose, rest(), both)).events).toEqual(["right pinch", "left fist"]);
  });

  it("carry no hand before the pose, and follow one hand", () => {
    const pinch: [Scene, number] = [
      () => ({ right: { shape: "pinch", x: RIGHT_X }, left: null }),
      400,
    ];
    const joined: [Scene, number] = [
      () => ({ right: { shape: "pinch", x: RIGHT_X }, left: { shape: "fist", x: LEFT_X } }),
      1000,
    ];
    expect(run(playAll(pinch, joined)).events).toEqual(["pinch"]);
  });
});

it("takes two readings of one hand as one", () => {
  const twice: Scene = () => ({ right: { shape: "point", x: RIGHT_X }, left: null });
  const frames = playAll(pose, rest(), [twice, 600]).map((f) =>
    f.hands.length === 1
      ? { ...f, hands: [f.hands[0], seen("right", { shape: "point", x: RIGHT_X + 0.01, lean: 0.4 })] }
      : f,
  );
  const [right, left] = places(frames);
  expect(right).toBeCloseTo(RIGHT_X, 1);
  expect(left).toBeUndefined();
});
