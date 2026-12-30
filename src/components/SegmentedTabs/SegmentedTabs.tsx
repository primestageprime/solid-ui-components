// lastReviewedAt: 2026-11-30
// lastReviewedBy: veronica
// ============================================
// SegmentedTabs — Atomic (Depth 1)
// Tags: shows:tabs, does:select, does:toggle, data:enum, role:header
// Owns CSS (SegmentedTabs.css), no component imports.
// A segmented group of buttons with `aria-pressed`; the selected one carries
// an inset accent underline (never a pill). Arrow keys move the selection and
// focus (roving tabindex); Home/End jump. Not a `tablist`: the HUD uses it to
// switch a chart range or a lane, where `aria-pressed` is the right semantics
// (a <fieldset> with a visually hidden <legend> names the group, so no ARIA
// role is needed)
// and the existing `Tabs` (role=tab, aria-selected) is not. The move itself is
// the pure `moveTabIndex` in ./move.ts, tested first.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { type Component, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { filter, findIndex } from "../../fn";
import { moveTabIndex } from "./move";
import "./SegmentedTabs.css";

export interface SegmentedTab {
  id: string;
  label: string;
  /** Short hint after the label (a count, a unit, a key). */
  hint?: string;
  /** A disabled tab renders but cannot be selected or focused. */
  disabled?: boolean;
}

export interface SegmentedTabsProps {
  tabs: SegmentedTab[];
  /** The selected tab's id. Controlled: the caller owns it. */
  value: string;
  onChange: (id: string) => void;
  /** Name of the group, e.g. "Chart range", rendered as a visually hidden legend. Required: the buttons alone do not say what they switch. */
  label: string;
  /**
   * `true` (default): arrow keys wrap around the ends. `false`: they clamp.
   * Both obey the laws in move.test.ts.
   */
  wrap?: boolean;
  /** Density. `compact` is the HUD panel-head size. */
  size?: "default" | "compact";
  class?: string;
}

const BASE = "sui-segmented-tabs";
const MOVE_KEYS = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
];

export const SegmentedTabs: Component<SegmentedTabsProps> = (props) => {
  const isEnabled = (t: SegmentedTab) => !t.disabled;
  const enabled = () => filter(isEnabled, props.tabs);
  const isSelected = (t: SegmentedTab) => t.id === props.value;
  const selectedIndex = () => findIndex(isSelected, enabled());
  /** The one button that sits in the page tab order: the pressed tab, else the first enabled one. */
  const tabStop = () => (selectedIndex() < 0 ? enabled()[0]?.id : props.value);

  const classes = () => {
    const list = [BASE];
    if (props.size === "compact") list.push(`${BASE}--compact`);
    if (props.class) list.push(props.class);
    return list.join(" ");
  };

  let root: HTMLFieldSetElement | undefined;

  const onKeyDown: JSX.EventHandler<HTMLFieldSetElement, KeyboardEvent> = (
    e,
  ) => {
    if (!MOVE_KEYS.includes(e.key)) return;
    const list = enabled();
    if (list.length === 0) return;
    e.preventDefault();
    const from = Math.max(selectedIndex(), 0);
    const next =
      list[moveTabIndex(list.length, from, e.key, { wrap: props.wrap })];
    if (next.id !== props.value) props.onChange(next.id);
    root
      ?.querySelector<HTMLButtonElement>(`[data-tab-id="${next.id}"]`)
      ?.focus();
  };

  return (
    <fieldset ref={root} class={classes()} onKeyDown={onKeyDown}>
      <legend class={`${BASE}__legend`}>{props.label}</legend>
      <For each={props.tabs}>
        {(tab) => {
          const pressed = () => tab.id === props.value;
          return (
            <button
              type="button"
              class={`${BASE}__tab${pressed() ? ` ${BASE}__tab--pressed` : ""}`}
              data-tab-id={attrValue(tab.id)}
              aria-pressed={attrValue(pressed())}
              disabled={tab.disabled}
              tabindex={tab.id === tabStop() ? 0 : -1}
              onClick={() => {
                if (!pressed()) props.onChange(tab.id);
              }}
            >
              <span class={`${BASE}__label`}>{tab.label}</span>
              {tab.hint ? (
                <span class={`${BASE}__hint`}>{tab.hint}</span>
              ) : null}
            </button>
          );
        }}
      </For>
    </fieldset>
  );
};

/** Visual overrides — locked at variant-definition time. */
export type SegmentedTabsOverrides = Pick<SegmentedTabsProps, "size" | "wrap">;

/** Props left to consumers of a curried variant (tabs/value/onChange/label are runtime). */
export type SegmentedTabsDataProps = Omit<
  SegmentedTabsProps,
  keyof SegmentedTabsOverrides
>;

export function createSegmentedTabs(
  defaults: Partial<SegmentedTabsProps>,
): Component<SegmentedTabsDataProps> {
  return (props) => <SegmentedTabs {...mergeProps(defaults, props)} />;
}
