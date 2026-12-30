// ============================================
// The top bar's room — a context (Depth 0).
//
// AppTopBar measures itself: the BAR's width, not the window's.
//
// A narrow bar has no room for `beforeActions`. The account menu in the bar
// reads it with `useBarFolded()` and shows it under the email.
// ============================================
import { type Accessor, createContext, type JSX, useContext } from "solid-js";

/** A bar less wide than this is narrow: a phone, not a tablet. */
export const BAR_NARROW_BELOW_PX = 600;

export const BarFoldedContext = createContext<Accessor<JSX.Element>>(
  () => undefined,
);

/** What the narrow top bar hands to its account menu. Else nothing. */
export const useBarFolded = (): Accessor<JSX.Element> =>
  useContext(BarFoldedContext);
