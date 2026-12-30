# SUI Themes

A theme is a CSS file that declares the SUI token contract and, optionally,
overrides specific component rules. Themes are registered in `manifest.ts`
and loaded by `dev/load-theme.ts`.

## Architecture

Three `<style>` tags on the page:

- `#sui-baseline` — `_baseline.css`. All component visual treatment, written
  purely against `--sui-*` tokens. Loaded once on app boot. Never swapped.
- `#sui-theme-fonts` — the web fonts that a theme imports. They load apart from
  the theme, so a switch never waits for them.
- `#sui-theme` — the active theme's CSS. Declares tokens; optionally overrides
  baseline rules. Swapped when the user changes theme.

Cascade order: baseline rules → theme rules. A theme overrides only what it
needs to.

## Adding a theme in 3 steps

1. Create `src/themes/<id>.css` that declares the [token contract](#token-contract).
2. Register it in `src/themes/manifest.ts`:
   ```ts
   import myThemeCss from "./my-theme.css?raw";
   export const THEMES = {
     ...
     "my-theme": { id: "my-theme", displayName: "My Theme", mode: "light", css: myThemeCss },
   } as const satisfies Record<string, ThemeEntry>;
   ```
3. (Optional) Add an export entry to `package.json` if you want consumers to
   load the CSS file directly by URL:
   ```json
   "./themes/my-theme.css": "./dist/themes/my-theme.css"
   ```

The dev `ThemeSwitcher` picks the new entry up automatically.

## Material 3 themes: the role contract

`m3-light.css` and `m3-dark.css` are generated, not written. Each comes from
a seed record in `m3/specs.ts` (seed colour, mode, contrast level and a few
named source colours), through `m3/generate.ts` and Google's
`@material/material-color-utilities` (`SchemeTonalSpot`). To change one, edit
its record and run:

```bash
M3_WRITE=1 npx vitest run src/themes/__tests__/m3.test.ts
```

A record's optional `scheme` picks the M3 scheme: `"tonalSpot"` (the default)
tints the roles toward the seed's hue, and `"monochrome"` (`SchemeMonochrome`)
makes every role a pure grey except the error roles. The source colours
(success, warning, series and the rest) keep their hues in both.

Without `M3_WRITE`, that test fails when a checked-in file differs from its
record, so a hand edit cannot land.

An M3 theme declares every Material 3 colour role as `--sui-<role>`
(`--sui-primary`, `--sui-on-primary-container`, `--sui-surface-container-high`,
… the list is `M3_ROLE_TOKENS` in `m3/roles.ts`) and the shape scale
`--sui-radius-xs` to `--sui-radius-full`. These roles are the token contract
going forward. The legacy names below are declared too, as aliases of the
roles where M3 has one (`--sui-accent: var(--sui-primary)`,
`--sui-bg-elevated: var(--sui-surface-container-high)`), and as custom
colours fitted to the same surfaces where it has none (success, warning,
highlight, series). The plan is to port the older themes onto the roles,
move components to the role names, then drop the aliases.

## Token contract

Every theme MUST declare these custom properties at `:root`. The contract
test at `__tests__/contract.test.ts` fails if any are missing.

### Backgrounds
| Token | Purpose |
|---|---|
| `--sui-bg-deep` | Outermost frame |
| `--sui-bg-primary` | Page |
| `--sui-bg-secondary` | Panel |
| `--sui-bg-tertiary` | Warmer accent surface |
| `--sui-bg-elevated` | Highest lift (header strips, modals) |

### Text
| Token | Purpose |
|---|---|
| `--sui-text-heading` | Headings: Text title variants and any Text rendered as h1-h6, Accordion section names, card names, chart titles (`--sui-chart-title-color` rests on it), the calendar's today letter. Baseline default `var(--sui-text-primary)`, so a theme that says nothing has one tier; hud sets it to the bright accent and rests body text one shade down (diddit #4687) |
| `--sui-text-primary` | Body text |
| `--sui-text-secondary` | Subdued labels |
| `--sui-text-muted` | Captions, hints |

### Borders
| Token | Purpose |
|---|---|
| `--sui-border` | Default hairline |
| `--sui-border-bright` | Emphasised hairline |
| `--sui-border-focus` | Focus ring (usually the accent) |

### Accent + semantic
Each color comes paired with an `-rgb` triplet for `rgba()` use.
| Token | Purpose |
|---|---|
| `--sui-accent`, `--sui-accent-rgb`, `--sui-accent-dim` | Brand accent |
| `--sui-accent-fill`, `--sui-accent-fill-hover` | Optional. The accent as a ground under an `--sui-on-accent` label (a selected chip or segment). Declare it only when that label is under 4.5:1 on `--sui-accent`; components fall back to `--sui-accent` and `--sui-accent-dim`. Do not declare it as `var(--sui-accent)`: at `:root` that would ignore a panel that sets its own accent. |
| `--sui-on-success` | Optional. The label on a success fill. Falls back to `--sui-bg-deep`. |
| `--sui-danger`, `--sui-danger-rgb` | Errors, destructive actions |
| `--sui-warning`, `--sui-warning-rgb` | Caution states |
| `--sui-success`, `--sui-success-rgb` | Confirmations |
| `--sui-highlight`, `--sui-highlight-rgb` | Flag a value as notable (Tone `"highlight"`) — distinct from accent (brand/interactive), not part of the danger/warning/success severity ramp. Not part of the required contract test yet (added 2026-08-26); every shipped theme declares it. |

### Navigation
How `NavTabs` and `NavLink` mark the open page or panel.
| Token | Purpose |
|---|---|
| `--sui-nav-radius` | Corner of a tab |
| `--sui-nav-line` | Height of the underline |
| `--sui-nav-weight` | Font weight, the same for every tab so a selection moves nothing |
| `--sui-nav-active-bg`, `--sui-nav-active-ink` | Fill and text of the open tab |
### Categorical palettes and the colour opt-in (diddit #4675)
Monochrome is the default. At `:root` a theme declares `--sui-series-1..8` (chart marks, 3:1 on `bg-elevated`) and `--sui-client-1..8` (`ClientTag` text, 4.5:1 on both surfaces and on its own 15% wash) as a **lightness ramp of the theme's foreground colour**, slot 1 brightest: one hue in shades, never white or a neutral grey (diddit #4681, Peter: "the cyan foreground that is the default instead of white"). In hud that hue is the cyan accent, `hsl(190 100% L)`, and `--sui-text-primary` is the accent itself; themes with a near-neutral foreground rest as tints of that neutral. `contrast.test.ts` lists the saturated-foreground themes in `ONE_HUE` and checks every rest token's hue. The hues go in a second block:

```css
[data-sui-color="on"] {
  --sui-series-1: #217bf4;  /* ... through -8, and --sui-client-1..8 */
}
```

The attribute is honoured on `<html>`, any ancestor, or a component root (the `colored` prop). A theme with an `html[data-colorblind="true"]` block repeats the pattern under `html[data-colorblind="true"][data-sui-color="on"], html[data-colorblind="true"] [data-sui-color="on"]`, because that block's specificity would otherwise outrank the attribute. `_baseline.css` owns the `--sui-tone-*` indirection for the status tones, so a theme declares nothing for them. `contrast.test.ts` checks both the resting ramp and the overlaid hues.

### Radii, clip sizes, spacing
| Token | Notes |
|---|---|
| `--sui-radius-sm`, `--sui-radius-md`, `--sui-radius-lg` | Rounded-corner sizes. HUD declares `0px`. |
| `--sui-corner-scale` | `1`, or `0` for square corners (HUD). A box corner that a component sizes itself in px is `calc(<n>px * var(--sui-corner-scale, 1))`; in TSX use `corner(n)` or `rectCorner(n)` from `src/internal/style/corner.ts`. Pills, dots, thumbs and thin bars do not read it. |
| `--sui-cut-shape`, `--sui-panel-cut`, `--sui-tile-cut` | The cut corners of a panel or a card (12px) and of a tile (8px) in HUD: the `corner-shape` and the two sizes. `initial` in a theme that cuts none. `src/internal/style/cutCorner.css` is the one reader. No line runs along a cut. A browser without `corner-shape` shows the plain radius. A card with an inline `overflow` keeps square corners. A card that clips in its CSS needs `overflow: clip` and `overflow-clip-margin: border-box`, or HUD loses its border. |

`colorblind.css` declares its corners in `:where(:root)`, so a theme loaded
before or after it keeps its own corners (thorcasting loads `hud.css`, then
`colorblind.css`).

| Token | Notes |
|---|---|
| `--sui-clip-sm`..`--sui-clip-xl` | Clip-path sizes (HUD-style themes) |
| `--sui-space-0` through `--sui-space-6` plus `-px`, `-0-5`, `-1-5`, `-2-5` | Spacing scale, identical across themes |

### Optional: `--sui-dense-*` density group
Component density (list and bucket spacing, header heights, cell and panel
padding) is a theme choice since 0.223.0. Every consuming rule is written
`var(--sui-dense-<x>, <legacy px>)`, so a theme that declares **none** of these
renders exactly as it did before the group existed. `default.css` and `hud.css`
declare the dense values below; `colorblind` declares
nothing and keeps the legacy spacing. Declare a subset to move only part of the
UI. `BucketQueue`'s water-fill reads the gap, the bucket overlap and the bucket
borders back out of the live DOM, so these three can change per theme without
a JS change.

| Token | Legacy fallback | Dense (`default`, `hud`) | Rules |
|---|---|---|---|
| `--sui-dense-section-gap` | `8px` | `0px` | `.bucket-queue` gap; `ThreePanelLayout` aside gap |
| `--sui-dense-item-gap` | `--sui-space-2` (8px) | `0px` | `SortableList` row gap (under `--sui-sortable-gap`) |
| `--sui-dense-item-radius` | `--sui-radius-md` | `0` | bucket box, `ActionListItem`, `ActionList` bar, `CollapsiblePanel` tab |
| `--sui-dense-bucket-border` | `1px` (all sides) | `1px 0` | `.bucket-queue__bucket` border-width |
| `--sui-dense-bucket-overlap` | `0px` | `-1px` | margin-top of a non-first bucket: one shared divider |
| `--sui-dense-header-h` | `auto` | `28px` | `min-height` of `.bucket-queue__header`, `.sui-section__header` (never `height`: a wrapped label must grow) |
| `--sui-dense-row-pad-y` | `6px` rows / `8px` ActionListItem / `10px` List | `4px` | `BucketQueue` header, row, empty strip; `ActionListItem`; `ActionList` bar; `List` item |
| `--sui-dense-row-pad-x` | `12px` (bar `8px`) | `12px` | the same rules' horizontal padding; `GroupedBucketQueue` indent base |
| `--sui-dense-row-min-h` | `40px` | `28px` | `ActionListItem` min-height |
| `--sui-dense-item-border` | `1px` | `0 0 1px` | `ActionListItem` border-width (flush divider) |
| `--sui-dense-item-divider` | `transparent` | `--sui-border` | `ActionListItem` resting border colour |
| `--sui-dense-select-bar` | `2px` | `4px` | selected-row left accent bar (`BucketQueue`, `ActionListItem`) |
| `--sui-dense-panel-pad` | `16px` | `12px` | `Panel` (md), `Surface` padding-md, `ThreePanelLayout` center pad/gap and top-bar inset |
| `--sui-dense-aside-pad` | `8px` | `0px` | `ThreePanelLayout` left/right padding |
| `--sui-dense-topbar-h` | `40px` | `32px` | `ThreePanelLayout` top bar |
| `--sui-dense-cell-pad` | `10px 16px` | `6px 12px` | `.hud-table__cell` |
| `--sui-dense-head-cell-pad` | `12px 16px` | `8px 12px` | `.hud-table__header-cell` |
| `--sui-dense-modal-pad` | `16px 20px` | `10px 16px` | `Modal` header and footer |
| `--sui-dense-modal-body-pad` | `20px` | `16px` | `Modal` body |
| `--sui-dense-modal-footer-gap` | `12px` | `8px` | `Modal` footer gap |

### Typography
| Token | Purpose |
|---|---|
| `--sui-font-family` | Prose / headings |
| `--sui-font-mono` | Code, tabular numerics |

### Optional: `--sui-font-utility`
Small-text font (buttons, tabs, subtitles, list metadata). If a theme does
NOT declare `--sui-font-utility`, baseline rules fall back to
`--sui-font-family` via CSS var fallback — so dark themes that don't
distinguish prose vs utility fonts can simply omit it.

### Optional: colorblind modifier hooks
`colorblind-modifier.css` (and the modifier block in `colorblind.css`)
replaces success, danger and warning with a blue/vermilion/amber set when
`data-colorblind="true"` is set. The modifier cannot see the base theme, so
a base theme whose accent sits near one of those hues, or whose surfaces
give them too little contrast, declares its own replacement at `:root`. The
modifier uses it and falls back to its own value when the theme declares
nothing.

| Token | Modifier fallback | Declare it when |
|---|---|---|
| `--sui-cb-success`, `--sui-cb-success-rgb` | `#3b82f6` / `59, 130, 246` | the theme's accent is blue, or the fallback lacks contrast |
| `--sui-cb-danger`, `--sui-cb-danger-rgb` | `#ea7723` / `234, 119, 35` | the theme's accent is orange or vermilion, or the fallback lacks contrast |
| `--sui-cb-warning`, `--sui-cb-warning-rgb` | `#e6a700` / `230, 167, 0` | the fallback lacks contrast (any light theme) |

The fallbacks are tuned for dark surfaces. A light theme needs all three.

**The hard rule:** each value keeps 4.6:1 as text on `bg-primary`,
`bg-secondary`, `bg-elevated`, `bg-tertiary` and their 5–10% washes.

**The target:** each value sits at least OKLab ΔE 15 from the theme's
`--sui-accent`, `--sui-accent-dim`, `--sui-highlight`, `--sui-text-primary`
and the other two colours, measured as the minimum over normal, protan and
deutan vision. A warm theme cannot always reach it; then maximise the
weakest pair and record it in the theme's comment. Always declare the
`-rgb` twin with the same colour.

| Theme | Declares | Weakest pair |
|---|---|---|
| default | success `#38bdf8` | ΔE 11.3 (success vs highlight) |
| hud, colorblind | nothing | — |

### Chart status colors
| Token | Purpose |
|---|---|
| `--status-full` | "Fully filled" cells |
| `--status-partial` | Partial coverage |
| `--status-sparse` | Low coverage |
| `--status-missing` | No data |

## Theme-specific overrides

Beyond tokens, a theme may need to override specific component rules when
pure-token theming is insufficient. Examples:

- `hud.css` overrides corner treatment everywhere because HUD uses
  `clip-path` instead of `border-radius`.

Keep overrides as small as possible — every override is a surface that may
drift from baseline as components evolve.

## Fonts

Themes that depend on a specific font face may either:

- `@import` the font at the top of the theme CSS, OR
- Document the font load as a consumer responsibility in this README.

- Ship the files. `planning` does: the woff2 files and their licences are in
  `fonts/`, and `planning-fonts.css` declares them. An app that calls
  `loadTheme("planning")` imports that stylesheet once itself, because
  `loadTheme` injects the theme as text and an `@import` or a relative `url()`
  in it does not resolve to the package:

  ```ts
  import "solid-ui-components/themes/planning-fonts.css";
  ```

  The families are named "... Variable", so loading them never changes a theme
  that asks for "JetBrains Mono". Don't put font files in a theme as base64:
  every theme is in every consumer's bundle.

## Caveat for vinxi/SolidStart consumers: don't `?url`-import theme CSS

The `./themes/<id>.css` package export exists so a consumer can load a
theme's CSS by URL (step 3 above). **Do not** do this by importing it with
Vite's `?url` suffix (e.g. `import hudUrl from
"solid-ui-components/themes/hud.css?url"`) in a vinxi/SolidStart app.

In dev this works fine — vinxi serves a single runtime-managed `#sui-theme`
link, matching the architecture described above. But in a **prod build**,
vinxi's router treats any `?url`-imported CSS as *route* CSS: it gets
statically linked into the prerendered HTML `<head>` AND re-injected by the
client runtime, for every theme, in manifest order — all landing on the page
*after* the runtime-managed `#sui-theme` link this README describes. The
last theme in manifest order then always wins the `--sui-*` variable
cascade, regardless of which theme the operator actually selected. This bug
shipped to dside.dev (fixed 2026-07) before the pattern was documented.

**Recommended fix for consumers**: don't let the bundler see theme CSS as an
import at all. Copy `dist/themes/*.css` into your app's own `public/`
directory (e.g. via a `predev`/`prebuild` script that runs on every install,
copying from the resolved `solid-ui-components` package so it can't drift
from the installed version) and reference the theme by a plain path like
`/themes/hud.css` instead of a bundler-resolved URL. That keeps the CSS out
of the route manifest entirely, so the single `#sui-theme` swap-on-change
architecture works identically in dev and prod. See
`dside-ui/scripts/sync-themes.mjs` for a reference implementation.
