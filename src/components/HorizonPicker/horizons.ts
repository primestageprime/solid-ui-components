// The parts HorizonPicker and DropdownHorizonPicker share: their types, their
// words and lengths, and the step between days and an option's string id.
import { find, map } from "../../fn";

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

/** Each horizon as an id and its text. */
export const horizonChoices = <D extends number>(
  options: readonly HorizonOption<D>[],
): { id: string; label: string }[] =>
  map((o: HorizonOption<D>) => ({ id: horizonId(o.days), label: o.label }), [...options]);

/** The days of the horizon with this id, if it is on offer. */
export const horizonDays = <D extends number>(
  options: readonly HorizonOption<D>[],
  id: string,
): D | undefined => find((o: HorizonOption<D>) => horizonId(o.days) === id, [...options])?.days;
