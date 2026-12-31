// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// ProportionalStack — Primitive (Depth 0)
// Tags: shows:panel, does:layout, does:resize, data:list, role:container
// Flex container whose children declare a `weight`. When all children fit
// at their natural size, each shrink-wraps to content (no proportional
// stretching). When the children would overflow the container, they shrink
// proportionally to their weight, with each child scrolling internally if
// its share is too small for its content.
//
// Usage:
//   <ProportionalStack direction="column">
//     <ProportionalItem weight={1}>...</ProportionalItem>
//     <ProportionalItem weight={3}>...</ProportionalItem>
//     <ProportionalItem weight={2}>...</ProportionalItem>
//   </ProportionalStack>
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps, splitProps, classText } from "../../internal/solid-compat";
import "./Layout.css";

export interface ProportionalStackProps
  extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Lay children out vertically (column) or horizontally (row). Default `column`. */
  direction?: "column" | "row";
  /** Gap between items. Default `sm` (8px). */
  gap?: "xs" | "sm";
}

export const ProportionalStack: Component<ProportionalStackProps> = (
  rawProps,
) => {
  const props = mergeProps(
    { direction: "column" as const, gap: "sm" as const },
    rawProps,
  );
  const [local, others] = splitProps(props, [
    "direction",
    "gap",
    "class",
    "children",
  ]);
  const classes = () => {
    const cls = [
      "proportional-stack",
      `proportional-stack--${local.direction}`,
      `proportional-stack--gap-${local.gap}`,
    ];
    if (local.class) cls.push(classText(local.class));
    return cls.join(" ");
  };
  return (
    <div class={classes()} {...others}>
      {local.children}
    </div>
  );
};

export interface ProportionalItemProps
  extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Relative weight. The proportions of weights determine how items share the
   *  container when over-allocated. Default 1. */
  weight?: number;
  /** Allow internal scroll when this item's share is too small for its content. Default true. */
  scrollWhenSmall?: boolean;
  /** The least width in px, for an item whose content can fold but not to
   *  nothing. A row with less room runs past its end; without it, the content
   *  runs into the next item. Default 0. */
  minWidthPx?: number;
}

export const ProportionalItem: Component<ProportionalItemProps> = (
  rawProps,
) => {
  const props = mergeProps({ weight: 1, scrollWhenSmall: true }, rawProps);
  const [local, others] = splitProps(props, [
    "weight",
    "scrollWhenSmall",
    "minWidthPx",
    "class",
    "style",
    "children",
  ]);
  const classes = () => {
    const cls = ["proportional-item"];
    if (local.scrollWhenSmall) cls.push("proportional-item--scroll");
    if (local.class) cls.push(classText(local.class));
    return cls.join(" ");
  };
  // `flex: <grow> 1 0` — grow proportional to weight, basis 0 so the weights
  // determine share regardless of content size. Each item then min-height: 0
  // + overflow: auto so its content scrolls if its share is too small. Caller
  // can pass `weight={0}` for header-style fixed-content items.
  const flex = () =>
    local.weight === 0 ? "0 0 auto" : `${local.weight} 1 0px`;
  const baseStyle = (): JSX.CSSProperties => ({
    flex: flex(),
    ...(local.minWidthPx === undefined ? {} : { "min-width": `${local.minWidthPx}px` }),
  });
  return (
    <div
      class={classes()}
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

/** Props of `UnclippedProportionalItem`: every ProportionalItem prop but `scrollWhenSmall`. */
export type UnclippedProportionalItemProps = Omit<
  ProportionalItemProps,
  "scrollWhenSmall"
>;

/** A `ProportionalItem` that never scrolls or clips: its child owns the scroll
 *  (a chart card, a tab tray), or paints past the box (a sliding card). */
export const UnclippedProportionalItem: Component<
  UnclippedProportionalItemProps
> = (props) => (
  <ProportionalItem {...mergeProps(props, { scrollWhenSmall: false })} />
);
