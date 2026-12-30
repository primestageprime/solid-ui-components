// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Surface — Primitive (Depth 0)
// Tags: shows:panel, does:view, does:layout, data:scalar, role:container
// Owns CSS (Surface.css). Themed container with
// padding/radius/bg/border. Factory: createSurface().
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps, splitProps, classText } from "../../internal/solid-compat";
import { Stack } from "../Layout/Stack";
import { Row } from "../Layout/Row";
import "../../internal/style/cutCorner.css";
import "./Surface.css";

export interface SurfaceProps extends JSX.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md";
  radius?: "none" | "sm" | "md";
  bg?: string;
  borderColor?: string;
  /**
   * A board panel: the theme's panel fill, corner and outline
   * (`--sui-panel-*`), in place of the `radius` scale.
   */
  panel?: boolean;
  /**
   * The colour of the scope this panel belongs to (an open tab's colour):
   * its outline, and a share of its fill (`--sui-panel-scope-share`, 0% in a
   * theme that does not tint). DATA: the colour comes from the tab.
   */
  scope?: string;
  /**
   * A 4px edge down the left side in this colour: it marks which kind a card
   * belongs to (an account's class, a series). DATA, not presentation — the
   * colour comes from the row — so it stays live on every curried variant.
   */
  edgeColor?: string;
  interactive?: boolean;
  active?: boolean;
  shadow?: boolean;
  direction?: "row" | "column";
  align?: "start" | "center" | "stretch";
  /** Forwarded verbatim to the inner Stack/Row — same scale, plus `none`. */
  gap?: "none" | "xs" | "sm" | "md" | "lg";
  minWidth?: string;
  maxWidth?: string;
}

export const Surface: Component<SurfaceProps> = (rawProps) => {
  // Default to md padding so content is offset from the surface edge without
  // consumers needing to hand-roll it. Pass padding="none" to suppress.
  const props = mergeProps(
    { padding: "md" as const, radius: "sm" as const },
    rawProps,
  );
  const [local, others] = splitProps(props, [
    "padding",
    "radius",
    "bg",
    "borderColor",
    "panel",
    "scope",
    "edgeColor",
    "interactive",
    "active",
    "shadow",
    "direction",
    "align",
    "gap",
    "minWidth",
    "maxWidth",
    "class",
    "children",
    "style",
  ]);

  const classes = () => {
    const classList = ["surface"];
    if (local.padding) classList.push(`surface--padding-${local.padding}`);
    if (local.radius) classList.push(`surface--radius-${local.radius}`);
    if (local.panel) classList.push("surface--panel");
    if (local.scope) classList.push("surface--scoped");
    if (local.edgeColor) classList.push("surface--edge");
    if (local.direction) classList.push(`surface--dir-${local.direction}`);
    if (local.align) classList.push(`surface--align-${local.align}`);
    if (local.gap) classList.push(`surface--gap-${local.gap}`);
    if (local.interactive) classList.push("surface--interactive");
    if (local.active) classList.push("surface--active");
    if (local.shadow) classList.push("surface--shadow");
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  const mergedStyle = (): JSX.CSSProperties | undefined => {
    const custom: JSX.CSSProperties = {};
    // When active, .surface--active owns background/border — inline idle
    // colors would override the class and make the active state invisible.
    if (local.bg && !local.active) custom.background = local.bg;
    if (local.borderColor && !local.active)
      custom["border-color"] = local.borderColor;
    if (local.scope) (custom as Record<string, string>)["--surface-scope"] = local.scope;
    if (local.edgeColor)
      custom["border-left"] = `4px solid ${local.edgeColor}`;
    if (local.minWidth) custom["min-width"] = local.minWidth;
    if (local.maxWidth) custom["max-width"] = local.maxWidth;
    if (Object.keys(custom).length === 0)
      return local.style as JSX.CSSProperties | undefined;
    const base = (
      typeof local.style === "object" ? local.style : {}
    ) as JSX.CSSProperties;
    return { ...base, ...custom };
  };

  // Layout is delegated to a composed Stack/Row so Surface owns no
  // flex/gap/align geometry (layout-purity). The surface--dir-/align-/gap-
  // classes stay as inert back-compat hooks; the actual geometry lives on the
  // inner Layout wrapper, present only when `direction` is set (a bare Surface,
  // like every idle card, stays a plain block div — no wrapper). Surface's gap
  // scale IS the Stack/Row scale, forwarded verbatim; `none` → no gap. It used
  // to snap sm/md/lg → sm because Stack/Row had no md/lg step, which made the
  // prop type a lie — every NoteCard/WideCard rendered 8px whatever you asked
  // for. The column wrapper fills the surface height so bottom-pinned meta rows
  // (margin-top:auto) still reach the card's bottom edge.
  const laidOut = (): JSX.Element => {
    if (!local.direction) return local.children as JSX.Element;
    const gap = local.gap !== "none" ? local.gap : undefined;
    if (local.direction === "row") {
      return (
        <Row gap={gap} align={local.align}>
          {local.children}
        </Row>
      );
    }
    return (
      <Stack gap={gap} align={local.align} fill>
        {local.children}
      </Stack>
    );
  };

  return (
    <div class={classes()} style={mergedStyle()} {...others}>
      {laidOut()}
    </div>
  );
};

/** Props that are visual/layout overrides — locked at variant-definition time. */
export type SurfaceOverrides = Pick<
  SurfaceProps,
  | "padding"
  | "radius"
  | "bg"
  | "borderColor"
  | "panel"
  | "interactive"
  | "shadow"
  | "direction"
  | "align"
  | "gap"
  | "minWidth"
  | "maxWidth"
>;

/** Props that remain available to consumers of a curried Surface variant. */
export type SurfaceDataProps = Omit<SurfaceProps, keyof SurfaceOverrides>;

export function createSurface(
  defaults: Partial<Omit<SurfaceProps, "children">>,
): Component<SurfaceDataProps> {
  return (props) => <Surface {...mergeProps(defaults, props)} />;
}
