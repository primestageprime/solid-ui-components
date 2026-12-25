// BESPOKE (pending SUI): createPrototypeStore(seed, reducers). Each reducer is
// pure, (state) => state or (state, payload) => state; the actions are
// derived from the reducers, so their names and payloads stay in step by
// construction. The state holds between screen sizes (held.ts).
import type { Accessor } from "solid-js";
import { createHeld } from "./held";

type Reducer<S> = ((s: S) => S) | ((s: S, p: never) => S);

export type Actions<S, R extends Record<string, Reducer<S>>> = {
  readonly [K in keyof R]: R[K] extends (s: S) => S
    ? () => void
    : R[K] extends (s: S, p: infer P) => S
      ? (payload: P) => void
      : never;
};

export const createPrototypeStore = <S, R extends Record<string, Reducer<S>>>(
  seed: S,
  reducers: R,
  /** Names the store when a page has more than one. */
  key = "page",
): readonly [Accessor<S>, Actions<S, R>] => {
  const [state, set] = createHeld<S>(key, seed);
  const entries = Object.entries(reducers).map(
    ([k, r]) => [k, (p?: unknown) => set((s) => (r as (s: S, p?: unknown) => S)(s, p))] as const,
  );
  // The one cast: Object.fromEntries cannot carry the mapped type.
  return [state, Object.fromEntries(entries) as unknown as Actions<S, R>] as const;
};
