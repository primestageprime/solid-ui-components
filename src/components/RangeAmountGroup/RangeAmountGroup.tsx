// ============================================
// RangeAmountGroup — Composite (Depth 2)
// Tags: shows:field, shows:money, shows:number, does:edit, does:type, data:range, role:section
// Owns CSS (RangeAmountGroup.css). Composes ThemedNumberInput.
// A responsive ROW of labeled amount inputs, any number of them — a
// min / max pair, a min / standard / max trio, or four and more: all on
// ONE line when there's room, otherwise each on its OWN line — never a
// partial wrap such as 2+1 (holy-albatross flex basis).
//   <RangeAmountGroup
//     slots={[
//       { label: "Min", value: 2000, onChange: setMin },
//       { label: "Max", value: 40000, onChange: setMax },
//     ]}
//   />
// The row breaks to one-per-line below a width that grows with the slot
// count: --rag-slot-min (10rem) per slot, so a pair breaks at 20rem and a
// trio at 30rem. A caller's own --rag-break (via `style`) still wins.
// The count travels as `data-slots`, not an inline style.
// Pass `children` instead of `slots` to reuse the responsive container
// for arbitrary inputs (e.g. three date pickers); each child is one slot.
// Factory: createRangeAmountGroup() for curried variants.
// ============================================
import { attrValue, mergeProps, splitProps } from "../../internal/solid-compat";
import { For, type Component, Show, children as resolveChildren } from "solid-js";
import type { JSX } from "@solidjs/web";
import { TightStack } from "../Layout/variants";
import { ThemedNumberInput } from "../ThemedNumberInput/ThemedNumberInput";
import "./RangeAmountGroup.css";

export interface RangeAmountSlot {
  /** Slot label, e.g. "Min" / "Standard" / "Max" (caller-supplied). */
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}

export interface RangeAmountGroupProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The amount slots, any number of them. An empty label falls back to
   *  Min / Max for a pair and Min / Standard / Max for a trio; other counts
   *  have no fallback. Ignored when `children` is provided. */
  slots?: RangeAmountSlot[];
  /** Increment step forwarded to each ThemedNumberInput. Default 0.01. */
  step?: number;
  /** Name prefix for the inputs (name-0, name-1, …). */
  name?: string;
  /** Arbitrary content — rendered in the responsive container instead of
   *  the built-in number inputs. Each top-level child is one slot. */
  children?: JSX.Element;
}

/** Fallback labels by slot count. */
const DEFAULT_LABELS: Readonly<Record<number, readonly string[]>> = {
  2: ["Min", "Max"],
  3: ["Min", "Standard", "Max"],
};

/** The largest count the CSS sizes a breakpoint for (RangeAmountGroup.css). */
const MAX_SIZED_SLOTS = 8;

/** The `data-slots` value: the count, held to 1…MAX_SIZED_SLOTS. */
const slotsAttr = (count: number): string =>
  String(Math.min(Math.max(count, 1), MAX_SIZED_SLOTS));

export const RangeAmountGroup: Component<RangeAmountGroupProps> = (props) => {
  const [local, others] = splitProps(props, [
    "slots",
    "step",
    "name",
    "children",
    "class",
  ]);
  // Read `local.children` ONLY here. The prop is a getter that builds the
  // children on each read, so a second read mounts a hidden second copy.
  const resolved = resolveChildren(() => local.children);
  const items = () => resolved.toArray();
  const hasChildren = () => items().length > 0;
  const count = (): number =>
    hasChildren() ? items().length : (local.slots ?? []).length;
  const rootClass = () =>
    local.class
      ? `sui-range-amount-group ${local.class}`
      : "sui-range-amount-group";
  return (
    <div class={rootClass()} data-slots={attrValue(slotsAttr(count()))} {...others}>
      <Show
        when={hasChildren()}
        fallback={
          // Index (not For): slots are recreated by callers on every value
          // change — position keying keeps the focused input mounted.
          <For keyed={false} each={local.slots ?? []}>
            {(slot, i) => (
              <TightStack class="sui-range-amount-group__slot">
                <span class="sui-range-amount-group__label">
                  {slot().label ||
                    DEFAULT_LABELS[(local.slots ?? []).length]?.[i] ||
                    ""}
                </span>
                <ThemedNumberInput
                  name={`${local.name ?? "range-amount"}-${i}`}
                  value={() => slot().value}
                  step={local.step ?? 0.01}
                  onChange={(v: number | undefined) => slot().onChange(v)}
                />
              </TightStack>
            )}
          </For>
        }
      >
        {resolved()}
      </Show>
    </div>
  );
};

export function createRangeAmountGroup(
  defaults: Partial<RangeAmountGroupProps>,
): Component<RangeAmountGroupProps> {
  return (props) => <RangeAmountGroup {...mergeProps(defaults, props)} />;
}
