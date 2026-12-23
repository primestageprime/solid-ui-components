// A day as text, always YYYY-MM-DD in UTC (the company's `dates` rule). Only
// `dayText` makes a `DayText`, so a part typed to take one can't be handed a
// date a page formatted itself. It reuses SUI's own pattern and formatter.
import { DATE_PATTERN, formatDateValue } from "../../src/components/Table/dateCells";

declare const day: unique symbol;
export type DayText = string & { readonly [day]: true };

export const dayText = (d: Date): DayText => {
  const text = formatDateValue(d, DATE_PATTERN, "UTC");
  if (text === null) throw new Error("dayText: not a valid date");
  return text as DayText;
};

import { checkedBy } from "./constraints/needs";
/** The `dates` evidence for a part the page itself composes: datesCheck.mjs
 *  scans page code, so it says nothing about a SUI part's own insides. */
export const DATES_CHECKED = checkedBy("datesCheck.mjs (no page formats a full date itself) and DayText (only dayText makes one)");
