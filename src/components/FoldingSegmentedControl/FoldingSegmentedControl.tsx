// ============================================
// FoldingSegmentedControl — Composite (Depth 2)
// Tags: shows:tabs, shows:menu, does:select, data:enum, role:control
// Composes TightNoShrinkClusterRow (Layout) + SegmentedControl (Atomic) +
// PopoverMenu (Atomic). Owns zero CSS files and zero inline style={}.
//
// A one-click switch among a few views: a segmented bar while its row has
// room for the whole bar, and a drop-down (the selected name and a caret, a
// PopoverMenu with the same options) when it does not.
//
// ROOM IS READ FROM THE PARENT ROW, NOT FROM THE CONTROL'S OWN BOX (./room.ts).
// The box keeps its natural size, so its siblings stay right beside it. The
// room is the row's content width less every fixed sibling and gap; a growing
// sibling (SubHeader's spacer) is free space. The bar's natural width is
// cached while the bar is on the page (first read synchronously in onMount),
// and the pure `foldingForm` (./fold.ts) compares that cached width with the
// room. The room never includes the control itself, so the fold cannot
// oscillate at the boundary.
//
// Re-measured: when the row or any sibling resizes, when the row's children
// change, when the options or labels change, and once web fonts are ready.
// To re-measure the bar's width while the menu shows, the control puts the
// bar back for one microtask (before paint), reads it, then decides.
// ============================================
import {
  type Component,
  Show,
  createSignal,
  createEffect,
  mergeProps,
  on,
  onCleanup,
  onMount,
} from "solid-js";
import { isServer } from "solid-js/web";
import { TightNoShrinkClusterRow } from "../Layout/variants";
import { SegmentedControl } from "../SegmentedControl";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { observeSize } from "../../internal/dom/observeSize";
import { find, join, map } from "../../fn";
import { type FoldingForm, foldingForm } from "./fold";
import { measureRowRoom, rowSiblings } from "./room";

export interface FoldingSegmentedOption {
  /** Stable id: the value `onValueChange` reports. */
  value: string;
  /** The text on the segment and on the menu row. */
  label: string;
}

export interface FoldingSegmentedControlProps {
  /** The views, in order. */
  options: readonly FoldingSegmentedOption[];
  /** The selected option's value (controlled). */
  value: string;
  /** Fires with the picked value, only when it differs from `value`. */
  onValueChange: (value: string) => void;
  /**
   * The control's accessible name. The bar's radiogroup carries it; the
   * menu trigger is named "<aria-label>: <selected label>".
   */
  "aria-label": string;
  /** Which edge of the trigger the folded menu aligns to. Default "left". */
  align?: "left" | "right";
}

const FoldingSegmentedControlBase: Component<FoldingSegmentedControlProps> = (
  rawProps,
) => {
  const props = mergeProps({ align: "left" as const }, rawProps);
  const [form, setForm] = createSignal<FoldingForm>("bar");
  let box: HTMLDivElement | undefined;
  // The bar's natural width, read only while the bar is on the page.
  let barWidth = 0;

  const decide = () => {
    if (!box) return;
    if (form() === "bar") {
      const width = box.getBoundingClientRect().width;
      if (width > 0) barWidth = width;
    }
    const next = foldingForm({ barWidth, room: measureRowRoom(box) });
    if (next !== null) setForm(next);
  };

  // Put the bar back, read its width before the next paint, then decide.
  const remeasure = () => {
    setForm("bar");
    if (!isServer) queueMicrotask(decide);
  };

  const pick = (value: string) => {
    if (value !== props.value) props.onValueChange(value);
  };

  onMount(() => {
    if (isServer || !box) return;
    // The first read is synchronous: a ref-time read is 0, and the
    // observer's first delivery comes a frame late.
    decide();
    document.fonts?.ready.then(remeasure);

    const row = box.parentElement;
    if (!row) return;
    // A resize of the row, or of any sibling, changes the room. A sibling
    // that comes or goes changes what to watch.
    let unwatch: Array<() => void> = [];
    const watch = () => {
      for (const undo of unwatch) undo();
      unwatch = map(
        (el: Element) => observeSize(el, decide),
        [row, ...(box ? rowSiblings(box) : [])],
      );
    };
    watch();
    const children = new MutationObserver(() => {
      watch();
      decide();
    });
    children.observe(row, { childList: true });
    onCleanup(() => {
      children.disconnect();
      for (const undo of unwatch) undo();
    });
  });

  // New options or labels change the bar's width.
  createEffect(
    on(
      () =>
        join(
          "\u0001",
          map(
            (o: FoldingSegmentedOption) => `${o.value}\u0000${o.label}`,
            props.options,
          ),
        ),
      remeasure,
      { defer: true },
    ),
  );

  const selectedLabel = () =>
    find((o: FoldingSegmentedOption) => o.value === props.value, props.options)
      ?.label ?? "";

  const menuItems = (): [PopoverMenuItem, ...PopoverMenuItem[]] | null => {
    const rows = map(
      (o: FoldingSegmentedOption) => ({
        id: o.value,
        label: o.label,
        active: o.value === props.value,
      }),
      props.options,
    );
    const [first, ...rest] = rows;
    return first === undefined ? null : [first, ...rest];
  };

  return (
    <TightNoShrinkClusterRow ref={box} data-folding-form={form()}>
      <Show
        when={form() === "menu" && menuItems()}
        fallback={
          <SegmentedControl
            size="sm"
            options={map(
              (o: FoldingSegmentedOption) => ({
                value: o.value,
                label: o.label,
              }),
              props.options,
            )}
            value={props.value}
            onValueChange={pick}
            aria-label={props["aria-label"]}
          />
        }
      >
        {(items) => (
          <PopoverMenu
            trigger={selectedLabel()}
            triggerLabel={`${props["aria-label"]}: ${selectedLabel()}`}
            triggerStyle="outlined"
            size="sm"
            align={props.align}
            items={items()}
            onSelect={pick}
          />
        )}
      </Show>
    </TightNoShrinkClusterRow>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type FoldingSegmentedControlOverrides = Pick<
  FoldingSegmentedControlProps,
  "align"
>;

/** Props that remain available to consumers of a curried variant. */
export type FoldingSegmentedControlDataProps = Omit<
  FoldingSegmentedControlProps,
  keyof FoldingSegmentedControlOverrides
>;

export function createFoldingSegmentedControl(
  defaults: Partial<FoldingSegmentedControlOverrides>,
): Component<FoldingSegmentedControlDataProps> {
  return (props) => (
    <FoldingSegmentedControlBase {...mergeProps(defaults, props)} />
  );
}
