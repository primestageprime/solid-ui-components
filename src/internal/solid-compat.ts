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
  createEffect,
  createRoot,
  createTrackedEffect,
  getOwner,
  omit,
  onSettled,
  runWithOwner,
  untrack,
} from "solid-js";

type AnyProps = Record<PropertyKey, any>;

type OverrideDefined<T, U> = {
  [K in keyof T | keyof U]: K extends keyof U
    ? K extends keyof T
      ? undefined extends U[K]
        ? Exclude<U[K], undefined> | T[K]
        : U[K]
      : U[K]
    : K extends keyof T
      ? T[K]
      : never;
};

export type MergeProps<S extends readonly unknown[], R = {}> = S extends readonly [
  infer H,
  ...infer Tail,
]
  ? MergeProps<
      Tail,
      OverrideDefined<R, H extends (...args: never[]) => infer V ? V : H>
    >
  : R;

/** Later sources win, except where their value is `undefined`. Reactive. */
export function mergeProps<S extends readonly unknown[]>(
  ...sources: S
): MergeProps<S> {
  const resolve = (source: unknown): AnyProps | undefined =>
    (typeof source === "function" ? source() : source) as AnyProps | undefined;
  const read = (key: PropertyKey): unknown => {
    for (let i = sources.length - 1; i >= 0; i--) {
      const value = resolve(sources[i])?.[key];
      if (value !== undefined) return value;
    }
    return undefined;
  };
  const has = (key: PropertyKey): boolean =>
    sources.some((s) => {
      const source = resolve(s);
      return source !== undefined && source !== null && key in source;
    });
  const keys = (): (string | symbol)[] => [
    ...new Set(sources.flatMap((s) => Reflect.ownKeys(resolve(s) ?? {}))),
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
  const wanted = new Set<PropertyKey>(keys as readonly PropertyKey[]);
  const source = props as AnyProps;
  return new Proxy({} as AnyProps, {
    get: (_, key) => (wanted.has(key) ? source[key] : undefined),
    has: (_, key) => wanted.has(key) && key in source,
    ownKeys: () => Reflect.ownKeys(source).filter((k) => wanted.has(k)),
    getOwnPropertyDescriptor: (_, key) =>
      wanted.has(key) && key in source
        ? { enumerable: true, configurable: true, get: () => source[key] }
        : undefined,
  }) as T;
}

export type SplitProps<
  T,
  K extends (readonly (keyof T)[])[],
> = [
  ...{ [P in keyof K]: K[P] extends readonly (keyof T)[] ? Pick<T, K[P][number]> : never },
  Omit<T, K[number][number]>,
];

/** `[picked, ...more, rest]`, every part live. */
export function splitProps<
  T extends object,
  K extends [readonly (keyof T)[], ...(readonly (keyof T)[])[]],
>(props: T, ...keys: K): SplitProps<T, K> {
  const rest = omit(props as AnyProps, ...(keys.flat() as PropertyKey[]));
  return [...keys.map((group) => pick(props, group)), rest] as unknown as SplitProps<T, K>;
}

/** Runs once after the first render; `onCleanup` inside it still works. */
export function onMount(fn: () => void): void {
  const owner = getOwner();
  onSettled(() => {
    runWithOwner(owner, () => untrack(fn));
  });
}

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
  let previous: Read<S> | undefined;
  createEffect(
    () =>
      (Array.isArray(deps)
        ? (deps as readonly Source[]).map((d) => d())
        : (deps as Source)()) as Read<S>,
    (input) => {
      const before = previous;
      previous = input as Read<S>;
      return createRoot((dispose) => {
        fn(input as Read<S>, before);
        return dispose;
      });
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
 * previous result. To clean up, return the cleanup (`onCleanup` throws inside).
 *
 * Stands on Solid 2's migration primitive. New code uses
 * `createEffect(compute, effect)`.
 */
export function trackedEffect<T>(fn: (previous: T) => T, initial?: T): void {
  let previous = initial as T;
  createTrackedEffect(() => {
    const result = fn(previous);
    previous = result;
    return typeof result === "function" ? (result as () => void) : undefined;
  });
}

/**
 * The 1.x value of an `aria-*` or `data-*` attribute. Solid 2 writes `true` as
 * an empty attribute and drops `false`, so `aria-pressed={false}` would vanish
 * and `[data-on="true"]` would stop matching.
 */
export function attrValue<T>(value: T): Exclude<T, boolean> | "true" | "false" {
  return (typeof value === "boolean" ? String(value) : value) as
    | Exclude<T, boolean>
    | "true"
    | "false";
}

/** A `class` prop (string, array or toggle object) as one class string. */
export function classText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(classText).filter(Boolean).join(" ");
  if (value && typeof value === "object") {
    return Object.entries(value)
      .filter(([, on]) => on)
      .map(([name]) => name)
      .join(" ");
  }
  return "";
}
