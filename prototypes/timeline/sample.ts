// The sample side of the page: fills `TimelinePage` (page.ts) from the
// prototype's store and sample data, in one of the named hard states (skill
// step 6). The views read only `page()`; the app fills the same type from its
// engine. Sample only: made-up names, amounts and dates.
import { createMemo, createRoot } from "solid-js";
import { type HorizonDays } from "../../src/index";
import { createHeld } from "../page-kit/held";
import { dayText } from "../page-kit/dayText";
import {
  BUCKETS,
  CELLS,
  START_CENTS,
  ITEMS,
  type Item,
  SCENARIOS,
  type ScenarioId,
  balance,
  dayIndexOf,
  dayIso,
  fireIndices,
  rangeOf,
  weekParity,
} from "./model";
import type { DayCell, DayFact, IsoDay, ItemDetail, ItemRow, Read, TimelinePage, TimelineReads, WhereSet } from "./page";
import { act, timeline, type TimelineState } from "./timelineStore";

/** The named hard states. Each is a sample model, so the same states feed the
 *  page's tests and the comparison with the app. */
export const STATES = ["sample", "nothing yet", "loading", "failed", "rule refused", "long names", "largest customer"] as const;
export type StateName = (typeof STATES)[number];

const [stateHeld, setStateHeld] = createHeld<StateName>("state", "sample");
export const stateName = stateHeld;
export const setState = (s: StateName): void => setStateHeld(() => s);

const [horizonHeld, setHorizonHeld] = createHeld<HorizonDays>("horizon", 365);
export const horizon = horizonHeld;
export const setHorizon = (d: HorizonDays): void => setHorizonHeld(() => d);

const ready = <T>(value: T): Read<T> => ({ kind: "ready", value });
const pending: Read<never> = { kind: "pending" };
const iso = (s: string): IsoDay => s as IsoDay;

/** Made-up volume: as many lines as a large customer might have (a guess, not
 *  a real figure; the repo is public). */
const LARGE_COUNT = 1_500;
const largeItems: readonly Item[] = Array.from({ length: LARGE_COUNT }, (_, k) => {
  const day = (k % 28) + 1;
  const base = ITEMS[k % ITEMS.length]!;
  return {
    ...base,
    id: `bulk-${k}`,
    name: `${base.name} ${k + 1}`,
    rule: `On the ${day} of every month`,
    clauses: [{ text: `on day ${day}`, reads: ["dayOfMonth"] }, { text: "of every month", reads: [] }],
    amountCents: Math.round(base.amountCents / 50),
    fires: (d: Date) => d.getUTCDate() === day,
  };
});

const LONG = "Quarterly retainer for the extended managed services agreement, phase two, including after-hours support";
const longItems: readonly Item[] = ITEMS.map((i) => ({ ...i, name: `${i.name}: ${LONG}`, party: `${i.party} Holdings International Limited Partnership` }));

const itemsFor = (state: StateName): readonly Item[] =>
  state === "largest customer" ? [...ITEMS, ...largeItems] : state === "long names" ? longItems : state === "nothing yet" ? [] : ITEMS;

/** The sample's stand-in for the engine's verdict on one clause (the app
 *  reads it from the engine). Made-up rules only. */
const PAYROLL_START = Date.parse("2027-01-08T00:00:00Z");
const metOn = (text: string, d: Date): boolean | null => {
  const t = text.toLowerCase();
  const nth = /on (?:the |day )?(\d+)/.exec(t);
  if (nth) return d.getUTCDate() === Number(nth[1]);
  if (t.includes("every other")) return Math.round((d.getTime() - PAYROLL_START) / 86_400_000 / 7) % 2 === 0;
  const from = /from (\d{4}-\d{2}-\d{2})/.exec(t);
  if (from) return d.getTime() >= Date.parse(`${from[1]}T00:00:00Z`);
  if (t.includes("quarterly")) return d.getUTCMonth() % 3 === 0;
  const day = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].findIndex((w) => t.includes(w));
  if (day >= 0) return d.getUTCDay() === day;
  return t.includes("every month") ? true : null;
};

const whereSetOf = (i: Item, scenarioId: string): WhereSet | null =>
  i.kind?.kind === "open item"
    ? null
    : { screen: i.tab ? "builder" : "configure", tab: i.tab ?? null, itemId: i.id, scenarioId };

const kindOf = (i: Item): ItemRow["kind"] => i.kind ?? { kind: "line", from: { kind: "plain line" } };

const readsOf = (t: TimelineState, state: StateName): TimelineReads => {
  const forecast = state === "loading" ? "pending" : state === "failed" ? "refused" : "known";
  const scenarios = SCENARIOS.map((s) => ({ id: s.id, name: s.label, color: s.color, shape: "circle", pinned: false, forecast } as const));
  const base = { scenarios, scenarioId: t.scenario, horizonStart: iso("2027-01-01"), horizonDays: horizon(), buckets: BUCKETS, showAll: t.showAll, query: t.query };
  if (state === "loading") return { ...base, cells: pending, day: pending, items: pending, selected: null };
  if (state === "failed") {
    const failed = { kind: "failed", reason: "The forecast could not run: a line refers to an account that no longer exists." } as const;
    return { ...base, cells: failed, day: failed, items: failed, selected: null };
  }
  const all = itemsFor(state).filter((i) => i.scenarios.includes(t.scenario));
  const empty = state === "nothing yet";
  const raw = CELLS[t.scenario];
  // Balances follow the state's own items, so each state's money adds up.
  const cells: readonly DayCell[] = raw.reduce<DayCell[]>((acc, c, k) => {
    const flow = all.filter((i) => i.fires(c.start)).reduce((s, i) => s + i.amountCents, 0);
    const balanceCents = empty ? 0 : (acc[k - 1]?.balanceCents ?? START_CENTS) + flow;
    const r = rangeOf(balanceCents, k);
    return [...acc, { day: iso(dayIso(k)), balanceCents, netCents: flow, range: empty ? null : { loCents: r.lo, hiCents: r.hi } }];
  }, []);
  const cell = cells[t.day]!;
  const d = raw[t.day]!.start;
  const fired = all.filter((i) => i.fires(d));
  const inCents = fired.filter((i) => i.amountCents > 0).reduce((s, i) => s + i.amountCents, 0);
  const outCents = fired.filter((i) => i.amountCents < 0).reduce((s, i) => s + i.amountCents, 0);
  // The same facts, labels and order as the app's day panel (timelineModel.ts dayFacts).
  const facts: readonly DayFact[] = [
    { key: "date", label: "Date", value: dayText(d) },
    { key: "month", label: "Month", value: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }) },
    { key: "dayOfMonth", label: "Day of month", value: String(d.getUTCDate()) },
    { key: "dayOfWeek", label: "Day of week", value: d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }) },
    { key: "weekParity", label: "Week parity", value: weekParity(d) === "Odd week" ? "A" : "B" },
    { key: "firedCount", label: "Rules fired", value: String(fired.length) },
    ...(inCents !== 0 ? [{ key: "in" as const, label: "In", value: balance(inCents) }] : []),
    ...(outCents !== 0 ? [{ key: "out" as const, label: "Out", value: balance(-outCents) }] : []),
    { key: "balance", label: "Balance", value: balance(cell.balanceCents) },
    ...(cell.range ? [{ key: "range" as const, label: "Range", value: `${balance(cell.range.loCents)} – ${balance(cell.range.hiCents)}` }] : []),
  ];

  const rows: readonly ItemRow[] = all.map((i) => ({
    id: i.id,
    name: i.name,
    kind: kindOf(i),
    bucket: i.bucket,
    netCents: i.fires(d) ? i.amountCents : 0,
    firesToday: i.fires(d),
    scenarioIds: i.scenarios,
  }));
  const chosen = all.find((i) => i.id === t.selected) ?? null;
  const detail = (i: Item): ItemDetail => ({
    id: i.id,
    name: i.name,
    kind: kindOf(i),
    amountCents: i.amountCents,
    party: i.party,
    rule:
      i.kind?.kind === "open item"
        ? { kind: "none", why: "An open receivable or payable from your books; no rule sets it." }
        : state === "rule refused"
          ? { kind: "failed", reason: "The engine could not split this line's schedule into parts." }
          : ready({ fires: i.fires(d), clauses: i.clauses.map((c) => ({ ...c, met: metOn(c.text, d) })) }),
    otherDays: fireIndices(i).map((k) => ({ day: iso(dayIso(k)), amountCents: i.amountCents })),
    scenarioIds: i.scenarios,
    whereSet: whereSetOf(i, t.scenario),
  });
  return {
    ...base,
    cells: ready(cells),
    day: ready({ day: cell.day, inCents, outCents, netCents: cell.netCents, balanceCents: cell.balanceCents, range: cell.range, facts }),
    items: ready(rows),
    selected: chosen ? ready(detail(chosen)) : null,
  };
};

const sends: TimelinePage["sends"] = {
  pickScenario: (id) => act.pickScenario(id as ScenarioId),
  setHorizon: (d) => setHorizon(d as HorizonDays),
  focusDay: (day) => {
    const k = dayIndexOf(day);
    if (k !== null) act.focusDay(k);
  },
  selectItem: (id) => act.selectItem(id),
  setShowAll: (on) => {
    if (on !== timeline().showAll) act.toggleShowAll();
  },
  setQuery: (q) => act.setQuery(q),
  // The prototype has no other screens; the arrow logs where it would go.
  openWhereSet: (to) => console.info("open where set", to),
};

/** The page's one model. */
export const page = createRoot(() => createMemo<TimelinePage>(() => ({ reads: readsOf(timeline(), stateName()), sends })));

