// ============================================
// undoHistory — a pure, capped undo/redo history for an editor's own state.
// No Solid, no DOM: each function takes a history and returns a new one, so
// a page keeps the history in whatever state it already has (a Solid signal,
// a React useState).
//
//   let h = createUndoHistory(initial);       // { past: [], present, future: [] }
//   h = pushHistory(h, next);                 // an edit: next becomes present
//   h = undoHistory(h); h = redoHistory(h);   // step back and forth
//   canUndo(h); canRedo(h);                   // for the buttons' disabled state
//
// A push clears the redo future. The past keeps at most `cap` states (default
// UNDO_HISTORY_CAP); the oldest fall off first.
// ============================================

/** How many past states a history keeps when the caller names no cap. */
export const UNDO_HISTORY_CAP = 80;

/** An editor's history: the states before, the current one, the states undone. */
export interface UndoHistory<T> {
  /** Oldest first. The last entry is what `undoHistory` restores. */
  readonly past: readonly T[];
  readonly present: T;
  /** Nearest first. The first entry is what `redoHistory` restores. */
  readonly future: readonly T[];
  /** The most past states kept. */
  readonly cap: number;
}

/** A history with nothing to undo or redo. */
export const createUndoHistory = <T>(
  present: T,
  cap: number = UNDO_HISTORY_CAP,
): UndoHistory<T> => ({ past: [], present, future: [], cap: Math.max(1, cap) });

/** True when `undoHistory` has a state to restore. */
export const canUndo = <T>(h: UndoHistory<T>): boolean => h.past.length > 0;

/** True when `redoHistory` has a state to restore. */
export const canRedo = <T>(h: UndoHistory<T>): boolean => h.future.length > 0;

/** Record an edit: `next` becomes the present, the old present joins the past,
 *  and the redo future is dropped. A `next` identical (`Object.is`) to the
 *  present records nothing. */
export const pushHistory = <T>(h: UndoHistory<T>, next: T): UndoHistory<T> =>
  Object.is(next, h.present)
    ? h
    : {
        ...h,
        past: [...h.past, h.present].slice(-h.cap),
        present: next,
        future: [],
      };

/** Step back one state. Returns the same history when there is nothing to undo. */
export const undoHistory = <T>(h: UndoHistory<T>): UndoHistory<T> =>
  canUndo(h)
    ? {
        ...h,
        past: h.past.slice(0, -1),
        present: h.past[h.past.length - 1] as T,
        future: [h.present, ...h.future],
      }
    : h;

/** Step forward one state. Returns the same history when there is nothing to redo. */
export const redoHistory = <T>(h: UndoHistory<T>): UndoHistory<T> =>
  canRedo(h)
    ? {
        ...h,
        past: [...h.past, h.present].slice(-h.cap),
        present: h.future[0] as T,
        future: h.future.slice(1),
      }
    : h;
