// levels — the flat lines that cash is read against. Pure. The chart draws a
// level from the same record that the hover card names it from.
import { filter, map } from "../../fn";
import type { CashflowBalanceSeries } from "../CashflowScrubChart";

/** Each level the card can draw, in whole cents. */
export interface CashLevels {
  /** A level to reach. */
  readonly goalCents?: number;
  /** The cash at the start. */
  readonly startingBalanceCents?: number;
  /** A level that cash must not cross. */
  readonly floorCents?: number;
}

/** One level on the chart. Its tone says which level it is. */
export interface CashLevel {
  readonly tone: "goal" | "opening" | "floor";
  readonly name: string;
  readonly cents: number;
}

/** The levels that were given, in the order the hover card lists them. */
export const levelsOf = (given: CashLevels): readonly CashLevel[] => {
  const all: readonly (Omit<CashLevel, "cents"> & { cents?: number })[] = [
    { tone: "goal", name: "Cash goal", cents: given.goalCents },
    {
      tone: "opening",
      name: "Starting balance",
      cents: given.startingBalanceCents,
    },
    { tone: "floor", name: "Cash floor", cents: given.floorCents },
  ];
  return filter(
    (level): level is CashLevel => level.cents !== undefined,
    all,
  );
};

export const levelSeries = (
  levels: readonly CashLevel[],
): CashflowBalanceSeries[] =>
  map(
    (level: CashLevel) => ({
      id: `level:${level.tone}`,
      tone: level.tone,
      label: level.name,
      labelPlacement: "right",
      balanceCents: () => level.cents,
    }),
    levels,
  );
