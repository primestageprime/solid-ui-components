// biome-ignore-all lint/suspicious/noExplicitAny: these mirror Solid 1's own types.
// ============================================
// solid-compat — the Solid 1 behaviours the library relies on, on Solid 2.
//
// Solid 2 removed or changed these, and each change compiles fine and then
// behaves differently, so the library keeps one definition of the 1.x meaning
// here instead of spreading it over hundreds of components:
//
//   mergeProps  Solid 2's `merge` lets an explicit `undefined` override. Every
//               create<Name>(defaults) factory needs `undefined` to mean "not
//               given", or a data-only call site would erase a default.
//   splitProps  now `omit`, which returns only the rest.
//   onMount     now `onSettled`, which forbids `onCleanup` inside it.
//   on          gone; `createEffect` takes the dependencies and the effect.
// ============================================
import {
  createContext as solidCreateContext,
  createEffect,
  createSignal as solidCreateSignal,
  createTrackedEffect,
  flush,
  getOwner,
  isDisposed,
  omit,
  onCleanup as solidOnCleanup,
  onSettled,
  runWithOwner,
  untrack,
  useContext as solidUseContext,
} from "solid-js";
import { storePath } from "@solidjs/signals";
import { filter, flatMap, join, map, some } from "../fn";

type AnyProps = Record<PropertyKey, any>;

// Solid 1's own types for these two, so call sites type as they did.
type DistributeOverride<T, F> = T extends undefined ? F : T;
type Override<T, U> = T extends any
  ? U extends any
    ? { [K in keyof T]: K extends keyof U ? DistributeOverride<U[K], T[K]> : T[K] } & {
        [K in keyof U]: K extends keyof T ? DistributeOverride<U[K], T[K]> : U[K];
      }
    : T & U
  : T & U;
type OverrideSpread<T, U> = T extends any
  ? {
      [K in keyof ({ [K in keyof T]: any } & { [K in keyof U]?: any } & {
          [K in U extends any ? keyof U : keyof U]?: any;
        })]: K extends keyof T
        ? Exclude<U extends any ? U[K & keyof U] : never, undefined> | T[K]
        : U extends any
          ? U[K & keyof U]
          : never;
    }
  : T & U;
type Simplify<T> = T extends any ? { [K in keyof T]: T[K] } : T;
// biome-ignore lint/complexity/noBannedTypes: the empty start of the merge, as Solid 1 wrote it.
type MergeAll<T extends unknown[], Curr = {}> = T extends [
  infer Next | (() => infer Next),
  ...infer Rest,
]
  ? MergeAll<Rest, Override<Curr, Next>>
  : T extends [...infer Rest, infer Next | (() => infer Next)]
    ? Override<MergeAll<Rest, Curr>, Next>
    : T extends []
      ? Curr
      : T extends (infer I | (() => infer I))[]
        ? OverrideSpread<Curr, I>
        : Curr;
export type MergeProps<T extends unknown[]> = Simplify<MergeAll<T>>;

/** Later sources win, except where their value is `undefined`. Reactive. */
export function mergeProps<S extends unknown[]>(
  ...sources: S
): MergeProps<S> {
  const resolve = (source: unknown): AnyProps | undefined =>
    (typeof source === "function" ? source() : source) as AnyProps | undefined;
  // Symbols are Solid's own markers. Passing a source's through would make
  // Solid take this view for that source, and drop the other sources' keys.
  const read = (key: PropertyKey): unknown => {
    if (typeof key === "symbol") return undefined;
    for (let i = sources.length - 1; i >= 0; i--) {
      const value = resolve(sources[i])?.[key];
      if (value !== undefined) return value;
    }
    return undefined;
  };
  const has = (key: PropertyKey): boolean =>
    typeof key !== "symbol" &&
    some((s: unknown) => {
      const source = resolve(s);
      return source !== undefined && source !== null && key in source;
    }, sources);
  const keys = (): (string | symbol)[] => [
    ...new Set(flatMap((s: unknown) => Object.keys(resolve(s) ?? {}), sources)),
  ];
  return new Proxy({} as AnyProps, {
    get: (_, key) => read(key),
    has: (_, key) => has(key),
    ownKeys: keys,
    getOwnPropertyDescriptor: (_, key) =>
      has(key)
        ? { enumerable: true, configurable: true, get: () => read(key) }
        : undefined,
  }) as MergeProps<S>;
}

/** A live view of the listed keys of `props`. */
function pick<T extends object>(props: T, keys: readonly (keyof T)[]): T {
  // Only string keys are ever listed, so Solid's symbol markers stay hidden.
  const wanted = new Set<PropertyKey>(keys as readonly PropertyKey[]);
  const source = props as AnyProps;
  return new Proxy({} as AnyProps, {
    get: (_, key) => (wanted.has(key) ? source[key] : undefined),
    has: (_, key) => wanted.has(key) && key in source,
    ownKeys: () => filter((k: string | symbol) => wanted.has(k), Reflect.ownKeys(source)),
    getOwnPropertyDescriptor: (_, key) =>
      wanted.has(key) && key in source
        ? { enumerable: true, configurable: true, get: () => source[key] }
        : undefined,
  }) as T;
}

export type SplitProps<T, K extends (readonly (keyof T)[])[]> = [
  ...{
    [P in keyof K]: P extends `${number}`
      ? Pick<T, Extract<K[P], readonly (keyof T)[]>[number]>
      : never;
  },
  { [P in keyof T as Exclude<P, K[number][number]>]: T[P] },
];

/** `[picked, ...more, rest]`, every part live. */
export function splitProps<
  T extends Record<any, any>,
  K extends [readonly (keyof T)[], ...(readonly (keyof T)[])[]],
>(props: T, ...keys: K): SplitProps<T, K> {
  const rest = omit(
    props as AnyProps,
    ...flatMap((group) => group as readonly PropertyKey[], keys),
  );
  return [...map((group: readonly (keyof T)[]) => pick(props, group), keys), rest] as unknown as SplitProps<T, K>;
}

// ── Cleanup and writes ──────────────────────────────────────────────────────
// 1.x let any code call `onCleanup` and write signals. Solid 2 forbids cleanup
// in effect and ref callbacks, and forbids writes wherever there is an owner.
// So callbacks run with NO owner (writes work, ours and a consumer's) and
// `onCleanup` below collects into the frame they run in.

// `owner` is where the callback runs; `component` is who it belongs to.
type Owner = ReturnType<typeof getOwner>;
type Frame = {
  owner: Owner;
  component: Owner;
  cleanups: (() => void)[];
  /** In a `ref` only: run `work` once the element is in the document. */
  mount?: (work: () => void) => void;
};
let frame: Frame | undefined;

/** 1.x `onCleanup`, also inside `onMount`, the effects here and `ownedRef`. */
export function onCleanup<T extends () => unknown>(fn: T): T {
  // Code under a new owner (a component rendered from a callback) is Solid's.
  if (frame && getOwner() === frame.owner) frame.cleanups.push(fn);
  else solidOnCleanup(fn);
  return fn;
}

/** Run `fn`, then hand back one disposer for the cleanups it registered. */
function framed(
  component: Owner,
  fn: () => unknown,
  mount?: Frame["mount"],
): () => void {
  const outer = frame;
  const cleanups: (() => void)[] = [];
  frame = { owner: getOwner(), component, cleanups, mount };
  try {
    const returned = fn();
    if (typeof returned === "function") cleanups.push(returned as () => void);
  } finally {
    frame = outer;
  }
  return () => {
    for (const cleanup of cleanups.splice(0)) cleanup();
  };
}

/**
 * Make an effect for the component a callback belongs to. Solid 2 refuses that
 * inside a `ref`, so there it waits a microtask.
 */
function later(create: () => void): void {
  const owner = frame?.component ?? null;
  const under = () => {
    if (!owner) create();
    else if (!isDisposed(owner)) runWithOwner(owner, create);
  };
  // In a `ref` it goes where that ref's mount work goes.
  if (frame?.mount) {
    frame.mount(under);
    return;
  }
  const outer = frame;
  frame = undefined;
  try {
    under();
  } catch {
    queueMicrotask(under);
  } finally {
    frame = outer;
  }
}

/**
 * Run mount work under its component, as 1.x did: it may render, and Solid 2
 * refuses that under the owner of `onSettled` or of an effect.
 */
function asComponent(component: Owner, run: () => () => void): () => void {
  if (!component || isDisposed(component)) return run();
  return runWithOwner(component, run) as () => void;
}

/** Runs once after the first render, also when called from a `ref`. */
export function onMount(fn: () => void): void {
  const component = getOwner();
  if (!frame) {
    onSettled(() => asComponent(component, () => framed(component, () => untrack(fn))));
    return;
  }
  // Solid 2 cannot create anything inside a ref or effect callback.
  let dispose: (() => void) | undefined;
  let gone = false;
  frame.cleanups.push(() => {
    gone = true;
    dispose?.();
  });
  const owner = frame.component;
  const work = () => {
    if (!gone) dispose = asComponent(owner, () => framed(owner, () => untrack(fn)));
  };
  if (frame.mount) frame.mount(work);
  else queueMicrotask(work);
}

/**
 * Where the mount work of one `ref` waits. Its effect has to be made with the
 * component, and runs after the DOM is in place, on the first render and again
 * whenever a later element asks.
 */
function mountQueue(): NonNullable<Frame["mount"]> {
  const pending: (() => void)[] = [];
  const [asked, setAsked] = solidCreateSignal(0, { ownedWrite: true });
  createEffect(asked, () => {
    for (const work of pending.splice(0)) work();
  });
  return (work) => {
    pending.push(work);
    setAsked((count) => count + 1);
  };
}

/**
 * A `ref` callback whose `onCleanup` still ends with the component. Solid 2
 * evaluates a `ref` expression where nothing can be registered, so the
 * component's cleanup is hung a microtask later.
 */
export function ownedRef<E>(fn: (element: E) => void): (element: E) => void;
export function ownedRef<E>(
  fn: ((element: E) => void) | undefined,
): ((element: E) => void) | undefined;
export function ownedRef<E>(
  fn: ((element: E) => void) | undefined,
): ((element: E) => void) | undefined {
  const owner = getOwner();
  const disposers: (() => void)[] = [];
  const disposeAll = () => {
    for (const dispose of disposers.splice(0)) dispose();
  };
  if (owner) {
    queueMicrotask(() => {
      if (isDisposed(owner)) disposeAll();
      else runWithOwner(owner, () => solidOnCleanup(disposeAll));
    });
  }
  if (typeof fn !== "function") return fn;
  const mount = owner ? mountQueue() : undefined;
  return (element) => {
    disposers.push(framed(owner, () => fn(element), mount));
  };
}

/**
 * 1.x `createSignal`: writable anywhere, applied at once, and a function given
 * to it is a value. Solid 2 applies a write on the next flush, so a read on the
 * following line would see the old value.
 */
export const createSignal = ((value?: unknown, options?: object) => {
  const [get, set] = solidCreateSignal(
    (typeof value === "function" ? () => value : value) as never,
    { ownedWrite: true, ...options },
  );
  const write = (next?: unknown) => {
    const result = (set as (n: unknown) => unknown)(next);
    settle();
    return result;
  };
  return [get, write];
}) as unknown as typeof solidCreateSignal;

type Source = () => unknown;
type Read<S> = S extends readonly Source[]
  ? { -readonly [K in keyof S]: S[K] extends () => infer V ? V : never }
  : S extends () => infer V
    ? V
    : never;

/**
 * 1.x `createEffect(on(deps, fn, { defer }))`: run `fn` when `deps` change, with
 * nothing inside `fn` tracked. `onCleanup` inside `fn` runs before the next run.
 */
export function effectOn<S extends Source | readonly Source[]>(
  deps: S,
  fn: (input: Read<S>, prevInput: Read<S> | undefined) => void,
  options?: { defer?: boolean },
): void {
  if (frame) {
    later(() => effectOn(deps, fn, options));
    return;
  }
  const component = getOwner();
  let previous: Read<S> | undefined;
  createEffect(
    () =>
      (Array.isArray(deps)
        ? map((d: Source) => d(), deps as readonly Source[])
        : (deps as Source)()) as Read<S>,
    (input) => {
      const before = previous;
      previous = input as Read<S>;
      return framed(component, () => fn(input as Read<S>, before));
    },
    options,
  );
}

/** 1.x `batch`: Solid 2 batches every write, so this only runs `fn`. */
export function batch<T>(fn: () => T): T {
  return fn();
}

/**
 * 1.x `createEffect(fn)`: one function that both reads and acts, given its own
 * previous result.
 *
 * Stands on Solid 2's migration primitive. New code uses
 * `createEffect(compute, effect)`.
 */
export function trackedEffect<T>(fn: (previous: T) => T, initial?: T): void {
  if (frame) {
    later(() => trackedEffect(fn, initial));
    return;
  }
  const component = getOwner();
  let previous = initial as T;
  createTrackedEffect(() =>
    framed(component, () => {
      previous = fn(previous);
      return previous;
    }),
  );
}

type AttrValue<T> = T extends boolean ? "true" | "false" : T;

/**
 * The 1.x value of an `aria-*` or `data-*` attribute. Solid 2 writes `true` as
 * an empty attribute and drops `false`, so `aria-pressed={false}` would vanish
 * and `[data-on="true"]` would stop matching.
 */
export function attrValue<T>(value: T): AttrValue<T> {
  return (typeof value === "boolean" ? String(value) : value) as AttrValue<T>;
}

/** A `class` prop (string, array or toggle object) as one class string. */
export function classText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return join(" ", filter(Boolean, map(classText, value)));
  if (value && typeof value === "object") {
    const on = filter(([, set]: [string, unknown]) => Boolean(set), Object.entries(value));
    return join(" ", map(([name]: [string, unknown]) => name, on));
  }
  return "";
}

/** A 1.x store write: `set("data", "rows", predicate, patch)`. */
export type PathWrite = (...path: any[]) => void;

/**
 * The 1.x path form of a store setter, applied at once: a read on the next line
 * sees the write, as it did on 1.x.
 */
export function pathSetter(set: (write: any) => void): PathWrite {
  return (...path) => {
    const lone = path.length === 1 && typeof path[0] === "function";
    set(lone ? path[0] : (storePath as (...p: any[]) => unknown)(...path));
    settle();
  };
}

let held = 0;

/**
 * Writes in `fn` wait for the next flush. For a write made while a component is
 * being set up: applying it at once would run that component's `onMount`
 * before its elements exist.
 */
export function quietly<T>(fn: () => T): T {
  held += 1;
  try {
    return fn();
  } finally {
    held -= 1;
  }
}

/** Apply pending writes now, where Solid allows it (not inside an effect). */
export function settle(): void {
  if (frame || held > 0) return; // inside an effect the running flush applies them
  try {
    flush();
  } catch {
    // Inside an effect: the running flush applies them.
  }
}

/** 1.x `createContext`: with no default, reading outside a provider gives `undefined`. */
export function createContext<T>(defaultValue?: T) {
  return solidCreateContext<T>(
    (defaultValue === undefined ? null : defaultValue) as T,
  );
}

/** 1.x `useContext`: `undefined` where nothing provides the context. */
export function useContext<T>(context: ReturnType<typeof solidCreateContext<T>>): T {
  return (solidUseContext(context) ?? undefined) as T;
}
