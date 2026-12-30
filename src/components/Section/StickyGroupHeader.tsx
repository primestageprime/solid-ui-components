// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// StickyGroupHeader + SectionLabel — Atomic (Depth 1)
// Tags: shows:header, shows:text, shows:divider, does:scroll, does:view, data:scalar, role:header
// Owns CSS (StickyGroupHeader.css), no component imports.
// StickyGroupHeader: a section divider that pins to the top of its scrolling
// ancestor (e.g. a long sidebar list grouped by status). Use to keep the
// group label visible as the user scrolls past its rows.
// StickyGroupHeader is DEPRECATED (2026-09-28, phase 2 of add/deprecate/
// delete) — no shipping consumer and no composite above it. Replacement:
// `SectionLabel` (below) for plain section typography, or the AppShell
// sidebar group treatment (see dev/showcases/app-shell.tsx) for the
// sticky-on-scroll behavior specifically.
// SectionLabel: an uppercased, dimmed label used as section-divider typography.
// SectionLabel itself is NOT deprecated — only the sticky wrapper is.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import "./StickyGroupHeader.css";

export interface StickyGroupHeaderProps
  extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Vertical offset (px) from the scroll container's top. Default 0. */
  offset?: number;
}

export const StickyGroupHeader: Component<StickyGroupHeaderProps> = (props) => {
  const [local, others] = splitProps(props, [
    "offset",
    "class",
    "style",
    "children",
  ]);
  const baseStyle = () => ({
    top: `${local.offset ?? 0}px`,
  });
  return (
    <div
      class={`sui-sticky-group-header${local.class ? ` ${local.class}` : ""}`}
      style={
        typeof local.style === "string"
          ? local.style
          : { ...baseStyle(), ...local.style }
      }
      {...others}
    >
      {local.children}
    </div>
  );
};

export interface SectionLabelProps
  extends JSX.HTMLAttributes<HTMLSpanElement> {}

export const SectionLabel: Component<SectionLabelProps> = (props) => {
  const [local, others] = splitProps(props, ["class", "children"]);
  return (
    <span
      class={`sui-section-label${local.class ? ` ${local.class}` : ""}`}
      {...others}
    >
      {local.children}
    </span>
  );
};
