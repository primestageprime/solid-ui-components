// ============================================
// ActionPill — Composed (Depth 2)
// Tags: shows:chip, does:click, does:dismiss, data:scalar, role:inline
// Owns ActionPill.css as a deliberate Depth-2 exception, as TagPill does: the
// pill is the part, and no atomic draws two buttons in one outline.
//
// One thing that a person made and can still take back, as a pill: a press goes
// to it, and its cross takes it back. The first use is a list of the changes
// that a Save is about to store.
//
//   ( ■ Bob Tanaka at $128k | 2027-01-01  × )
//
// TagPill is its sibling with nothing to press. A long text is cut; the detail
// after it, such as a day, never is. Hover, focus, `active` and `mark` change
// colours only, so nothing moves.
//
// Some things go only together. `onRemoveAim` says when a person is about to
// press the cross, by pointer or by keyboard, so a row can mark every pill that
// would leave with it, and dim the ones that stay.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { Icon } from "../Icon/Icon";
import { ScenarioGlyph, type ScenarioGlyphProps } from "../Badge/ScenarioGlyph";
import "./ActionPill.css";

export interface ActionPillProps {
  text: string;
  /** A short second part that is never cut: "2027-01-01". */
  detail?: string;
  /** The colour of a small square before the text, for what kind of thing it is. */
  color?: ScenarioGlyphProps["color"];
  /** Tinted, such as for one that is new. */
  active?: boolean;
  /** What the pill does when the cross under the pointer is pressed: it leaves with it (outlined), or it stays (dimmed). */
  mark?: "leaves" | "stays";
  /** What a press does, for a screen reader: "Go to Bob Tanaka at $128k". */
  pressLabel: string;
  /** What the cross does: "Take back Bob Tanaka at $128k". */
  removeLabel: string;
  onPress: () => void;
  onRemove: () => void;
  /** The pointer or the keyboard's focus came to the cross (true) or left it (false). The focus that a press leaves
   *  behind, or that a closed dialog gives back, does not count. */
  onRemoveAim?: (aimed: boolean) => void;
}

export const ActionPill: Component<ActionPillProps> = (props) => (
  <span
    class={["sui-action-pill", {
      "sui-action-pill--active": props.active,
      "sui-action-pill--leaves": props.mark === "leaves",
      "sui-action-pill--stays": props.mark === "stays",
    }]}
  >
    <button type="button" class="sui-action-pill__press" aria-label={attrValue(props.pressLabel)} onClick={() => props.onPress()}>
      <Show when={props.color}>{(color) => <ScenarioGlyph filled shape="square" color={color()} />}</Show>
      <span class="sui-action-pill__text">{props.text}</span>
      <Show when={props.detail}>{(detail) => <span class="sui-action-pill__detail">{detail()}</span>}</Show>
    </button>
    <button
      type="button"
      class="sui-action-pill__remove"
      aria-label={attrValue(props.removeLabel)}
      onClick={() => props.onRemove()}
      onPointerEnter={() => props.onRemoveAim?.(true)}
      onPointerLeave={() => props.onRemoveAim?.(false)}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && props.onRemoveAim?.(true)}
      onBlur={() => props.onRemoveAim?.(false)}
    >
      <Icon name="close" size="xs" />
    </button>
  </span>
);
