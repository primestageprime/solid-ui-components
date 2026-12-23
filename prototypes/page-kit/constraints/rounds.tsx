// Short rounds (2026-12-23): the person answers in any order; each answer
// narrows the rest, and nothing that follows from earlier answers is asked.
// The only state is the answers given (narrow.ts works out the rest), so taking
// one back undoes exactly what followed from it. An answer said in the thread
// is an answer too: put it in `given` and rebuild.
// Every question also takes "I don't know yet" (Adlai, 2026-12-23): it is not
// an answer, so it narrows nothing; the question moves to a "Not known yet"
// list under the open ones, where it can be answered whenever it is known.
import { type Component, For, Show } from "solid-js";
import { OutlinedButton, SmallGhostButton } from "../../../src/index";
import { createKept } from "./kept";
import { type Answers, type Never, type Questions, type Status, type Topic, type Why, inOrder, narrow } from "./narrow";

/** The answers, kept where Claude can read them back (kept.ts). An answer an
 *  older page stored that no longer fits a question is dropped. */
export const createAnswers = <const Q extends Questions>(name: string, qs: Q) =>
  createKept<Answers<Q>>(name, (raw) => (typeof raw === "object" && raw !== null
    ? Object.fromEntries(Object.entries(raw).filter(([t, a]) => typeof a === "string" && qs[t]?.answers[a] !== undefined))
    : {}) as Answers<Q>);

/** The questions the person doesn't know the answer to yet, kept like the
 *  answers. A topic no longer asked is dropped. */
export const createNotYet = <const Q extends Questions>(name: string, qs: Q) =>
  createKept<readonly Topic<Q>[]>(`${name}-not-yet`, (raw) => (Array.isArray(raw)
    ? raw.filter((t): t is Topic<Q> => typeof t === "string" && qs[t] !== undefined)
    : []));

/** The words on the button, and in what is sent to Claude. */
export const NOT_YET = "I don't know yet";

/** The answers as "question → answer" text, for SendRound; a question not
 *  known yet says so. */
export const saidOf = <Q extends Questions>(qs: Q, given: Answers<Q>, notYet: readonly Topic<Q>[] = []): Readonly<Record<string, string>> => ({
  ...Object.fromEntries(notYet.map((t) => [qs[t]!.ask, NOT_YET])),
  ...Object.fromEntries(Object.entries(given).flatMap(([t, a]) => (typeof a === "string" ? [[qs[t]!.ask, qs[t]!.answers[a] ?? a]] : []))),
});

export interface RoundsProps<Q extends Questions> {
  readonly questions: Q;
  readonly rules: readonly Never<Q>[];
  readonly given: Answers<Q>;
  readonly onChange: (next: Answers<Q>) => void;
  /** Questions the person said they don't know yet (createNotYet). */
  readonly notYet: readonly Topic<Q>[];
  readonly onNotYet: (next: readonly Topic<Q>[]) => void;
}

export const Rounds = <const Q extends Questions>(p: RoundsProps<Q>) => {
  type Open = Extract<Status<Q>, { kind: "open" }>;
  const statusOf = (t: string): Status<Q> | null => { const r = result(); return r.kind === "possible" ? (r.status as Readonly<Record<string, Status<Q>>>)[t] ?? null : null; };
  const result = () => narrow(p.questions, p.rules, p.given);
  const order = () => inOrder(p.questions, p.rules, p.given);
  const text = (t: string, a: string): string => p.questions[t]!.answers[a] ?? a;
  const because = (why: Why<Q>): string =>
    why.map((g) => (g.kind === "answer" ? `you said "${text(g.topic, g.answer)}"` : g.rule.because.replace(/\.$/, ""))).join("; ");
  const parked = (t: string): boolean => (p.notYet as readonly string[]).includes(t);
  const unpark = (t: string): void => { if (parked(t)) p.onNotYet(p.notYet.filter((x) => x !== t)); };
  const answer = (t: string, a: string | undefined): void => {
    unpark(t);
    p.onChange(Object.fromEntries(Object.entries({ ...p.given, [t]: a }).filter(([, v]) => v !== undefined)) as Answers<Q>);
  };
  const park = (t: Topic<Q>): void => { if (!parked(t)) p.onNotYet([...p.notYet, t]); };
  const asking = () => order().filter((t) => !parked(t));
  const later = () => order().filter(parked);
  const Ask: Component<{ t: Topic<Q> }> = (q) => {
    const open = (): Open | null => { const s = statusOf(q.t); return s?.kind === "open" ? s : null; };
    return (
      <Show when={open()}>{(o) => {
        const st = o();
        return (
          <li class="nd-ask">
            <b>{p.questions[q.t]!.ask}</b>
            <div class="nd-answers">
              <For each={st.left}>{(a) => <OutlinedButton onClick={() => answer(q.t, a)}>{text(q.t, a)}</OutlinedButton>}</For>
              <Show when={!parked(q.t)}><SmallGhostButton onClick={() => park(q.t)}>{NOT_YET}</SmallGhostButton></Show>
            </div>
            <For each={st.out}>{(o) => <p class="nd-muted">{`Out: "${text(q.t, o.answer)}", because ${because(o.why)}.`}</p>}</For>
          </li>
        );
      }}</Show>
    );
  };
  const settled = () => {
    const r = result();
    return r.kind === "possible" ? Object.entries(r.status).flatMap(([t, s]) => {
      const st = s as Status<Q>;
      return st.kind === "open" ? [] : [{ t, st }];
    }) : [];
  };
  return (
    <div class="nd-rounds">
      <Show when={result().kind === "conflict" ? result() : null}>{(c) => (
        <p class="nd-gap" data-warn="">{`These can't all hold: ${because((c() as { why: Why<Q> }).why)}. Take one back.`}</p>
      )}</Show>
      <Show when={asking().length} fallback={<p class="nd-muted">{later().length ? "Nothing else to ask for now." : "Nothing left to ask."}</p>}>
        <ol class="nd-asks"><For each={asking()}>{(t) => <Ask t={t} />}</For></ol>
      </Show>
      <Show when={later().length}><details class="nd-roll"><summary><b>{`Not known yet: ${later().length}`}</b> <span class="nd-muted">answer any of these when you know</span></summary>
        <ul class="nd-asks"><For each={later()}>{(t) => <Ask t={t} />}</For></ul>
      </details></Show>
      <Show when={settled().length}><details class="nd-roll"><summary><b>{`✓ ${settled().length} decided`}</b></summary>
      <ul class="nd-settled">
        <For each={settled()}>{({ t, st }) => (
          <li>
            <span class="nd-muted">{p.questions[t]!.ask}</span> <b>{text(t, st.answer)}</b>
            {st.kind === "follows" ? <span class="nd-muted">{` follows: ${because(st.why)}.`}</span> : <SmallGhostButton onClick={() => answer(t, undefined)}>Take back</SmallGhostButton>}
          </li>
        )}</For>
      </ul>
      </details></Show>
    </div>
  );
};
