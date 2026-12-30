// lastReviewedAt: 2026-12-23
// lastReviewedBy: adlai.arnold
// ============================================
// VarianceMark — Structural (Depth 1), internal to the library.
// Tags: shows:mark, does:view, data:none, role:inline
// Composes no library components. Its look is VarianceStrip.css's.
//
// One kind of bar as a small square, for a legend's `swatch`: filled, hatched or
// muted. It takes the classes of the bars, so the two can't differ.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { createUniqueId } from "solid-js";
import { VarianceHatch, barFill } from "./VarianceHatch";
import type { VarianceKind } from "./varianceStripGeometry";
import "./VarianceStrip.css";

export function VarianceMark(props: { readonly kind: VarianceKind }) {
  const hatchId = `sui-variance-mark-hatch-${createUniqueId()}`;
  return (
    <svg
      class="sui-variance-strip__mark"
      viewBox="0 0 12 12"
      width="12"
      height="12"
      data-variance-mark={attrValue(props.kind)}
      aria-hidden="true"
    >
      <VarianceHatch id={hatchId} />
      <rect
        class={`sui-variance-strip__bar sui-variance-strip__bar--${props.kind}`}
        x="1"
        y="1"
        width="10"
        height="10"
        fill={barFill(props.kind, hatchId)}
      />
    </svg>
  );
}
