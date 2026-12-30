// ============================================
// PayRow/liftCopy — Composite (Depth 2)
// The copy of a lifted role's row that follows the pointer. It is a picture:
// a clone of the row's elements, with no handlers, out of reach of the pointer,
// the keyboard and a screen reader. The row itself stays in its place.
// ============================================
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Point } from "./liftState";
import { LiftCopyBox, liftCopyStyleOf } from "./columns";

/** A clone of the row at full strength, with no `id` twice in the page. */
const pictureOf = (row: HTMLElement): HTMLElement => {
  const copy = row.cloneNode(true) as HTMLElement;
  copy.style.opacity = "";
  copy.removeAttribute("data-pay-row");
  for (const el of copy.querySelectorAll("[id]")) el.removeAttribute("id");
  return copy;
};

export const LiftCopy: Component<{ row: () => HTMLElement | undefined; offset: () => Point | null }> = (p) => (
  <Show when={p.offset() !== null ? p.row() : undefined}>
    {(row) => {
      const box = row().getBoundingClientRect();
      const picture = pictureOf(row());
      return (
        <Portal>
          <LiftCopyBox
            data-lift-copy=""
            aria-hidden="true"
            inert
            ref={ownedRef((el: HTMLElement) => el.append(picture))}
            style={liftCopyStyleOf(box, p.offset() ?? { x: 0, y: 0 })}
          />
        </Portal>
      );
    }}
  </Show>
);
