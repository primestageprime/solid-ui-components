// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// AppNavLink — Atomic (Depth 1)
// Tags: shows:link, shows:text, does:navigate, data:list, role:header
// Owns CSS (Layout.css). Button-based top-bar nav link with an active state.
// Pair with AppHeader. Use over the existing <NavLink> when the consumer
// dispatches navigation through a router callback (onClick) rather than via
// an <a href>.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../internal/solid-compat";
import "./Layout.css";

export interface AppNavLinkProps
  extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  active?: boolean;
}

export const AppNavLink: Component<AppNavLinkProps> = (props) => {
  const [local, others] = splitProps(props, ["active", "class", "children"]);
  const cls = () => {
    const c = ["app-nav-link"];
    if (local.active) c.push("app-nav-link--active");
    if (local.class) c.push(classText(local.class));
    return c.join(" ");
  };
  return (
    <button type="button" class={cls()} {...others}>
      {local.children}
    </button>
  );
};
