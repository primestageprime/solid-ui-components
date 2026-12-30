// ============================================
// TimeDirectionDefault — Atomic (Depth 1)
// Tags: does:layout, role:page
// No CSS and no element of its own: it draws its children and nothing else.
//
// Asks one time direction for every time view inside it, so an app says it
// once at its root instead of on each chart. A view's own `direction` (or its
// plot lock's) still wins, and the nearest TimeDirectionDefault wins over one
// further out. Without it, time runs down on a phone and right elsewhere.
//
// NO curried variant — the direction is the app's choice, passed as data.
// ============================================
import type { ParentComponent } from "solid-js";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { TimeDirectionContext } from "../../internal/layout/useTimeDirection";

export interface TimeDirectionDefaultProps {
  /** `right`: left to right at every width. `down`: top to bottom at every width. */
  direction: TimeDirection;
}

/** The time direction every chart and timeline inside it takes unless it asks for its own. */
export const TimeDirectionDefault: ParentComponent<TimeDirectionDefaultProps> = (
  props,
) => (
  <TimeDirectionContext.Provider value={() => props.direction}>
    {props.children}
  </TimeDirectionContext.Provider>
);
