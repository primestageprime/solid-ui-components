// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Stack — Primitive (Depth 0)
// Tags: shows:panel, does:layout, data:list, role:container
// Owns CSS (Layout.css). Flex-column container
// with gap/align/justify. Factory: createStack().
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps, splitProps, classText } from "../../internal/solid-compat";
import { mergeStyle } from "./mergeStyle";
import { assertModifierClass } from "../../internal/dom/assertModifierClass";
import "./Layout.css";

export interface StackProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 4/8/12/16px. Matches Grid and AutoStack, which have carried `md` all along. */
  gap?: "xs" | "sm" | "md" | "lg";
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  /** Fill the parent's height and forward it through (height:100%; min-height:0)
   *  so a scrolling child — e.g. a `fill` BaseTable — has concrete height. */
  fill?: boolean;
  /** Animate this stack's own height, flex-grow and flex-basis (180ms,
   *  instant under reduced motion), `auto` included where the browser
   *  supports `interpolate-size`. For a box that collapses to its content. */
  sizeMotion?: boolean;
}

export const Stack: Component<StackProps> = (props) => {
  const [local, others] = splitProps(props, [
    "gap",
    "align",
    "justify",
    "fill",
    "sizeMotion",
    "class",
    "children",
  ]);

  const classes = () => {
    const classList = ["stack"];
    if (local.gap) {
      const c = `stack--gap-${local.gap}`;
      assertModifierClass("Stack", "gap", String(local.gap), c);
      classList.push(c);
    }
    if (local.align) {
      const c = `stack--align-${local.align}`;
      assertModifierClass("Stack", "align", String(local.align), c);
      classList.push(c);
    }
    if (local.justify) {
      const c = `stack--justify-${local.justify}`;
      assertModifierClass("Stack", "justify", String(local.justify), c);
      classList.push(c);
    }
    if (local.fill) classList.push("stack--fill");
    if (local.sizeMotion) classList.push("stack--size-motion");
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
export type StackOverrides = Pick<
  StackProps,
  "gap" | "align" | "justify" | "fill" | "sizeMotion"
>;

/** Props that remain available to consumers of a curried Stack variant. */
export type StackDataProps = Omit<StackProps, keyof StackOverrides>;

export function createStack(
  defaults: Partial<Omit<StackProps, "children">>,
): Component<StackDataProps> {
  // `style` is merged (not clobbered) — see mergeStyle / createBox.
  return (props) => (
    <Stack
      {...mergeProps(defaults, props)}
      style={mergeStyle(defaults.style, props.style)}
    />
  );
}
