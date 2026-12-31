// Every gesture as a card: its name, what to do and its picture. Both pages draw from here.
import type { JSX } from "solid-js";
import type { HandShape, HandSide, SwipeDirection, TwoHandGesture } from "../../src/gestures";
import { ChordPose, FramePose, HandPose, SwipePose } from "./HandPose";

export interface Card {
  gesture: TwoHandGesture;
  says: string;
  /** The picture on the card. */
  picture: () => JSX.Element;
  /** Takes the full row of the grid. */
  wide?: boolean;
}

const SIDES: HandSide[] = ["left", "right"];
const SHAPES: HandShape[] = ["palm", "fist"];
const WAYS: SwipeDirection[] = ["left", "right", "up", "down"];

/** The cards, left hands before right ones, as the mirrored picture shows them. */
export const CARDS: Card[] = [
  ...SHAPES.flatMap((shape) =>
    SIDES.map((side): Card => ({
      gesture: `${side} ${shape}`,
      says: `Hold up your ${side} ${shape}.`,
      picture: () => <HandPose side={side} shape={shape} />,
    })),
  ),
  ...SHAPES.flatMap((left) =>
    SHAPES.map((right): Card => ({
      gesture: `left ${left} + right ${right}`,
      says: `Left ${left} and right ${right} together.`,
      picture: () => <ChordPose left={left} right={right} />,
    })),
  ),
  ...SIDES.flatMap((side) =>
    WAYS.map((direction): Card => ({
      gesture: `${side} hand swipe ${direction}`,
      says: `Swipe ${direction} with your ${side} hand.`,
      picture: () => <SwipePose side={side} direction={direction} />,
    })),
  ),
  {
    gesture: "picture frame",
    says: "Make a picture frame with your thumbs and forefingers.",
    picture: () => <FramePose />,
    wide: true,
  },
];

/** A gesture's name as the log and cards show it. */
export const nameOf = (gesture: TwoHandGesture) => gesture[0].toUpperCase() + gesture.slice(1);
