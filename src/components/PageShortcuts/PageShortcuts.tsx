// ============================================
// PageShortcuts — Composite (Depth 3)
// Tags: shows:button, does:hotkey, data:list, role:page
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity).
// Composes ShortcutHelp (Depth 2).
//
// Single-key shortcuts for a page or a panel, and their `?` help. Each row of
// `shortcuts` is { key, label, run, group? }. The keys go on the hotkey
// registry (page layer, exact match), so a key press:
//   - is ignored while focus is in an input, textarea, select or
//     contentEditable (the registry's key guard);
//   - is ignored with ⌘, Ctrl or Alt held, and a shifted letter is a
//     different key ("n" does not fire on Shift+N);
//   - is ignored while a SUI Modal or the help overlay is open (a higher
//     hotkey layer), and while any other `aria-modal` dialog or open
//     `<dialog>` is in the document.
// The same rows feed SUI's ShortcutHelp, the `?` button and overlay.
//
//   <PageShortcuts shortcuts={[
//     { key: "n", label: "New change", run: addChange },
//     { key: "[", label: "Previous change", run: prev, group: "Move" },
//   ]} />
//
// Data-only: every prop is call-site data, so there is no factory and no
// curried variant (the TooltipIconButton rule).
// ============================================
import { type Component, createRenderEffect, onCleanup } from "solid-js";
import { map } from "../../fn";
import { registerHotkey } from "../../hooks/hotkeys/hotkeyRegistry";
import { type Shortcut, ShortcutHelp } from "../ShortcutHelp";

/** One page shortcut: the key, what it does in words, and what it runs. */
export interface PageShortcut {
  /** One key as `KeyboardEvent.key` writes it: "n", "[", "?". No modifiers. */
  key: string;
  /** What it does, in words, for the help overlay ("New change"). */
  label: string;
  /** What the key does. */
  run: () => void;
  /** An optional section heading in the help overlay. */
  group?: string;
}

/** Props for {@link PageShortcuts}. All are data. */
export interface PageShortcutsProps {
  shortcuts: readonly PageShortcut[];
}

/** The help rows of a list of page shortcuts. Pure. */
export const pageShortcutRows = (shortcuts: readonly PageShortcut[]): Shortcut[] =>
  map(
    ({ key, label, group }: PageShortcut): Shortcut =>
      group === undefined ? { keys: key, label } : { keys: key, label, group },
    shortcuts,
  );

/** True while a dialog outside the hotkey registry is open in the document. */
const foreignDialogOpen = (): boolean =>
  typeof document !== "undefined" &&
  document.querySelector('[aria-modal="true"], dialog[open]') !== null;

/**
 * Claim each shortcut's key on the page layer for as long as the owner lives.
 * Claims are made again when `shortcuts()` changes. For a Solid page.
 */
export function usePageShortcuts(shortcuts: () => readonly PageShortcut[]): void {
  createRenderEffect(() => {
    const offs = map(
      (s: PageShortcut) =>
        registerHotkey({
          keys: [s.key],
          match: "exact",
          layer: 0,
          enabled: () => !foreignDialogOpen(),
          run: () => s.run(),
        }),
      shortcuts(),
    );
    onCleanup(() => {
      for (const off of offs) off();
    });
  });
}

/** Single-key page shortcuts with their `?` help overlay. */
export const PageShortcuts: Component<PageShortcutsProps> = (props) => {
  usePageShortcuts(() => props.shortcuts);
  return <ShortcutHelp shortcuts={pageShortcutRows(props.shortcuts)} />;
};
