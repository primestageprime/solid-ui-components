// ============================================
// PopoverMenu/placement — where the open menu stands. Pure: the component
// measures the trigger, the panel and the viewport, and hands the numbers in.
//
// The menu opens under its trigger while it fits there. When it does not, it
// takes the side with more room, and scrolls inside itself if that side is
// also too small. Sideways it keeps its trigger's edge, and moves only as far
// as the viewport's edge asks.
// ============================================

/** Between the trigger and the menu. */
export const MENU_GAP = 4;
/** Between a menu that had to move or shrink and the edge of the viewport. */
export const VIEWPORT_MARGIN = 4;

export interface MenuPlacementInput {
  /** The trigger's box, in viewport coordinates. */
  readonly trigger: { readonly top: number; readonly bottom: number; readonly left: number; readonly right: number };
  /** The menu's own size, with nothing cut off. */
  readonly menu: { readonly width: number; readonly height: number };
  readonly viewport: { readonly width: number; readonly height: number };
  /** The trigger's edge the menu lines up with. */
  readonly align: "left" | "right";
}

/** Distances from the edges of the viewport, in px. */
export type MenuPlacement = (
  | { readonly side: "below"; readonly top: number }
  | { readonly side: "above"; readonly bottom: number }
) &
  ({ readonly left: number } | { readonly right: number }) & {
    /** Set when the menu is taller than its side: it scrolls inside this. */
    readonly maxHeight?: number;
  };

/** `start` px from one edge, moved back when the menu would cross an edge. */
const inset = (start: number, size: number, viewport: number): number =>
  start < 0 ? VIEWPORT_MARGIN : start + size <= viewport ? start : Math.max(VIEWPORT_MARGIN, viewport - size - VIEWPORT_MARGIN);

export const placeMenu = ({ trigger, menu, viewport, align }: MenuPlacementInput): MenuPlacement => {
  const below = viewport.height - trigger.bottom - MENU_GAP;
  const above = trigger.top - MENU_GAP;
  const down = menu.height <= below || below >= above;
  const room = down ? below : above;
  return {
    ...(down
      ? { side: "below" as const, top: trigger.bottom + MENU_GAP }
      : { side: "above" as const, bottom: viewport.height - trigger.top + MENU_GAP }),
    ...(align === "right"
      ? { right: inset(viewport.width - trigger.right, menu.width, viewport.width) }
      : { left: inset(trigger.left, menu.width, viewport.width) }),
    ...(menu.height > room ? { maxHeight: Math.max(0, room - VIEWPORT_MARGIN) } : {}),
  };
};
