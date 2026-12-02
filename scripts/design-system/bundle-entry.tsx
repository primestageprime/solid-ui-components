// Live component bundle for the Claude Design System artifact.
// vite.bundle.config.ts builds this file to ONE classic IIFE script that
// assigns `window.SUI`. The design agent composes screens in React 18, which
// the artifact always loads, so each export is a thin React component that
// mounts the real Solid component. Solid is bundled in; product code is
// unchanged. React elements passed as children or props render through a
// React root inside the Solid tree, so the two compose both ways.
import { $PROXY, createComponent, createSignal, type Component } from "solid-js";
import { render } from "solid-js/web";
import {
  DefaultButton,
  PrimaryButton,
  SecondaryButton,
  DangerButton,
  WarningButton,
  GhostButton,
  OutlinedButton,
  SmallButton,
  SmallPrimaryButton,
  LargePrimaryButton,
  SegmentedControl,
  Checkbox,
  InfoAlert,
  WarningAlert,
  SuccessAlert,
  DangerAlert,
  SmallStatusLight,
  MdStatusLight,
  Divider,
  DashedDivider,
  TextValue,
  TextLabel,
  TextTitle,
  TextBody,
  TextUnits,
  TextSublabel,
} from "../../src/index";

/** The public exports the bundle carries, in catalogue order. Named imports
 *  let the build drop the rest of the library. */
const COMPONENTS: Record<string, unknown> = {
  DefaultButton, PrimaryButton, SecondaryButton, DangerButton, WarningButton, GhostButton, OutlinedButton, SmallButton, SmallPrimaryButton, LargePrimaryButton, SegmentedControl, Checkbox, InfoAlert, WarningAlert, SuccessAlert, DangerAlert, SmallStatusLight, MdStatusLight, Divider, DashedDivider, TextValue, TextLabel, TextTitle, TextBody, TextUnits, TextSublabel,
};
const EXPORTS = [
  "DefaultButton", "PrimaryButton", "SecondaryButton", "DangerButton",
  "WarningButton", "GhostButton", "OutlinedButton", "SmallButton",
  "SmallPrimaryButton", "LargePrimaryButton", "SegmentedControl", "Checkbox",
  "InfoAlert", "WarningAlert", "SuccessAlert", "DangerAlert",
  "SmallStatusLight", "MdStatusLight", "Divider", "DashedDivider",
  "TextValue", "TextLabel", "TextTitle", "TextBody", "TextUnits", "TextSublabel",
] as const;

type Props = Record<string, unknown>;
type Slot = { readonly span: HTMLElement; readonly root: { render: (n: unknown) => void; unmount: () => void } };

// The React and ReactDOM globals the artifact preloads.
const R = () => (globalThis as any).React;
const RD = () => (globalThis as any).ReactDOM;

const isReactNode = (v: unknown): boolean =>
  Array.isArray(v) ? v.some(isReactNode) : R().isValidElement(v);

// React spells two props differently from Solid: className for class, and a
// camelCase style object with unitless numbers. Translate them.
const UNITLESS = /^(opacity|zIndex|flex|flexGrow|flexShrink|order|fontWeight|lineHeight|zoom)$/;
const toSolidStyle = (style: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(style).map(([k, v]) => [
      k.startsWith("--") ? k : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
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
    getOwnPropertyDescriptor: (_, k) => ({ enumerable: true, configurable: true, get: () => get()[k as string] }),
  });

const toReact = (Comp: Component<Props>, name: string) => {
  const Wrapped = (props: Props) => {
    const React = R();
    const host = React.useRef(null);
    const state = React.useRef(null);
    React.useLayoutEffect(() => {
      const [get, set] = createSignal<Props>({}, { equals: false });
      const slots = new Map<string, Slot>();
      const dispose = render(() => createComponent(Comp, reactiveProps(get)), host.current);
      state.current = { set, slots };
      return () => {
        dispose();
        slots.forEach((s) => queueMicrotask(() => s.root.unmount()));
      };
    }, []);
    React.useLayoutEffect(() => {
      const { set, slots } = state.current;
      const next = Object.fromEntries(
        Object.entries(props).map(([k, v]) => {
          if (!isReactNode(v)) return toSolidKey(k, v);
          const slot = slots.get(k) ?? makeSlot();
          slots.set(k, slot);
          slot.root.render(v);
          return [k, slot.span];
        }),
      );
      set(next);
    });
    return React.createElement("span", { ref: host, style: { display: "contents" }, "data-sui": name });
  };
  Wrapped.displayName = name;
  return Wrapped;
};

export default Object.fromEntries(
  EXPORTS.map((n) => [n, toReact(COMPONENTS[n] as Component<Props>, n)]),
);
