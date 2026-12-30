// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// DateTimeRange — Composite (Depth 2).
// Tags: shows:date, shows:text, does:view, data:range, role:inline
// Owns zero CSS. Composes the `NowrapBody` Text Curried Variant; the
// pure formatter lives in `formatDateTimeRange.ts` so Primitives
// can reuse the rule without composing this Composite.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { NowrapBody } from "../Text";
import {
  formatDateTimeRange,
  type DateTimeRangeMode,
} from "./formatDateTimeRange";

export interface DateTimeRangeProps extends JSX.HTMLAttributes<HTMLElement> {
  /** ISO string. A point in time in "datetime" mode. A calendar day in "date"
   *  mode, which shows the leading YYYY-MM-DD as written. */
  start: string;
  /** ISO string, read as `start` is. If it is missing, the range is ongoing. */
  end?: string | null;
  /** "datetime" (default) shows points in time in local time. "date" shows
   *  calendar days, the same in every time zone. */
  mode?: DateTimeRangeMode;
}

export const DateTimeRange: Component<DateTimeRangeProps> = (props) => {
  const [local, others] = splitProps(props, ["start", "end", "mode"]);

  return (
    <NowrapBody {...others}>
      {formatDateTimeRange(local.start, local.end, local.mode)}
    </NowrapBody>
  );
};
