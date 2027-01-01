// ============================================
// The verbs of the animation algebra, as functions of ids and classes.
//
// One shape for all nine: what the verb is about, then what it relates to, then
// the `change` to the page. The verb runs the change at the right moment, so a
// caller never times anything. Each returns a promise that resolves when the
// motion ends. See README.md.
// ============================================
import { map } from "../fn";
import { arrive, type Change, depart, type Target } from "./play";

/** Brand new things, all at once: each grows from the spot it rests in. */
export const create = (subjects: Target, change?: Change): Promise<void> =>
  arrive("create", { subjects, change });

/** A brand new thing built in parts: they fill in one after another. */
export const createIncrementally = (
  subjects: Target,
  change?: Change,
): Promise<void> => arrive("createIncrementally", { subjects, change });

/**
 * A thing that already existed joins here: the siblings part, and it slides in
 * from the side its source is on.
 */
export const insert = (
  subjects: Target,
  source: Target,
  siblings: Target,
  change: Change,
): Promise<void> =>
  arrive("insert", { subjects, origin: source, siblings, change });

/**
 * Children slide out of their container, through the edge that faces each of
 * them; that side of the container fades while they pass. Children that rest
 * inside it slide in through its nearest edge.
 */
export const emerge = (
  container: Target,
  children: Target,
  change?: Change,
): Promise<void> =>
  arrive("emerge", { subjects: children, origin: container, change });

/** Unrelated things arrive together: each grows from its own spot, a beat apart. */
export const siblingsArrive = (
  arrivals: Target,
  change?: Change,
): Promise<void> =>
  arrive("siblingsArrive", { subjects: arrivals, change });

/** The content changed and the thing stayed: a highlight, no exit or entry. */
export const edit = (subjects: Target, change?: Change): Promise<void> =>
  arrive("edit", { subjects, change });

/** The same things in a new order or layout: each slides to its new place. */
export const sort = (items: Target, change: Change): Promise<void> =>
  arrive("sort", { siblings: items, change });

/**
 * Things leave this list but still exist: each slides back toward its source or
 * container (insert, backwards). Then the siblings close the gap.
 */
export const remove = (
  subjects: Target,
  destination: Target,
  siblings: Target,
  change: Change,
): Promise<void> =>
  depart("remove", { subjects, origin: destination, siblings, change });

/**
 * Things stop existing: each sinks and fades where it is (bursts, when
 * whimsical). Then the change is made and the siblings close the gap.
 */
const deleteTargets = (
  subjects: Target,
  siblings: Target,
  change: Change,
): Promise<void> => depart("delete", { subjects, siblings, change });
export { deleteTargets as delete };

/** One verb, ready to play. */
export type Beat = () => Promise<unknown>;

/** Play beats in order. Each measures the page when its own turn comes. */
export const sequence = async (...beats: readonly Beat[]): Promise<void> => {
  for (const beat of beats) await beat();
};

/** Play beats at the same time, and resolve when the last one ends. */
export const together = async (...beats: readonly Beat[]): Promise<void> => {
  await Promise.all(map((beat) => beat(), beats));
};
