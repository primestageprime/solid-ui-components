// ============================================
// createDragScope: one pointer drag shared by any number of drop zones.
//
// createDnDReorder reorders ONE list with the browser's drag events, which
// touch screens fire unreliably and which know nothing about a second list.
// This hook is the other shape: pointer events (mouse, pen and touch), and
// zones that register themselves, so a ranked list and a board that share a
// scope can drop onto each other. Neither component knows the other exists.
//
// A component calls `start(event, item)` from pointerdown on its handle and
// `zone(element, { hit, drop })` for the area it accepts drops in. `hit` turns
// a point into that zone's own target (or null to refuse), and `drop` receives
// the same target. The scope owns the gesture: the movement threshold, Escape
// and pointercancel, and swallowing the click that follows a drag.
//
// The handle needs `touch-action: none` in its CSS, or a touch scrolls instead.
// ============================================
import { type Accessor, createSignal, onCleanup } from "solid-js";
import { filter, find } from "../fn";

/** What is being dragged. `source` says which kind of thing it came from. */
export interface DragItem {
  readonly source: string;
  readonly id: string;
  /** Text for the label that follows the pointer. */
  readonly label: string;
  /** Where it came from inside the source, when that matters (a board cell). */
  readonly from?: string;
}

export interface DragPoint {
  readonly x: number;
  readonly y: number;
}

export interface DragZone<Target> {
  /** The target under `point`, or null when this zone refuses the item there. */
  hit: (point: DragPoint, item: DragItem) => Target | null;
  drop: (item: DragItem, target: Target) => void;
}

export interface DragScope {
  /** The item being dragged, once the pointer has moved past the threshold. */
  item: Accessor<DragItem | null>;
  point: Accessor<DragPoint | null>;
  /** The target in `element`'s zone, or null when the pointer is elsewhere. */
  targetIn: (element: Element | undefined) => unknown;
  /** Register a drop zone. Returns the function that removes it. */
  zone: <Target>(element: Element, zone: DragZone<Target>) => () => void;
  /** Call from `onPointerDown` on a drag handle. */
  start: (event: PointerEvent, item: DragItem) => void;
  cancel: () => void;
}

/** Movement in px before a press becomes a drag, so a click stays a click. */
export const DRAG_THRESHOLD_PX = 6;

export const containsPoint = (
  rect: { left: number; right: number; top: number; bottom: number },
  point: DragPoint,
): boolean =>
  point.x >= rect.left &&
  point.x <= rect.right &&
  point.y >= rect.top &&
  point.y <= rect.bottom;

interface ZoneEntry {
  readonly element: Element;
  readonly zone: DragZone<unknown>;
}

interface Over {
  readonly entry: ZoneEntry;
  readonly target: unknown;
}

export function createDragScope(): DragScope {
  const [item, setItem] = createSignal<DragItem | null>(null);
  const [point, setPoint] = createSignal<DragPoint | null>(null);
  const [over, setOver] = createSignal<Over | null>(null);
  let zones: readonly ZoneEntry[] = [];
  let stop: (() => void) | undefined;

  const locate = (at: DragPoint, dragged: DragItem): Over | null => {
    const entry = find(
      (z: ZoneEntry) => containsPoint(z.element.getBoundingClientRect(), at),
      zones,
    );
    if (!entry) return null;
    const target = entry.zone.hit(at, dragged);
    return target === null ? null : { entry, target };
  };

  const reset = () => {
    stop?.();
    stop = undefined;
    setItem(null);
    setPoint(null);
    setOver(null);
  };

  // The browser sends a click to the handle after a drag that ends on it.
  // Swallow that one, and stop listening if none comes.
  const swallowClick = () => {
    const swallow = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", swallow, true), 0);
  };

  const start = (event: PointerEvent, dragged: DragItem) => {
    if (event.button !== 0) return;
    reset();
    const origin = { x: event.clientX, y: event.clientY };
    const pointer = event.pointerId;

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const at = { x: e.clientX, y: e.clientY };
      const moved = Math.hypot(at.x - origin.x, at.y - origin.y);
      if (!item() && moved < DRAG_THRESHOLD_PX) return;
      e.preventDefault();
      setItem(dragged);
      setPoint(at);
      setOver(locate(at, dragged));
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const dropped = item() ? over() : null;
      if (item()) swallowClick();
      reset();
      dropped?.entry.zone.drop(dragged, dropped.target);
    };
    const onCancel = (e: PointerEvent) => {
      if (e.pointerId === pointer) reset();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !item()) return;
      // A drag inside a dialog: Escape ends the drag, not the dialog.
      e.stopPropagation();
      e.preventDefault();
      reset();
      // The button is still down: the click to swallow comes after its release.
      window.addEventListener("pointerup", swallowClick, { once: true });
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
    stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
    };
  };

  onCleanup(reset);

  return {
    item,
    point,
    targetIn: (element) => {
      const current = over();
      return current && current.entry.element === element
        ? current.target
        : null;
    },
    zone: (element, zone) => {
      const entry: ZoneEntry = { element, zone: zone as DragZone<unknown> };
      zones = [...zones, entry];
      return () => {
        zones = filter((z: ZoneEntry) => z !== entry, zones);
      };
    },
    start,
    cancel: reset,
  };
}
