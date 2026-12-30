// A signal that holds its value between screen sizes. The width bar draws a
// chosen width in a frame, a document of its own, so a plain signal would start
// over there. A held one lives in the outer page and both documents follow it
// (Adlai 2026-12-22: a section's content holds between screen sizes). It does
// not outlive a reload, so Reset still restarts the sample data.
import type { Accessor } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";

interface Cell { value: unknown; readonly listeners: Set<(v: unknown) => void> }
type Cells = Map<string, Cell>;
type Host = Window & { bpHeld?: Cells };

const cellsOf = (w: Host): Cells => (w.bpHeld ??= new Map());
/** The outer page's cells; this document's own where the parent can't be read. */
const cells = ((): Cells => {
  if (!new URLSearchParams(location.search).has("bp-frame")) return cellsOf(window);
  try {
    return cellsOf(window.parent as Host);
  } catch {
    return cellsOf(window);
  }
})();

/** `key` names the value on this page; two signals with one key are one value.
 *  Values are plain immutable data. */
export const createHeld = <T>(key: string, seed: T): readonly [Accessor<T>, (next: (prev: T) => T) => void] => {
  const cell = cells.get(key) ?? { value: seed, listeners: new Set() };
  cells.set(key, cell);
  const [value, setValue] = createSignal<T>(cell.value as T);
  const follow = (v: unknown) => void setValue(() => v as T);
  cell.listeners.add(follow);
  // The frame's document goes away when another width is picked.
  window.addEventListener("pagehide", () => cell.listeners.delete(follow));
  return [value, (next) => {
    cell.value = next(cell.value as T);
    for (const tell of [...cell.listeners]) tell(cell.value);
  }];
};
