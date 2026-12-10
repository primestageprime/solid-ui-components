// ============================================
// TooltipIconButton — Composite (Depth 2)
// Tags: shows:button, shows:tooltip, shows:icon, does:click, does:hover, data:scalar, role:control
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity).
//
// An icon-only button whose name shows as a SUI Tooltip on hover. It composes
// Tooltip + IconOnlyButton + a small Icon, the shape ScrubChart's top-right
// control and MutationToolbar's reset already build by hand.
//
// `label` is BOTH the tooltip text and the `aria-label`, so the hover text and
// the accessible name can never disagree. Hover text is never a native
// `title` (owner rule: a native title is too slow), so a caller that wants
// hover text on an icon button uses this, not `title=`.
//
// The Tooltip trigger is a span, because a button inside a button is invalid
// HTML. The span is not focusable, so the button carries the name.
//
// Data-only: every prop is call-site data, so there is no factory and no
// curried variant (the MutableList rule).
//
// Approved by the owner, 2026-12-10.
// ============================================
import type { Component } from "solid-js";
import { IconOnlyButton } from "../Button";
import { Icon, type IconName } from "../Icon";
import { Tooltip } from "../Tooltip";

/** Props for {@link TooltipIconButton}. All are data. */
export interface TooltipIconButtonProps {
  /** The glyph, drawn at the small (14px) size. */
  icon: IconName;
  /** The tooltip text AND the button's accessible name. */
  label: string;
  /** What a click does. */
  onClick: () => void;
  /** Refuse the click. The tooltip still shows on hover. Default false. */
  disabled?: boolean;
}

/** An icon-only button that names itself in a SUI Tooltip. */
export const TooltipIconButton: Component<TooltipIconButtonProps> = (props) => (
  <Tooltip content={props.label} triggerAs="span">
    <IconOnlyButton
      aria-label={props.label}
      disabled={props.disabled ?? false}
      onClick={() => props.onClick()}
    >
      <Icon name={props.icon} size="sm" />
    </IconOnlyButton>
  </Tooltip>
);
