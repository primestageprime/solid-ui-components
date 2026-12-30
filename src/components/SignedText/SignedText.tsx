// ============================================
// SignedText — Composite (Depth 2)
// Tags: shows:text, shows:number, does:view, data:scalar, role:inline
// Composes Text variants (Depth 1) only. Owns zero CSS and zero inline style.
//
// A piece of text coloured by the SIGN of a number: success at or above
// zero, danger below it, muted when the number is unknown (null). The caller
// formats the text ("+2.1%", "▲ $1,234.00 (+2.1%) in the last 90 days",
// "basis unknown"); this component only picks the colour, so every signed
// figure on a page follows one rule.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import type { Tone } from "../../types";
import { ChangeLine, TextSublabel } from "../Text";

export interface SignedTextProps {
  /** The number whose sign colours the text. `null` = unknown → muted. */
  value: number | null;
  /** The text to show, formatted by the caller. */
  children: JSX.Element;
  /** `change`: a 14px semibold change line under a figure. `share`: 12px,
   *  beside a value in a row. A presentational override: curry it. */
  size?: "change" | "share";
}

/** The colour rule: null → muted, ≥ 0 → success, < 0 → danger. */
export const toneOfSign = (value: number | null): Tone =>
  value === null ? "muted" : value >= 0 ? "success" : "danger";

export const SignedText: Component<SignedTextProps> = (raw) => {
  const props = mergeProps({ size: "share" as const }, raw);
  return props.size === "change" ? (
    <ChangeLine tone={toneOfSign(props.value)}>{props.children}</ChangeLine>
  ) : (
    <TextSublabel tone={toneOfSign(props.value)}>{props.children}</TextSublabel>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type SignedTextOverrides = Pick<SignedTextProps, "size">;

/** Props that remain available to consumers of a curried SignedText variant. */
export type SignedTextDataProps = Omit<SignedTextProps, keyof SignedTextOverrides>;

export function createSignedText(
  defaults: Partial<SignedTextOverrides>,
): Component<SignedTextDataProps> {
  return (props) => <SignedText {...mergeProps(defaults, props)} />;
}
