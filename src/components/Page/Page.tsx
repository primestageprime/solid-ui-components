// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Page — Atomic (Depth 1)
// Tags: shows:panel, does:view, does:scroll, data:scalar, role:page
// Owns CSS (Page.css), no component imports.
// Page container with scanline and grid overlays.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../internal/solid-compat";
import "./Page.css";

export interface PageProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Optional scan lines overlay effect */
  scanLines?: boolean;
  /** Optional grid background pattern */
  gridPattern?: boolean;
  /**
   * Fill the parent's height instead of being content-sized, and lay out
   * children as a growable column so a child can stretch to the bottom.
   * Requires a flex parent with a concrete height (e.g. `AppMain` inside
   * `AppShell`). Default false.
   */
  fillHeight?: boolean;
}

export const Page: Component<PageProps> = (props) => {
  const [local, others] = splitProps(props, [
    "scanLines",
    "gridPattern",
    "fillHeight",
    "class",
    "children",
  ]);

  const classes = () => {
    const classList = ["sui-page"];
    if (local.scanLines) classList.push("sui-page--scanlines");
    if (local.gridPattern) classList.push("sui-page--grid");
    if (local.fillHeight) classList.push("sui-page--fill");
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  return (
    <div class={classes()} {...others}>
      <div class="sui-page__content">{local.children}</div>
    </div>
  );
};
