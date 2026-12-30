// Where a reference rule's caption sits when time runs down, in screen pixels
// of the plot. A value rule stands upright: its caption sits beside its lower
// end. A time rule lies flat: its caption sits above its right end.
const INSET = 4;
/** Lift of a caption's baseline above a time rule near the plot's top. */
const TOP_DROP = 12;

export function downRefCaption(
  orientation: "horizontal" | "vertical",
  /** The rule's screen x (value rule) or screen y (time rule). */
  at: number,
  textWidth: number,
  plot: { readonly width: number; readonly height: number },
  /** Which end of a time rule takes the caption. Default "end", the right. */
  end: "start" | "end" = "end",
): { readonly x: number; readonly y: number; readonly anchor: "start" | "end" } {
  if (orientation === "vertical")
    return {
      x: end === "start" ? INSET : plot.width - INSET,
      y: at - INSET < TOP_DROP ? at + TOP_DROP : at - INSET,
      anchor: end,
    };
  const fits = at + INSET + textWidth <= plot.width;
  return {
    x: fits ? at + INSET : at - INSET,
    y: plot.height - INSET,
    anchor: fits ? "start" : "end",
  };
}
