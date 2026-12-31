// ============================================
// GhostLineChart time model — pure data, no Solid, no DOM.
//
// Times are epoch milliseconds read in LOCAL time: the HUD is a wall clock
// ("7 AM to 12 PM", "Wed"), so a tick is a local whole hour or a local
// midnight, never a UTC one. The laws these satisfy are in timeTicks.test.ts.
// ============================================

/** One sample: a time and a percent value (0..100 for credits left). */
export interface GhostPoint {
  time: number;
  value: number;
}

/** Closed time interval `[start, end]` in epoch ms. */
export type TimeDomain = readonly [number, number];

/** Which whole units get a labelled tick. `auto` resolves by span. */
export type TickStrategy = "hourly" | "daily" | "auto";
export type ResolvedTickStrategy = Exclude<TickStrategy, "auto">;

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
/** `auto` stays hourly up to a day and a half; past that an hourly axis is
 *  a wall of labels and the day is the unit a reader thinks in. */
const AUTO_HOURLY_MAX_MS = 36 * HOUR_MS;

/** Default receipt spacing: the HUD poller writes one every ten minutes. */
export const DEFAULT_CADENCE_MS = 10 * MINUTE_MS;

export const inDomain = (t: number, domain: TimeDomain): boolean =>
  t >= domain[0] && t <= domain[1];

export const resolveTickStrategy = (
  strategy: TickStrategy,
  domain: TimeDomain,
): ResolvedTickStrategy => {
  if (strategy !== "auto") return strategy;
  return domain[1] - domain[0] <= AUTO_HOURLY_MAX_MS ? "hourly" : "daily";
};

/** First local whole hour at or after `t`. */
const ceilHour = (t: number): number => {
  const d = new Date(t);
  if (d.getMinutes() === 0 && d.getSeconds() === 0 && d.getMilliseconds() === 0)
    return t;
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return d.getTime();
};

/** First local midnight at or after `t`. */
const ceilDay = (t: number): number => {
  const d = new Date(t);
  const atMidnight =
    d.getHours() === 0 &&
    d.getMinutes() === 0 &&
    d.getSeconds() === 0 &&
    d.getMilliseconds() === 0;
  if (atMidnight) return t;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return d.getTime();
};

export interface TickOptions {
  /** Shift every tick by this much after the unit boundary, so a daily tick
   *  can sit at noon and label the middle of its day. Default 0. */
  offsetMs?: number;
}

/**
 * Local whole-unit ticks inside `domain`, ascending, both ends inclusive.
 * Walks the calendar (not a fixed step) so a DST day still ticks at its
 * local midnight and its local hours.
 */
export const tickTimes = (
  domain: TimeDomain,
  strategy: ResolvedTickStrategy,
  options: TickOptions = {},
): number[] => {
  const [start, end] = domain;
  if (!(start <= end)) return [];
  const offset = options.offsetMs ?? 0;
  const out: number[] = [];
  // Start one unit early so an offset tick whose boundary precedes `start`
  // is still found when the shifted time lands inside the domain.
  const cursor = new Date(
    strategy === "hourly" ? ceilHour(start) : ceilDay(start),
  );
  if (strategy === "hourly") cursor.setHours(cursor.getHours() - 1);
  else cursor.setDate(cursor.getDate() - 1);
  for (let guard = 0; guard < 100_000; guard++) {
    const t = cursor.getTime() + offset;
    if (t > end) break;
    if (t >= start) out.push(t);
    if (strategy === "hourly") cursor.setHours(cursor.getHours() + 1);
    else cursor.setDate(cursor.getDate() + 1);
  }
  return out;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** `"7 AM"`, `"12 PM"` for hourly; `"Wed"` for daily. */
export const formatTick = (t: number, strategy: ResolvedTickStrategy): string => {
  const d = new Date(t);
  if (strategy === "daily") return WEEKDAYS[d.getDay()];
  const h = d.getHours();
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve} ${h < 12 ? "AM" : "PM"}`;
};

/** `"7:10 AM"` for a tooltip's time line. */
export const formatClock = (t: number): string => {
  const d = new Date(t);
  const h = d.getHours();
  const twelve = h % 12 === 0 ? 12 : h % 12;
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${twelve}:${mm} ${h < 12 ? "AM" : "PM"}`;
};

/** `"Wed 7:10 AM"`: the tooltip time when the domain spans more than a day. */
export const formatDayClock = (t: number): string =>
  `${WEEKDAYS[new Date(t).getDay()]} ${formatClock(t)}`;

/** Nearest point on the cadence grid anchored at `origin`. Idempotent. */
export const snapTime = (t: number, cadenceMs: number, origin: number): number =>
  origin + Math.round((t - origin) / cadenceMs) * cadenceMs;

/**
 * Move `t` by `steps` receipts along the cadence grid anchored at the
 * domain start, clamped to the domain. An off-grid `t` is snapped first so
 * a step from a hovered pixel lands on a receipt, not between two.
 */
export const stepTime = (
  t: number,
  steps: number,
  cadenceMs: number,
  domain: TimeDomain,
): number => {
  const [start, end] = domain;
  const moved = snapTime(t, cadenceMs, start) + steps * cadenceMs;
  return Math.max(start, Math.min(end, moved));
};

/** The point whose time is closest to `t`; `null` for no points. */
export const nearestPoint = <P extends { time: number }>(
  points: readonly P[],
  t: number,
): P | null => {
  let best: P | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const p of points) {
    const dist = Math.abs(p.time - t);
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  return best;
};
