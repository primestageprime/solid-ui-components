// ============================================
// The shape of a Material 3 theme: every corner, gap and outline from one record
// ============================================
// A theme record (specs.ts) holds one `Shape` beside its seed colour, so a new
// look is a change of values there and nowhere else. `shapeTokens` is total: a
// token that follows from the shape is set here and in no other place.
// ============================================
import type { Treatment } from "../treatment";

/** Whether a box shows an outline. A line keeps its width and only loses its
 *  colour, so nothing moves between the two. */
type Edge = "none" | "line";

/** What shapes every box of a theme. */
export interface Shape {
  /** The corner of a card, a panel and a table, in px. */
  readonly corner: number;
  /** The space between a card's edge and what is in it, in px. */
  readonly space: number;
  /** The corner of a control or a badge: a pill, or px. */
  readonly control: "pill" | number;
  /** The outline of a card, a panel and an item. */
  readonly edge: Edge;
  /** The outline of a table. */
  readonly tableEdge: Edge;
}

const EDGE: Readonly<Record<Edge, string>> = {
  none: "transparent",
  line: "var(--sui-outline-variant)",
};

const px = (n: number): string => `${n}px`;

/** Two curves run parallel when the inner corner is the outer one less the gap
 *  between them. A small corner stays, so that an item in a card is never sharp
 *  unless the card is. */
const nestedCorner = ({ corner, space }: Shape): number =>
  Math.max(Math.min(4, corner), corner - space);

/** One answer for every box: what follows from a theme's shape. */
export const shapeTokens = (shape: Shape) => {
  const card = px(shape.corner);
  const item = px(nestedCorner(shape));
  const [frame, chip] =
    shape.control === "pill"
      ? ["var(--sui-radius-full)", "var(--sui-radius-full)"]
      : [px(shape.control), px(Math.max(0, shape.control - 2))];
  return {
    "--sui-card-line": EDGE[shape.edge],
    "--sui-item-line": EDGE[shape.edge],
    "--sui-table-line": EDGE[shape.tableEdge],
    "--sui-overlay-line": EDGE[shape.edge],
    "--sui-card-radius": card,
    "--sui-card-pad": px(shape.space),
    "--sui-panel-radius": card,
    "--sui-tray-radius": card,
    "--sui-table-radius": card,
    "--sui-table-clip": `inset(0 round ${card})`,
    "--sui-table-clip-top": `inset(0 round ${card} ${card} 0 0)`,
    "--sui-table-clip-bottom": `inset(0 round 0 0 ${card} ${card})`,
    "--sui-item-radius": item,
    "--sui-tile-radius": item,
    "--sui-btn-radius": frame,
    "--sui-nav-radius": frame,
    "--sui-tab-radius": frame,
    "--sui-tab-foot-radius": frame,
    "--sui-field-radius": frame,
    "--sui-badge-radius": frame,
    "--sui-small-frame-radius": frame,
    "--sui-small-chip-radius": chip,
    "--sui-segment-radius": frame,
    "--sui-segment-end-corner": chip,
    "--sui-segment-corner": chip,
    "--sui-segment-chip-frame-radius": frame,
    "--sui-segment-chip-end-radius": chip,
    "--sui-segment-chip-radius": chip,
  } as const satisfies Partial<Treatment>;
};

/** The corner scale (`--sui-radius-*`) of a shape. A component that reads a step
 *  of the scale follows the shape too: `sm` is an item, `md` and up a card. */
export const radiusScale = (shape: Shape) =>
  ({
    "--sui-radius-xs": px(Math.min(4, shape.corner)),
    "--sui-radius-sm": px(nestedCorner(shape)),
    "--sui-radius-md": px(shape.corner),
    "--sui-radius-lg": px(shape.corner),
    "--sui-radius-xl": px(shape.corner),
    "--sui-radius-full": "9999px",
  }) as const;
