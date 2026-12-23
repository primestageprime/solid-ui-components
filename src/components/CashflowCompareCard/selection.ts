// selection — what the chart shows for the scenarios that are selected, in the
// order they were pressed. Pure.
import { filter, flatMap, some } from "../../fn";
import type { ComparedLines, ForecastLine } from "./comparedLines";

/** The selected ids after a press on `id`: a new one goes last, and one that is
 *  already selected goes out. */
export const toggleSelected = (
  selected: readonly string[],
  id: string,
): readonly string[] =>
  some((other: string) => other === id, selected)
    ? filter((other: string) => other !== id, selected)
    : [...selected, id];

/**
 * What the chart shows when `selected` is selected among `lines`, or null with
 * no lines. An id without a line (its forecast did not come out) does not count.
 * With two, the first pressed is the primary.
 */
export const compareSelected = (
  lines: readonly ForecastLine[],
  selected: readonly string[],
): ComparedLines | null => {
  const chosen = flatMap(
    (id: string) => filter((line: ForecastLine) => line.id === id, lines),
    selected,
  );
  const others = filter(
    (line: ForecastLine) => !some((id: string) => id === line.id, selected),
    lines,
  );
  const [first, second, third, ...rest] = chosen;
  if (first === undefined) {
    const [line, ...more] = lines;
    return line === undefined ? null : { kind: "none", lines: [line, ...more] };
  }
  if (second === undefined) return { kind: "one", line: first, others };
  if (third === undefined)
    return { kind: "pair", primary: first, secondary: second, others };
  return { kind: "many", lines: [first, second, third, ...rest], others };
};
