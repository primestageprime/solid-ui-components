import { createWeekCalendar } from "./WeekCalendar";

// Half an hour is a 48px row.
const halfHours = { halfHourRows: true, pxPerHour: 96 };

export const HalfHourWeekCalendar = createWeekCalendar(halfHours);

export const ShadedDaysWeekCalendar = createWeekCalendar({
  shadeAlternateDays: true,
});

export const PinnedHeaderWeekCalendar = createWeekCalendar({
  pinnedHeader: true,
});

/** A day of real clock times: 24h, half-hour rows, shaded days, pinned
 *  header. Put it in a scroller. */
export const DayClockWeekCalendar = createWeekCalendar({
  ...halfHours,
  clock: "24h",
  shadeAlternateDays: true,
  pinnedHeader: true,
});
