// Sample data and pure derivations for the Timeline prototype. Sample only:
// made-up companies, amounts and dates. Money is integer cents.
import { type CashflowCell, dailyCells } from "../../src/index";
import type { ItemKind } from "./page";

export type ScenarioId = "baseline" | "hire";
export interface Scenario { readonly id: ScenarioId; readonly label: string; readonly color: string }
export const SCENARIOS: readonly Scenario[] = [
  { id: "baseline", label: "Baseline", color: "var(--sui-series-1)" },
  { id: "hire", label: "Hire two engineers", color: "var(--sui-series-2)" },
];

export type Bucket = "revenue" | "payroll" | "overhead";
export const BUCKETS: readonly { key: Bucket; label: string }[] = [
  { key: "revenue", label: "Revenue" },
  { key: "payroll", label: "Payroll" },
  { key: "overhead", label: "Overhead" },
];

/** When an item fires: a pure predicate over a UTC date. */
type Fires = (d: Date) => boolean;
const dayOfMonth = (n: number): Fires => (d) => d.getUTCDate() === n;
const DAY_MS = 86_400_000;
const everyNDaysFrom = (iso: string, n: number): Fires => {
  const t0 = Date.parse(`${iso}T00:00:00Z`);
  return (d) => d.getTime() >= t0 && Math.round((d.getTime() - t0) / DAY_MS) % n === 0;
};
const quarterlyOn = (n: number): Fires => (d) => d.getUTCDate() === n && d.getUTCMonth() % 3 === 0;

/** A day fact a rule can read; the day panel shows each one. */
export type FactKey = "date" | "month" | "dayOfMonth" | "dayOfWeek" | "weekParity";
/** One clause of an item's rule, with the day facts it reads. */
export interface Clause { readonly text: string; readonly reads: readonly FactKey[] }

export interface Item {
  readonly id: string;
  readonly name: string;
  readonly bucket: Bucket;
  readonly rule: string;
  /** The rule cut into clauses, for the two-way hover with the day facts. */
  readonly clauses: readonly Clause[];
  readonly amountCents: number;
  readonly party: string;
  readonly scenarios: readonly ScenarioId[];
  readonly fires: Fires;
  /** Line or open item, and the entry that made a line (page.ts ItemKind). */
  readonly kind?: ItemKind;
  /** The builder tab that sets it; null: Configure; absent for an open item. */
  readonly tab?: string | null;
}

const BOTH: readonly ScenarioId[] = ["baseline", "hire"];
export const ITEMS: readonly Item[] = [
  { id: "acme", name: "Acme retainer", bucket: "revenue", rule: "On the 15th of every month", clauses: [{ text: "on the 15th", reads: ["dayOfMonth"] }, { text: "of every month", reads: [] }], amountCents: 2_200_000, party: "Acme Corp", scenarios: BOTH, fires: dayOfMonth(15) },
  { id: "globex", name: "Globex invoices", bucket: "revenue", rule: "Every Monday", clauses: [{ text: "every Monday", reads: ["dayOfWeek"] }], amountCents: 310_000, party: "Globex", scenarios: BOTH, fires: everyNDaysFrom("2027-01-04", 7) },
  { id: "initech", name: "Initech project", bucket: "revenue", rule: "On the 28th of every month", clauses: [{ text: "on the 28th", reads: ["dayOfMonth"] }, { text: "of every month", reads: [] }], amountCents: 950_000, party: "Initech", scenarios: BOTH, fires: dayOfMonth(28) },
  { id: "payroll", name: "Payroll", bucket: "payroll", rule: "Every other Friday", clauses: [{ text: "every other", reads: ["weekParity"] }, { text: "Friday", reads: ["dayOfWeek"] }], amountCents: -1_850_000, party: "Staff (6)", scenarios: BOTH, fires: everyNDaysFrom("2027-01-08", 14) },
  { id: "hires", name: "New engineers", bucket: "payroll", rule: "Every other Friday from 2027-03-05", clauses: [{ text: "every other", reads: ["weekParity"] }, { text: "Friday", reads: ["dayOfWeek"] }, { text: "from 2027-03-05", reads: ["date"] }], amountCents: -900_000, party: "Staff (2)", scenarios: ["hire"], fires: (d) => d.getTime() >= Date.parse("2027-03-05T00:00:00Z") && everyNDaysFrom("2027-01-08", 14)(d), kind: { kind: "line", from: { kind: "builder option", builder: "Payroll", label: "Hire 2 engineers from Mar 5" } }, tab: "payroll" },
  { id: "rent", name: "Office rent", bucket: "overhead", rule: "On the 1st of every month", clauses: [{ text: "on the 1st", reads: ["dayOfMonth"] }, { text: "of every month", reads: [] }], amountCents: -420_000, party: "Landlord LLC", scenarios: BOTH, fires: dayOfMonth(1) },
  { id: "software", name: "Software", bucket: "overhead", rule: "On the 5th of every month", clauses: [{ text: "on the 5th", reads: ["dayOfMonth"] }, { text: "of every month", reads: [] }], amountCents: -125_000, party: "SaaS vendors", scenarios: BOTH, fires: dayOfMonth(5) },
  { id: "inv1042", name: "Initech invoice 1042", bucket: "revenue", rule: "Open receivable, due 2027-01-20", clauses: [], amountCents: 480_000, party: "Initech", scenarios: BOTH, fires: (d) => d.getTime() === Date.parse("2027-01-20T00:00:00Z"), kind: { kind: "open item" } },
  { id: "insurance", name: "Insurance", bucket: "overhead", rule: "Quarterly, on the 1st", clauses: [{ text: "quarterly", reads: ["date"] }, { text: "on the 1st", reads: ["dayOfMonth"] }], amountCents: -600_000, party: "Insurer", scenarios: BOTH, fires: quarterlyOn(1) },
];

export const START_CENTS = 12_000_000;
const DAYS = dailyCells(new Date("2027-01-01T00:00:00Z"), new Date("2027-06-30T00:00:00Z"));

export const itemsIn = (s: ScenarioId): readonly Item[] => ITEMS.filter((i) => i.scenarios.includes(s));
export const firesOn = (i: Item, index: number): boolean => i.fires(DAYS[index]!.start);

/** The day cells of one scenario: each day's net flow and running balance. */
export const cellsOf = (s: ScenarioId): CashflowCell[] => {
  const items = itemsIn(s);
  return DAYS.reduce<CashflowCell[]>((acc, day, i) => {
    const flow = items.filter((it) => it.fires(day.start)).reduce((t, it) => t + it.amountCents, 0);
    const prev = acc[i - 1]?.balanceCents ?? START_CENTS;
    return [...acc, { ...day, cashflowCents: flow, balanceCents: prev + flow }];
  }, []);
};
export const CELLS: Record<ScenarioId, CashflowCell[]> = { baseline: cellsOf("baseline"), hire: cellsOf("hire") };

export const fireIndices = (i: Item): number[] =>
  DAYS.flatMap((d, k) => (i.fires(d.start) ? [k] : []));

export const firstFiringIndex = (s: ScenarioId): number =>
  Math.max(0, CELLS[s].findIndex((c) => c.cashflowCents !== 0));

export const money = (cents: number): string =>
  `${cents < 0 ? "−" : "+"}$${Math.abs(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
export const balance = (cents: number): string =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

/** ISO week parity, as the app's day panel shows it. */
export const weekParity = (d: Date): "Odd week" | "Even week" => {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const week = Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / DAY_MS + 1) / 7);
  return week % 2 === 1 ? "Odd week" : "Even week";
};
/** The forecast's range on a day (sample: it widens by 0.1% of the balance a day). */
export const rangeOf = (balanceCents: number, index: number): { readonly lo: number; readonly hi: number } => {
  const spread = Math.round(Math.abs(balanceCents) * 0.001 * index);
  return { lo: balanceCents - spread, hi: balanceCents + spread };
};

/** A day's index from its YYYY-MM-DD, or null when it is not one of the days. */
export const dayIndexOf = (iso: string | null): number | null => {
  const i = iso ? DAYS.findIndex((d) => d.start.toISOString().slice(0, 10) === iso) : -1;
  return i < 0 ? null : i;
};
export const dayIso = (index: number): string => DAYS[index]!.start.toISOString().slice(0, 10);
