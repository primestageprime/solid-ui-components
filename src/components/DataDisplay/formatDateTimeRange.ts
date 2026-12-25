// ============================================
// formatDateTimeRange — the pure function behind `DateTimeRange`, the
// Composite that renders the string in `NowrapBody`. It is exported so
// that an Atomic Primitive can use the same rule: Primitives cannot
// import library components.
//
// The mode sets what `start` and `end` mean:
//   - "datetime": points in time. The text shows them in local time.
//   - "date": calendar days. The text shows each day as written, the
//     leading YYYY-MM-DD of the ISO string. No Date parsing and no time
//     zone apply, so "2027-01-01", "2027-01-01T00:00:00Z" and
//     "2027-01-01T00:00:00" all read 2027-01-01 everywhere. A point in
//     time also shows its written day, not its local day. If a value has
//     no leading ISO day, the whole range reads "—", SUI's mark for a
//     missing value.
// In both modes, a missing `end` reads "ongoing".
// ============================================

/** "datetime": points in time, shown in local time. "date": calendar days,
 *  shown as written, with no time zone. */
export type DateTimeRangeMode = "date" | "datetime";

const NO_RANGE = "—";

/** The leading YYYY-MM-DD as written, or undefined if there is none. */
const writtenDay = (iso: string): string | undefined =>
  /^\d{4}-\d{2}-\d{2}(?!\d)/.exec(iso)?.[0];

const formatDayRange = (start: string, end?: string | null): string => {
  const first = writtenDay(start);
  const last = end ? writtenDay(end) : "ongoing";
  return first && last ? `${first} — ${last}` : NO_RANGE;
};

const fmtDate = (iso: string): string => {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const fmtTime = (iso: string): string => {
  const d = new Date(iso);
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${min}`;
};

export function formatDateTimeRange(
  start: string,
  end?: string | null,
  mode: DateTimeRangeMode = "datetime",
): string {
  if (mode === "date") return formatDayRange(start, end);

  const startDate = fmtDate(start);
  const startTime = fmtTime(start);
  if (!end) return `${startDate} ${startTime} — ongoing`;

  const endDate = fmtDate(end);
  const endTime = fmtTime(end);

  if (startDate === endDate) {
    return `${startDate} ${startTime} — ${endTime}`;
  }
  return `${startDate} ${startTime} — ${endDate} ${endTime}`;
}
