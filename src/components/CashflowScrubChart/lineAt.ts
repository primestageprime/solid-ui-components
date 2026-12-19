// Which line the pointer is on: the drawn line nearest the pointer's y at the
// hovered day, within `reach` px. Pure, so the rule reads as a table.

/** One drawn line at the hovered day: its emphasis id and its y (null: no value there). */
export interface LineAtDay {
  readonly id: string;
  readonly y: number | null;
}

/** How far from a line, in px, the pointer still counts as on it. */
export const LINE_REACH_PX = 8;

/** The id of the line nearest `pointerY`, or null when none is within `reach`. */
export const nearestLineAt = (
  lines: readonly LineAtDay[],
  pointerY: number,
  reach: number = LINE_REACH_PX,
): string | null => {
  let best: string | null = null;
  let bestDistance = reach;
  for (const line of lines) {
    if (line.y === null) continue;
    const distance = Math.abs(line.y - pointerY);
    if (distance <= bestDistance) {
      best = line.id;
      bestDistance = distance;
    }
  }
  return best;
};
