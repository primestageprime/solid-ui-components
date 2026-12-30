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
// `BarCountButton` is the top-bar button with a count on its corner, for work the
// app does in the background (a job queue). It draws the bell's own badge.
//
// Data-only: every prop is call-site data. The two looks (`TooltipIconButton`,
// `BarTooltipIconButton`) are curried here, and the factory stays private.
//
// Approved by the owner, 2026-12-10.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { BarCountBadge } from "../Badge/CountBadge";
import { BarIconButton, IconOnlyButton, type ButtonDataProps } from "../Button";
import { Icon, type IconName, type IconSize } from "../Icon";
import { Tooltip } from "../Tooltip";
import "../../internal/style/rowDelete.css";

/** Props for {@link TooltipIconButton}. All are data. */
export interface TooltipIconButtonProps {
  /** The glyph. */
  icon: IconName;
  /** The tooltip text AND the button's accessible name. */
  label: string;
  /** What a click does. */
  onClick: () => void;
  /** Refuse the click. The tooltip still shows on hover. Default false. */
  disabled?: boolean;
  /** For a button that stays on or off: whether it is on. It sets
   *  `aria-pressed`, and the theme draws an "on" button in its own colour.
   *  Leave it out for a button that only does something. */
  pressed?: boolean;
}

/** The static look, locked when a variant is defined. */
interface TooltipIconButtonLook {
  Button: Component<ButtonDataProps>;
  iconSize: IconSize;
  class?: string;
}

const createTooltipIconButton =
  (look: TooltipIconButtonLook): Component<TooltipIconButtonProps> =>
  (props) => (
    <Tooltip content={props.label} triggerAs="span">
      <look.Button
        class={look.class}
        aria-label={attrValue(props.label)}
        aria-pressed={attrValue(props.pressed)}
        disabled={props.disabled ?? false}
        onClick={() => props.onClick()}
      >
        <Icon name={props.icon} size={look.iconSize} />
      </look.Button>
    </Tooltip>
  );

/** An icon-only button that names itself in a SUI Tooltip. */
export const TooltipIconButton: Component<TooltipIconButtonProps> =
  createTooltipIconButton({ Button: IconOnlyButton, iconSize: "sm" });

/** Props for {@link RowDeleteButton}. All are data. */
export interface RowDeleteButtonProps
  extends Omit<TooltipIconButtonProps, "icon" | "pressed"> {
  /** `trash` (default) deletes the row's item. `minus` takes it out of its
   *  parent and the item stays elsewhere. */
  icon?: "trash" | "minus";
}

const FaintIconButton: Component<TooltipIconButtonProps> =
  createTooltipIconButton({
    Button: IconOnlyButton,
    iconSize: "sm",
    class: "sui-delete-mark",
  });

/** The delete button of a row in a table or a card in a list. It is faint
 *  until the row is hovered or the keyboard is in it, and shows in full on a
 *  touch screen (internal/style/rowDelete.css). */
export const RowDeleteButton: Component<RowDeleteButtonProps> = (props) => (
  <FaintIconButton
    icon={props.icon ?? "trash"}
    label={props.label}
    disabled={props.disabled}
    onClick={() => props.onClick()}
  />
);

/** The same button in the look of an app's top bar: it matches the bell and
 *  the account menu beside it. Consumer: TopBarActions (owner, 2026-12-21). */
export const BarTooltipIconButton: Component<TooltipIconButtonProps> =
  createTooltipIconButton({ Button: BarIconButton, iconSize: "md" });

/** Props for {@link BarCountButton}. All are data. */
export interface BarCountButtonProps {
  /** The glyph. */
  icon: IconName;
  /** What the button opens. The tooltip and the name add the count to it. */
  label: string;
  /** How many. 0 draws no badge. */
  count: number;
  /** Work is running now: the badge pulses. Default false. */
  running?: boolean;
  /** What a click does. */
  onClick: () => void;
}

/** A top-bar button with a count on its corner. Consumer: jtf's job queue. */
export const BarCountButton: Component<BarCountButtonProps> = (props) => {
  const name = () => {
    if (props.count <= 0) return props.label;
    return `${props.label} (${props.count}${props.running ? " running" : ""})`;
  };
  return (
    <Tooltip content={name()} triggerAs="span">
      <BarIconButton aria-label={attrValue(name())} onClick={() => props.onClick()}>
        <Icon name={props.icon} size="md" />
        <Show when={props.count > 0}>
          <BarCountBadge count={props.count} running={props.running} />
        </Show>
      </BarIconButton>
    </Tooltip>
  );
};
