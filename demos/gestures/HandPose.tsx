import { createUniqueId, For } from "solid-js";
import type { HandShape, HandSide, HeadMove, Landmark, SwipeDirection } from "../../src/gestures";

export const POSE_W = 200;
export const POSE_H = 240;

const points = (pairs: number[][]): Landmark[] => pairs.map(([x, y]) => ({ x, y }));

/** The 21 tracking points of a right hand held up, as the mirrored camera shows it: thumb on the left. */
const RIGHT: Record<HandShape, Landmark[]> = {
  palm: points([
    [105, 212],
    [78, 194], [55, 168], [38, 145], [24, 124],
    [76, 118], [70, 84], [67, 62], [65, 42],
    [99, 112], [98, 72], [98, 48], [98, 26],
    [121, 117], [125, 80], [127, 57], [129, 37],
    [141, 130], [149, 102], [154, 84], [158, 67],
  ]),
  // Read by the tracker from a photo of a real right fist.
  fist: points([
    [122, 213],
    [69, 172], [28, 124], [38, 80], [88, 80],
    [69, 73], [62, 38], [64, 84], [70, 98],
    [107, 79], [100, 51], [92, 104], [96, 106],
    [140, 90], [132, 61], [121, 110], [125, 115],
    [173, 101], [157, 83], [147, 111], [154, 115],
  ]),
};

/** A left hand is the right one mirrored. */
export const posePoints = (side: HandSide, shape: HandShape): Landmark[] =>
  side === "right" ? RIGHT[shape] : RIGHT[shape].map(({ x, y }) => ({ x: POSE_W - x, y }));

/** A right hand making an L, before it is turned into its half of the picture frame. */
const CORNER = points([
  [105, 212],
  [78, 194], [54, 172], [30, 160], [4, 154],
  [76, 118], [72, 84], [70, 60], [68, 38],
  [99, 112], [100, 88], [102, 112], [101, 128],
  [121, 117], [122, 96], [122, 120], [120, 135],
  [141, 130], [142, 112], [140, 132], [137, 144],
]);
export const FRAME_W = 284;
export const FRAME_H = 256;
/** The right hand lies on its side, forefinger to the left and thumb down; the left hand is the same, turned half round. */
const FRAME_TURNS = [`translate(50 162) rotate(-90)`, `translate(234 94) rotate(90)`];
/** Both hands' tracking points, as the mirrored camera shows them: right hand, then left. */
export const framePoints = (): Landmark[][] => [
  CORNER.map(({ x, y }) => ({ x: 50 + y, y: 162 - x })),
  CORNER.map(({ x, y }) => ({ x: 234 - y, y: 94 + x })),
];

const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];

/**
 * One hand's outline as mask content, drawn from its dots so the two always agree: each part
 * is a thick stroke with a thinner one cut out of it. `over` lists the fingers that lie on
 * top of the hand, back to front; the rest join the palm in one outline.
 */
const Outline = (props: { hand: Landmark[]; over: number[]; overWidth: number }) => {
  const line = (ids: number[]) => ids.map((i) => `${props.hand[i].x},${props.hand[i].y}`).join(" ");
  /** The palm, running off past the wrist. */
  const palm = () => {
    const { x, y } = props.hand[0];
    const thumbward = props.hand[1].x < x ? -16 : 16;
    return `${line([1, 5, 9, 13, 17])} ${x - thumbward},${y - 12} ${x - thumbward},300 ${x + thumbward},300 ${x + thumbward},${y - 6}`;
  };
  const joined = () => FINGERS.filter((_, i) => !props.over.includes(i));
  const Hand = (p: { color: string; width: number }) => (
    <>
      <polygon points={palm()} fill={p.color} stroke={p.color} stroke-width={p.width} />
      <For each={joined()}>
        {(ids) => <polyline points={line(ids)} fill="none" stroke={p.color} stroke-width={p.width} />}
      </For>
    </>
  );
  return (
    <g stroke-linecap="round" stroke-linejoin="round">
      <Hand color="white" width={26} />
      <Hand color="black" width={22} />
      <For each={props.over}>
        {(i) => (
          <>
            <polyline points={line(FINGERS[i])} fill="none" stroke="white" stroke-width={props.overWidth} />
            <polyline points={line(FINGERS[i])} fill="none" stroke="black" stroke-width={props.overWidth - 4} />
          </>
        )}
      </For>
    </g>
  );
};

const Dots = (props: { hand: Landmark[] }) => (
  <For each={props.hand}>{(p) => <circle class="gesture-joint" cx={p.x} cy={p.y} r={3.5} />}</For>
);

/** One hand held up, `POSE_W` by `POSE_H`, with its tracking dots. */
const Hand = (props: { side: HandSide; shape: HandShape }) => {
  const id = createUniqueId();
  const hand = () => posePoints(props.side, props.shape);
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={POSE_W} height={POSE_H}>
        {/* In a fist each finger covers the palm, and the thumb covers the fingers. */}
        <Outline hand={hand()} over={props.shape === "fist" ? [4, 3, 2, 1, 0] : []} overWidth={34} />
      </mask>
      <rect class="hand-outline" width={POSE_W} height={POSE_H} mask={`url(#${id})`} />
      <Dots hand={hand()} />
    </>
  );
};

/** One hand held up. */
export const HandPose = (props: { side: HandSide; shape: HandShape }) => (
  <svg
    class="hand-pose"
    viewBox={`0 0 ${POSE_W} ${POSE_H}`}
    role="img"
    aria-label={`${props.side} ${props.shape} held up, with tracking dots`}
  >
    <Hand side={props.side} shape={props.shape} />
  </svg>
);

/** Both hands held up together, the left one on the left. */
export const ChordPose = (props: { left: HandShape; right: HandShape }) => (
  <svg
    class="hand-pose"
    viewBox={`0 0 ${2 * POSE_W} ${POSE_H}`}
    role="img"
    aria-label={`Left ${props.left} and right ${props.right} held up together, with tracking dots`}
  >
    <Hand side="left" shape={props.left} />
    <g transform={`translate(${POSE_W} 0)`}>
      <Hand side="right" shape={props.right} />
    </g>
  </svg>
);

const TURN: Record<SwipeDirection, number> = { right: 0, down: 90, left: 180, up: 270 };

/** An open hand with an arrow the way it moves. */
export const SwipePose = (props: { side: HandSide; direction: SwipeDirection }) => {
  const upright = () => props.direction === "up" || props.direction === "down";
  return (
    <svg
      class="hand-pose"
      viewBox={upright() ? `0 0 ${POSE_W + 60} ${POSE_H}` : `0 0 ${POSE_W} ${POSE_H + 60}`}
      role="img"
      aria-label={`${props.side} hand moving ${props.direction}, with tracking dots`}
    >
      <Hand side={props.side} shape="palm" />
      <g
        class="swipe-arrow"
        transform={`translate(${upright() ? POSE_W + 30 : POSE_W / 2} ${upright() ? POSE_H / 2 : POSE_H + 30}) rotate(${TURN[props.direction]})`}
      >
        <path d="M-70 0H66M36 -24L68 0L36 24" />
      </g>
    </svg>
  );
};

/** Two hands making a picture frame of thumbs and forefingers, with their tracking dots. */
export const FramePose = () => (
  <svg
    class="hand-pose"
    viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
    role="img"
    aria-label="Two hands making a picture frame, with tracking dots"
  >
    <mask id="hand-frame" maskUnits="userSpaceOnUse" x="0" y="0" width={FRAME_W} height={FRAME_H}>
      <For each={FRAME_TURNS}>
        {(turn) => (
          <g transform={turn}>
            <Outline hand={CORNER} over={[4, 3, 2]} overWidth={26} />
          </g>
        )}
      </For>
    </mask>
    <rect class="hand-outline" width={FRAME_W} height={FRAME_H} mask="url(#hand-frame)" />
    <For each={framePoints()}>{(hand) => <Dots hand={hand} />}</For>
  </svg>
);

/** Each head move as the mirrored camera shows it: how the face leans, where its nose goes, and an arrow. */
const HEADS: Record<HeadMove, { lean: number; nose: [number, number]; arrow: string }> = {
  "head turn left": { lean: 0, nose: [-36, 0], arrow: "M70 218 H18 M38 200 L18 218 L38 236" },
  "head turn right": { lean: 0, nose: [36, 0], arrow: "M130 218 H182 M162 200 L182 218 L162 236" },
  "head tilt left": { lean: -24, nose: [0, 0], arrow: "M96 22 Q52 20 30 62 M26 36 L30 62 L56 56" },
  "head tilt right": { lean: 24, nose: [0, 0], arrow: "M104 22 Q148 20 170 62 M174 36 L170 62 L144 56" },
  "head up": { lean: 0, nose: [0, -30], arrow: "M180 120 V44 M162 64 L180 44 L198 64" },
  "head down": { lean: 0, nose: [0, 30], arrow: "M180 120 V196 M162 176 L180 196 L198 176" },
};

export const HeadMovePose = (props: { move: HeadMove }) => (
  <svg class="hand-pose" viewBox={`0 0 ${POSE_W} ${POSE_H}`} aria-hidden="true">
    <g class="head-face" transform={`rotate(${HEADS[props.move].lean} 100 124)`}>
      <ellipse cx={100} cy={124} rx={60} ry={76} />
      <circle cx={100 + HEADS[props.move].nose[0]} cy={124 + HEADS[props.move].nose[1]} r={11} />
    </g>
    <path class="swipe-arrow" d={HEADS[props.move].arrow} />
  </svg>
);
