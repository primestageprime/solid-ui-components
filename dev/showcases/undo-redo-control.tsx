// UndoRedoControl — undo and redo over a counter kept in `undoHistory`.
// Click +1 a few times, then undo and redo with the buttons or Ctrl/⌘+Z.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  UndoRedoControl,
  canRedo,
  canUndo,
  createUndoHistory,
  pushHistory,
  redoHistory,
  undoHistory,
} from "../../src/components/UndoRedoControl";
import { SmallGhostButton } from "../../src/components/Button";
import { SectionTitle, MutedBody } from "../../src/components/Text";

export const UndoRedoControlShowcase: Component = () => {
  const [h, setH] = createSignal(createUndoHistory(0));
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>UndoRedoControl</SectionTitle>
        <MutedBody>
          Two icon buttons and the keys Ctrl/⌘+Z and Ctrl/⌘+Shift+Z. The page keeps
          its state in the pure undoHistory helper. Value: {h().present}
        </MutedBody>
        <div class="undo-redo-control-demo">
          <SmallGhostButton onClick={() => setH((x) => pushHistory(x, x.present + 1))}>
            +1
          </SmallGhostButton>
          <UndoRedoControl
            canUndo={canUndo(h())}
            canRedo={canRedo(h())}
            onUndo={() => setH(undoHistory)}
            onRedo={() => setH(redoHistory)}
          />
        </div>
      </div>
    </div>
  );
};
