// ============================================
// A corner of a fixed size that a theme can square.
//
// `--sui-corner-scale` (themes/treatment.ts) is 1 in most themes and 0 in HUD.
// Every box corner that a component sizes itself, and that no `--sui-radius-*`
// token covers, is multiplied by it. Component CSS writes the same expression:
//   border-radius: calc(4px * var(--sui-corner-scale, 1));
// A shape that is round for a meaning (a pill, a dot, a thumb) does not use it.
// ============================================

/** A `border-radius` value of `px` pixels. */
export const corner = (px: number): string =>
  `calc(${px}px * var(--sui-corner-scale, 1))`;

/** The corner of an SVG `<rect>`: `<rect {...rectCorner(4)} />`. An attribute
 *  cannot read a token, so the style carries it and wins where CSS applies. */
export const rectCorner = (px: number) => ({
  rx: px,
  style: { rx: corner(px) },
});
