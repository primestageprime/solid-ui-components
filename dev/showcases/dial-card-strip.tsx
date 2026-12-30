/**
 * DialCardStrip showcase, and the payroll screen of the approved prototype
 * (owner, 2026-12-02) built from SUI parts only. The `payroll-dial-strip`
 * workshop bench mounts `PayrollStripScreen` in five starting states.
 *
 * A role card is one role: name, head count, one pay, its own min and max. A
 * group card holds two or more roles: no range of its own (its box runs from
 * the lowest min to the highest max), a read-only dial at the average, and the
 * yearly total as its big figure. Group and role columns are the same
 * `MutationDial`; only the listed props differ. A moved dial draws a band
 * from its dashed previous-value line to the value: green up, red down.
 *
 * An open group's roles slide in one after another (`SlideReveal order`)
 * as darker strips (`MutationDial strip`), and a count strip on each side
 * says how many cards are hidden there; a press on it closes the group.
 *
 * The parts: `DialCardStrip` (`DialScale`, `SlideReveal`), `MutationDial`
 * (`readout="line"`, `fill`, `nameWrap`, `amount`, `countAction`,
 * `onDetails`, `onToggle`, `onRangeEdge`, `nameEditor` with `DialNameInput`
 * or `StrongDialNameInput`), `HeadCountInput`,
 * `SelectableDialCardSurface` + `CardSelectButton`, `StripDialCardSurface`,
 * `RoleDetailsDialog`, `Badge`. Nothing saves.
 */
import { attrValue } from "../../src/internal/solid-compat";
import { For, type Accessor, type Component, createMemo, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import {
	CardSelectButton,
	CountSlotGhostButton,
	RoundIconButton,
	SmallPrimaryButton,
} from "../../src/components/Button";
import { HeadCountInput } from "../../src/components/CurrencyInput";
import { Badge } from "../../src/components/DataList";
import {
	DialCardStrip,
	type DialStripView,
} from "../../src/components/DialCardStrip";
import { Icon } from "../../src/components/Icon";
import {
	AddDialStack,
	ClusterRow,
	Column,
	DialStripFrame,
	FillDialStripFrame,
	GrowBox,
} from "../../src/components/Layout";
import {
	MUTATION_SLIDER_DEFAULT_LABELS as LABELS,
	MutationDial,
} from "../../src/components/MutationSliders";
import { RoleDetailsDialog } from "../../src/components/RoleDetailsDialog";
import { SlideReveal } from "../../src/components/SlideReveal";
import {
	SelectableDialCardSurface,
	StripDialCardSurface,
} from "../../src/components/Surface";
import {
	DialNameInput,
	StrongDialNameInput,
} from "../../src/components/Inputs";
import { HeadCountText, TextSublabel } from "../../src/components/Text";

// ── The data ─────────────────────────────────────────────────────────────

export interface StartRole {
	readonly id: string;
	readonly name: string;
	readonly heads: number;
	readonly pay: number;
	readonly lo: number;
	readonly hi: number;
}
export type StartCard =
	| ({ readonly kind: "role" } & StartRole)
	| {
			readonly kind: "group";
			readonly id: string;
			readonly name: string;
			readonly roles: readonly StartRole[];
	  };

interface Role extends StartRole {
	readonly start: number;
	readonly struck: boolean;
}
interface Card {
	readonly id: string;
	readonly name: string;
	readonly solo: boolean;
	readonly struck: boolean;
	readonly roles: readonly Role[];
}

const role = (r: StartRole): Role => ({ ...r, start: r.pay, struck: false });
const cardsOf = (start: readonly StartCard[]): Card[] =>
	start.map((c) =>
		c.kind === "group"
			? {
					id: c.id,
					name: c.name,
					solo: false,
					struck: false,
					roles: c.roles.map(role),
				}
			: {
					id: `solo-${c.id}`,
					name: c.name,
					solo: true,
					struck: false,
					roles: [role(c)],
				},
	);

const k = (v: number): string => `$${Math.round(v / 1000)}k`;
const live = (c: Card): readonly Role[] => c.roles.filter((r) => !r.struck);
const headsOf = (rs: readonly Role[]): number =>
	rs.reduce((a, r) => a + r.heads, 0);
const totalOf = (rs: readonly Role[]): number =>
	rs.reduce((a, r) => a + r.heads * r.pay, 0);
const spanOf = (rs: readonly Role[]): readonly [number, number] => [
	Math.min(...rs.map((r) => r.lo)),
	Math.max(...rs.map((r) => r.hi)),
];
/** "120k", "$120,000", "120000" → 120000, whole thousands; null if not a number. */
const parseAmount = (text: string): number | null => {
	const t = text
		.trim()
		.toLowerCase()
		.replace(/[$,\s]/g, "");
	const thousands = t.endsWith("k");
	const n = Number.parseFloat(thousands ? t.slice(0, -1) : t);
	if (!Number.isFinite(n) || n < 0) return null;
	const v = thousands ? n * 1000 : n < 1000 ? n * 1000 : n;
	return Math.round(v / 1000) * 1000;
};

// ── The screen ───────────────────────────────────────────────────────────

export const PayrollStripScreen: Component<{ start: readonly StartCard[] }> = (
	props,
) => {
	const [cards, setCards] = createSignal<Card[]>(cardsOf(props.start));
	const [zoomed, setZoomed] = createSignal<string | null>(null);
	const [selected, setSelected] = createSignal<readonly string[]>([]);
	const [height, setHeight] = createSignal(264);
	const [dialog, setDialog] = createSignal<{
		cid: string;
		rid: string;
		focus: "name" | "min" | "max";
	} | null>(null);
	let seq = 1;
	/** The name being renamed in place: a role's id or a group card's id. */
	const [renaming, setRenaming] = createSignal<string | null>(null);
	/** Bumped to remount the strip, which closes any open card. */
	const [epoch, setEpoch] = createSignal(0);
	const remount = (): void => {
		setZoomed(null);
		setEpoch(epoch() + 1);
	};

	/** The rename field, over the name (`nameEditor`): Enter keeps, Escape
	 *  cancels, leaving keeps; an empty name keeps the old one. A group's
	 *  name (`strong`) is the weight-700 field. */
	const renameField = (
		label: string,
		was: string,
		done: (name: string) => void,
		strong = false,
	): JSX.Element => {
		let cancelled = false;
		const Field = strong ? StrongDialNameInput : DialNameInput;
		return (
			<Field
				aria-label={`Rename ${label}`}
				value={was}
				onKeyDown={(e: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
					if (e.key === "Enter") {
						e.preventDefault();
						e.currentTarget.blur();
					}
					if (e.key === "Escape") {
						cancelled = true;
						e.currentTarget.blur();
					}
				}}
				onBlur={(e: FocusEvent & { currentTarget: HTMLInputElement }) => {
					const name = e.currentTarget.value.trim();
					setRenaming(null);
					if (!cancelled && name !== "" && name !== was) done(name);
				}}
			/>
		);
	};

	/** A new role card on its own at the end, on the axis in view. */
	const addRole = (): void => {
		const [lo, hi] = domain();
		const mid = Math.round((lo + hi) / 2000) * 1000;
		const id = `role${seq++}`;
		const r: Role = { id, name: "New role", heads: 1, pay: mid, start: mid, lo, hi, struck: false };
		setCards([...cards(), { id: `solo-${id}`, name: r.name, solo: true, struck: false, roles: [r] }]);
		remount();
	};

	/** Back to the starting state. */
	const resetAll = (): void => {
		setCards(cardsOf(props.start));
		setSelected([]);
		setDialog(null);
		setRenaming(null);
		remount();
	};

	/**
	 * Move a role to another group, or out to a role card of its own (`""`)
	 * placed right after the card it left. There is no group of one: a group
	 * left with one role becomes that role's card, and one left with none
	 * goes away (the prototype's moveRole).
	 */
	const moveRole = (fromId: string, rid: string, to: string): void => {
		const from = cards().find((c) => c.id === fromId);
		const moved = from?.roles.find((r) => r.id === rid);
		if (from === undefined || moved === undefined) return;
		const left = from.solo ? [] : from.roles.filter((r) => r.id !== rid);
		const at = cards().indexOf(from);
		const next = cards().flatMap((c): Card[] => {
			if (c.id === fromId) {
				const only = left[0];
				if (left.length === 0 || only === undefined) return [];
				if (left.length === 1)
					return [{ id: `solo-${only.id}`, name: only.name, solo: true, struck: false, roles: [only] }];
				return [{ ...c, roles: left }];
			}
			if (to !== "" && c.id === to) return [{ ...c, roles: [...c.roles, moved] }];
			return [c];
		});
		const gone = left.length <= 1;
		const placed =
			to === ""
				? [
						...next.slice(0, at + (gone && !from.solo && left.length === 0 ? 0 : 1)),
						{ id: `solo-${moved.id}`, name: moved.name, solo: true, struck: false, roles: [moved] },
						...next.slice(at + (gone && !from.solo && left.length === 0 ? 0 : 1)),
					]
				: next;
		setCards(placed);
		if (gone || from.solo) remount();
	};

	const mapCard = (cid: string, fn: (c: Card) => Card): void => {
		setCards(cards().map((c) => (c.id === cid ? fn(c) : c)));
	};
	const mapRole = (cid: string, rid: string, fn: (r: Role) => Role): void =>
		mapCard(cid, (c) => ({
			...c,
			roles: c.roles.map((r) => (r.id === rid ? fn(r) : r)),
		}));

	/** The shared axis: every role, or the rolled-out card's roles only. */
	const domain = createMemo((): readonly [number, number] => {
		const z = zoomed();
		const pool = cards()
			.filter((c) => z === null || c.id === z)
			.flatMap((c) => c.roles);
		if (pool.length === 0) return [0, 100_000];
		const [lo, hi] = spanOf(pool);
		return [lo, Math.max(hi, lo + 1000)];
	});

	const split = (c: Card, r: Role): void => {
		const id = `split-${seq++}`;
		const out: Role = {
			...r,
			id,
			name: `${r.name} (split)`,
			heads: 1,
			start: r.pay,
		};
		const kept: Role = { ...r, heads: r.heads >= 2 ? r.heads - 1 : r.heads };
		mapCard(c.id, (card) => ({
			...card,
			solo: false,
			name: card.solo ? r.name : card.name,
			roles: card.roles.flatMap((q) => (q.id === r.id ? [kept, out] : [q])),
		}));
	};

	const group = (): void => {
		const picked = cards().filter((c) => selected().includes(c.id));
		const at = cards().findIndex((c) => selected().includes(c.id));
		const made: Card = {
			id: `g${seq++}`,
			name: "New group",
			solo: false,
			struck: false,
			roles: picked.flatMap((c) => c.roles),
		};
		const rest = cards().filter((c) => !selected().includes(c.id));
		const before = cards()
			.slice(0, at)
			.filter((c) => !selected().includes(c.id)).length;
		setCards([...rest.slice(0, before), made, ...rest.slice(before)]);
		setSelected([]);
	};

	const roleColumn = (
		c: Accessor<Card>,
		r: Accessor<Role>,
		view: DialStripView,
		strip?: "first" | "next",
	): JSX.Element => {
		const editable = (): boolean => !r().struck && !c().struck;
		const off = (): boolean => r().pay < r().lo || r().pay > r().hi;
		return (
			<MutationDial
				{...(strip === undefined ? {} : { strip })}
				entity={{
					id: r().id,
					label: r().name,
					old: r().start,
					value: r().pay,
					range: [r().lo, r().hi],
				}}
				domain={domain()}
				height={height()}
				format={k}
				labels={LABELS}
				readout="line"
				snap={1000}
				dragStep={1000}
				keyStep={1000}
				selected={false}
				fill
				nameWrap
				nameLines={view.nameLines}
				readOnly={!editable()}
				nameAction={{
					label: `Rename ${r().name}`,
					act: () => setRenaming(r().id),
				}}
				amount={k(r().heads * r().pay)}
				footnote={r().heads > 1 ? `${r().heads} × ${k(r().pay)}` : ""}
				nameEditor={
					renaming() === r().id
						? renameField(r().name, r().name, (name) =>
								mapCard(c().id, (card) => ({
									...card,
									name: card.solo ? name : card.name,
									roles: card.roles.map((q) => (q.id === r().id ? { ...q, name } : q)),
								})),
							)
						: null
				}
				subheader={
					<HeadCountInput
						name={`heads-${r().id}`}
						aria-label={`Heads in ${r().name}`}
						value={() => r().heads}
						disabled={!editable()}
						onChange={(n) => {
							if (n !== undefined && Number.isInteger(n) && n >= 1)
								mapRole(c().id, r().id, (q) => ({ ...q, heads: n }));
						}}
					/>
				}
				countAction={
					<CountSlotGhostButton
						aria-label={`Split one person off ${r().name}`}
						title="Split one person off into a role of their own"
						disabled={!editable()}
						onClick={() => split(c(), r())}
					>
						<Icon name="split" size="sm" />
					</CountSlotGhostButton>
				}
				flag={
					off() && editable() ? (
						<Badge variant="warning">OFF RANGE</Badge>
					) : null
				}
				changed={r().pay !== r().start}
				onMeasure={setHeight}
				onMove={(v) => mapRole(c().id, r().id, (q) => ({ ...q, pay: v }))}
				onCommit={(v) => mapRole(c().id, r().id, (q) => ({ ...q, pay: v }))}
				onType={(text) => {
					const total = parseAmount(text);
					if (total !== null)
						mapRole(c().id, r().id, (q) => ({
							...q,
							pay: Math.round(total / q.heads / 1000) * 1000,
						}));
				}}
				onRangeEdge={(edge) =>
					setDialog({ cid: c().id, rid: r().id, focus: edge })
				}
				onReset={() => mapRole(c().id, r().id, (q) => ({ ...q, pay: q.start }))}
				onDetails={() => setDialog({ cid: c().id, rid: r().id, focus: "name" })}
			/>
		);
	};

	const groupColumn = (c: Accessor<Card>, view: DialStripView): JSX.Element => {
		const rs = (): readonly Role[] => live(c());
		const heads = (): number => headsOf(rs());
		const avg = (): number => (heads() > 0 ? totalOf(rs()) / heads() : 0);
		const startAvg = (): number =>
			heads() > 0
				? rs().reduce((a, r) => a + r.heads * r.start, 0) / heads()
				: 0;
		return (
			<MutationDial
				entity={{
					id: c().id,
					label: c().name,
					old: Math.round(startAvg() / 1000) * 1000,
					value: Math.round(avg() / 1000) * 1000,
					range: spanOf(rs().length > 0 ? rs() : c().roles),
				}}
				domain={domain()}
				height={height()}
				format={k}
				labels={LABELS}
				readout="line"
				dragStep={1000}
				keyStep={1000}
				selected={false}
				fill
				nameWrap
				nameLines={view.nameLines}
				readOnly
				nameAction={{
					label: `Rename ${c().name}`,
					act: () => setRenaming(c().id),
				}}
				ruled={view.rolled}
				amount={heads() === 0 ? "—" : k(totalOf(rs()))}
				footnote={heads() === 0 ? "" : `${heads()} × ${k(avg())} avg`}
				nameEditor={
					renaming() === c().id
						? renameField(
								c().name,
								c().name,
								(name) => mapCard(c().id, (card) => ({ ...card, name })),
								true,
							)
						: null
				}
				subheader={
					<HeadCountText
						aria-label={`Heads in ${c().name}`}
						data-lone={attrValue(heads() === 1 ? "" : undefined)}
					>
						{heads()}
					</HeadCountText>
				}
				flag={null}
				changed={
					c().roles.some((r) => r.pay !== r.start || r.struck) || c().struck
				}
				onMeasure={setHeight}
				onMove={() => {}}
				onCommit={() => {}}
				onToggle={view.toggle}
				expanded={view.rolled}
				onReset={() =>
					mapCard(c().id, (card) => ({
						...card,
						struck: false,
						roles: card.roles.map((r) => ({
							...r,
							pay: r.start,
							struck: false,
						})),
					}))
				}
				onRemove={() =>
					mapCard(c().id, (card) => ({ ...card, struck: !card.struck }))
				}
			/>
		);
	};

	const card = (c: Accessor<Card>, view: DialStripView): JSX.Element => (
		<Show
			when={!c().solo}
			fallback={
				<SelectableDialCardSurface
					active={selected().includes(c().id)}
					data-pass-through=""
				>
					<CardSelectButton
						aria-pressed={attrValue(selected().includes(c().id))}
						aria-label={`${selected().includes(c().id) ? "Deselect" : "Select"} ${c().roles[0]?.name ?? "role"}`}
						onClick={() =>
							setSelected(
								selected().includes(c().id)
									? selected().filter((x) => x !== c().id)
									: [...selected(), c().id],
							)
						}
					/>
					<For keyed={false} each={c().roles}>{(r) => roleColumn(c, r, view)}</For>
				</SelectableDialCardSurface>
			}
		>
			<StripDialCardSurface>
				{groupColumn(c, view)}
				<For keyed={false} each={c().roles}>
					{(r, i) => (
						<SlideReveal when={view.rolled} order={i}>
							{roleColumn(c, r, view, i === 0 ? "first" : "next")}
						</SlideReveal>
					)}
				</For>
				<SlideReveal when={view.rolled}>
					<AddDialStack>
						<RoundIconButton
							aria-label="Add a role"
							title="Add a role"
							onClick={() => {
								const [lo, hi] = spanOf(c().roles);
								const mid = Math.round((lo + hi) / 2000) * 1000;
								const id = `p${seq++}`;
								mapCard(c().id, (cc) => ({
									...cc,
									roles: [
										...cc.roles,
										{
											id,
											name: "New role",
											heads: 1,
											pay: mid,
											start: mid,
											lo,
											hi,
											struck: false,
										},
									],
								}));
							}}
						>
							<Icon name="plus" size="sm" />
						</RoundIconButton>
					</AddDialStack>
				</SlideReveal>
			</StripDialCardSurface>
		</Show>
	);

	const editing = (): {
		c: Card;
		r: Role;
		focus: "name" | "min" | "max";
	} | null => {
		const d = dialog();
		if (d === null) return null;
		const c = cards().find((x) => x.id === d.cid);
		const r = c?.roles.find((x) => x.id === d.rid);
		return c && r ? { c, r, focus: d.focus } : null;
	};

	return (
		<FillDialStripFrame>
			<ClusterRow>
				<GrowBox>
					<TextSublabel>
						{k(totalOf(cards().flatMap(live)))} a year ·{" "}
						{headsOf(cards().flatMap(live))} heads
					</TextSublabel>
				</GrowBox>
				<Show when={selected().length >= 2}>
					<SmallPrimaryButton onClick={group}>
						Group {selected().length} roles
					</SmallPrimaryButton>
				</Show>
				<RoundIconButton aria-label="Add a role" title="Add a role" onClick={addRole}>
					<Icon name="plus" size="sm" />
				</RoundIconButton>
				<RoundIconButton
					aria-label="Reset every change"
					title="Reset every change"
					onClick={resetAll}
				>
					<Icon name="refresh" size="sm" />
				</RoundIconButton>
			</ClusterRow>
			<Show when={epoch() + 1} keyed>
			<DialCardStrip
				cards={cards()}
				card={card}
				nameWrap
				namesOf={(c) => [c.name, ...c.roles.map((r) => r.name)]}
				onZoom={setZoomed}
				scale={{
					high: k(domain()[1]),
					mid: k((domain()[0] + domain()[1]) / 2),
					low: k(domain()[0]),
				}}
			/>
			</Show>
			<Show when={editing()}>
				{(e) => (
					<RoleDetailsDialog
						open
						focus={e().focus}
						role={{
							name: e().r.name,
							min: e().r.lo,
							max: e().r.hi,
							group: e().c.solo ? "" : e().c.id,
						}}
						groups={cards()
							.filter((c) => !c.solo)
							.map((c) => ({ id: c.id, name: c.name }))}
						removed={e().r.struck}
						onSave={(next) => {
							const from = e().c;
							mapCard(from.id, (card) => ({
								...card,
								name: card.solo ? next.name : card.name,
								roles: card.roles.map((q) =>
									q.id === e().r.id
										? { ...q, name: next.name, lo: next.min, hi: next.max }
										: q,
								),
							}));
							const fromGroup = from.solo ? "" : from.id;
							const rid = e().r.id;
							setDialog(null);
							if (next.group !== fromGroup) moveRole(from.id, rid, next.group);
						}}
						onToggleRemoved={() => {
							mapRole(e().c.id, e().r.id, (q) => ({ ...q, struck: !q.struck }));
							setDialog(null);
						}}
						onClose={() => setDialog(null)}
					/>
				)}
			</Show>
		</FillDialStripFrame>
	);
};

/** A role card, a group of three roles, and two cards after it: the open
 *  group has a count strip on each side. */
const BETWEEN: readonly StartCard[] = [
	{
		kind: "role",
		id: "lead",
		name: "Crew lead",
		heads: 1,
		pay: 84_000,
		lo: 75_000,
		hi: 92_000,
	},
	{
		kind: "group",
		id: "ft",
		name: "Field Technicians",
		roles: [
			{ id: "sr", name: "Senior tech", heads: 2, pay: 71_000, lo: 65_000, hi: 78_000 },
			{ id: "tech", name: "Field tech", heads: 3, pay: 62_000, lo: 55_000, hi: 68_000 },
			{ id: "jr", name: "Junior tech", heads: 1, pay: 52_000, lo: 46_000, hi: 58_000 },
		],
	},
	{
		kind: "role",
		id: "disp",
		name: "Dispatcher",
		heads: 1,
		pay: 54_000,
		lo: 48_000,
		hi: 60_000,
	},
	{
		kind: "role",
		id: "office",
		name: "Office admin",
		heads: 1,
		pay: 47_000,
		lo: 42_000,
		hi: 52_000,
	},
];

// ── The starting states ─────────────────────────────────────────────

export const START_STATES: readonly {
	readonly label: string;
	readonly start: readonly StartCard[];
}[] = [
	{
		label: "A 1-head role card",
		start: [
			{
				kind: "role",
				id: "tech",
				name: "Field tech",
				heads: 1,
				pay: 71_000,
				lo: 60_000,
				hi: 75_000,
			},
		],
	},
	{
		label: "A 2-head role card",
		start: [
			{
				kind: "role",
				id: "sr",
				name: "Senior tech",
				heads: 2,
				pay: 71_000,
				lo: 65_000,
				hi: 78_000,
			},
		],
	},
	{
		label: "A group of two roles",
		start: [
			{
				kind: "group",
				id: "ft",
				name: "Field Technicians",
				roles: [
					{
						id: "sr",
						name: "Senior tech",
						heads: 2,
						pay: 71_000,
						lo: 65_000,
						hi: 78_000,
					},
					{
						id: "tech",
						name: "Field tech",
						heads: 1,
						pay: 62_000,
						lo: 55_000,
						hi: 68_000,
					},
				],
			},
		],
	},
	{
		label: "Two groups of two roles",
		start: [
			{
				kind: "group",
				id: "ft",
				name: "Field Technicians",
				roles: [
					{
						id: "sr",
						name: "Senior tech",
						heads: 2,
						pay: 71_000,
						lo: 65_000,
						hi: 78_000,
					},
					{
						id: "tech",
						name: "Field tech",
						heads: 1,
						pay: 62_000,
						lo: 55_000,
						hi: 68_000,
					},
				],
			},
			{
				kind: "group",
				id: "ap",
				name: "Apprentices",
				roles: [
					{
						id: "jo",
						name: "Jo Reyes",
						heads: 1,
						pay: 39_000,
						lo: 35_000,
						hi: 44_000,
					},
					{
						id: "sam",
						name: "Sam Cole",
						heads: 1,
						pay: 40_000,
						lo: 35_000,
						hi: 44_000,
					},
				],
			},
		],
	},
	{ label: "A group of three between cards", start: BETWEEN },
];

export const DialCardStripShowcase: Component = () => (
	<div class="component-section">
		<h2>DialCardStrip — Composite (Depth 3)</h2>
		<p class="text-meta">
			A no-wrap strip of dial cards, one open at a time. Press a group's column:
			the other cards slide out, then its roles roll out and the axis zooms.
			Its roles slide in one after another, and a count strip on each side
			says how many cards are hidden there: press it to close the group. Press
			the group again to reverse. The `payroll-dial-strip` bench shows five
			starting states.
		</p>
		<Column>
			<DialStripFrame>
				<PayrollStripScreen start={BETWEEN} />
			</DialStripFrame>
		</Column>
	</div>
);
