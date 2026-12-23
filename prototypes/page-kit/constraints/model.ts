// Layered constraints: the whole model. Pure, no dependencies.
// DRAFT: designed in the "Design layered constraints across all apps" run and
// still open there; this kit copy is the one copy, edited here from now on.
//
// A constraint is a topic and what holds for it. A scope is worth exactly one
// thing: what holds in it, which is what holds above with its own layer applied.
// Company, app, section and view nest. An app also has one or more app types.
// They have no order: if two of them speak on one topic, the app must settle it
// with an override. So there is no precedence rule, and nothing stored that
// could go stale.
//
// Components are the other branch under the company: company, library, component.
// A component inherits the company's constraints like an app does, and can't
// name an app or anything said in one. What holds only in some context is said
// by that context: the app, section or view.

/** Only `replaced` and `dropped` can make a Change, so none skips the reason check. */
declare const checked: unique symbol;

/** Two branches under the company, each from widest to narrowest. */
export type Level = "company" | "app type" | "app" | "section" | "view" | "library" | "component";

/** The people whose words can be constraints. Empty here: whoever writes the
 *  constraints adds their names to it, so a misspelt name doesn't compile. */
export interface People {}
/** Whose words these are. "Claude" marks a proposal nobody has agreed to yet. */
export type Person = Extract<keyof People, string>;
export type Who = Person | "Claude";

/** Text a person typed, once checked. */
export type NonBlank = string & { readonly [checked]: true };
export const nonBlank = (s: string): NonBlank | null => (s.trim() === "" ? null : (s.trim() as NonBlank));
/** Text that isn't blank: written out in the source, or checked by `nonBlank`. */
type Written<S extends string> = S extends NonBlank ? S : string extends S ? never : S extends "" | " " | `${" "}${" "}${string}` ? never : S;

/** A law misleads people about money, or shows them something private, when
 *  broken. Everything else is a default. */
export interface Said { readonly by: Who; readonly says: string; readonly law?: true }
export type Change =
  | { readonly kind: "replaced"; readonly by: Who; readonly says: string; readonly because: string; readonly wrong?: string; readonly [checked]: true }
  | { readonly kind: "dropped"; readonly by: Who; readonly because: string; readonly wrong?: string; readonly [checked]: true };

export const says = <const S extends string>(by: Who, text: S & Written<S>): Said => ({ by, says: text });
export const replaced = <const S extends string, const R extends string>(
  o: { readonly by: Who; readonly says: S & Written<S>; readonly because: R & Written<R> },
): Change => ({ kind: "replaced", ...o }) as unknown as Change;
export const dropped = <const R extends string>(o: { readonly by: Who; readonly because: R & Written<R> }): Change =>
  ({ kind: "dropped", ...o }) as unknown as Change;

/** Only a person makes a law. */
export const law = <const S extends string>(by: Person, text: S & Written<S>): Said => ({ by, says: text, law: true });
/** Overriding a law takes a person who was asked "are you absolutely sure?", and
 *  told what goes `wrong`. Never write one that nobody answered. No `says` drops it. */
export const sure = <const R extends string, const W extends string, const S extends string = never>(
  o: { readonly by: Person; readonly because: R & Written<R>; readonly wrong: W & Written<W>; readonly says?: S & Written<S> },
): Change => ({ kind: o.says === undefined ? "dropped" : "replaced", ...o }) as unknown as Change;

/** Where something was said: the names from the company down. */
export interface Place { readonly level: Level; readonly path: readonly string[] }
export type Placed<A> = A & { readonly at: Place };

/** What holds for one topic, with its whole history: said, or changed over what
 *  held before. A change is over two or more only where app types disagreed. */
export type Standing =
  | { readonly kind: "said"; readonly said: Placed<Said> }
  | { readonly kind: "changed"; readonly change: Placed<Change>; readonly over: readonly [Standing, ...Standing[]] };
export type Holding<T extends string> = { readonly [K in T]: Standing };

export interface Scope<L extends Level, T extends string> { readonly place: Place & { readonly level: L }; readonly holds: Holding<T> }
/** An app type also knows which topics it speaks on itself: `S`. */
export interface AppType<T extends string, S extends string> extends Scope<"app type", T> { readonly speaks: readonly S[] }

/** Topics that are new here: one that already holds above is not addable. */
type New<A, T extends string> = { readonly [K in keyof A]: K extends T ? never : Said };
/** Overrides of inherited topics only. */
type Inherited<O, T extends string> = { readonly [K in keyof O]: K extends T ? Change : never };
type Names<A> = Extract<keyof A, string>;

interface Layer<T extends string, A, O> { readonly adds?: A & New<A, T>; readonly overrides?: O & Inherited<O, T> }

const mapValues = <A, B>(r: object, f: (a: A, k: string) => B): Readonly<Record<string, B>> =>
  Object.fromEntries(Object.entries(r).map(([k, a]) => [k, f(a as A, k)]));
/** A law stays one however often it's overridden. Defaults and laws take different overrides. */
export const isLaw = (s: Standing): boolean => (s.kind === "said" ? s.said.law === true : s.over.some(isLaw));
/** The one step everything is built from: a layer over what held, per topic. */
const applied = (place: Place, above: Readonly<Record<string, readonly [Standing, ...Standing[]]>>, layer: { readonly adds?: object; readonly overrides?: object }) => {
  // The types refuse both of these too, unless a layer's type was widened on the way here.
  const where = place.path.join(" > ");
  const restated = Object.keys(layer.adds ?? {}).filter((t) => Object.hasOwn(above, t));
  if (restated.length > 0) throw new Error(`${where} restates what it inherits: ${restated.join(", ")}. Use overrides, with a reason.`);
  const unknown = Object.keys(layer.overrides ?? {}).filter((t) => !Object.hasOwn(above, t));
  if (unknown.length > 0) throw new Error(`${where} overrides what it doesn't inherit: ${unknown.join(", ")}.`);
  const changes = (layer.overrides ?? {}) as Readonly<Record<string, Change>>;
  const misplaced = Object.entries(changes).filter(([t, c]) => above[t]!.some(isLaw) !== (c.wrong !== undefined)).map(([t]) => t);
  if (misplaced.length > 0) throw new Error(`${where}: ${misplaced.join(", ")}. A law is overridden with sure(), a default with replaced() or dropped().`);
  return {
    ...mapValues<readonly [Standing, ...Standing[]], Standing>(above, (over, topic) => {
      const change = changes[topic];
      return change ? { kind: "changed", change: { ...change, at: place }, over } : over[0];
    }),
    ...mapValues<Said, Standing>(layer.adds ?? {}, (said) => ({ kind: "said", said: { ...said, at: place } })),
  };
};
const alone = (holds: object) => mapValues<Standing, readonly [Standing]>(holds, (s) => [s]);
const under = <L extends Level>(level: L, parent: Scope<Level, string>, name: string) => ({ level, path: [...parent.place.path, name] });

export const company = <const A extends Record<string, Said>>(name: string, adds: A): Scope<"company", Names<A>> => {
  const place = { level: "company", path: [name] } as const;
  return { place, holds: applied(place, {}, { adds }) as Holding<Names<A>> };
};

export const appType = <T extends string, const A extends object = {}, const O extends object = {}>(
  of: Scope<"company", T>, name: string, layer: Layer<T, A, O> = {},
): AppType<T | Names<A>, Names<A> | Names<O>> => {
  const place = under("app type", of, name);
  return {
    place, holds: applied(place, alone(of.holds), layer) as Holding<T | Names<A>>,
    speaks: Object.keys({ ...layer.adds, ...layer.overrides }) as (Names<A> | Names<O>)[],
  };
};

/** A component library. What it says holds for each of its components, and for no app. */
export const library = <T extends string, const A extends object = {}, const O extends object = {}>(
  of: Scope<"company", T>, name: string, layer: Layer<T, A, O> = {},
): Scope<"library", T | Names<A>> => {
  const place = under("library", of, name);
  return { place, holds: applied(place, alone(of.holds), layer) as Holding<T | Names<A>> };
};

type AnyType = AppType<string, string>;
type Held<Ts extends readonly AnyType[]> = { [I in keyof Ts]: Names<Ts[I]["holds"]> }[number];
/** Topics that two or more of these types speak on. */
type Disputed<Ts extends readonly unknown[], Seen = never> =
  Ts extends readonly [infer H extends AnyType, ...infer R] ? (H["speaks"][number] & Seen) | Disputed<R, Seen | H["speaks"][number]> : never;
type Settles<D extends string> = [D] extends [never] ? {} : { readonly overrides: { readonly [K in D]: Change } };

/** An app of one or more types. Every topic its types disagree on must be in `overrides`. */
export const app = <const Ts extends readonly [AnyType, ...AnyType[]], const A extends object = {}, const O extends object = {}>(
  types: Ts, name: string, layer: Layer<Held<Ts>, A, O> & Settles<Disputed<Ts>>,
): Scope<"app", Held<Ts> | Names<A>> => {
  const place = { level: "app", path: [types[0].place.path[0]!, name] } as const;
  const topics = [...new Set(types.flatMap((t) => Object.keys(t.holds)))];
  const above = Object.fromEntries(topics.map((t) => {
    const spoken = types.filter((x) => x.speaks.includes(t));
    // Nobody spoke: it's the company's, and the same in each type.
    return [t, (spoken.length > 0 ? spoken : types.slice(0, 1)).map((x) => x.holds[t]!) as unknown as readonly [Standing, ...Standing[]]];
  }));
  return { place, holds: applied(place, above, layer) as Holding<Held<Ts> | Names<A>> };
};

interface Below { readonly app: "section"; readonly section: "view"; readonly library: "component" }
const BELOW: Below = { app: "section", section: "view", library: "component" };
/** A section of an app, a view of a section, or a component of a library. */
export const within = <L extends keyof Below, T extends string, const A extends object = {}, const O extends object = {}>(
  parent: Scope<L, T>, name: string, layer: Layer<T, A, O> = {},
): Scope<Below[L], T | Names<A>> => {
  const place = under(BELOW[parent.place.level], parent, name) as Place & { readonly level: Below[L] };
  return { place, holds: applied(place, alone(parent.holds), layer) as Holding<T | Names<A>> };
};

// ---- Reading it -------------------------------------------------------------

/** What holds now, or null once dropped. */
export const current = (s: Standing): Placed<Said> | null =>
  s.kind === "said" ? s.said : s.change.kind === "dropped" ? null : s.change;
/** Every change in its history, the newest first. */
export const changesIn = (s: Standing): readonly Extract<Standing, { kind: "changed" }>[] =>
  s.kind === "said" ? [] : [s, ...s.over.flatMap(changesIn)];

/** One override, what held before it (more than one if app types disagreed),
 *  and every view or component it reaches. */
export interface Overriding {
  readonly topic: string;
  readonly change: Placed<Change>;
  readonly over: readonly (Placed<Said> | null)[];
  readonly reaches: readonly Place[];
}
/** Every override in these views and components, once each. This is "where have we overridden it, and why". */
export const overriding = (ends: readonly Scope<"view" | "component", string>[]): readonly Overriding[] => {
  const all = ends.flatMap((end) => Object.entries(end.holds).flatMap(([topic, s]) => changesIn(s).map(({ change, over }) => ({
    key: JSON.stringify([topic, change.at.level, change.at.path]), topic, change, over: over.map(current), end: end.place,
  }))));
  const groups = all.reduce<ReadonlyMap<string, readonly (typeof all)[number][]>>((g, o) => new Map([...g, [o.key, [...(g.get(o.key) ?? []), o]]]), new Map());
  return [...groups.values()].map((os) => {
    const { topic, change, over } = os[0]!;
    return { topic, change, over, reaches: os.map((o) => o.end) };
  });
};
/** An override that says what already held, or drops what was dropped: it changes nothing. */
export const idle = (o: Overriding): boolean =>
  o.over.every((was) => (o.change.kind === "dropped" ? was === null : was?.says === o.change.says));

/** Every scope of one level that a module exports, by its name there. */
export type AtLevel<L extends Level, M> = { readonly [K in keyof M as M[K] extends Scope<L, string> ? K : never]: M[K] };
export const atLevel = <const L extends Level, M extends object>(level: L, module: M): AtLevel<L, M> =>
  Object.fromEntries(Object.entries(module).filter(([, x]) => (x as Partial<Scope<Level, string>> | null)?.place?.level === level)) as AtLevel<L, M>;
