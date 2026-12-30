// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// BottomSheet — Atomic (Depth 1)
// Tags: shows:dialog, shows:menu, does:dismiss, does:reveal, data:list, role:overlay
// Owns CSS (BottomSheet.css), no component imports.
//
// A sheet that slides up from the BOTTOM of its *parent container*.
// Differs from Modal: this is NOT a viewport portal overlay.
// The scrim and sheet are `position: absolute` inside the parent
// (which must be `position: relative`), so the sheet is bounded to
// that container and can never cover a sibling region above it.
//
// Controlled: open state is managed externally via `open` + `onClose`.
//
// `fill`: the sheet opens to its full height (60% of the container) and the
// body is a flex column that does not scroll, so one child fills it and
// owns its scroll: two lists side by side, each scrolling on its own.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { type InitialFocus, focusOnOpen } from "../../hooks/initialFocus";
import "./BottomSheet.css";

export interface BottomSheetProps {
  /** Whether the sheet is visible. Controlled by the caller. */
  open: boolean;
  /** Called when the user dismisses via scrim click or grabber tap. */
  onClose: () => void;
  /** Body content rendered inside the sheet. */
  children?: JSX.Element;
  /** Accessible label for the sheet dialog region. */
  label?: string;
  /**
   * What gets focus on open. `"field"` (default): the body's first field,
   * as in every SUI form. `"container"`: the sheet body itself, for a picker
   * on a phone, where a focused field opens the keyboard over the list.
   */
  initialFocus?: InitialFocus;
  /**
   * The sheet opens to its full height and the body does not scroll: its one
   * child fills it (a `FillColumn` or `PaneRow`) and scrolls its own parts.
   * Default false: the sheet fits its content and the body scrolls.
   */
  fill?: boolean;
}

/** True when the click landed directly on the scrim (not a child). */
const isDirectScrimClick = (e: MouseEvent): boolean =>
  e.target === e.currentTarget;

export const BottomSheet: Component<BottomSheetProps> = (props) => {
  const sheetClass = () =>
    `sui-bottom-sheet${props.open ? " sui-bottom-sheet--open" : ""}${props.fill ? " sui-bottom-sheet--fill" : ""}`;

  const handleScrimClick = (e: MouseEvent) => {
    if (isDirectScrimClick(e)) {
      props.onClose();
    }
  };

  return (
    // The scrim fills the parent's bounds absolutely; it blocks interaction
    // behind the sheet but only within the container — not the whole page.
    <div
      class={`sui-bottom-sheet-scrim${props.open ? " sui-bottom-sheet-scrim--visible" : ""}`}
      aria-hidden={attrValue(!props.open)}
      onClick={handleScrimClick}
    >
      <div
        class={sheetClass()}
        role="dialog"
        aria-modal="true"
        aria-label={attrValue(props.label ?? "Bottom sheet")}
      >
        {/* Grabber — tap to dismiss */}
        <button
          type="button"
          class="sui-bottom-sheet__grabber"
          aria-label="Dismiss"
          onClick={props.onClose}
        >
          <span class="sui-bottom-sheet__grabber-pill" aria-hidden="true" />
        </button>

        {/* Sheet body — scrollable if content overflows */}
        <Show when={props.open}>
          {/* On open, focus goes to the body's first field (or the body,
              with initialFocus="container"), and back to the opener on
              close (hooks/initialFocus). */}
          <div class="sui-bottom-sheet__body" ref={ownedRef((el) => focusOnOpen(el, props.initialFocus))}>
            {props.children}
          </div>
        </Show>
      </div>
    </div>
  );
};
