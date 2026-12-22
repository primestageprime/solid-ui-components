// ============================================
// The top bar's room — a context (Depth 0).
//
// AppTopBar measures itself, once, for every part in it. A part with a narrow
// form reads `useBarNarrow()`. It follows the BAR's width, not the window's.
// Outside an AppTopBar the answer is always "not narrow".
// ============================================
import { type Accessor, createContext, useContext } from "solid-js";

/** A bar less wide than this is narrow: a phone, not a tablet. */
export const BAR_NARROW_BELOW_PX = 600;

export const BarNarrowContext = createContext<Accessor<boolean>>(() => false);

/** Is the top bar around this part narrow? */
export const useBarNarrow = (): Accessor<boolean> =>
  useContext(BarNarrowContext);
