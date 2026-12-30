// ============================================
// The top bar's room — a context (Depth 0).
//
// AppTopBar measures itself, once, for every part in it. A part with a narrow
// form reads `useBarNarrow()`. It follows the BAR's width, not the window's.
// Outside an AppTopBar the answer is always "not narrow".
//
// A narrow bar has no room for `beforeActions`. The account menu in the bar
// reads it with `useBarFolded()` and shows it under the email.
// ============================================
import type { Accessor } from "solid-js";
import { createContext, useContext } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";

/** A bar less wide than this is narrow: a phone, not a tablet. */
export const BAR_NARROW_BELOW_PX = 600;

export const BarNarrowContext = createContext<Accessor<boolean>>(() => false);

/** Is the top bar around this part narrow? */
export const useBarNarrow = (): Accessor<boolean> =>
  useContext(BarNarrowContext);

export const BarFoldedContext = createContext<Accessor<JSX.Element>>(
  () => undefined,
);

/** What the narrow top bar hands to its account menu. Else nothing. */
export const useBarFolded = (): Accessor<JSX.Element> =>
  useContext(BarFoldedContext);
