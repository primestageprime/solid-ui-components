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

/** New things appear where they rest, all at once. */
export const create = (subjects: Target, change?: Change): Promise<void> =>
  arrive("create", { subjects, change });

/** New things appear one after another, in reading order. */
export const createIncrementally = (
  subjects: Target,
  change?: Change,
): Promise<void> => arrive("createIncrementally", { subjects, change });

/** The siblings part, and the new thing appears in the gap. */
export const insert = (
  subjects: Target,
  siblings: Target,
  change: Change,
): Promise<void> => arrive("insert", { subjects, siblings, change });

/**
 * Children slide out of their container, through the edge that faces each of
 * them. Children that rest inside it slide in through its nearest edge.
 */
export const emerge = (
  container: Target,
  children: Target,
  change?: Change,
): Promise<void> =>
  arrive("emerge", { subjects: children, origin: container, change });

/** Siblings slide out from behind the one that is already there. */
export const siblingsArrive = (
  sibling: Target,
  arrivals: Target,
  change?: Change,
): Promise<void> =>
  arrive("siblingsArrive", {
    subjects: arrivals,
    origin: sibling,
    siblings: sibling,
    change,
  });

/** The content changed and the thing stayed: one cue, in place. */
export const edit = (subjects: Target, change?: Change): Promise<void> =>
  arrive("edit", { subjects, change });

/** The same things in a new order or layout: each slides to its new place. */
export const sort = (items: Target, change: Change): Promise<void> =>
  arrive("sort", { siblings: items, change });

/**
 * Things leave this list but still exist: each goes back into its container
 * (emerge, backwards). Then the change is made and the siblings close the gap.
 */
export const remove = (
  subjects: Target,
  container: Target,
  siblings: Target,
  change: Change,
): Promise<void> =>
  depart("remove", { subjects, origin: container, siblings, change });

/**
 * Things are gone for good: each shrinks away where it is (create, backwards).
 * Then the change is made and the siblings close the gap.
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
