import { describe, expect, it } from "vitest";
import {
  UNDO_HISTORY_CAP,
  canRedo,
  canUndo,
  createUndoHistory,
  pushHistory,
  redoHistory,
  undoHistory,
} from "./undoHistory";

describe("undoHistory", () => {
  it("starts with nothing to undo or redo", () => {
    const h = createUndoHistory(1);
    expect([canUndo(h), canRedo(h), h.present, h.cap]).toEqual([false, false, 1, UNDO_HISTORY_CAP]);
  });

  it("push, undo and redo walk the states in order", () => {
    const h = pushHistory(pushHistory(createUndoHistory("a"), "b"), "c");
    const back = undoHistory(h);
    expect(back.present).toBe("b");
    expect(canRedo(back)).toBe(true);
    const twice = undoHistory(back);
    expect([twice.present, canUndo(twice)]).toEqual(["a", false]);
    expect(redoHistory(redoHistory(twice)).present).toBe("c");
  });

  it("a push after an undo drops the redo future", () => {
    const h = pushHistory(undoHistory(pushHistory(createUndoHistory(0), 1)), 2);
    expect([h.present, canRedo(h), h.past]).toEqual([2, false, [0]]);
  });

  it("undo and redo at an end return the same history", () => {
    const h = createUndoHistory("x");
    expect(undoHistory(h)).toBe(h);
    expect(redoHistory(h)).toBe(h);
  });

  it("a push of the present records nothing", () => {
    const h = createUndoHistory("x");
    expect(pushHistory(h, "x")).toBe(h);
  });

  it("the past keeps at most cap states, oldest dropped first", () => {
    const h = [1, 2, 3, 4, 5].reduce(pushHistory, createUndoHistory(0, 3));
    expect([h.past, h.present]).toEqual([[2, 3, 4], 5]);
  });

  it("never mutates its input", () => {
    const h = pushHistory(createUndoHistory(0), 1);
    const frozen = Object.freeze({ ...h, past: Object.freeze([...h.past]), future: Object.freeze([...h.future]) });
    expect(() => redoHistory(undoHistory(pushHistory(frozen, 2)))).not.toThrow();
    expect(frozen.present).toBe(1);
  });
});
