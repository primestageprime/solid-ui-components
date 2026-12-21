// ============================================
// UndoRedoControl — Composite (Depth 3)
// Tags: shows:button, shows:icon, does:click, does:hotkey, role:toolbar
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity).
// Composes ClusterRow and two TooltipIconButtons (Depth 2).
//
// Undo and redo for an editor's history: two icon buttons, each disabled when
// there is nothing to step to, and the keys ⌘Z / Ctrl+Z (undo) and
// ⇧⌘Z / Ctrl+Shift+Z (redo) on the hotkey registry. A text field keeps the
// keys (the browser's own undo), and an open Modal blocks them.
//
// The control holds no history. The page owns its state; `undoHistory.ts`
// is the pure helper it may keep that state in:
//   <UndoRedoControl canUndo={canUndo(h())} canRedo={canRedo(h())}
//     onUndo={() => setH(undoHistory)} onRedo={() => setH(redoHistory)} />
//
// Data-only: every prop is call-site data, so there is no factory and no
// curried variant (the TooltipIconButton rule).
// ============================================
import type { Component } from "solid-js";
import { useHotkey } from "../../hooks/hotkeys/useHotkey";
import { isMacPlatform, keyGlyph } from "../../hooks/hotkeys/hotkeyKeys";
import { ClusterRow } from "../Layout";
import { TooltipIconButton } from "../TooltipIconButton";

/** The undo key: ⌘Z on macOS, Ctrl+Z elsewhere. */
export const UNDO_KEYS = "Mod+z";
/** The redo key: ⇧⌘Z on macOS, Ctrl+Shift+Z elsewhere. */
export const REDO_KEYS = "Mod+Shift+z";

/** Props for {@link UndoRedoControl}. All are data. */
export interface UndoRedoControlProps {
  /** There is a state to undo to. False disables the undo button and key. */
  canUndo: boolean;
  /** There is a state to redo to. False disables the redo button and key. */
  canRedo: boolean;
  /** Step back one state. */
  onUndo: () => void;
  /** Step forward one state. */
  onRedo: () => void;
}

/** Undo and redo icon buttons with their keyboard keys. */
export const UndoRedoControl: Component<UndoRedoControlProps> = (props) => {
  const mac = isMacPlatform();
  useHotkey({
    keys: [UNDO_KEYS],
    run: () => props.onUndo(),
    enabled: () => props.canUndo,
  });
  useHotkey({
    keys: [REDO_KEYS],
    run: () => props.onRedo(),
    enabled: () => props.canRedo,
  });
  return (
    <ClusterRow>
      <TooltipIconButton
        icon="undo"
        label={`Undo (${keyGlyph(UNDO_KEYS, mac)})`}
        disabled={!props.canUndo}
        onClick={() => props.onUndo()}
      />
      <TooltipIconButton
        icon="redo"
        label={`Redo (${keyGlyph(REDO_KEYS, mac)})`}
        disabled={!props.canRedo}
        onClick={() => props.onRedo()}
      />
    </ClusterRow>
  );
};
