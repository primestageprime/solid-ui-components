// ============================================
// CategoryMark — Atomic (Depth 1)
// Tags: shows:mark, does:view, data:enum, role:inline
// Owns CategoryMark.css; no component imports.
//
// ONE CATEGORY, ONE LOOK: a shape and a colour, drawn the same in a chart
// (`CategoryGlyph`, SVG) and beside a name (`CategoryMark`, 13px). Colour is
// never the only sign of a category.
//
// Solid, or `outline`: the state of what the mark stands for (a loss month, a
// category that is switched off). The outline hides what is under it, because
// it paints the ground inside, and both have a halo so marks that touch stay
// apart. The ground is a card's, which can be translucent over the page, so
// the page's colour goes down first.
// ============================================
import { type Component, Show } from "solid-js";
import { join, map } from "../../fn";
import { type CategoryLook, categoryOutline } from "./outline";
import "./CategoryMark.css";

const PAGE = "var(--sui-bg-deep)";
const CARD = "var(--sui-bg-secondary)";

const Pass: Component<{
  look: CategoryLook;
  cx: number;
  cy: number;
  s: number;
  fill: string;
  /** Width of a stroke in the fill's colour. Default none. */
  grow?: number;
}> = (p) => {
  const outline = () => categoryOutline(p.look.shape, p.s);
  const radius = () => {
    const o = outline();
    return "r" in o ? o.r : undefined;
  };
  const corners = () => {
    const o = outline();
    return "points" in o
      ? join(
          " ",
          map(
            ([x, y]) => `${(p.cx + x).toFixed(1)},${(p.cy + y).toFixed(1)}`,
            o.points,
          ),
        )
      : undefined;
  };
  const stroke = () => (p.grow === undefined ? "none" : p.fill);
  return (
    <Show
      when={radius()}
      fallback={
        <polygon
          points={corners()}
          fill={p.fill}
          stroke={stroke()}
          stroke-width={p.grow ?? 0}
          stroke-linejoin="round"
        />
      }
    >
      {(r) => (
        <circle
          cx={p.cx}
          cy={p.cy}
          r={r()}
          fill={p.fill}
          stroke={stroke()}
          stroke-width={p.grow ?? 0}
        />
      )}
    </Show>
  );
};

export interface CategoryGlyphProps {
  look: CategoryLook;
  cx: number;
  cy: number;
  /** Half the mark's size, in px. */
  s: number;
  /** Draw the outline with the ground inside, not the solid mark. */
  outline?: boolean;
}

/** The mark inside an SVG, centred on `cx`, `cy`. */
export const CategoryGlyph: Component<CategoryGlyphProps> = (p) => {
  const k = () => Math.min(1, p.s / 4.6);
  const at = (fill: string, grow?: number) => (
    <Pass look={p.look} cx={p.cx} cy={p.cy} s={p.s} fill={fill} grow={grow} />
  );
  return (
    <Show
      when={p.outline}
      fallback={
        <>
          {at(PAGE, 4 * k())}
          {at(CARD, 4 * k())}
          {at(p.look.color)}
        </>
      }
    >
      {at(PAGE, 6 * k())}
      {at(CARD, 6 * k())}
      {at(p.look.color, 3.2 * k())}
      {at(PAGE)}
      {at(CARD)}
    </Show>
  );
};

export interface CategoryMarkProps {
  look: CategoryLook;
  outline?: boolean;
}

/** The mark beside a name, in a legend, a table cell or a tooltip. Decorative:
 *  the name next to it says which category it is. */
export const CategoryMark: Component<CategoryMarkProps> = (p) => (
  <svg
    class="sui-category-mark"
    width="13"
    height="13"
    viewBox="-8 -8 16 16"
    aria-hidden="true"
  >
    <CategoryGlyph look={p.look} cx={0} cy={0} s={5} outline={p.outline} />
  </svg>
);
