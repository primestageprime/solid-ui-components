// lastReviewedAt: 2026-12-23
// lastReviewedBy: adlai.arnold
// ============================================
// VarianceHatch — Structural (Depth 1), internal to the library.
// Tags: shows:mark, does:view, data:none, role:inline
// Composes no library components. Its look is VarianceStrip.css's.
//
// The hatch of a cost bar, and which bars take it. The strip and its legend mark
// (`VarianceMark`) both draw it from here.
// ============================================
import type { VarianceKind } from "./varianceStripGeometry";

export const VarianceHatch = (props: { readonly id: string }) => (
  <defs>
    <pattern
      id={props.id}
      class="sui-variance-strip__hatch"
      width="4"
      height="4"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <line x1="0" y1="0" x2="0" y2="4" />
    </pattern>
  </defs>
);

/** Only a cost bar has its fill as an attribute. The stylesheet fills the others. */
export const barFill = (
  kind: VarianceKind,
  hatchId: string,
): string | undefined => (kind === "costs" ? `url(#${hatchId})` : undefined);
