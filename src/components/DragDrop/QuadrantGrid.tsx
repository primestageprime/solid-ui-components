// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// QuadrantGrid — Composite (Depth 2)
// Tags: shows:grid, shows:card, does:drag, does:reorder, data:grouped, role:panel
// Owns CSS (QuadrantGrid.css).
// Generic 2x2 grid with labeled, colored drop zones.
// ============================================
import { type Component, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../internal/solid-compat";
import "./QuadrantGrid.css";

export interface QuadrantCellConfig {
  /** Unique key for this cell (used as droppable ID). */
  key: string;
  /** Display label. */
  label: string;
  /** Accent color (CSS color value). */
  color: string;
  /** Cell content (rendered inside the drop zone). */
  children: JSX.Element;
}

export interface QuadrantGridProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Exactly 4 cell configs, rendered in order: top-left, top-right, bottom-left, bottom-right. */
  cells: [
    QuadrantCellConfig,
    QuadrantCellConfig,
    QuadrantCellConfig,
    QuadrantCellConfig,
  ];
}

export const QuadrantGrid: Component<QuadrantGridProps> = (props) => {
  const [local, others] = splitProps(props, ["cells", "class"]);

  const classes = () => {
    const classList = ["sui-quadrant-grid"];
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  return (
    <div class={classes()} {...others}>
      <For each={local.cells}>
        {(cell) => (
          <div
            class="sui-quadrant-grid__cell"
            style={{ "--sui-quadrant-color": cell.color }}
          >
            <div class="sui-quadrant-grid__label">{cell.label}</div>
            <div class="sui-quadrant-grid__content">{cell.children}</div>
          </div>
        )}
      </For>
    </div>
  );
};
