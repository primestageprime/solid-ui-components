// Sample data and pure derivations for the Timeline prototype. Sample only:
// made-up companies, amounts and dates. Money is integer cents.
import { type CashflowCell, dailyCells } from "../../src/index";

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

export interface Item {
  readonly id: string;
  readonly name: string;
  readonly bucket: Bucket;
  readonly rule: string;
  readonly amountCents: number;
  readonly party: string;
  readonly scenarios: readonly ScenarioId[];
  readonly fires: Fires;
}

const BOTH: readonly ScenarioId[] = ["baseline", "hire"];
export const ITEMS: readonly Item[] = [
  { id: "acme", name: "Acme retainer", bucket: "revenue", rule: "On the 15th of every month", amountCents: 2_200_000, party: "Acme Corp", scenarios: BOTH, fires: dayOfMonth(15) },
  { id: "globex", name: "Globex invoices", bucket: "revenue", rule: "Every Monday", amountCents: 310_000, party: "Globex", scenarios: BOTH, fires: everyNDaysFrom("2027-01-04", 7) },
  { id: "initech", name: "Initech project", bucket: "revenue", rule: "On the 28th of every month", amountCents: 950_000, party: "Initech", scenarios: BOTH, fires: dayOfMonth(28) },
  { id: "payroll", name: "Payroll", bucket: "payroll", rule: "Every other Friday", amountCents: -1_850_000, party: "Staff (6)", scenarios: BOTH, fires: everyNDaysFrom("2027-01-08", 14) },
  { id: "hires", name: "New engineers", bucket: "payroll", rule: "Every other Friday from 5 Mar 2027", amountCents: -900_000, party: "Staff (2)", scenarios: ["hire"], fires: (d) => d.getTime() >= Date.parse("2027-03-05T00:00:00Z") && everyNDaysFrom("2027-01-08", 14)(d) },
  { id: "rent", name: "Office rent", bucket: "overhead", rule: "On the 1st of every month", amountCents: -420_000, party: "Landlord LLC", scenarios: BOTH, fires: dayOfMonth(1) },
  { id: "software", name: "Software", bucket: "overhead", rule: "On the 5th of every month", amountCents: -125_000, party: "SaaS vendors", scenarios: BOTH, fires: dayOfMonth(5) },
  { id: "insurance", name: "Insurance", bucket: "overhead", rule: "Quarterly, on the 1st", amountCents: -600_000, party: "Insurer", scenarios: BOTH, fires: quarterlyOn(1) },
];

const START_CENTS = 12_000_000;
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
export const dateLabel = (d: Date): string =>
  d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
