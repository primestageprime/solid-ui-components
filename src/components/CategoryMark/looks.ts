// The looks a list of categories takes, by place: six shapes, each with its
// own theme colour, so a category is known without the colour. A page gives
// every chart and card of one list the same looks.
import { map } from "../../fn";
import type { CategoryLook, CategoryShape } from "./outline";

const SHAPES: readonly CategoryShape[] = [
  "triangle",
  "circle",
  "diamond",
  "square",
  "pentagon",
  "hexagon",
];

const LOOKS: readonly CategoryLook[] = map(
  (shape, i) => ({ shape, color: `var(--sui-category-${i + 1})` }),
  SHAPES,
);

/** The look of the category at `place` (0-based). The seventh starts again at the first. */
export const categoryLookOf = (place: number): CategoryLook =>
  LOOKS[place % LOOKS.length] as CategoryLook;
