// Narrowing: which answers are still possible, given the ones already given.
// DRAFT, from the same run as model.ts.
// Pure, no dependencies, and order-free: the only state is the set of answers a
// person gave. Everything else is worked out from it again after each one, so
// taking an answer back undoes exactly what followed from it.

/** A question with a closed list of answers. An answer's text is what the
 *  constraint says once chosen. */
export interface Question { readonly ask: string; readonly answers: Readonly<Record<string, string>> }
export type Questions = Readonly<Record<string, Question>>;
export type Topic<Q> = Extract<keyof Q, string>;
type Answer<Q, T> = T extends keyof Q ? Q[T] extends { readonly answers: infer A } ? Extract<keyof A, string> : never : never;
/** Some topics, each with one of its own answers. */
export type Answers<Q> = { readonly [T in Topic<Q>]?: Answer<Q, T> };

/** Answers that can't all hold together. It has no direction, so whichever is
 *  given first narrows the rest. */
export interface Never<Q> { readonly together: Answers<Q>; readonly because: string }

/** One thing an exclusion rests on: an answer someone gave, or a rule. */
export type Ground<Q> =
  | { readonly kind: "answer"; readonly topic: Topic<Q>; readonly answer: string }
  | { readonly kind: "rule"; readonly rule: Never<Q> };
/** A smallest set of grounds that is enough to exclude it. */
export type Why<Q> = readonly Ground<Q>[];

export type Status<Q> =
  | { readonly kind: "given"; readonly answer: string }
  | { readonly kind: "follows"; readonly answer: string; readonly why: Why<Q> }
  | { readonly kind: "open"; readonly left: readonly string[]; readonly out: readonly { readonly answer: string; readonly why: Why<Q> }[] };
export type Narrowed<Q> =
  | { readonly kind: "conflict"; readonly why: Why<Q> }
  | { readonly kind: "possible"; readonly status: { readonly [T in Topic<Q>]: Status<Q> } };

type Picked = Readonly<Record<string, string>>;
const pickedOf = <Q>(why: Why<Q>): Picked => Object.fromEntries(why.flatMap((g) => (g.kind === "answer" ? [[g.topic, g.answer]] : [])));

/** One way to answer everything that keeps these grounds, or null. It only
 *  tries questions a rule still ties down, the one with the fewest answers left
 *  first, so a dead end shows at once. */
const solve = <Q extends Questions>(qs: Q, grounds: Why<Q>, picked: Picked = pickedOf(grounds)): Picked | null => {
  const rules = grounds.flatMap((g) => (g.kind === "rule" ? [Object.entries(g.rule.together) as [string, string][]] : []));
  const search = (p: Picked): Picked | null => {
    const live = rules.filter((r) => r.every(([t, a]) => !(t in p) || p[t] === a)).map((r) => r.filter(([t]) => !(t in p)));
    if (live.some((r) => r.length === 0)) return null;
    const barred = new Set(live.flatMap((r) => (r.length === 1 ? [r[0]!.join("\n")] : [])));
    const next = [...new Set(live.flatMap((r) => r.map(([t]) => t)))]
      .map((t) => ({ t, left: Object.keys(qs[t]!.answers).filter((a) => !barred.has(`${t}\n${a}`)) }))
      .reduce<{ readonly t: string; readonly left: readonly string[] } | null>((min, q) => (min === null || q.left.length < min.left.length ? q : min), null);
    if (next === null) return { ...Object.fromEntries(Object.entries(qs).map(([t, q]) => [t, Object.keys(q.answers)[0]!])), ...p };
    for (const a of next.left) { const found = search({ ...p, [next.t]: a }); if (found) return found; }
    return null;
  };
  return search(picked);
};
const possible = <Q extends Questions>(qs: Q, grounds: Why<Q>, picked?: Picked): boolean => solve(qs, grounds, picked) !== null;
/** Leave out every ground that isn't needed. What stays is enough, and all of it is needed. */
const smallest = <Q>(grounds: Why<Q>, impossible: (g: Why<Q>) => boolean): Why<Q> =>
  grounds.reduce<Why<Q>>((kept, g) => { const without = kept.filter((k) => k !== g); return impossible(without) ? without : kept; }, grounds);

const groundsOf = <Q extends Questions>(rules: readonly Never<Q>[], given: Answers<Q>): Why<Q> => [
  ...Object.entries(given).map(([topic, answer]) => ({ kind: "answer", topic: topic as Topic<Q>, answer: answer as string }) as const),
  ...rules.map((rule) => ({ kind: "rule", rule }) as const),
];
/** Every question's answers that are still possible. One solution shows many at
 *  once, so only answers no solution has shown yet are tried. */
const leftIn = <Q extends Questions>(qs: Q, grounds: Why<Q>): Readonly<Record<string, readonly string[]>> => {
  const given = pickedOf(grounds);
  const pairs = Object.entries(qs).flatMap(([t, q]) => Object.keys(q.answers).map((a) => [t, a] as const));
  const shown = pairs.reduce<readonly Picked[]>((seen, [t, a]) => {
    if (seen.some((p) => p[t] === a) || (t in given && given[t] !== a)) return seen;
    const found = solve(qs, grounds, { ...given, [t]: a });
    return found ? [...seen, found] : seen;
  }, []);
  return mapAnswers(qs, (t, a) => shown.some((p) => p[t] === a));
};
const mapAnswers = (qs: Questions, keep: (t: string, a: string) => boolean): Readonly<Record<string, readonly string[]>> =>
  Object.fromEntries(Object.entries(qs).map(([t, q]) => [t, Object.keys(q.answers).filter((a) => keep(t, a))]));

export const narrow = <const Q extends Questions>(qs: Q, rules: readonly Never<Q>[], given: Answers<Q>): Narrowed<Q> => {
  const grounds = groundsOf(rules, given);
  if (!possible(qs, grounds)) return { kind: "conflict", why: smallest(grounds, (g) => !possible(qs, g)) };
  const lefts = leftIn(qs, grounds);
  const statusOf = (t: string): Status<Q> => {
    const answer = (given as Picked)[t];
    if (answer !== undefined) return { kind: "given", answer };
    const holds = (a: string) => (g: Why<Q>): boolean => possible(qs, g, { ...pickedOf(g), [t]: a });
    const all = Object.keys(qs[t]!.answers);
    const left = lefts[t]!;
    const out = all.filter((a) => !left.includes(a)).map((a) => ({ answer: a, why: smallest(grounds, (g) => !holds(a)(g)) }));
    return left.length === 1 ? { kind: "follows", answer: left[0]!, why: [...new Set(out.flatMap((o) => o.why))] } : { kind: "open", left, out };
  };
  return { kind: "possible", status: Object.fromEntries(Object.keys(qs).map((t) => [t, statusOf(t)])) as { readonly [T in Topic<Q>]: Status<Q> } };
};

const openIn = <Q extends Questions>(qs: Q, rules: readonly Never<Q>[], given: Answers<Q>): readonly (readonly [Topic<Q>, readonly string[]])[] =>
  (Object.entries(leftIn(qs, groundsOf(rules, given))) as [Topic<Q>, readonly string[]][]).filter(([t, left]) => !(t in given) && left.length > 1);
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);
/** The open questions, first the one that leaves the least to choose, on average over its answers. */
export const inOrder = <const Q extends Questions>(qs: Q, rules: readonly Never<Q>[], given: Answers<Q>): readonly Topic<Q>[] =>
  openIn(qs, rules, given)
    .map(([t, left]) => ({ t, cost: sum(left.map((a) => sum(openIn(qs, rules, { ...given, [t]: a }).map(([, l]) => l.length)))) / left.length }))
    .sort((a, b) => a.cost - b.cost).map(({ t }) => t);
