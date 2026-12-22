// Theme overrides: the ONLY styling the prototype may change, as data.
// Each entry is one SUI theme token and the value it takes (a value or another
// token). No selectors, no CSS rules, no component styles. The Mac lands the
// whole list in SUI's theme in one batch; a change to a component's behaviour
// or props is not a theme override and gets its own thread.
// (Adlai 2026-12-21 16:08 PT: composition here, tokens here as data,
// components in their own threads.)

export interface ThemeOverride {
  readonly token: `--sui-${string}`;
  readonly value: string;
  /** Why, and who asked. */
  readonly why: string;
}

export const THEME_OVERRIDES: readonly ThemeOverride[] = [
  { token: "--sui-bg-elevated", value: "var(--sui-surface-container-lowest)", why: "Chart ground = the lowest container (white in light, near-black in dark): the chart frame (Adlai 16:03 PT)." },
  { token: "--sui-panel-bg", value: "var(--sui-surface-container-lowest)", why: "Same: the panel around the chart (Adlai 16:03 PT)." },
  { token: "--sui-header-rule", value: "1px", why: "The app header always separates from the page: its own bottom rule, on in M3 too, where it is 0 (Adlai 2026-12-22, Timeline comment on E)." },
  { token: "--sui-surface", value: "var(--sui-surface-container-lowest)", why: "Section grounds = the lowest container: items, item detail, day context (G, H, I) and every other section (Adlai 16:11 PT)." },
];

/** The overrides as one :root rule (doubled :root outranks SUI's theme tags). */
export const overridesCss = (list: readonly ThemeOverride[]): string =>
  `:root:root { ${list.map((o) => `${o.token}: ${o.value};`).join(" ")} }`;
