// ============================================
// DragLabel — Atomic (Depth 1), internal to the components that start a drag
// Tags: shows:chip, does:drag, data:text, role:overlay
// The small label that follows the pointer during a createDragScope drag. The
// component the drag STARTED in renders it (`source`), so two components that
// share a scope never draw two. Owns DragLabel.css. Not exported from the root.
// ============================================
import { trackedEffect, ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { DragScope } from "../../hooks/createDragScope";
import "./DragLabel.css";

const OFFSET = { x: 12, y: 10 };

export const DragLabel: Component<{ drag: DragScope; source: string }> = (
  props,
) => {
  const mine = () => {
    const item = props.drag.item();
    return item?.source === props.source ? item : undefined;
  };
  const follow = (el: HTMLElement) =>
    trackedEffect(() => {
      const at = props.drag.point();
      if (at)
        el.style.transform = `translate(${at.x + OFFSET.x}px, ${at.y + OFFSET.y}px)`;
    });
  return (
    <Show when={mine()}>
      {(item) => (
        <Portal>
          <div class="sui-drag-label" aria-hidden="true" ref={ownedRef(follow)}>
            {item().label}
          </div>
        </Portal>
      )}
    </Show>
  );
};
