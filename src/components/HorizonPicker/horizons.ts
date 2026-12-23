// The parts the horizon pickers share: their types, their words and lengths, the
// step between days and an option's string id, and the last day of a horizon.
import { find, map } from "../../fn";
import { formatIsoDateRange } from "../ShortDateRange/formatShortDateRange";

/** One horizon: its length in days and its button text. */
export interface HorizonOption<D extends number = number> {
  readonly days: D;
  readonly label: string;
}

/** What a variant locks: the words and the lengths on offer. */
export interface HorizonPickerOverrides<D extends number = number> {
  /** The accessible name. `HorizonPicker` also shows it before the buttons. */
  readonly label: string;
  /** The horizons, shortest first. */
  readonly options: readonly HorizonOption<D>[];
}

/** The lengths `HorizonPicker` offers, in days. */
export type HorizonDays = 91 | 182 | 365 | 730;

/** The word and the lengths of both SUI pickers. */
export const HORIZONS: HorizonPickerOverrides<HorizonDays> = {
  label: "Horizon",
  options: [
    { days: 91, label: "3m" },
    { days: 182, label: "6m" },
    { days: 365, label: "1y" },
    { days: 730, label: "2y" },
  ],
};

/** A horizon's id, for a control whose values are strings. */
export const horizonId = (days: number): string => String(days);

/** Each horizon as an id and its text: "1y". With `start`, the text also names
 *  the dates it covers: "1y · 2027-01-01 – 2027-12-31". */
export const horizonChoices = <D extends number>(
  options: readonly HorizonOption<D>[],
  start?: Date,
): { id: string; label: string }[] =>
  map(
    (o: HorizonOption<D>) => ({
      id: horizonId(o.days),
      label: start
        ? `${o.label} · ${formatIsoDateRange(start, horizonLastDay(start, o.days))}`
        : o.label,
    }),
    [...options],
  );

/** The days of the horizon with this id, if it is on offer. */
export const horizonDays = <D extends number>(
  options: readonly HorizonOption<D>[],
  id: string,
): D | undefined => find((o: HorizonOption<D>) => horizonId(o.days) === id, [...options])?.days;

const DAY_MS = 86_400_000;

/** The last day a horizon covers, inclusive: 365 days from 2027-01-01 end on
 *  2027-12-31. An invalid `start` gives an invalid Date, and does not throw. */
export const horizonLastDay = (start: Date, days: number): Date =>
  new Date(start.getTime() + (days - 1) * DAY_MS);
