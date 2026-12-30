// lastReviewedAt: 2026-11-30
// lastReviewedBy: veronica
// ============================================
// CountGroup — Composite (Depth 2)
// Tags: shows:panel, shows:count, does:collapse, does:toggle, data:boolean, role:row
// Composes Icon (Depth 1) and Collapsible (Depth 1, kept mounted). Owns
// CountGroup.css as a deliberate Depth-2 exception: the header chrome (the
// surface strip, the mono count pill) is intrinsic to this row and no atomic
// variant expresses it.
//
// A header button — icon, label, count, a chevron that turns — over a
// Collapsible holding the caller's list. The HUD's "Done (N)" group: done
// rows fold under it, closed by default, and the open state PERSISTS across
// lane switches and data changes because the caller owns it (`open` and
// `onToggle`); the component holds no open signal of its own, so a new
// `count` or new children cannot reset it. Open reads from `aria-expanded`,
// the chevron direction and the revealed list, never from colour alone.
// Enter/Space work because the header is a native <button>; the shut body is
// inert (Collapsible), so Tab skips the hidden rows.
// Hidden entirely at count 0 unless `hideWhenEmpty` is baked off: the mockup
// shows no "Done (0)" group.
//
// Dup-guard named GroupedSelector, GroupedBucketQueue and GroupBracket; none
// is a header over a kept-mounted collapsible with outside-owned open state
// (gap recorded in diddit #4624, Result #7663).
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { type Component, Show, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Collapsible } from "../HeightReveal";
import { Icon, type IconName } from "../Icon/Icon";
import { groupTitle, showsGroup, toggleOpen } from "./model";
import "./CountGroup.css";

export interface CountGroupProps {
  /** The group's name, "Done". */
  label: string;
  /** How many items the body holds; shown in the pill and in the header's name. */
  count: number;
  /** Controlled open state. Undefined reads as closed (the default). */
  open?: boolean;
  /** Called with the NEXT open state when the header is pressed. */
  onToggle: (open: boolean) => void;
  /** The list the group folds. Stays mounted while shut. */
  children: JSX.Element;
  /** Glyph before the label. Default `check`. */
  icon?: IconName;
  /** `true` (default): render nothing at count 0. `false`: show "Label (0)". */
  hideWhenEmpty?: boolean;
  class?: string;
}

const BASE = "sui-count-group";

export const CountGroup: Component<CountGroupProps> = (props) => {
  const merged = mergeProps({ icon: "check" as IconName, hideWhenEmpty: true }, props);
  const bodyId = createUniqueId();
  const isOpen = () => merged.open === true;
  const visible = () => !merged.hideWhenEmpty || showsGroup(merged.count);
  const classes = () => (merged.class ? `${BASE} ${merged.class}` : BASE);

  return (
    <Show when={visible()}>
      <div class={classes()} data-open={attrValue(isOpen() ? "true" : "false")}>
        <button
          type="button"
          class={`${BASE}__head`}
          aria-expanded={attrValue(isOpen())}
          aria-controls={attrValue(bodyId)}
          aria-label={attrValue(groupTitle(merged.label, merged.count))}
          onClick={() => merged.onToggle(toggleOpen(isOpen()))}
        >
          <Icon name={merged.icon} size="xs" class={`${BASE}__icon`} aria-hidden="true" />
          <span class={`${BASE}__label`}>{merged.label}</span>
          <span class={`${BASE}__count`}>{merged.count}</span>
          <Icon
            name="chevron-down"
            size="xs"
            flipped={isOpen()}
            class={`${BASE}__chevron`}
            aria-hidden="true"
          />
        </button>
        <Collapsible when={isOpen()}>
          <div id={bodyId} class={`${BASE}__body`}>
            {merged.children}
          </div>
        </Collapsible>
      </div>
    </Show>
  );
};

/** Presentational knobs, locked at variant-definition time. */
export type CountGroupOverrides = Pick<CountGroupProps, "icon" | "hideWhenEmpty">;

/** What a curried CountGroup still takes at the call site. */
export type CountGroupDataProps = Omit<CountGroupProps, keyof CountGroupOverrides>;

/** Factory: a CountGroup with its icon and empty-state rule baked in. */
export function createCountGroup(
  overrides: CountGroupOverrides = {},
): Component<CountGroupDataProps> {
  return (props) => <CountGroup {...mergeProps(overrides, props)} />;
}
