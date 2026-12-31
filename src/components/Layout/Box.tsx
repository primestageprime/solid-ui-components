// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Box — Primitive (Depth 0)
// Tags: shows:panel, does:layout, data:scalar, role:container
// Owns CSS (Layout.css). Flex child with
// grow/shrink control. Factory: createBox().
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps, splitProps, classText } from "../../internal/solid-compat";
import { mergeStyle } from "./mergeStyle";
import "./Layout.css";

export interface BoxProps extends JSX.HTMLAttributes<HTMLDivElement> {
  grow?: boolean;
  shrink?: boolean;
  /**
   * Pin the box to an edge of its scrolling container (`position: sticky`).
   * `"bottom"` is the HUD reply composer: it stays in view while the item's
   * body scrolls above it, on the secondary background so content slides
   * under it, not through it.
   */
  pin?: "bottom";
}

export const Box: Component<BoxProps> = (props) => {
  const [local, others] = splitProps(props, [
    "grow",
    "shrink",
    "pin",
    "class",
    "children",
  ]);

  const classes = () => {
    const classList = ["box"];
    if (local.grow) classList.push("box--grow");
    if (local.shrink === false) classList.push("box--no-shrink");
    if (local.pin) classList.push(`box--pin-${local.pin}`);
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  return (
    <div class={classes()} {...others}>
      {local.children}
    </div>
  );
};

/** Props that are layout overrides — locked at variant-definition time. */
export type BoxOverrides = Pick<BoxProps, "grow" | "shrink" | "pin">;

/** Props that remain available to consumers of a curried Box variant. */
export type BoxDataProps = Omit<BoxProps, keyof BoxOverrides>;

export function createBox(
  defaults: Partial<Omit<BoxProps, "children">>,
): Component<BoxDataProps> {
  // `style` is merged (not clobbered): a caller-passed style deep-merges over the
  // variant's baked style so e.g. passing `max-height` doesn't wipe a baked
  // `overflow`. See mergeStyle.
  return (props) => (
    <Box
      {...mergeProps(defaults, props)}
      style={mergeStyle(defaults.style, props.style)}
    />
  );
}
