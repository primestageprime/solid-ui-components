// The filter and sort RULES of the ChoiceStacks showcase, and its sample data.
// They are here to show how a page uses the part. SUI holds no such rule.
import type { FilterKind } from "../../src/components/FilterBox";

export interface Option {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  /** The first day, as "2027-03-01". */
  readonly day: string;
  readonly thousands: number;
}
export interface OptionGroup {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly options: readonly Option[];
}

const option = (id: string, name: string, owner: string, day: string, thousands: number): Option => ({ id, name, owner, day, thousands });

export const GROUPS: readonly OptionGroup[] = [
  {
    id: "acme",
    name: "Acme",
    note: "Set the price",
    options: [
      option("acme-3", "Price up 3%", "Sales", "2027-02-01", 3),
      option("acme-5", "Price up 5%", "Sales", "2027-03-01", 5),
      option("acme-7", "Price up 7%", "Sales", "2027-03-01", 7),
      option("acme-9", "Price up 9%", "Sales", "2027-04-01", 9),
      option("acme-late", "Price up 9%, from July", "Sales", "2027-07-01", 9),
      option("acme-hold", "Hold the price", "Sales", "2027-01-01", 0),
      option("acme-year", "Pay for a year at once", "Finance", "2027-05-01", 12),
    ],
  },
  {
    id: "truck",
    name: "Truck",
    note: "Rent or buy a truck",
    options: [option("truck-rent", "Rent a truck", "Operations", "2027-03-15", -2)],
  },
  {
    id: "drivers",
    name: "Drivers",
    note: "Hire drivers",
    options: [
      option("driver-1", "Hire one driver", "Payroll", "2027-02-15", -5),
      option("driver-2", "Hire two drivers", "Payroll", "2027-02-15", -10),
      option("driver-summer", "Hire a driver for the summer", "Payroll", "2027-06-01", -4),
      option("driver-part", "Hire a part-time driver", "Payroll", "2027-04-01", -3),
    ],
  },
  {
    id: "cook",
    name: "Cook",
    note: "Hire a cook",
    options: [option("cook-1", "Hire a cook", "Payroll", "2027-04-01", -5), option("cook-2", "Hire a cook and a helper", "Payroll", "2027-04-15", -8)],
  },
  {
    id: "depot",
    name: "Depot",
    note: "Move the depot",
    options: [option("depot-move", "Move to the north depot", "Operations", "2027-08-01", 6)],
  },
  {
    id: "loan",
    name: "Loan",
    note: "Change the loan",
    options: [
      option("loan-3", "Pay it back in 3 years", "Finance", "2027-01-15", -6),
      option("loan-5", "Pay it back in 5 years", "Finance", "2027-01-15", -4),
      option("loan-pause", "Pause it for the winter", "Finance", "2027-11-01", 4),
    ],
  },
];

export interface Plan {
  readonly id: string;
  readonly name: string;
  readonly color: string;
  readonly options: readonly string[];
}
export const PLANS: readonly Plan[] = [
  { id: "busy", name: "Busy summer", color: "var(--sui-series-1)", options: ["driver-summer", "acme-5"] },
  { id: "quiet", name: "Quiet winter", color: "var(--sui-series-2)", options: ["loan-pause"] },
  { id: "grow", name: "Grow", color: "var(--sui-series-3)", options: ["driver-2", "truck-rent", "acme-9", "cook-1"] },
];

export const SORTS = [
  { id: "day", label: "Start day" },
  { id: "name", label: "Name" },
  { id: "effect", label: "Biggest effect" },
] as const;
export type SortId = (typeof SORTS)[number]["id"];

export interface Ask {
  readonly words: string;
  readonly owner: readonly string[];
  readonly plan: readonly string[];
}
export const NOTHING_ASKED: Ask = { words: "", owner: [], plan: [] };

export const kindsOf = (ask: Ask, plans: readonly Plan[]): readonly FilterKind[] => [
  {
    id: "owner",
    label: "Owner",
    several: (n) => `${n} owners`,
    choices: ["Finance", "Operations", "Payroll", "Sales"].map((name) => ({ value: name, label: name, tag: name })),
    picked: ask.owner,
  },
  {
    id: "plan",
    label: "In a plan",
    several: (n) => `In ${n} plans`,
    choices: plans.map((plan) => ({ value: plan.id, label: plan.name, tag: `In ${plan.name}` })),
    picked: ask.plan,
  },
];

const anyOf = (picked: readonly string[], has: (id: string) => boolean) => picked.length === 0 || picked.some(has);
const wordsOf = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);

const fits = (ask: Ask, plans: readonly Plan[], group: OptionGroup) => (o: Option) => {
  const there = wordsOf(`${group.name} ${o.name}`);
  return (
    wordsOf(ask.words).every((word) => there.some((t) => t.startsWith(word))) &&
    anyOf(ask.owner, (owner) => owner === o.owner) &&
    anyOf(ask.plan, (id) => plans.some((plan) => plan.id === id && plan.options.includes(o.id)))
  );
};

const RULES: Readonly<Record<SortId, (a: Option, b: Option) => number>> = {
  day: (a, b) => a.day.localeCompare(b.day),
  name: (a, b) => a.name.localeCompare(b.name, "en", { numeric: true }),
  effect: (a, b) => Math.abs(b.thousands) - Math.abs(a.thousands),
};

/** The groups with the options that fit, in order. The options in `lead` go
 *  before the rest, and a group goes with its first option. */
export const refine = (ask: Ask, sort: SortId, plans: readonly Plan[], lead: ReadonlySet<string>): readonly OptionGroup[] => {
  const rest = (o: Option) => (lead.has(o.id) ? 0 : 1);
  const byRule = (a: Option, b: Option) => rest(a) - rest(b) || RULES[sort](a, b);
  return GROUPS.map((group) => ({ ...group, options: group.options.filter(fits(ask, plans, group)).sort(byRule) })).sort((a, b) => {
    if (a.options.length === 0 || b.options.length === 0) return b.options.length - a.options.length;
    return rest(a.options[0]) - rest(b.options[0]) || (sort === "name" ? a.name.localeCompare(b.name) : RULES[sort](a.options[0], b.options[0]));
  });
};
