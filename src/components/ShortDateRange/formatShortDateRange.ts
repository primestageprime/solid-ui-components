// ============================================
// formatShortDateRange / formatSpokenDateRange — pure functions behind
// `ShortDateRange`: the text it shows, and the text a screen reader says.
//
// `start` and `end` are calendar days, both inclusive, carried as the cash
// chart's day cells carry them: a Date at UTC midnight. Every read is in UTC,
// so the text is the same in every time zone. (`formatDateTimeRange`
// takes ISO strings: days as written in "date" mode, points in time in local
// time in "datetime" mode.)
//
// Both functions are total:
//   - an `end` before `start` reads as the same range in calendar order;
//   - an invalid Date reads as "—", SUI's mark for a missing value.
// ============================================

const DAY_MS = 86_400_000;
const NO_RANGE = "—";

const shortMonth = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

const twoDigitYear = new Intl.DateTimeFormat("en-US", {
  year: "2-digit",
  timeZone: "UTC",
});

const fullDay = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const month = (d: Date): string => shortMonth.format(d);
const monthDay = (d: Date): string => `${month(d)} ${d.getUTCDate()}`;
const year = (d: Date): string => String(d.getUTCFullYear());
/** 2027 -> "’27". */
const shortYear = (d: Date): string => `’${twoDigitYear.format(d)}`;

const sameYear = (a: Date, b: Date): boolean =>
  a.getUTCFullYear() === b.getUTCFullYear();
const sameMonth = (a: Date, b: Date): boolean =>
  sameYear(a, b) && a.getUTCMonth() === b.getUTCMonth();
const sameDay = (a: Date, b: Date): boolean =>
  sameMonth(a, b) && a.getUTCDate() === b.getUTCDate();

const isLastOfMonth = (d: Date): boolean =>
  new Date(d.getTime() + DAY_MS).getUTCDate() === 1;

const wholeMonths = (first: Date, last: Date): string => {
  if (sameMonth(first, last)) return `${month(first)} ${year(first)}`;
  if (sameYear(first, last))
    return `${month(first)}–${month(last)} ${year(first)}`;
  return `${month(first)} ${shortYear(first)} – ${month(last)} ${shortYear(last)}`;
};

const exactDays = (first: Date, last: Date): string => {
  if (sameDay(first, last)) return `${monthDay(first)} ${shortYear(first)}`;
  if (sameMonth(first, last))
    return `${monthDay(first)}–${last.getUTCDate()} ${shortYear(first)}`;
  if (sameYear(first, last))
    return `${monthDay(first)} – ${monthDay(last)} ${shortYear(first)}`;
  return `${monthDay(first)} ${shortYear(first)} – ${monthDay(last)} ${shortYear(last)}`;
};

/** Gives `format` the two days in calendar order, or "—" for an invalid Date. */
const inOrder =
  (format: (first: Date, last: Date) => string) =>
  (start: Date, end: Date): string => {
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
      return NO_RANGE;
    return start <= end ? format(start, end) : format(end, start);
  };

/**
 * The shortest text that still names the range exactly.
 *   - Whole months:  "Jan–Dec 2027", "Jan 2027", "Jul ’27 – Jun ’28"
 *   - Exact days:    "Jan 1 – Apr 1 ’27", "Jan 1 ’27 – Dec 30 ’28"
 *   - In one month:  "Jan 1–14 ’27"
 *   - One day:       "Jan 1 ’27"
 */
export const formatShortDateRange = inOrder((first, last) =>
  first.getUTCDate() === 1 && isLastOfMonth(last)
    ? wholeMonths(first, last)
    : exactDays(first, last),
);

/** The en-CA locale writes a day as 2026-12-22. */
const isoDayFormat = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "UTC",
});
/** A day as `YYYY-MM-DD`, in UTC. */
export const isoDay = (d: Date): string => isoDayFormat.format(d);

/** Both days in full, as numbers: "2026-12-22 – 2027-12-21". One day is one
 *  date. Every range of two days has the same length. */
export const formatIsoDateRange = inOrder((first, last) =>
  sameDay(first, last) ? isoDay(first) : `${isoDay(first)} – ${isoDay(last)}`,
);

/**
 * The same range with nothing shortened: "January 1, 2027 to December 31, 2027".
 * Read aloud, "Jul ’27" is the same words as the day "Jul 27".
 */
export const formatSpokenDateRange = inOrder((first, last) =>
  sameDay(first, last)
    ? fullDay.format(first)
    : `${fullDay.format(first)} to ${fullDay.format(last)}`,
);
