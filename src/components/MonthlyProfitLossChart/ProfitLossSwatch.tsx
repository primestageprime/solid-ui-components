// ============================================
// ProfitLossSwatch — Atomic (Depth 1)
// Tags: shows:mark, does:view, data:enum, role:inline
// Paints with MonthlyProfitLossChart.css. Composes CategoryGlyph (Depth 1).
//
// A legend's sample of what profit and loss look like on
// MonthlyProfitLossChart: the slice (the loss with its hatch), then the marker
// that goes with it, solid for a profit and an outline for a loss. In the
// text's colour, because it stands for no category.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, createUniqueId, Show } from "solid-js";
import { CategoryGlyph, type CategoryLook } from "../CategoryMark";
import "./MonthlyProfitLossChart.css";

/** The quiet revenue and expense bars' colour, for their row in a `Legend`. */
export const REVENUE_EXPENSE_COLOR = "var(--sui-pnl-bar)";

const NEUTRAL: CategoryLook = {
  shape: "circle",
  color: "var(--sui-text-secondary)",
};

export const ProfitLossSwatch: Component<{
  readonly kind: "profit" | "loss";
}> = (props) => {
  const hatch = `sui-pnl-swatch-hatch-${createUniqueId()}`;
  const loss = (): boolean => props.kind === "loss";
  return (
    <svg width="28" height="13" viewBox="0 0 28 13" aria-hidden="true">
      <rect
        class="sui-pnl-swatch__slice"
        data-seg={attrValue(props.kind)}
        y="0.5"
        width="12"
        height="12"
        rx="2"
      />
      <Show when={loss()}>
        <defs>
          <pattern
            id={hatch}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              class="sui-pnl-hatch"
              x1="0"
              y1="0"
              x2="0"
              y2="5"
              stroke-width="1.5"
            />
          </pattern>
        </defs>
        <rect y="0.5" width="12" height="12" rx="2" fill={`url(#${hatch})`} />
      </Show>
      <CategoryGlyph look={NEUTRAL} cx={21} cy={6.5} s={4.2} outline={loss()} />
    </svg>
  );
};
