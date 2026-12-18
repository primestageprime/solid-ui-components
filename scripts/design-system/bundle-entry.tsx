// Live component bundle for the Claude Design System artifact.
// vite.bundle.config.ts builds this file to ONE classic IIFE script that
// assigns `window.SUI`. The design agent composes screens in React 18, which
// the artifact always loads, so each export is a thin React component that
// mounts the real Solid component. Solid is bundled in; product code is
// unchanged. React elements passed as children or props, or returned by a
// render-function prop, render through a React root inside the Solid tree,
// so the two compose both ways.
import {
  $PROXY,
  batch,
  createComponent,
  createEffect,
  createMemo,
  createRoot,
  createSignal,
  untrack,
  type Component,
} from "solid-js";
import { render } from "solid-js/web";
import * as Sui from "../../src/index";

/** Every public component export, in source order. bundle.mjs reads them
 *  from the TypeScript source and vite.bundle.config.ts injects the list. */
declare const __SUI_EXPORTS__: readonly string[];
const EXPORTS = __SUI_EXPORTS__;

type Props = Record<string, unknown>;
type Slot = {
  readonly span: HTMLElement;
  readonly root: { render: (n: unknown) => void; unmount: () => void };
};

// The React and ReactDOM globals the artifact preloads.
const R = () => (globalThis as any).React;
const RD = () => (globalThis as any).ReactDOM;

const isReactNode = (v: unknown): boolean =>
  Array.isArray(v) ? v.some(isReactNode) : R().isValidElement(v);

// React spells two props differently from Solid: className for class, and a
// camelCase style object with unitless numbers. Translate them.
const UNITLESS =
  /^(opacity|zIndex|flex|flexGrow|flexShrink|order|fontWeight|lineHeight|zoom)$/;
const toSolidStyle = (style: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(style).map(([k, v]) => [
      k.startsWith("--")
        ? k
        : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
      typeof v === "number" && !UNITLESS.test(k) ? `${v}px` : v,
    ]),
  );

const toSolidKey = (k: string, v: unknown): [string, unknown] =>
  k === "className"
    ? ["class", v]
    : k === "style" && v && typeof v === "object"
      ? ["style", toSolidStyle(v as Record<string, unknown>)]
      : [k, v];

const makeSlot = (): Slot => {
  const span = document.createElement("span");
  span.style.display = "contents";
  return { span, root: RD().createRoot(span) };
};

/** A props proxy whose reads track the signal, so Solid updates in place. */
const reactiveProps = (get: () => Props): Props =>
  new Proxy({} as Props, {
    get: (_, k) => (k === $PROXY ? true : get()[k as string]),
    has: (_, k) => k === $PROXY || k in get(),
    ownKeys: () => Reflect.ownKeys(get()),
    getOwnPropertyDescriptor: (_, k) => ({
      enumerable: true,
      configurable: true,
      get: () => get()[k as string],
    }),
  });

/** A render-function prop (`renderCell={(row) => <Cell/>}`) may return a
 *  React node. Solid needs a DOM node, so each such result renders in a
 *  fresh React root. `roots` collects them for unmount. */
const solidFn =
  (fn: (...args: unknown[]) => unknown, roots: Slot[]) =>
  (...args: unknown[]) => {
    const out = fn(...args);
    if (!isReactNode(out)) return out;
    const slot = makeSlot();
    roots.push(slot);
    slot.root.render(out);
    return slot.span;
  };

/** The Solid component behind a wrapper, so nesting can skip React. */
const SOLID = Symbol("sui.solid");
const solidOf = (v: unknown): Component<Props> | undefined =>
  R().isValidElement(v) ? (v as any).type?.[SOLID] : undefined;

const containsSui = (v: unknown): boolean =>
  Array.isArray(v) ? v.some(containsSui) : solidOf(v) !== undefined;

/**
 * A React node that holds SUI elements, as something Solid can insert.
 * A SUI element becomes a thunk that creates the Solid component when the
 * parent inserts it, so it runs under the parent's owner and sees its
 * context (`<Chart>` around `<LineSeries>`). Any other React element renders
 * in a React root of its own.
 */
const toSolidNode = (v: unknown, roots: Slot[]): unknown => {
  if (Array.isArray(v)) return v.map((x) => toSolidNode(x, roots));
  const Comp = solidOf(v);
  if (Comp) {
    const props = solidProps((v as any).props, roots);
    return () => createComponent(Comp, props);
  }
  if (!R().isValidElement(v)) return v;
  const slot = makeSlot();
  roots.push(slot);
  slot.root.render(v);
  return slot.span;
};

/** React props as Solid props, for a SUI element nested in another. */
const solidProps = (props: Props, roots: Slot[]): Props =>
  Object.fromEntries(
    Object.entries(props).map(([k, v]) => {
      if (typeof v === "function" && !/^on[A-Z]/.test(k))
        return [k, solidFn(v as (...a: unknown[]) => unknown, roots)];
      if (containsSui(v) || isReactNode(v)) return [k, toSolidNode(v, roots)];
      return toSolidKey(k, v);
    }),
  );

const isPlain = (v: unknown): v is Props =>
  v !== null &&
  typeof v === "object" &&
  Object.getPrototypeOf(v) === Object.prototype;

/** True when a React node sits anywhere in `v`, plain objects included. */
const holdsNode = (v: unknown): boolean =>
  isReactNode(v) ||
  (Array.isArray(v)
    ? v.some(holdsNode)
    : isPlain(v) && Object.values(v).some(holdsNode));

/** One prop value as Solid sees it. An element keeps one React root per
 *  key path across renders (`slots`), so React reconciles inside it and the
 *  SUI wrappers it holds keep their state; nested SUI elements and
 *  render-function results get fresh roots (`fnRoots`). A plain object or
 *  array that holds elements (`lower={{ body: <X/> }}`) converts key by key. */
const toSolidValue = (
  path: string,
  v: unknown,
  slots: Map<string, Slot>,
  fnRoots: Slot[],
): unknown => {
  if (typeof v === "function")
    return solidFn(v as (...a: unknown[]) => unknown, fnRoots);
  if (containsSui(v)) return toSolidNode(v, fnRoots);
  if (isReactNode(v) && !Array.isArray(v)) {
    const slot = slots.get(path) ?? makeSlot();
    slots.set(path, slot);
    slot.root.render(v);
    return slot.span;
  }
  if (Array.isArray(v) && holdsNode(v))
    return v.map((x, i) => toSolidValue(`${path}.${i}`, x, slots, fnRoots));
  if (isPlain(v) && holdsNode(v))
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [
        k,
        toSolidValue(`${path}.${k}`, x, slots, fnRoots),
      ]),
    );
  return v;
};

/** One wrapper instance's React props as Solid props. Event handlers
 *  (`on*`) pass through as they are. */
const toSolidProps = (
  props: Props,
  slots: Map<string, Slot>,
  fnRoots: Slot[],
): Props =>
  Object.fromEntries(
    Object.entries(props).map(([k, v]) =>
      typeof v === "function" && /^on[A-Z]/.test(k)
        ? [k, v]
        : holdsNode(v) || typeof v === "function"
          ? [k, toSolidValue(k, v, slots, fnRoots)]
          : toSolidKey(k, v),
    ),
  );

const toReact = (Comp: Component<Props>, name: string) => {
  const Wrapped = (props: Props) => {
    const React = R();
    const host = React.useRef(null);
    const state = React.useRef(null);
    // Mount with the first props already in place: a component such as
    // Chart reads `xDomain[0]` while it mounts, so empty props would throw.
    React.useLayoutEffect(() => {
      const slots = new Map<string, Slot>();
      const fnRoots: Slot[] = [];
      const [get, set] = createSignal<Props>(
        toSolidProps(props, slots, fnRoots),
        { equals: false },
      );
      const dispose = render(
        () => createComponent(Comp, reactiveProps(get)),
        host.current,
      );
      state.current = { set, slots, fnRoots, first: props };
      return () => {
        dispose();
        [...slots.values(), ...fnRoots].forEach((s) =>
          queueMicrotask(() => s.root.unmount()),
        );
      };
    }, []);
    React.useLayoutEffect(() => {
      const st = state.current;
      if (st.first === props) return; // the mount effect already used these
      st.first = undefined;
      st.set(toSolidProps(props, st.slots, st.fnRoots));
    });
    return React.createElement("span", {
      ref: host,
      style: { display: "contents" },
      "data-sui": name,
    });
  };
  Wrapped.displayName = name;
  (Wrapped as any)[SOLID] = Comp;
  return Wrapped;
};

export default {
  ...Object.fromEntries(
    EXPORTS.map((n) => [n, toReact((Sui as any)[n] as Component<Props>, n)]),
  ),
  // THE REST OF THE PACKAGE (SUI-only prototypes, owner 2026-12-18): the plain
  // functions and constants a screen needs beside its components, such as
  // `createPlotLock` (one lock shared by two charts) or `dirtyComboModel`.
  lib: Sui,
  // Solid's reactive core, for the state SUI's hooks keep (`createYAxisStrategy`
  // needs a root and a signal to read). Same instance as the components use.
  solid: { batch, createEffect, createMemo, createRoot, createSignal, untrack },
  // A component a factory returns (`createRateGauge({...})`), as a React one.
  wrap: (component: Component<Props>, name = "Custom") =>
    toReact(component, name),
};
