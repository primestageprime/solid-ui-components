/**
 * Dial cards showcase: the payroll role-card mockup of 2026-11-30, built
 * from SUI parts only, with the mockup's own sample data.
 *
 * Each card is a role: a summary dial (its heads, the read-only sum of its
 * groups, and its pay, which moves every group while all are paid the same
 * and reads the average, grey and read-only, once they differ). The chevron
 * on the card's right edge rolls the role out: one dial per group, then the
 * add column. One $40k to $160k scale stands at the row's left.
 *
 * The parts: `DialCardRow`, `DialScale`, `DialCardSurface`, `MutationDial`
 * (readout "hover"), `DashedCountText`, `CountInput100` (− N +),
 * `PickCountPopover` (Split), `LinkIconButton`, `EdgeRoundButton`,
 * `AddDialStack` with `DialAddButton`s, and `Badge` for Off range.
 *
 * Everything is wired: drag, type a figure (press the amount), step a count,
 * split, reset, remove, roll out and back, add a group. Nothing saves.
 */
import { attrValue } from "../../src/internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { Badge } from "../../src/components/DataList";
import { DialAddButton, EdgeRoundButton, LinkIconButton } from "../../src/components/Button";
import { CountInput100 } from "../../src/components/CurrencyInput";
import { Icon } from "../../src/components/Icon";
import { AddDialStack, DialCardRow, SpacedStack } from "../../src/components/Layout";
import { DialScale, MUTATION_SLIDER_DEFAULT_LABELS as DEFAULT_LABELS, MutationDial } from "../../src/components/MutationSliders";
import { PickCountPopover } from "../../src/components/PickCountPopover";
import { DialCardSurface } from "../../src/components/Surface";
import { DashedCountText, DialEmptyText } from "../../src/components/Text";

// ── The mockup's sample ──────────────────────────────────────────────────

const LO = 40_000;
const HI = 160_000;
const STEP = 1_000;
/** The mockup's 240px track, plus the dial's 12px inset at either end. */
const HEIGHT = 264;
const DOMAIN: readonly [number, number] = [LO, HI];

type Kind = "group" | "named";
interface Group {
  readonly id: string;
  readonly kind: Kind;
  readonly name: string;
  readonly count: number;
  readonly pay: number;
  /** Where it stood when the page opened; null for one added here. */
  readonly old: number | null;
  readonly startCount: number;
  readonly link?: boolean;
  /** The group it was split from, on this page. */
  readonly from?: string;
}
interface Role {
  readonly id: string;
  readonly name: string;
  readonly band: readonly [number, number];
  readonly groups: readonly Group[];
}

const group = (id: string, name: string, count: number, pay: number): Group => ({
  id,
  kind: "group",
  name,
  count,
  pay,
  old: pay,
  startCount: count,
});

const SAMPLE: readonly Role[] = [
  { id: "ceo", name: "CEO", band: [90_000, 130_000], groups: [group("ceo-1", "", 1, 100_000)] },
  { id: "sales", name: "Sales", band: [65_000, 95_000], groups: [group("sales-1", "", 2, 80_000)] },
  {
    id: "eng",
    name: "Engineering",
    band: [60_000, 140_000],
    groups: [
      group("jr", "Jr", 3, 72_000),
      group("std", "Standard", 4, 92_000),
      { id: "adlai", kind: "named", name: "Adlai", count: 1, pay: 101_000, old: 101_000, startCount: 1, link: true },
      group("arch", "Arch", 2, 123_000),
    ],
  },
];
/** Which roles start rolled out: the mockup opens Engineering. */
const OPEN_AT_START: readonly string[] = ["eng"];

// ── Figures ──────────────────────────────────────────────────────────────

const k = (n: number): string => (n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : `$${Math.round(n / 1000).toLocaleString("en-US")}k`);
const headsOf = (r: Role): number => r.groups.reduce((s, g) => s + g.count, 0);
const costOf = (r: Role): number => r.groups.reduce((s, g) => s + g.count * g.pay, 0);
const avgOf = (r: Role): number => (headsOf(r) === 0 ? 0 : costOf(r) / headsOf(r));
const samePay = (r: Role): boolean => r.groups.length > 0 && r.groups.every((g) => g.pay === r.groups[0]?.pay);
const offBand = (band: readonly [number, number], v: number): boolean => v < band[0] || v > band[1];
const groupChanged = (g: Group): boolean =>
  g.from !== undefined || g.old === null || g.pay !== g.old || g.count !== g.startCount;
const typedPay = (text: string): number | null => {
  const n = Number(text.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round((n < 1000 ? n * 1000 : n) / STEP) * STEP : null;
};

// ── One role's card ──────────────────────────────────────────────────────

interface CardProps {
  readonly role: Role;
  readonly start: Role;
  readonly open: boolean;
  readonly onOpen: (open: boolean) => void;
  readonly onRole: (role: Role) => void;
  readonly onRemoveRole: () => void;
}

const offRange = (band: readonly [number, number], v: number): JSX.Element | null =>
  offBand(band, v) ? <Badge variant="warning">Off range</Badge> : null;

const RoleCard: Component<CardProps> = (props) => {
  const r = () => props.role;
  const setGroups = (groups: readonly Group[]): void => props.onRole({ ...r(), groups });
  const update = (id: string, change: (g: Group) => Group): void =>
    setGroups(r().groups.map((g) => (g.id === id ? change(g) : g)));
  const payAll = (v: number): void => setGroups(r().groups.map((g) => ({ ...g, pay: v })));
  const resetGroup = (g: Group): void => {
    if (g.from !== undefined || g.old === null) {
      // Made on this page: reset takes it away, a split's heads back home.
      setGroups(
        r()
          .groups.filter((x) => x.id !== g.id)
          .map((x) => (x.id === g.from ? { ...x, count: x.count + g.count, startCount: x.startCount + g.startCount } : x)),
      );
      return;
    }
    update(g.id, (x) => ({ ...x, pay: x.old ?? x.pay, count: x.startCount }));
  };
  const split = (g: Group, n: number): void => {
    const base = g.name === "" ? "Unnamed" : g.name;
    const taken = new Set(r().groups.map((x) => x.name));
    const name = [2, 3, 4, 5, 6, 7, 8, 9].map((i) => `${base} ${i}`).find((x) => !taken.has(x)) ?? `${base} 2`;
    const at = r().groups.findIndex((x) => x.id === g.id);
    const made: Group = { id: `${g.id}-${name}`, kind: "group", name, count: n, pay: g.pay, old: g.pay, startCount: n, from: g.id };
    const groups = r().groups.map((x) => (x.id === g.id ? { ...x, count: x.count - n, startCount: x.startCount - n } : x));
    setGroups([...groups.slice(0, at + 1), made, ...groups.slice(at + 1)]);
  };
  const add = (kind: "named" | "nick" | "anon"): void => {
    const pay = Math.round((r().groups.length > 0 ? avgOf(r()) : (r().band[0] + r().band[1]) / 2) / STEP) * STEP;
    const id = `${r().id}-added-${r().groups.length + 1}`;
    const made: Group =
      kind === "named"
        ? { id, kind: "named", name: "New person", count: 1, pay, old: null, startCount: 1 }
        : { id, kind: "group", name: kind === "nick" ? "Group" : "", count: 1, pay, old: null, startCount: 1 };
    setGroups([...r().groups, made]);
    props.onOpen(true);
  };

  const summary = (): JSX.Element => {
    const same = samePay(r());
    const avg = avgOf(r());
    const empty = r().groups.length === 0;
    return (
      <MutationDial
        entity={{ id: r().id, label: r().name, old: avgOf(props.start), value: avg, range: r().band }}
        domain={DOMAIN}
        height={HEIGHT}
        format={(v) => (same ? k(v) : `~${k(v)}`)}
        labels={{ ...DEFAULT_LABELS, remove: "Remove role" }}
        readout="hover"
        snap={STEP}
        dragStep={STEP}
        keyStep={STEP}
        selected={false}
        readOnly={!same}
        ruled={props.open}
        edgeAction={
          <EdgeRoundButton
            aria-expanded={attrValue(props.open)}
            aria-label={`${props.open ? "Roll up" : "Roll out"} ${r().name}`}
            title={props.open ? "Roll up" : "Roll out"}
            onClick={() => props.onOpen(!props.open)}
          >
            <Icon name={props.open ? "chevron-left" : "chevron-right"} size="sm" />
          </EdgeRoundButton>
        }
        nameAction={{ label: `Rename ${r().name}`, act: () => {} }}
        subheader={<DashedCountText title="The sum of its subgroups">{String(headsOf(r()))}</DashedCountText>}
        footnote={empty ? "\n$0" : `${headsOf(r())} × ${same ? k(avg) : `~${k(avg)} avg`}\n${k(costOf(r()))}`}
        flag={same ? offRange(r().band, avg) : null}
        {...(empty ? { empty: "No one yet" } : {})}
        changed={JSON.stringify(r()) !== JSON.stringify(props.start)}
        onMeasure={() => {}}
        onMove={payAll}
        onCommit={payAll}
        {...(same ? { onType: (t: string) => { const v = typedPay(t); if (v !== null) payAll(v); } } : {})}
        onReset={() => props.onRole(props.start)}
        onRemove={props.onRemoveRole}
      />
    );
  };

  const member = (g: Group): JSX.Element => (
    <MutationDial
      entity={{ id: g.id, label: g.name === "" ? "unnamed" : g.name, old: g.old, value: g.pay, range: r().band }}
      domain={DOMAIN}
      height={HEIGHT}
      format={k}
      labels={DEFAULT_LABELS}
      readout="hover"
      snap={STEP}
      dragStep={STEP}
      keyStep={STEP}
      selected={false}
      {...(g.name === "" ? { nameTone: "anonymous" as const } : {})}
      {...(g.kind === "group" ? { nameAction: { label: `Rename ${g.name || "unnamed"}`, act: () => {} } } : {})}
      headerAction={
        g.kind === "named" ? (
          <Show when={g.link}>
            <LinkIconButton aria-label={`Open ${g.name}'s employee page`} title="Employee page (not built yet)">
              <Icon name="link" size="sm" />
            </LinkIconButton>
          </Show>
        ) : (
          <Show when={g.count >= 2}>
            <PickCountPopover
              icon="split"
              label={`Split ${g.name || "unnamed"}`}
              title="Split some heads into a subgroup of their own"
              total={g.count}
              words={{ lead: "Split out", of: "of", confirm: "Split" }}
              onPick={(n) => split(g, n)}
            />
          </Show>
        )
      }
      subheader={
        g.kind === "group" ? (
          <CountInput100
            name={`count-${g.id}`}
            aria-label={`${g.name || "unnamed"} count`}
            size="sm"
            value={() => g.count}
            min={1}
            onChange={(n: number | undefined) => {
              if (n !== undefined && Number.isInteger(n) && n >= 1 && n !== g.count) update(g.id, (x) => ({ ...x, count: n }));
            }}
          />
        ) : null
      }
      footnote={g.kind === "group" ? `${g.count} × ${k(g.pay)}\n${k(g.count * g.pay)}` : "\n"}
      flag={offRange(r().band, g.pay)}
      changed={groupChanged(g)}
      onMeasure={() => {}}
      onMove={(v) => update(g.id, (x) => ({ ...x, pay: v }))}
      onCommit={(v) => update(g.id, (x) => ({ ...x, pay: v }))}
      onType={(t) => {
        const v = typedPay(t);
        if (v !== null) update(g.id, (x) => ({ ...x, pay: v }));
      }}
      onReset={() => resetGroup(g)}
      onRemove={() => setGroups(r().groups.filter((x) => x.id !== g.id))}
    />
  );

  return (
    <DialCardSurface data-role-card={attrValue(r().id)}>
      {summary()}
      <Show when={props.open}>
        <For each={r().groups}>{(g) => member(g)}</For>
        <AddDialStack>
          <DialEmptyText aria-hidden="true">+</DialEmptyText>
          <DialAddButton title="Add a named person" onClick={() => add("named")}>
            Person
          </DialAddButton>
          <DialAddButton title="Add a nicknamed group" onClick={() => add("nick")}>
            Group
          </DialAddButton>
          <DialAddButton title="Add an unnamed group" onClick={() => add("anon")}>
            Unnamed
          </DialAddButton>
        </AddDialStack>
      </Show>
    </DialCardSurface>
  );
};

/** A row of role cards on one scale, from `roles`, rolled out as `open` says. */
const Scene: Component<{ readonly roles: readonly Role[]; readonly open: readonly string[]; readonly id: string }> = (props) => {
  const [roles, setRoles] = createSignal<readonly Role[]>(props.roles);
  const [open, setOpen] = createSignal<ReadonlySet<string>>(new Set(props.open));
  const startOf = (id: string): Role =>
    props.roles.find((r) => r.id === id) ?? { id, name: "", band: [LO, HI], groups: [] };
  return (
    <DialCardRow data-scene={attrValue(props.id)}>
      <DialScale high={k(HI)} low={k(LO)} height={HEIGHT} />
      <For each={roles()}>
        {(role) => (
          <RoleCard
            role={role}
            start={startOf(role.id)}
            open={open().has(role.id)}
            onOpen={(o) => setOpen(new Set([...open()].filter((x) => x !== role.id).concat(o ? [role.id] : [])))}
            onRole={(next) => setRoles(roles().map((x) => (x.id === role.id ? next : x)))}
            onRemoveRole={() => setRoles(roles().filter((x) => x.id !== role.id))}
          />
        )}
      </For>
    </DialCardRow>
  );
};

/** The other states the mockup draws: an empty role, a pay typed outside its
 *  range, a group moved from where it started, a mixed role rolled up. */
const STATES: readonly Role[] = [
  { id: "ops", name: "Operations", band: [50_000, 90_000], groups: [] },
  {
    id: "field",
    name: "Field Technicians",
    band: [55_000, 85_000],
    groups: [
      { ...group("crew", "Crew", 5, 70_000), pay: 78_000 },
      { ...group("lead", "", 2, 82_000), pay: 96_000 },
    ],
  },
  SAMPLE[2] as Role,
];

export const DialCardsShowcase: Component = () => (
  <SpacedStack>
    <Scene id="mockup" roles={SAMPLE} open={OPEN_AT_START} />
    <Scene id="states" roles={STATES} open={["field"]} />
  </SpacedStack>
);
