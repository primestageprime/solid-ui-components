// ============================================
// SubHeader — Composite (Depth 2)
// Tags: shows:header, does:layout, role:container
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// The 48px row under the app's top bar, on every page:
//
//   [start] ·········· spacer ·········· [end] │ [lens]
//
//   * `start` — the subject and its scenario control, left;
//   * `end`   — the page's own actions, right;
//   * `lens`  — the horizon / look-back control, far right, set off by a
//               short vertical rule. No `lens`, no rule.
//
// One row, a stated height, no wrap: a control that does not fit is the
// page's problem, never a second line here.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps, splitProps } from "../../internal/solid-compat";
import { createDivider } from "../Divider";
import { GrowBox, createRow } from "../Layout";

/** The bar's stated height in px. */
export const SUB_HEADER_HEIGHT = 48;
/** The rule before the lens: short, centred, with no margin of its own. */
const LENS_RULE_HEIGHT = 20;

/** The row: fixed height, 20px side padding, a rule under it, no wrap. */
const SubHeaderRow = createRow({
  align: "center",
  gap: "sm",
  style: {
    height: `${SUB_HEADER_HEIGHT}px`,
    "box-sizing": "border-box",
    padding: "0 var(--sui-space-5)",
    // The rule and the fill are treatment tokens: the theme decides whether each
    // shows. The rule has its own token, apart from the app header's.
    "border-bottom": "var(--sui-subheader-rule, 1px) solid var(--sui-border)",
    background: "var(--sui-header-bg, var(--sui-bg-primary))",
    "white-space": "nowrap",
    "flex-shrink": "0",
  },
});

/** The rule before the lens: short, centred, no margin of its own. */
const LensRule = createDivider({
  orientation: "vertical",
  style: {
    height: `${LENS_RULE_HEIGHT}px`,
    "min-height": "0",
    "align-self": "center",
    margin: "0",
  },
});

export interface SubHeaderProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The subject and its scenario control, left. */
  start?: JSX.Element;
  /** The page's actions, right of the spacer. */
  end?: JSX.Element;
  /** The horizon / look-back control, far right, after a vertical rule. */
  lens?: JSX.Element;
  /** The group's accessible name. Default "Page controls". */
  "aria-label"?: string;
}

const SubHeaderBase: Component<SubHeaderProps> = (rawProps) => {
  const props = mergeProps({ "aria-label": "Page controls" }, rawProps);
  const [local, others] = splitProps(props, ["start", "end", "lens"]);
  return (
    <SubHeaderRow role="group" data-sub-header="" {...others}>
      {local.start}
      <GrowBox />
      {local.end}
      <Show when={local.lens}>
        <LensRule />
        {local.lens}
      </Show>
    </SubHeaderRow>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type SubHeaderOverrides = Pick<SubHeaderProps, never>;

/** Props that remain available to consumers of a curried SubHeader variant. */
export type SubHeaderDataProps = Omit<SubHeaderProps, keyof SubHeaderOverrides>;

export function createSubHeader(
  defaults: Partial<SubHeaderOverrides>,
): Component<SubHeaderDataProps> {
  return (props) => <SubHeaderBase {...mergeProps(defaults, props)} />;
}
