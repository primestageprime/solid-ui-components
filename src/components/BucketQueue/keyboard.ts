/* BucketQueue — keyboard navigation & roving tabindex.
 *
 * Buckets are exposed as `role="listbox"`es of `role="option"` rows so
 * assistive tech announces each as a selectable list. Rows are reachable via a
 * ROVING TABINDEX: exactly one row is in the tab order (tabindex 0), the rest
 * are -1. Arrow/Home/End move DOM focus, treating every bucket as one
 * top→bottom sequence, and DO NOT WRAP (movement clamps at both ends).
 * Enter/Space activate the row through the shell's select-vs-toggle branch.
 *
 * Ported from SplitQueueList/keyboard.ts with three changes: `onFocusChange`
 * emission, the injected `onActivate`, and the tab-stop precedence — the port
 * checks `focusedKey` before `selectedKey`, where the original checked
 * `selectedKey` first. */
import { createMemo } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { find } from "../../fn";
import { clamp } from "../../internal/math/clamp";

export interface RowKeyboardDeps {
  /** The component root the rows are queried within (may be undefined pre-mount). */
  getRootEl: () => HTMLElement | undefined;
  /** Interactive row keys only, in render order, top bucket first. A row with
   *  no way to activate it (no onSelect, not checkable) never joins the roving
   *  sequence — it is neither a tab-stop candidate nor an arrow-key target. */
  allKeys: () => string[];
  /** The controlled focus, if any. */
  focusedKey: () => string | undefined;
  /** The controlled selection, if any. */
  selectedKey: () => string | undefined;
  /** Activate a row (mirrors a click — selects, or toggles in select mode). */
  onActivate: (key: string) => void;
  /** Report that keyboard focus moved. */
  onFocusChange: (key: string | null) => void;
}

export interface RowKeyboard {
  /** Which row currently holds the tab stop (tabindex 0). */
  tabbableKey: () => string | null;
  /** Record the row the user focused (e.g. from the row's onFocus). */
  setActiveKey: (key: string | null) => void;
  /** keydown handler for a row, bound to its key. */
  onRowKeyDown: (e: KeyboardEvent, key: string) => void;
}

export function createRowKeyboard(deps: RowKeyboardDeps): RowKeyboard {
  const [activeKey, setActiveKey] = createSignal<string | null>(null);

  // Exactly one tab stop, chosen by precedence: the row the user last focused,
  // then the controlled focus, then the controlled selection, then the first
  // interactive row — or none, if there is no interactive row at all. A stale
  // key that is no longer rendered (or not interactive) is skipped.
  const tabbableKey = createMemo(() => {
    const allKeys = deps.allKeys();
    const active = activeKey();
    if (active && allKeys.includes(active)) return active;
    const fk = deps.focusedKey();
    if (fk && allKeys.includes(fk)) return fk;
    const sel = deps.selectedKey();
    if (sel && allKeys.includes(sel)) return sel;
    return allKeys[0] ?? null;
  });

  // Move DOM focus across ALL buckets as one sequence. The order comes from
  // `allKeys`, not from the DOM, because a long GroupedBucketQueue draws only
  // some of its rows. The queue draws its tab stop wherever it is, so
  // `setActiveKey` puts the target row in the DOM before the query below.
  // Clamped — the queue does not wrap.
  const moveFocus = (fromKey: string, dir: 1 | -1 | "home" | "end") => {
    const keys = deps.allKeys();
    const last = keys.length - 1;
    const at =
      dir === "home"
        ? 0
        : dir === "end"
          ? last
          : clamp(keys.indexOf(fromKey) + dir, 0, last);
    const key = keys[at];
    if (key === undefined) return;
    setActiveKey(key);
    const rows =
      deps.getRootEl()?.querySelectorAll<HTMLElement>("[data-bq-interactive]") ??
      [];
    find((r) => r.dataset.bqKey === key, [...rows])?.focus();
    deps.onFocusChange(key);
  };

  const onRowKeyDown = (e: KeyboardEvent, key: string) => {
    switch (e.key) {
      case "Enter":
      case " ":
        e.preventDefault(); // Space would otherwise scroll the bucket body
        deps.onActivate(key);
        break;
      case "ArrowDown":
        e.preventDefault();
        moveFocus(key, 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveFocus(key, -1);
        break;
      case "Home":
        e.preventDefault();
        moveFocus(key, "home");
        break;
      case "End":
        e.preventDefault();
        moveFocus(key, "end");
        break;
    }
  };

  return { tabbableKey, setActiveKey, onRowKeyDown };
}
