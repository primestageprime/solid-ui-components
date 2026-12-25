// ============================================
// visual-qa-rules — what scripts/visual-qa.mjs decides, with no browser in it.
//
// THE RULE (Adlai): selecting something must never change its size. So a click
// that selects an item must leave the item and its siblings where they were and
// as large as they were.
//
// THE RULE (Peter): a row's delete button is muted until its row is hovered.
// Muted is never hidden, and a reader with no mouse sees it in full.
// ============================================

/** Movement below this is sub-pixel rounding, not a fault. */
export const TOLERANCE_PX = 0.5;
/** At most this many items of one group, and of one showcase, get a click. */
export const MAX_PER_GROUP = 12;
export const MAX_PER_SHOWCASE = 60;

/**
 * The themes a run checks when no `--theme` names others: the ones SUI expects
 * to keep (Adlai, 2026-12-21). `--theme all` checks every theme in the manifest.
 */
export const CHECKED_THEMES = ["hud", "m3-light", "m3-dark"];

const SIDES = ["width", "height", "x", "y"];

/**
 * How boxes differ between two measurements of one group. A box is
 * { name, item, x, y, width, height }, with x and y from the group's own corner, so a
 * group that moves as a whole is not a fault. Boxes match by position in the
 * list; `null` marks a box that is gone, and it is left out. Pure.
 */
export const boxChanges = (before, after, tolerance = TOLERANCE_PX) =>
  before.flatMap((b, i) => {
    const a = after[i];
    if (!b || !a) return [];
    const by = SIDES.map((side) => [side, a[side] - b[side]]).filter(([, d]) => Math.abs(d) > tolerance);
    return by.length > 0 ? [{ name: b.name, by: Object.fromEntries(by) }] : [];
  });

/**
 * Whether a click is a fault: the state of the group changed, and a box did too.
 * A click that selects nothing (an action, a menu) is not the rule's business,
 * and neither is one that opens a section (`aria-expanded` changed). When a
 * neighbour that is not an item shows new text (a readout beside the tabs), it
 * takes new room by itself, so only the items are judged. Pure.
 */
export const judgeClick = ({ before, after }) => {
  if (!after || before.state === after.state || before.expanded !== after.expanded) return [];
  const readoutChanged = before.boxes.some((b, i) => b && !b.item && after.boxes[i] && after.boxes[i].name !== b.name);
  const judged = readoutChanged ? before.boxes.map((b) => (b?.item ? b : null)) : before.boxes;
  return boxChanges(judged, after.boxes);
};

/** At most this many delete buttons of one showcase are looked at. */
export const MAX_DELETE_MARKS = 3;

/**
 * What is wrong with a row's delete button, given how strong it looks (0 to 1)
 * with nothing on the row, under the pointer, with the keyboard in the row, and
 * on a screen that has no hover. `null` means it was gone by then. Pure.
 */
export const judgeDeleteMark = ({ rest, hover, keyboard, touch }) => {
  const full = (strength) => strength === null || strength > 0.99;
  return [
    rest === 0 && "hidden until its row is hovered",
    rest !== null && full(rest) && "not muted at rest",
    !full(hover) && "not in full when its row is hovered",
    !full(keyboard) && "not in full when the keyboard is in its row",
    !full(touch) && "not in full on a touch screen",
  ].filter(Boolean);
};

/** `max` entries spread evenly over a list, first and last included. Pure. */
export const spread = (list, max) =>
  list.length <= max
    ? list
    : Array.from({ length: max }, (_, i) => list[Math.round((i * (list.length - 1)) / (max - 1))]);

/**
 * Which items of a showcase to click: a spread of each group, then of the whole.
 * An item that is selected now goes last, because a click on it does nothing
 * until another one is selected. Pure.
 */
export const pickItems = (items, { perGroup = MAX_PER_GROUP, perShowcase = MAX_PER_SHOWCASE } = {}) => {
  const groups = Map.groupBy(items, (i) => i.group);
  const picked = spread([...groups.values()].flatMap((g) => spread(g, perGroup)), perShowcase);
  return [...picked.filter((i) => !i.selected), ...picked.filter((i) => i.selected)];
};

/** The jobs of one shard, from "2/7" (1-based), or all of them. Pure. */
export const shardOf = (jobs, shard) => {
  if (!shard) return jobs;
  const [index, count] = shard.split("/").map(Number);
  if (!(Number.isInteger(index) && Number.isInteger(count) && index >= 1 && index <= count)) {
    throw new Error(`--shard must be like 1/4, not ${shard}`);
  }
  return jobs.filter((_, i) => i % count === index - 1);
};

/** The names a filter keeps, or an error for a name that does not exist. Pure. */
export const chosen = (all, filter, flag) => {
  if (!filter) return all;
  const names = filter.split(",").map((s) => s.trim()).filter(Boolean);
  const unknown = names.filter((n) => !all.includes(n));
  if (names.length === 0 || unknown.length > 0) {
    throw new Error(`${flag}: no such name: ${unknown.join(", ") || "(empty)"}. Known: ${all.join(", ")}`);
  }
  return all.filter((n) => names.includes(n));
};

/** The themes to check, from `--theme`: CHECKED_THEMES without it, every theme for `all`. Pure. */
export const themesFor = (all, filter) =>
  filter === "all" ? all : chosen(all, filter ?? CHECKED_THEMES.join(","), "--theme");

/**
 * The exception that covers a fault, or undefined. An exception names one
 * showcase, a part of the fault's text (`match`), optionally `themes`, and a
 * `reason`. Pure.
 */
export const exceptionFor = (fault, exceptions) =>
  exceptions.find(
    (e) =>
      e.showcase === fault.showcase &&
      fault.text.includes(e.match) &&
      (e.themes === undefined || e.themes.includes(fault.theme)),
  );

/** One change as text: `width +2, x -1`. Pure. */
export const changeText = (by) =>
  Object.entries(by)
    .map(([side, d]) => `${side} ${d > 0 ? "+" : "−"}${Math.abs(Math.round(d * 10) / 10)}`)
    .join(", ");
