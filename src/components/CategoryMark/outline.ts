// The outlines a category's mark can take. Pure: a half-size in, a radius or
// the corners round 0,0 out. The proportions make the six shapes look equally
// large, not measure equally wide.
import { join, map } from "../../fn";
import type { Descriptor } from "../Chart";

export type CategoryShape =
  | "triangle"
  | "circle"
  | "diamond"
  | "square"
  | "pentagon"
  | "hexagon";

/** What a category looks like everywhere it is drawn: a shape and a colour,
 *  so it is known without the colour. */
export interface CategoryLook {
  readonly shape: CategoryShape;
  /** Any CSS colour; a theme variable keeps it readable in each theme. */
  readonly color: string;
}

type Corner = readonly [x: number, y: number];
export type CategoryOutline =
  | { readonly r: number }
  | { readonly points: readonly Corner[] };

const ngon = (sides: number, radius: number, turn: number): readonly Corner[] =>
  Array.from({ length: sides }, (_, i): Corner => {
    const a = turn + (i * 2 * Math.PI) / sides;
    return [Math.sin(a) * radius, -Math.cos(a) * radius];
  });

/** The outline of `shape` at half-size `s`, centred on 0,0. */
export const categoryOutline = (
  shape: CategoryShape,
  s: number,
): CategoryOutline => {
  switch (shape) {
    case "circle":
      return { r: s * 0.95 };
    case "triangle":
      return {
        points: [
          [0, -s * 1.2],
          [s * 1.1, s * 0.75],
          [-s * 1.1, s * 0.75],
        ],
      };
    case "diamond":
      return {
        points: [
          [0, -s * 1.15],
          [s * 1.15, 0],
          [0, s * 1.15],
          [-s * 1.15, 0],
        ],
      };
    case "square":
      return {
        points: [
          [-s * 0.9, -s * 0.9],
          [s * 0.9, -s * 0.9],
          [s * 0.9, s * 0.9],
          [-s * 0.9, s * 0.9],
        ],
      };
    case "pentagon":
      return { points: ngon(5, s * 1.1, 0) };
    case "hexagon":
      return { points: ngon(6, s * 1.05, Math.PI / 6) };
  }
};

/** The box a mark's path sits in: the outline at a half-size of 5, with room round it. */
const MARK_BOX = 12;

const pathOf = (o: CategoryOutline): string =>
  "r" in o
    ? `M${-o.r},0 a${o.r},${o.r} 0 1,0 ${2 * o.r},0 a${o.r},${o.r} 0 1,0 ${-2 * o.r},0 Z`
    : `M${join(
        " L",
        map(([x, y]) => `${x},${y}`, o.points),
      )} Z`;

/** The same mark as a chart `Descriptor`, for the parts that draw a `ShapeGlyph`. */
export const categoryDescriptor = (look: CategoryLook): Descriptor => ({
  shape: {
    path: pathOf(categoryOutline(look.shape, 5)),
    viewBox: [MARK_BOX, MARK_BOX],
  },
  color: look.color,
});
