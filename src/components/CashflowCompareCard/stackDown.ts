// The labels of a reading on a chart whose time runs down: each span's labels in
// rows under its day line, a row never over the one before, and all inside the plot.
import { flatMap, map } from "../../fn";
import type { ReadoutLabel, Span } from "./readout";

export interface LabelRow {
  readonly label: ReadoutLabel;
  /** The row's middle, px down the frame. */
  readonly y: number;
}

/** `spans` in order of their day (`x`, which runs down). */
export function stackDown(
  spans: readonly Span[],
  row: number,
  top: number,
  bottom: number,
): readonly LabelRow[] {
  const wanted = flatMap(
    (s: Span) => map((label: ReadoutLabel, i: number) => ({ label, y: s.x + row * (i + 0.5) }), s.labels),
    spans,
  );
  // Down the plot each row clears the one above; back up, the last stays inside.
  const down: number[] = [];
  for (const [i, { y }] of wanted.entries())
    down.push(Math.max(y, i === 0 ? top + row / 2 : (down[i - 1] ?? 0) + row));
  for (let i = down.length - 1; i >= 0; i -= 1)
    down[i] = Math.min(down[i] ?? 0, i === down.length - 1 ? bottom - row / 2 : (down[i + 1] ?? 0) - row);
  return map((w, i: number) => ({ label: w.label, y: down[i] ?? w.y }), wanted);
}
