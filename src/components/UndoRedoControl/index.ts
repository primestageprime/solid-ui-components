// Data-only composite: the base is the export (no factory, no curried variant).
export { UndoRedoControl, UNDO_KEYS, REDO_KEYS } from "./UndoRedoControl";
export type { UndoRedoControlProps } from "./UndoRedoControl";
export {
  UNDO_HISTORY_CAP,
  canRedo,
  canUndo,
  createUndoHistory,
  pushHistory,
  redoHistory,
  undoHistory,
} from "./undoHistory";
export type { UndoHistory } from "./undoHistory";
