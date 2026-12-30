// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Text — Primitive (Depth 0)
// Tags: shows:text, does:view, data:text, role:inline
// Owns CSS (Text.css). Polymorphic text element
// with variant/color. Factory: createText().
// ============================================
import type { Component } from "solid-js";
import { type JSX, Dynamic } from "@solidjs/web";
import { mergeProps, splitProps, classText } from "../../internal/solid-compat";
import type { Tone } from "../../types";
import "./Text.css";

export type TextVariant =
  | "value"
  | "label"
  | "title"
  | "body"
  | "units"
  | "sublabel";

export interface TextProps extends JSX.HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  color?: string;
  /** Semantic treatment for a DATA-DRIVEN value (ruled 2026-07-17 Tone
   *  vocabulary — see src/types.ts) — e.g. flag a value as notable
   *  ("highlight") or a severity ("warning"/"danger"). This is data, not
   *  presentation, so it stays live on every curried Text variant (it is
   *  never locked into TextOverrides): `<TextBody tone="highlight">`. */
  tone?: Tone;
  as?: "span" | "strong" | "p" | "pre" | "h1" | "h2" | "h3" | "h4" | "div" | "label";
}

export const Text: Component<TextProps> = (props) => {
  const [local, others] = splitProps(props, [
    "variant",
    "color",
    "tone",
    "as",
    "class",
    "children",
    "style",
  ]);

  const classes = () => {
    const classList = ["text"];
    if (local.variant) classList.push(`text--${local.variant}`);
    if (local.tone && local.tone !== "default")
      classList.push(`sui-text-tone--${local.tone}`);
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  const mergedStyle = (): JSX.CSSProperties | undefined => {
    if (!local.color) return local.style as JSX.CSSProperties | undefined;
    const base = (
      typeof local.style === "object" ? local.style : {}
    ) as JSX.CSSProperties;
    return { ...base, color: local.color };
  };

  return (
    <Dynamic
      component={local.as || "span"}
      class={classes()}
      style={mergedStyle()}
      {...others}
    >
      {local.children}
    </Dynamic>
  );
};

/** Props that are visual overrides — locked at variant-definition time. */
export type TextOverrides = Pick<TextProps, "variant" | "color" | "as">;

/** Props that remain available to consumers of a curried Text variant. */
export type TextDataProps = Omit<TextProps, keyof TextOverrides>;

export function createText(
  defaults: Partial<Omit<TextProps, "children">>,
): Component<TextDataProps> {
  return (props) => <Text {...mergeProps(defaults, props)} />;
}
