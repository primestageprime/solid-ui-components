// Constraints first: the page's needs, the SUI parts that might meet them, how
// far the picked parts meet each need, and where the parts land in a layout.
// Pure: a page gives data, and every status is worked out from the picks again,
// never stored, so a pick, a changed rule or a changed part re-judges at once.
import type { Component } from "solid-js";
import { type Level, type People, type Scope, type Standing, type Statement, type Who, changesIn, current, isLaw } from "./model";

/** Why a claim that a need is met can be trusted. A pick alone is not
 *  evidence, nor is an empty `breaks` or `against` (Adlai, 2026-12-23).
 *  `checked`: a type or a test proves it, named. `judged`: a person looked,
 *  named, on a day. Anything without one of these is "not checked". */
export type Day = `${number}-${number}-${number}`;
export type Evidence =
  | { readonly kind: "checked"; readonly check: string }
  | { readonly kind: "judged"; readonly who: Extract<keyof People, string>; readonly on: Day };
export const checkedBy = (check: string): Evidence => ({ kind: "checked", check });
export const judgedBy = (who: Extract<keyof People, string>, on: Day): Evidence => ({ kind: "judged", who, on });

/** How a need is met. `part`: one picked part meets it. `parts`: every picked
 *  part must keep to it (a company rule such as a date format). `layout`: the
 *  chosen layout keeps it or not (cash flow on top). `behaviour`: a question,
 *  answered in a round (when to save), not by a part. */
export type Judged = "part" | "parts" | "layout" | "behaviour";

/** One need of the view: a topic that holds there, with where it came from. */
export interface Need<Id extends string> {
  readonly id: Id;
  readonly says: Statement;
  /** Claude filled in the problem. */
  readonly guessed: boolean;
  readonly by: Who;
  /** Its home: the widest level where it was said. */
  readonly level: Level;
  /** A law: breaking it misleads people about money or shows something private. Only a person, asked "are you absolutely sure?", overrides it. */
  readonly law: boolean;
  readonly judged: Judged;
  /** Overridden on the way down: by whom, where and why, newest first. */
  readonly overrides: readonly { readonly level: Level; readonly by: Who; readonly because: string }[];
}

/** Where a topic was first said: its home level, whatever overrode it since. */
const homeOf = (s: Standing): Level => (s.kind === "said" ? s.said.at.level : homeOf(s.over[0]));
const WIDE_FIRST: readonly Level[] = ["company", "library", "component", "app type", "app", "section", "view"];
/** The view's needs, widest level first. A dropped topic is no need. A topic
 *  not named in `judged` is met by a part. */
export const needsOf = <Id extends string>(view: Scope<"view", Id>, judged: Partial<Record<Id, Judged>> = {}): readonly Need<Id>[] =>
  (Object.entries(view.holds) as [Id, Scope<"view", Id>["holds"][Id]][])
    .flatMap(([id, standing]) => {
      const now = current(standing);
      return now === null ? [] : [{
        id, says: now, guessed: now.guessed, by: now.by, level: homeOf(standing), law: isLaw(standing), judged: (judged as Partial<Record<string, Judged>>)[id] ?? "part",
        overrides: changesIn(standing).map(({ change }) => ({ level: change.at.level, by: change.by, because: change.because })),
      }];
    })
    .sort((a, b) => WIDE_FIRST.indexOf(a.level) - WIDE_FIRST.indexOf(b.level));

/** A SUI part, or a composition of SUI parts, offered for some needs. */
export interface Candidate<Id extends string> {
  readonly part: string;
  /** The needs it meets in full. */
  readonly covers: readonly Id[];
  /** What it does that no need asks for: going over. */
  readonly over: readonly string[];
  /** Needs it touches but doesn't fully meet, and what it lacks, in words. */
  readonly short: readonly { readonly need: Id; readonly lacks: string }[];
  /** Rules for every part (`judged: "parts"`) that it breaks, and how. */
  readonly breaks: readonly { readonly need: Id; readonly how: string }[];
  /** For each need it claims (`covers`, or a rule it keeps), what proves it. */
  readonly evidence?: Readonly<Partial<Record<Id, Evidence>>>;
  readonly why: string;
  /** A live render on the page's sample data. */
  readonly demo: Component;
}

/** "The largest, most comprehensive SUI component that meets the needs in
 *  question without going over" (2026-12-22): meets this need, then most needs
 *  met, then least over, then fewest shortfalls. It ignores how much data there
 *  is and how people work, so the person still picks. */
export const candidatesFor = <Id extends string>(all: readonly Candidate<Id>[], need: Id): readonly Candidate<Id>[] =>
  all
    .filter((c) => c.covers.includes(need) || c.short.some((s) => s.need === need) || c.breaks.some((b) => b.need === need))
    .slice()
    .sort((a, b) =>
      Number(b.covers.includes(need)) - Number(a.covers.includes(need)) ||
      b.covers.length - a.covers.length || a.over.length - b.over.length || a.short.length - b.short.length);

/** How two needs bear on each other. These decide which layouts are possible:
 *  a layout that hides one side of "must be seen with" breaks it. */
export type RelationKind = "controls" | "limits" | "must be seen with" | "is the detail of";
export interface Relation<Id extends string> {
  readonly a: Id;
  readonly kind: RelationKind;
  readonly b: readonly Id[];
  readonly why: string;
  readonly by: Who;
}

/** One part per need; one pick fills every need the part covers. */
export type Picks<Id extends string> = Readonly<Partial<Record<Id, string>>>;
export const none = <Id extends string>(): Picks<Id> => ({}) as Picks<Id>;
export const picked = <Id extends string>(picks: Picks<Id>, c: Candidate<Id>, need: Id): Picks<Id> =>
  ({ ...picks, ...Object.fromEntries([...c.covers, need].map((n) => [n, c.part])) });
export const largestFits = <Id extends string>(needs: readonly Need<Id>[], all: readonly Candidate<Id>[]): Picks<Id> =>
  needs.filter((n) => n.judged === "part").reduce((p: Picks<Id>, n): Picks<Id> => {
    const best = candidatesFor(all, n.id)[0];
    return best?.covers.includes(n.id) && p[n.id] === undefined ? picked(p, best, n.id) : p;
  }, none<Id>());
export const chosenOf = <Id extends string>(picks: Picks<Id>, all: readonly Candidate<Id>[]): readonly Candidate<Id>[] => {
  const names = new Set(Object.values(picks));
  return all.filter((c) => names.has(c.part));
};

// ── Layouts: needs whose parts share a region. A part goes in the first region
// that holds one of its needs, once; an empty region is not drawn, so a bigger
// part makes a simpler page.
export interface Region<Id extends string> {
  readonly needs: readonly Id[];
  /** 0 shrink-wraps its parts; more is a grow share. */
  readonly grow: number;
  /** Its parts take turns behind tabs, instead of all showing. */
  readonly oneAtATime?: boolean;
}
export interface Column<Id extends string> { readonly grow: number; readonly regions: readonly Region<Id>[] }
/** A band of the page. `place` names the SUI bar it stands for, drawn as that
 *  bar draws: "app-header" bare (AppTopBar has its own rule), "sub-header" in
 *  SUI's SubHeader, first column at the start and the rest at the end. */
export interface Band<Id extends string> { readonly grow: number; readonly columns: readonly Column<Id>[]; readonly place?: "app-header" | "sub-header" }
export interface Layout<Id extends string> {
  readonly name: string;
  readonly trade: string;
  /** Needs it goes against, with what it does instead. */
  readonly against: readonly { readonly need: Id; readonly instead: string }[];
  /** For each need it claims to keep, what proves it. */
  readonly evidence?: Readonly<Partial<Record<Id, Evidence>>>;
  /** Bands from top to bottom, each a row of columns. */
  readonly rows: readonly Band<Id>[];
}
export interface Placed<Id extends string> { readonly region: Region<Id>; readonly parts: readonly Candidate<Id>[] }

export const regionsOf = <Id extends string>(l: Layout<Id>): readonly Region<Id>[] => l.rows.flatMap((r) => r.columns.flatMap((c) => c.regions));
export const placeAll = <Id extends string>(regions: readonly Region<Id>[], partFor: (n: Id) => Candidate<Id> | undefined): ReadonlyMap<Region<Id>, Placed<Id>> =>
  regions.reduce<{ readonly seen: ReadonlySet<string>; readonly out: ReadonlyMap<Region<Id>, Placed<Id>> }>(({ seen, out }, region) => {
    const parts = [...new Set(region.needs.flatMap((n) => partFor(n) ?? []))].filter((c) => !seen.has(c.part));
    return { seen: new Set([...seen, ...parts.map((c) => c.part)]), out: new Map([...out, [region, { region, parts }]]) };
  }, { seen: new Set(), out: new Map() }).out;
/** The layouts that differ with these parts: two that place them alike are one. */
export const distinctLayouts = <Id extends string>(all: readonly Layout<Id>[], partFor: (n: Id) => Candidate<Id> | undefined): readonly Layout<Id>[] => {
  const shape = (l: Layout<Id>): string => {
    const placed = placeAll(regionsOf(l), partFor);
    return JSON.stringify(l.rows.map((r) => r.columns.map((c) => c.regions.map((x) => placed.get(x)!.parts.map((p) => p.part)).filter((p) => p.length)).filter((c) => c.length)).filter((r) => r.length));
  };
  const shapes = all.map(shape);
  return all.filter((_, i) => shapes.indexOf(shapes[i]!) === i);
};

// ── Status: how far the picks meet a need, and how sure we are. Always derived.
/** A claim that a need is met: who claims it, and its evidence, if any. */
export type Claim = { readonly by: string };
export type Status =
  | (Claim & { readonly kind: "checked"; readonly check: string })
  | (Claim & { readonly kind: "judged"; readonly who: string; readonly on: string })
  | (Claim & { readonly kind: "unchecked" })
  | { readonly kind: "partly"; readonly by: string; readonly lacks: string }
  | { readonly kind: "open" };
/** A pick or layout says it meets the need, checked or not. */
export const claimed = (s: Status): boolean => s.kind === "checked" || s.kind === "judged" || s.kind === "unchecked";
const claimOf = (by: string, e: Evidence | undefined): Status =>
  e === undefined ? { kind: "unchecked", by } :
  e.kind === "checked" ? { kind: "checked", by, check: e.check } : { kind: "judged", by, who: e.who, on: e.on };
/** Every part must keep a rule: the claim is only as sure as its least sure part. */
const weakest = (by: string, es: readonly (Evidence | undefined)[]): Status =>
  es.some((e) => e === undefined) ? { kind: "unchecked", by } :
  es.every((e) => e!.kind === "checked") ? { kind: "checked", by, check: es.map((e) => (e as { check: string }).check).join("; ") } :
  { kind: "judged", by, who: [...new Set(es.flatMap((e) => e!.kind === "judged" ? [e!.who] : []))].join(", "), on: es.flatMap((e) => e!.kind === "judged" ? [e!.on] : []).sort()[0]! };

export interface Judging<Id extends string> {
  readonly picks: Picks<Id>;
  readonly chosen: readonly Candidate<Id>[];
  readonly layout: Layout<Id> | undefined;
  /** Behaviour needs that a round has settled, with the answer. */
  readonly answered: Readonly<Partial<Record<Id, string>>>;
}
const first = <A>(xs: readonly A[], preferred: (a: A) => boolean): A | undefined => xs.find(preferred) ?? xs[0];
export const judge = <Id extends string>(n: Need<Id>, j: Judging<Id>): Status => {
  const mine = (c: Candidate<Id>) => c.part === j.picks[n.id];
  switch (n.judged) {
    case "part": {
      const by = first(j.chosen.filter((c) => c.covers.includes(n.id)), mine);
      if (by) return claimOf(by.part, by.evidence?.[n.id]);
      const short = first(j.chosen.filter((c) => c.short.some((s) => s.need === n.id)), mine);
      return short ? { kind: "partly", by: short.part, lacks: short.short.find((s) => s.need === n.id)!.lacks } : { kind: "open" };
    }
    case "parts": {
      const breaker = j.chosen.find((c) => c.breaks.some((b) => b.need === n.id));
      if (breaker) return { kind: "partly", by: breaker.part, lacks: breaker.breaks.find((b) => b.need === n.id)!.how };
      return j.chosen.length ? weakest("every picked part", j.chosen.map((c) => c.evidence?.[n.id])) : { kind: "open" };
    }
    case "layout": {
      if (!j.layout) return { kind: "open" };
      const against = j.layout.against.find((x) => x.need === n.id);
      const overriddenHere = n.overrides.some((o) => o.level === "view");
      return against && !overriddenHere ? { kind: "partly", by: `the layout "${j.layout.name}"`, lacks: against.instead } : claimOf(`the layout "${j.layout.name}"`, j.layout.evidence?.[n.id]);
    }
    case "behaviour": {
      const a = j.answered[n.id];
      return a === undefined ? { kind: "open" } : { kind: "unchecked", by: `the answer "${a}"` };
    }
  }
};
export const statusWords = (n: Need<string>, s: Status): string =>
  s.kind === "checked" ? `Checked by ${s.check}: ${s.by}` :
  s.kind === "judged" ? `Judged by ${s.who} on ${s.on}: ${s.by}` :
  s.kind === "unchecked" ? `Claimed by ${s.by}, not checked` :
  s.kind === "partly" ? `${n.judged === "part" ? "Partly met by" : "Not kept by"} ${s.by}: ${s.lacks}` :
  n.judged === "behaviour" ? "Not answered yet" : n.judged === "layout" ? "Pick a layout" : "Nothing picked meets this yet";
