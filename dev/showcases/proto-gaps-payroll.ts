import { pathSetter } from "../../src/internal/solid-compat";
// The review page's sample payroll, as ONE store (Adlai, 2026-12-19: drag
// every payroll example and see the Pay Levels chart follow). Section 2's
// chart and the three row columns of section 4 all read and write it, so a
// drag in any row moves that role's line after the change date, live.
import { createMemo, createStore } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type {
  Level,
  Mutation,
  Transfer,
} from "../../src/components/LevelsTimeline";

export const DAY = 86_400_000;
export const TODAY = Date.UTC(2026, 11, 26);

export const k = (v: number): string => `$${Math.round(v / 1000)}k`;

/** One role: its pay before the change (null: the change adds it), its pay
 *  after, its heads after, its range, and its group. */
export interface SampleRole {
  readonly id: string;
  readonly name: string;
  readonly group: string;
  readonly before: number | null;
  readonly beforeHeads: number;
  readonly pay: number;
  readonly heads: number;
  readonly range: readonly [number, number];
}

export const GROUPS = ["Field Technicians", "Office"] as const;

const ROLES: readonly SampleRole[] = [
  {
    id: "ana",
    name: "Ana Torres",
    group: "Field Technicians",
    before: 61_000,
    beforeHeads: 1,
    pay: 63_000,
    heads: 1,
    range: [55_000, 70_000],
  },
  {
    id: "ben",
    name: "Ben Okafor",
    group: "Field Technicians",
    before: 60_000,
    beforeHeads: 1,
    pay: 61_000,
    heads: 1,
    range: [55_000, 70_000],
  },
  {
    id: "carla",
    name: "Carla Diaz",
    group: "Field Technicians",
    before: 62_000,
    beforeHeads: 1,
    pay: 62_000,
    heads: 1,
    range: [55_000, 70_000],
  },
  {
    id: "dev",
    name: "Dev Patel",
    group: "Field Technicians",
    before: 70_000,
    beforeHeads: 1,
    pay: 72_000,
    heads: 1,
    range: [62_000, 80_000],
  },
  {
    id: "senior",
    name: "Senior tech ×2",
    group: "Field Technicians",
    before: 69_000,
    beforeHeads: 2,
    pay: 71_000,
    heads: 2,
    range: [62_000, 80_000],
  },
  {
    id: "field",
    name: "Field tech ×2",
    group: "Field Technicians",
    before: 71_000,
    beforeHeads: 2,
    pay: 71_000,
    heads: 2,
    range: [60_000, 78_000],
  },
  {
    id: "apprentice",
    name: "Apprentice",
    group: "Field Technicians",
    before: null,
    beforeHeads: 0,
    pay: 42_000,
    heads: 1,
    range: [38_000, 48_000],
  },
  {
    id: "office",
    name: "Office manager",
    group: "Office",
    before: 65_000,
    beforeHeads: 1,
    pay: 65_000,
    heads: 1,
    range: [60_000, 72_000],
  },
  {
    id: "jo",
    name: "Jo Reyes",
    group: "Office",
    before: 44_000,
    beforeHeads: 1,
    pay: 44_000,
    heads: 1,
    range: [40_000, 50_000],
  },
  {
    id: "sam",
    name: "Sam Cole",
    group: "Office",
    before: 43_000,
    beforeHeads: 1,
    pay: 43_000,
    heads: 1,
    range: [40_000, 50_000],
  },
];

/** "$63k", "63k", "63,000", "63000" → 63000; anything else → null. */
export const parsePay = (text: string): number | null => {
  const m = /^\s*\$?\s*([\d,]+(?:\.\d+)?)\s*(k)?\s*$/i.exec(text);
  if (m === null) return null;
  const n = Number((m[1] ?? "").replace(/,/g, ""));
  return Number.isFinite(n)
    ? Math.round(m[2] === undefined ? n : n * 1000)
    : null;
};

/** The change, signed and short: "+2k", "−1k"; "" when none. */
export const deltaOf = (r: SampleRole): string =>
  r.before === null || r.pay === r.before
    ? ""
    : `${r.pay > r.before ? "+" : "−"}${k(Math.abs(r.pay - r.before)).slice(1)}`;

/** A group's figures from its roles: the mean pay a head, the span of the
 *  roles' ranges, the payroll, and the heads. */
export const groupOf = (roles: readonly SampleRole[], group: string) => {
  const own = roles.filter((r) => r.group === group);
  const heads = own.reduce((n, r) => n + r.heads, 0);
  const payroll = own.reduce((n, r) => n + r.pay * r.heads, 0);
  return {
    roles: own,
    heads,
    payroll,
    mean: heads === 0 ? 0 : payroll / heads,
    range: [
      Math.min(...own.map((r) => r.range[0])),
      Math.max(...own.map((r) => r.range[1])),
    ] as const,
  };
};

/** The levels the chart draws: each role at its pay after the change; a
 *  changed role's old pay is an unnamed rail that empties into it on the
 *  change's day; an added role arrives on that day. */
export const levelsOf = (
  roles: readonly SampleRole[],
  change: number,
): readonly Level[] =>
  roles.flatMap((r): Level[] =>
    r.before !== null && r.before === r.pay
      ? [
          {
            id: r.id,
            label: r.name,
            value: r.pay,
            points: [
              { at: TODAY, count: r.beforeHeads },
              { at: change, count: r.heads },
            ],
          },
        ]
      : [
          {
            id: r.id,
            label: r.name,
            value: r.pay,
            points: [
              { at: TODAY, count: 0 },
              { at: change, count: r.heads },
            ],
          },
          ...(r.before === null
            ? []
            : [
                {
                  id: `${r.id}-was`,
                  label: "",
                  colorOf: r.id,
                  value: r.before,
                  points: [
                    { at: TODAY, count: r.beforeHeads },
                    { at: change, count: 0 },
                  ],
                },
              ]),
        ],
  );

/** The flows on the change's day: old pay into new, and arrivals. */
export const transfersOf = (
  roles: readonly SampleRole[],
  change: number,
): readonly Transfer[] =>
  roles.flatMap((r): Transfer[] =>
    r.before === null
      ? [{ at: change, to: r.id, count: r.heads }]
      : r.before === r.pay
        ? []
        : [
            {
              at: change,
              from: `${r.id}-was`,
              to: r.id,
              count: Math.min(r.beforeHeads, r.heads),
            },
          ],
  );

/** The page's one payroll: the roles, the change's date, and what moves them. */
export const createSamplePayroll = () => {
  const [roles, setRolesStore] = createStore<{ -readonly [K in keyof SampleRole]: SampleRole[K] }[]>(
    ROLES.map((r) => ({ ...r })),
  );
  const setRoles = pathSetter(setRolesStore);
  const [change, setChange] = createSignal(Date.UTC(2027, 0, 27));
  const index = (id: string): number => roles.findIndex((r) => r.id === id);
  const levels = createMemo(() => levelsOf(roles, change()));
  const transfers = createMemo(() => transfersOf(roles, change()));
  const mutations = createMemo((): readonly Mutation[] => {
    const changed = roles.filter((r) => r.before !== r.pay).length;
    return [
      {
        id: "m1",
        at: change(),
        label: "Pay changes",
        details: [`${changed} role changes`],
      },
    ];
  });
  return {
    roles,
    change,
    levels,
    transfers,
    mutations,
    setPay: (id: string, pay: number) => setRoles(index(id), "pay", pay),
    setHeads: (id: string, heads: number) =>
      setRoles(index(id), "heads", Math.max(0, heads)),
    typePay: (id: string, text: string) => {
      const pay = parsePay(text);
      if (pay !== null) setRoles(index(id), "pay", pay);
    },
    moveChange: (at: number) => setChange(at),
  };
};

export type SamplePayroll = ReturnType<typeof createSamplePayroll>;
