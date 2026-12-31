// ============================================
// M3 colour roles — the token names of the Material 3 contract
// ============================================
// Each role is a `--sui-<role>` custom property. The names are Material 3's
// own colour roles (m3.material.io/styles/color/roles), so a theme generated
// from a seed with material-color-utilities fills every one of them, and an
// existing theme ports onto them by stating its colours in these roles.
//
// The legacy names (`--sui-accent`, `--sui-bg-primary`, …) stay declared by
// every theme. In a generated theme they are aliases of these roles
// (`--sui-accent: var(--sui-primary)`); see `generate.ts`.
// ============================================

import { MaterialDynamicColors } from "@material/material-color-utilities";
import { map } from "../../fn";

/** A role's camelCase key on `MaterialDynamicColors`. */
export type M3RoleKey =
  | "primary"
  | "onPrimary"
  | "primaryContainer"
  | "onPrimaryContainer"
  | "inversePrimary"
  | "secondary"
  | "onSecondary"
  | "secondaryContainer"
  | "onSecondaryContainer"
  | "tertiary"
  | "onTertiary"
  | "tertiaryContainer"
  | "onTertiaryContainer"
  | "error"
  | "onError"
  | "errorContainer"
  | "onErrorContainer"
  | "background"
  | "onBackground"
  | "surface"
  | "onSurface"
  | "surfaceVariant"
  | "onSurfaceVariant"
  | "surfaceDim"
  | "surfaceBright"
  | "surfaceContainerLowest"
  | "surfaceContainerLow"
  | "surfaceContainer"
  | "surfaceContainerHigh"
  | "surfaceContainerHighest"
  | "inverseSurface"
  | "inverseOnSurface"
  | "outline"
  | "outlineVariant"
  | "shadow"
  | "scrim"
  | "surfaceTint";

/** Every role, in the order a theme declares them. */
export const M3_ROLE_KEYS: readonly M3RoleKey[] = [
  "primary",
  "onPrimary",
  "primaryContainer",
  "onPrimaryContainer",
  "inversePrimary",
  "secondary",
  "onSecondary",
  "secondaryContainer",
  "onSecondaryContainer",
  "tertiary",
  "onTertiary",
  "tertiaryContainer",
  "onTertiaryContainer",
  "error",
  "onError",
  "errorContainer",
  "onErrorContainer",
  "background",
  "onBackground",
  "surface",
  "onSurface",
  "surfaceVariant",
  "onSurfaceVariant",
  "surfaceDim",
  "surfaceBright",
  "surfaceContainerLowest",
  "surfaceContainerLow",
  "surfaceContainer",
  "surfaceContainerHigh",
  "surfaceContainerHighest",
  "inverseSurface",
  "inverseOnSurface",
  "outline",
  "outlineVariant",
  "shadow",
  "scrim",
  "surfaceTint",
];

/** `primaryContainer` → `--sui-primary-container`. */
export const roleToken = (key: M3RoleKey): string =>
  `--sui-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** Every role's token name: the M3 half of the contract. */
export const M3_ROLE_TOKENS: readonly string[] = map(roleToken, M3_ROLE_KEYS);

/** The library's dynamic colour for a role. */
export const dynamicColorOf = (key: M3RoleKey) => MaterialDynamicColors[key];
