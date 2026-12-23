// Short rounds (2026-12-23): the person answers in any order; each answer
// narrows the rest, and nothing that follows from earlier answers is asked.
// The only state is the answers given (narrow.ts works out the rest), so taking
// one back undoes exactly what followed from it. An answer said in the thread
// is an answer too: put it in `given` and rebuild.
import { type Component, For, Show } from "solid-js";
import { OutlinedButton, SmallGhostButton } from "../../../src/index";
import { createKept } from "./kept";
import { type Answers, type Never, type Questions, type Status, type Why, inOrder, narrow } from "./narrow";

/** The answers, kept where Claude can read them back (kept.ts). An answer an
 *  older page stored that no longer fits a question is dropped. */
export const createAnswers = <const Q extends Questions>(name: string, qs: Q) =>
  createKept<Answers<Q>>(name, (raw) => (typeof raw === "object" && raw !== null
    ? Object.fromEntries(Object.entries(raw).filter(([t, a]) => typeof a === "string" && qs[t]?.answers[a] !== undefined))
    : {}) as Answers<Q>);

/** The answers as "question → answer" text, for SendRound. */
export const saidOf = <Q extends Questions>(qs: Q, given: Answers<Q>): Readonly<Record<string, string>> =>
  Object.fromEntries(Object.entries(given).flatMap(([t, a]) => (typeof a === "string" ? [[qs[t]!.ask, qs[t]!.answers[a] ?? a]] : [])));

export interface RoundsProps<Q extends Questions> {
  readonly questions: Q;
  readonly rules: readonly Never<Q>[];
  readonly given: Answers<Q>;
  readonly onChange: (next: Answers<Q>) => void;
}

export const Rounds = <const Q extends Questions>(p: RoundsProps<Q>) => {
  type Open = Extract<Status<Q>, { kind: "open" }>;
  const statusOf = (t: string): Status<Q> | null => { const r = result(); return r.kind === "possible" ? (r.status as Readonly<Record<string, Status<Q>>>)[t] ?? null : null; };
  const result = () => narrow(p.questions, p.rules, p.given);
  const order = () => inOrder(p.questions, p.rules, p.given);
  const text = (t: string, a: string): string => p.questions[t]!.answers[a] ?? a;
  const because = (why: Why<Q>): string =>
    why.map((g) => (g.kind === "answer" ? `you said "${text(g.topic, g.answer)}"` : g.rule.because.replace(/\.$/, ""))).join("; ");
  const answer = (t: string, a: string | undefined): void =>
    p.onChange(Object.fromEntries(Object.entries({ ...p.given, [t]: a }).filter(([, v]) => v !== undefined)) as Answers<Q>);
  const Ask: Component<{ t: string }> = (q) => {
    const open = (): Open | null => { const s = statusOf(q.t); return s?.kind === "open" ? s : null; };
    return (
      <Show when={open()}>{(o) => {
        const st = o();
        return (
          <li class="nd-ask">
            <b>{p.questions[q.t]!.ask}</b>
            <div class="nd-answers"><For each={st.left}>{(a) => <OutlinedButton onClick={() => answer(q.t, a)}>{text(q.t, a)}</OutlinedButton>}</For></div>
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
      <Show when={order().length} fallback={<p class="nd-muted">Nothing left to ask.</p>}>
        <ol class="nd-asks"><For each={order()}>{(t) => <Ask t={t} />}</For></ol>
      </Show>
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
