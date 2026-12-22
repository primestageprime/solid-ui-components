// Sample data and pure helpers for the stacked pay-row showcase.
import type { PopoverMenuItem } from "../../src/components/PopoverMenu";

export interface DemoRole {
  readonly id: string;
  readonly group: string;
  readonly name: string;
  readonly pay: number;
  readonly savedPay: number;
  readonly range: readonly [number, number];
  readonly heads: number;
  readonly savedHeads: number;
}
export interface DemoGroup {
  readonly id: string;
  readonly name: string;
}

const role = (
  id: string,
  group: string,
  name: string,
  pay: number,
  range: readonly [number, number],
  heads: number,
): DemoRole => ({
  id,
  group,
  name,
  pay,
  savedPay: pay,
  range,
  heads,
  savedHeads: heads,
});

export const AXIS = [35_000, 105_000] as const;
export const SAMPLE_GROUPS: readonly DemoGroup[] = [
  { id: "field", name: "Field Technicians" },
  { id: "office", name: "Office" },
  { id: "shop", name: "Shop" },
];
export const SAMPLE_ROLES: readonly DemoRole[] = [
  {
    ...role("ana", "field", "Ana Torres", 63_000, [55_000, 70_000], 1),
    savedPay: 59_000,
  },
  {
    ...role(
      "senior",
      "field",
      "Senior technician",
      71_000,
      [65_000, 80_000],
      3,
    ),
    savedHeads: 2,
  },
  role("helper", "field", "Helper", 42_000, [38_000, 48_000], 12),
  {
    ...role("estimator", "field", "Estimator", 60_000, [54_000, 66_000], 0),
    savedHeads: 1,
  },
  role("dispatcher", "office", "Dispatcher", 52_000, [46_000, 58_000], 2),
  role("controller", "office", "Controller", 96_000, [85_000, 100_000], 1),
  role("welder", "shop", "Welder", 66_000, [58_000, 74_000], 9),
];

export const k = (v: number): string =>
  v >= 1_000_000
    ? `$${(v / 1_000_000).toFixed(1)}M`
    : `$${Math.round(v / 1000)}k`;

export const deltaOf = (r: DemoRole): string => {
  const d = Math.round((r.pay - r.savedPay) / 1000);
  return d === 0 ? "" : `${d > 0 ? "+" : "−"}${Math.abs(d)}k`;
};

/** "$63k", "63,000" → 63000; null when it is not a number. */
export const parsePay = (text: string): number | null => {
  const digits = text.replace(/[$,k\s]/gi, "");
  const n = Number(digits) * (/k/i.test(text) ? 1000 : 1);
  return digits !== "" && Number.isFinite(n) ? n : null;
};

export const patchRole = (
  roles: readonly DemoRole[],
  id: string,
  change: Partial<DemoRole>,
): readonly DemoRole[] =>
  roles.map((r) => (r.id === id ? { ...r, ...change } : r));

export const groupStats = (roles: readonly DemoRole[]) => {
  const sum = (of: (r: DemoRole) => number) =>
    roles.reduce((total, r) => total + of(r), 0);
  const heads = sum((r) => r.heads);
  const total = sum((r) => r.pay * r.heads);
  return {
    heads,
    savedHeads: sum((r) => r.savedHeads),
    total,
    mean: heads === 0 ? AXIS[0] : total / heads,
    range:
      roles.length === 0
        ? null
        : ([
            Math.min(...roles.map((r) => r.range[0])),
            Math.max(...roles.map((r) => r.range[1])),
          ] as const),
  };
};

export const roleMenu = (r: DemoRole): readonly PopoverMenuItem[] => [
  { id: "reset", label: "Reset" },
  ...SAMPLE_GROUPS.filter((g) => g.id !== r.group).map((g) => ({
    id: g.id,
    label: `Move to ${g.name}`,
  })),
];

/** Roles that start after the day in view. */
export const LATER_ROLES: readonly { id: string; name: string; start: string; role: DemoRole }[] = [
  { id: "lead", name: "Crew lead", start: "Starts 1 March", role: role("lead", "field", "Crew lead", 84_000, [76_000, 92_000], 1) },
  { id: "buyer", name: "Buyer", start: "Starts 15 April", role: role("buyer", "office", "Buyer", 58_000, [50_000, 64_000], 1) },
];
