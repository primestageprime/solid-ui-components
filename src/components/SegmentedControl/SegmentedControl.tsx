// lastReviewedAt: 2026-06-03
// lastReviewedBy: adlai.arnold
// ============================================
// SegmentedControl — Atomic (Depth 1)
// Tags: shows:button, shows:tabs, does:select, does:toggle, data:enum, role:control
// Owns CSS (SegmentedControl.css), no component imports.
// Generic single-select segmented control with grouped (divider-separated)
// states, per-state color, and radio-group keyboard semantics.
// ============================================
import { effectOn, attrValue, splitProps, mergeProps, classText } from "../../internal/solid-compat";
import { ownedRef } from "../../internal/solid-compat";
import { type Component, For, Show, createRenderEffect } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ColorVariant } from "../../types";
import { pipe, filter, pluck } from "../../fn";
import "./SegmentedControl.css";

export interface SegmentOption {
  /** Stable id emitted on selection. */
  value: string;
  /** Display content; string or JSX (icons ok). Defaults to `value`. */
  label?: string | JSX.Element;
  /** Group key — a divider renders wherever this differs from the previous option's group. */
  group?: string;
  /** Accent color when THIS segment is selected. */
  color?: ColorVariant;
  /** Disable just this segment. */
  disabled?: boolean;
  /**
   * Opt THIS segment out of the remove affordance while `onRemove` is set.
   * Only meaningful alongside `onRemove`; with no `onRemove` nothing is
   * removable and this is ignored. Defaults to removable.
   */
  removable?: boolean;
}

/**
 * Single-select segmented control with optional grouping (dividers) and per-state color.
 *
 * Accessibility: provide an accessible name via `aria-label` or `aria-labelledby` —
 * these flow through the prop spread onto the `role="radiogroup"` element and are
 * required by the WAI-ARIA radio-group pattern.
 */
export interface SegmentedControlProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Ordered list of selectable states. */
  options: SegmentOption[];
  /** Controlled, single-select value. */
  value: string;
  /** Fires with the new value, only when the selection actually changes. */
  onValueChange?: (value: string) => void;
  /** Fallback accent for selected segments that don't specify their own. */
  color?: ColorVariant;
  /** Disable the entire control. */
  disabled?: boolean;
  /**
   * Segment size. `"md"` (default) is the form-control size. `"xs"` is the
   * chart-furniture size — 10px type on a 3px pad, for a switch that lives
   * inside a chart's axis chrome (ScrubChart's y-axis mode switch). `"sm"`
   * is the toolbar size — a 28px pill with an even 2px inset around its
   * segments, centred in its row, for a lens in a page's sub-header. A
   * presentational override: curry it with `createSegmentedControl`.
   */
  size?: "md" | "sm" | "xs";
  /** One segment under the other at the full width, with labels that wrap: for
   *  answers too long for one row. */
  stacked?: boolean;
  /**
   * Makes every segment removable: each one grows a × that fires this with the
   * segment's value. Omit and no segment carries one — the control is a pure
   * selector, exactly as it was before this existed.
   *
   * THE × IS A SIBLING OF THE SEGMENT, NOT A CHILD. The segment is already a
   * `<button role="radio">`, and a button inside a button is invalid HTML whose
   * inner control stops answering clicks. So a removable segment renders as a
   * `__cell` wrapper holding the radio and the × side by side; a segment that
   * is not removable keeps the flat markup it always had.
   *
   * REVEALED ON HOVER, REACHABLE WITHOUT ONE. The × fades in on hover and on
   * focus-within, and is permanently visible on a coarse pointer (`@media
   * (hover: none)`) where there IS no hover. It is not a tab stop of its own —
   * the group keeps one — so the keyboard path is **Delete or Backspace on the
   * focused segment**, which removes it.
   *
   * The caller owns the consequence: removing the selected value leaves this
   * control with a `value` that matches nothing, so pick the next selection in
   * the same update.
   */
  onRemove?: (value: string) => void;
}

export const SegmentedControl: Component<SegmentedControlProps> = (props) => {
  const [local, others] = splitProps(props, [
    "options",
    "value",
    "onValueChange",
    "onRemove",
    "color",
    "disabled",
    "size",
    "stacked",
    "class",
    "ref",
  ]);
  let group!: HTMLDivElement;

  const containerClasses = () => {
    const cl = ["sui-segmented"];
    if (local.disabled) cl.push("sui-segmented--disabled");
    if (local.size === "xs") cl.push("sui-segmented--xs");
    if (local.size === "sm") cl.push("sui-segmented--sm");
    if (local.stacked) cl.push("sui-segmented--stacked");
    if (local.class) cl.push(classText(local.class));
    return cl.join(" ");
  };

  const isDisabled = (opt: SegmentOption) =>
    Boolean(local.disabled || opt.disabled);

  const segClasses = (opt: SegmentOption) => {
    const cl = ["sui-segmented__seg"];
    const selected = opt.value === local.value;
    if (selected) cl.push("sui-segmented__seg--selected");
    const color = opt.color || local.color;
    if (selected && color && color !== "default")
      cl.push(`sui-segmented__seg--${color}`);
    if (isDisabled(opt)) cl.push("sui-segmented__seg--disabled");
    return cl.join(" ");
  };

  // A segment is removable only while the control has somewhere to send the
  // removal. `removable: false` opts one segment out of an otherwise removable
  // set — a pinned "All", say.
  const isRemovable = (opt: SegmentOption) =>
    Boolean(local.onRemove) && opt.removable !== false && !isDisabled(opt);

  // The × needs a sentence of its own: "Remove" beside a label the user can
  // read tells them WHICH chip goes. A JSX label has no text to borrow, so the
  // value stands in — it is the only string the option is guaranteed to carry.
  const removeLabel = (opt: SegmentOption) =>
    `Remove ${typeof opt.label === "string" ? opt.label : opt.value}`;

  const remove = (opt: SegmentOption) => {
    if (!isRemovable(opt)) return;
    local.onRemove?.(opt.value);
  };

  const select = (opt: SegmentOption) => {
    if (isDisabled(opt) || opt.value === local.value) return;
    local.onValueChange?.(opt.value);
  };

  const enabledValues = () =>
    pipe(
      local.options,
      filter((o) => !isDisabled(o)),
      pluck("value"),
    );

  /** The one segment that Tab reaches: the selected one, or the first one while
   *  nothing that can be used is selected. */
  const tabStop = () => {
    const vals = enabledValues();
    return vals.includes(local.value) ? local.value : vals[0];
  };

  const resolveNext = (
    dir: 1 | -1 | "home" | "end",
    vals: string[],
  ): string => {
    if (dir === "home") return vals[0];
    if (dir === "end") return vals[vals.length - 1];
    const idx = vals.indexOf(local.value);
    // Current value absent from the enabled set (e.g. the selected option became
    // disabled): step in from the appropriate end rather than the same index for
    // both directions.
    if (idx === -1) return dir === 1 ? vals[0] : vals[vals.length - 1];
    return vals[(idx + dir + vals.length) % vals.length];
  };

  const hasFocus = () => group.contains(document.activeElement);
  /** Put the focus on the one segment that Tab reaches. */
  const focusTabStop = () =>
    group.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus();

  // The focus follows the selection, also when the owner changes the value some
  // time after the key. A click already put the focus on its own segment. An
  // owner that redraws its options removes the focused segment, so the focus is
  // read first (a computed runs before the page changes, an effect after).
  let focused = false;
  const value = () => local.value;
  createRenderEffect(
    value,
    () => {
      focused = hasFocus();
    },
    { defer: true },
  );
  effectOn(value, () => focused && focusTabStop(), { defer: true });

  const move = (dir: 1 | -1 | "home" | "end") => {
    if (local.disabled) return; // a fully-disabled control ignores keyboard nav
    const vals = enabledValues();
    if (vals.length === 0) return;
    const next = resolveNext(dir, vals);
    if (next !== local.value) local.onValueChange?.(next);
    // An owner that refuses the key keeps the focus on the selected segment.
    if (hasFocus()) focusTabStop();
  };

  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        move(1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        move(-1);
        break;
      case "Home":
        e.preventDefault();
        move("home");
        break;
      case "End":
        e.preventDefault();
        move("end");
        break;
    }
  };

  return (
    <div
      ref={ownedRef((el) => {
        group = el;
        if (typeof local.ref === "function") local.ref(el);
      })}
      class={containerClasses()}
      role="radiogroup"
      aria-disabled={attrValue(local.disabled ? "true" : undefined)}
      onKeyDown={onKeyDown}
      {...others}
    >
      <For each={local.options}>
        {(opt, i) => {
          const selected = () => opt.value === local.value;
          const showDivider = () =>
            i() > 0 && local.options[i() - 1].group !== opt.group;
          // Delete/Backspace on the focused segment removes it. This is the
          // whole keyboard path: the × is deliberately not a tab stop, so
          // without this a keyboard could select a chip but never drop one.
          const onSegKeyDown: JSX.EventHandler<HTMLButtonElement, KeyboardEvent> = (
            e,
          ) => {
            if (e.key !== "Delete" && e.key !== "Backspace") return;
            if (!isRemovable(opt)) return;
            e.preventDefault();
            e.stopPropagation();
            remove(opt);
          };
          const segment = () => (
            // biome-ignore lint/a11y/useSemanticElements: intentional ARIA radiogroup/segmented pattern
            <button
              type="button"
              role="radio"
              aria-checked={attrValue(selected() ? "true" : "false")}
              aria-disabled={attrValue(isDisabled(opt) ? "true" : undefined)}
              aria-keyshortcuts={attrValue(isRemovable(opt) ? "Delete" : undefined)}
              disabled={isDisabled(opt)}
              tabindex={opt.value === tabStop() ? 0 : -1}
              class={segClasses(opt)}
              onClick={() => select(opt)}
              onKeyDown={onSegKeyDown}
            >
              {opt.label ?? opt.value}
            </button>
          );
          return (
            <>
              <Show when={showDivider()}>
                <span class="sui-segmented__divider" aria-hidden="true" />
              </Show>
              <Show when={isRemovable(opt)} fallback={segment()}>
                <span class="sui-segmented__cell">
                  {segment()}
                  <button
                    type="button"
                    class="sui-segmented__remove"
                    aria-label={attrValue(removeLabel(opt))}
                    title={removeLabel(opt)}
                    tabindex={-1}
                    onClick={(e) => {
                      // The × sits inside the chip's hit area; without this the
                      // same click would also select the chip it just removed.
                      e.stopPropagation();
                      remove(opt);
                    }}
                  >
                    ×
                  </button>
                </span>
              </Show>
            </>
          );
        }}
      </For>
    </div>
  );
};

/** Config/visual props locked at variant-definition time. */
export type SegmentedControlOverrides = Pick<
  SegmentedControlProps,
  "options" | "color" | "size" | "stacked"
>;
/** Props available to consumers of a curried variant. */
export type SegmentedControlDataProps = Omit<
  SegmentedControlProps,
  keyof SegmentedControlOverrides
>;

export function createSegmentedControl(
  defaults: Pick<SegmentedControlProps, "options"> &
    Partial<SegmentedControlProps>,
): Component<SegmentedControlDataProps> {
  // `options` is required in `defaults`; the cast bridges mergeProps' merged type to the
  // full SegmentedControlProps shape, which TS cannot infer satisfies the required fields.
  return (props) => (
    <SegmentedControl
      {...(mergeProps(defaults, props) as SegmentedControlProps)}
    />
  );
}
