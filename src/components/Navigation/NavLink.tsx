// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// NavLink — Atomic (Depth 1)
// Tags: shows:link, shows:text, does:navigate, data:scalar, role:rail
// Owns CSS (NavLink.css), no component imports.
// Anchor link with active state, color variants, badge.
// ============================================
import { attrValue, splitProps, classText } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./NavLink.css";

export type NavLinkColor = "accent" | "warning" | "danger" | "success";

export interface NavLinkProps
  extends JSX.AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  color?: NavLinkColor;
  badge?: string | number;
  /**
   * A link the reader cannot follow now. It draws grayed, drops its `href`
   * and ignores a click. It keeps its focus stop, so a tooltip around it
   * (the reason it is off) still shows on keyboard focus.
   */
  disabled?: boolean;
}

export const NavLink: Component<NavLinkProps> = (props) => {
  const [local, others] = splitProps(props, [
    "active",
    "color",
    "badge",
    "disabled",
    "href",
    "onClick",
    "tabindex",
    "class",
    "children",
  ]);

  const classes = () => {
    const classList = ["nav-link"];
    if (local.active) classList.push("nav-link--active");
    if (local.color) classList.push(`nav-link--${local.color}`);
    if (local.disabled) classList.push("nav-link--disabled");
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  return (
    <a
      class={classes()}
      {...others}
      href={local.disabled ? undefined : local.href}
      aria-disabled={attrValue(local.disabled ? "true" : undefined)}
      tabindex={local.disabled ? 0 : local.tabIndex}
      onClick={local.disabled ? (e: MouseEvent) => e.preventDefault() : local.onClick}
    >
      {local.children}
      {local.badge !== undefined && (
        <span class="nav-link__badge">{local.badge}</span>
      )}
    </a>
  );
};
