/**
 * Layout law, running down: the chart is drawn exactly as it is rightward,
 * then its plot is turned a quarter turn clockwise. Time (`x`) runs down the
 * screen and values (`y`) run right. Slots keep computing in their own `x`/`y`
 * and `margin`; only what touches the screen goes through this module.
 *
 *   screen(x, y) = (left + innerHeight - y, top + x)
 *
 * where `left` is the logical BOTTOM margin (the time labels) and `top` the
 * logical LEFT margin (the value labels).
 */
import type { TimeDirection } from "../../internal/layout/timeDirection";
import type { Margin } from "./context";

export interface PlotFrame {
  readonly direction: TimeDirection;
  /** The plot group's origin and turn, as an SVG `transform`. */
  readonly transform: string;
  /** Plot-local point to svg (viewBox) coordinates. */
  readonly toScreen: (x: number, y: number) => { x: number; y: number };
  /** Svg (viewBox) coordinates back to the plot-local point. */
  readonly toPlot: (sx: number, sy: number) => { x: number; y: number };
}

/** Room a time label needs beside the axis when it runs down, px. */
export const DOWN_TIME_GUTTER_PX = 60;

/** Half a value label: the last one runs across the top and must not be cut. */
const DOWN_VALUE_OVERHANG_PX = 24;

/** The height a view's own default takes when it runs down, so time has room.
 *  A box the caller measured or stated is never put through this. */
export const DOWN_MIN_HEIGHT_PX = 480;

export function directedHeight(
  height: number,
  direction: TimeDirection,
  floor: number = DOWN_MIN_HEIGHT_PX,
): number {
  return direction === "down" ? Math.max(height, floor) : height;
}

/** The logical margin: running down, the time labels need a wider gutter. */
export function orientedMargin(
  margin: Margin,
  direction: TimeDirection,
): Margin {
  return direction === "down"
    ? {
        ...margin,
        top: Math.max(margin.top, DOWN_VALUE_OVERHANG_PX),
        bottom: Math.max(margin.bottom, DOWN_TIME_GUTTER_PX),
      }
    : margin;
}

export function plotFrame(
  direction: TimeDirection,
  margin: Margin,
  innerHeight: number,
): PlotFrame {
  if (direction === "right") {
    return {
      direction,
      transform: `translate(${margin.left}, ${margin.top})`,
      toScreen: (x, y) => ({ x: x + margin.left, y: y + margin.top }),
      toPlot: (sx, sy) => ({ x: sx - margin.left, y: sy - margin.top }),
    };
  }
  const originX = margin.bottom + innerHeight;
  const originY = margin.left;
  return {
    direction,
    transform: `translate(${originX}, ${originY}) rotate(90)`,
    toScreen: (x, y) => ({ x: originX - y, y: originY + x }),
    toPlot: (sx, sy) => ({ x: sy - originY, y: originX - sx }),
  };
}

/** A group under the plot's own transform that undoes the turn: inside it
 *  `(x, y)` are screen pixels from the plot's screen top left. */
export function screenLayerTransform(
  direction: TimeDirection,
  innerHeight: number,
): string | undefined {
  return direction === "down"
    ? `translate(0, ${innerHeight}) rotate(-90)`
    : undefined;
}

/** A plot-local point in the screen layer's pixels, running down. */
export function toLayer(
  x: number,
  y: number,
  innerHeight: number,
): { x: number; y: number } {
  return { x: innerHeight - y, y: x };
}

/** The box in the plot's own axes, for code that picks ticks and insets from a
 *  measured size: running down, width lies along the screen's height. */
export function logicalBox(
  box: { width: number; height: number },
  direction: TimeDirection,
): { width: number; height: number } {
  return direction === "down"
    ? { width: box.height, height: box.width }
    : box;
}

/** The host of a measured chart that runs down: a parent of definite height
 *  is respected (never overflowed); else the box is taller than it is wide. */
export const DOWN_HOST_STYLE = {
  "flex-basis": "0%",
  "min-height": "0",
  "min-width": "0",
  width: "100%",
  height: "100%",
  "aspect-ratio": "2 / 3",
} as const;
