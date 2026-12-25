// sharedRuns — the days on which two or more lines have the same cash, to the
// cent, so that they lie on each other. Pure: it compares cents, never pixels.
import { filter, flatMap, join } from "../../fn";
import { sortBy } from "../../fn/sortBy";
import { type ForecastLine, balanceOn } from "./comparedLines";

/** Lines that are equal on each day from `from` to `to`. */
export interface EqualRun {
  readonly from: number;
  readonly to: number;
  /** The lines, in the order they were given. Two or more. */
  readonly ids: readonly string[];
}

/** The groups of lines that lie on each other between a day and the next: equal
 *  on both. Lines that only meet on one day cross there, and are no group. */
const groupsAfter = (
  lines: readonly ForecastLine[],
  day: number,
): readonly (readonly string[])[] => {
  const byCents = new Map<string, string[]>();
  for (const line of lines) {
    const [now, next] = [balanceOn(line, day), balanceOn(line, day + 1)];
    if (now === null || next === null) continue;
    const key = `${now}|${next}`;
    byCents.set(key, [...(byCents.get(key) ?? []), line.id]);
  }
  return filter(
    (ids: readonly string[]) => ids.length > 1,
    [...byCents.values()],
  );
};

/** Each run of days on which the same lines are equal. Where one of three parts,
 *  the run of three ends and a run of two starts. In order of the first day. */
export const equalRuns = (
  lines: readonly ForecastLine[],
  days: number,
): readonly EqualRun[] => {
  const runs: EqualRun[] = [];
  let open = new Map<string, EqualRun>();
  for (let day = 0; day < days - 1; day += 1) {
    const still = new Map<string, EqualRun>();
    for (const ids of groupsAfter(lines, day)) {
      const key = join("|", ids);
      still.set(key, { ids, from: open.get(key)?.from ?? day, to: day + 1 });
    }
    runs.push(
      ...flatMap(
        ([key, run]: readonly [string, EqualRun]) =>
          still.has(key) ? [] : [run],
        [...open],
      ),
    );
    open = still;
  }
  return sortBy((run: EqualRun) => run.from, [...runs, ...open.values()]);
};
