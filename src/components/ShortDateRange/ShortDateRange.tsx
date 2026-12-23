// ============================================
// ShortDateRange — Composite (Depth 2)
// Tags: shows:date, shows:text, does:view, data:range, role:inline
// IsoDateRange, in this file too, writes the same range as two full dates.
// Zero CSS. Composes NowrapBody and two bare Text spans: the short text, which
// is what a reader sees, and the full dates, which is what a screen reader says.
// The text rules live in formatShortDateRange.ts.
// ============================================
import type { Component } from "solid-js";
import { createText, NowrapBody } from "../Text";
import {
  formatIsoDateRange,
  formatShortDateRange,
  formatSpokenDateRange,
} from "./formatShortDateRange";

export interface ShortDateRangeProps {
  /** The first day: a Date at UTC midnight, as `dailyCells` gives it. */
  start: Date;
  /** The last day, INCLUSIVE: 2027-12-31 for the year 2027, not 2028-01-01. */
  end: Date;
}

const ShownText = createText({ as: "span" });
const ScreenReaderText = createText({ as: "span", class: "sui-sr-only" });

const createDateRangeText =
  (format: (start: Date, end: Date) => string): Component<ShortDateRangeProps> =>
  (props) => (
    <NowrapBody>
      <ShownText aria-hidden="true">{format(props.start, props.end)}</ShownText>
      <ScreenReaderText>
        {formatSpokenDateRange(props.start, props.end)}
      </ScreenReaderText>
    </NowrapBody>
  );

/** ShortDateRange — a range of calendar days on one short line:
 *  "Jan–Dec 2027", "Jan 1 – Apr 1 ’27". The slot places it. */
export const ShortDateRange = createDateRangeText(formatShortDateRange);

/** IsoDateRange — the same range as two full dates:
 *  "2026-12-22 – 2027-12-21". */
export const IsoDateRange = createDateRangeText(formatIsoDateRange);
