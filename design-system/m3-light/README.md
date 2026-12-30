# Solid UI Components — Material 3

Solid UI Components (SUI) is PrimeStage's SolidJS component library and the design system for its apps. This folder describes SUI in its **Material 3** theme: the tokens, the visual rules and the components. A person or an agent reads it before they design or build a screen.

> **This folder is generated.** `npm run design-system` writes it from the source. Do not edit a file here. Change the source, then run the command again. `docs/design-system.md` tells you how.

Every SUI theme has its own folder like this one, with the same components and the same rules. Apps let the user switch theme, so a screen must work in every theme. Design in one theme, then check it in the others. `../README.md` lists the themes.

## What is in this folder

| File | What it holds |
| --- | --- |
| `README.md` | This brand book. Read it first. |
| `tokens.json` | Every colour, text style, spacing step, radius, clip size and density value of this theme, each with a usage note. |
| `design-language.md` | The phrase vocabulary for screen mockups ("delineated sidebar", "detail area", "proportional stack"). |
| `components/<Family>/README.md` | The public exports of one component family, with their summaries and an import line. |
| `components/<Family>/preview.html` | A static rendition of that family in this theme. |
| `components.md` | Every component family in one line each: what it is for and its exports. Read it to choose components. |
| `components/bundle.js` | Every SUI component as one script. It sets `window.SUI`: a React component per SUI export, each mounting the real Solid component. |
| `components/<Family>/<Family>.d.ts` | The props of one family's exports, as `<Name>Props`. |
| `components/index.d.ts` | The props of every export in one file, for tools. It is large: agents read the family files instead. |
| `components/bundle.css` | All SUI CSS for this theme in one file: the baseline, the component styles, and the theme with its overrides. |
| `gallery.html` | All previews on one page. Open it in a browser. |
| `design-system.json` | The index for the Claude "Design System" artifact format. Tools use it; people do not need it. |

## Token roles

These roles hold in every theme. Use the token, never its value: the value changes when the user switches theme.

**Surfaces.** Five background steps, from outside to inside: `sui-bg-deep` (the outermost frame), `sui-bg-primary` (the page), `sui-bg-secondary` (a panel), `sui-bg-tertiary` (a warmer accent surface) and `sui-bg-elevated` (the highest lift: header strips, modals, chart surfaces).

**Text.** Three inks. `sui-text-primary` is for body text and values. `sui-text-secondary` is for subdued labels. `sui-text-muted` is for captions and hints.

**Accent.** `sui-accent` is a FILL colour, not a text colour. For accent text, use `sui-accent-dim`. For a label on an accent fill, use `sui-on-accent`.

**Meaning.** `sui-success`, `sui-warning` and `sui-danger` are a severity ramp. Use them only for state, never for decoration or for a chart series. `sui-highlight` flags a value as notable; it is not part of the severity ramp and it is not the accent.

**Charts.** Colour a series by its index with `sui-series-1` to `sui-series-8`. Eight is the limit: a ninth category needs a different chart, not a ninth colour. The `chart-*` tokens colour violation bands, thresholds and warm-up or shutdown windows.

**Edges.** Regions separate with hairlines (`sui-border`, `sui-border-bright`). `sui-border-focus` is the focus ring. Corners come from `sui-radius-sm`, `sui-radius-md` and `sui-radius-lg`; a theme with square corners sets them to 0 and may cut corners with the `sui-clip-*` sizes.

**Density.** A theme that declares the `sui-dense-*` group uses the compact layout: flush buckets with one shared 1px divider, no gaps between list rows, and a bar on the selected item. A theme without the group keeps the legacy spacing.

**Space.** A 4px base scale from `sui-space-0` to `sui-space-6`. Half steps (`sui-space-0-5`, `sui-space-1-5`, `sui-space-2-5`) exist for tight controls.

**Type.** `sui-font-family` is the body stack and `sui-font-mono` the stack for numbers that must align. The `Text*` components set size and weight; the theme sets the face.

## Rules for building with SUI

1. **Reuse before you build.** Search for an existing component first: `npm run find -- "<need>"`, or `catalog-index.md`. Prefer a prop or a new curried variant on an existing component over a page-local copy.
2. **Curried variants only.** Import named variants (`PrimaryButton`, `InfoAlert`, `TightStack`) from the package root. Do not import a base component or call a `create*` factory at a call site.
3. **Tokens, not values.** Write `var(--sui-accent)`, never a colour literal. A theme switch must reach every pixel.
4. **One theme file at a time.** An app loads one theme stylesheet, for example `@primestageprime/solid-ui-components/themes/m3-light.css`, and swaps it when the user switches theme. That file pulls in the baseline.
5. **Mockups use the design language.** Compose a mockup from the phrases in `design-language.md` and from curried layout components only.

## When SUI has no component

A design shows what SUI can build today and names what it cannot. Each gap a design records is build work for SUI.

1. **Look first.** Find the component in `components.md`. Use the real SUI component whenever one fits, even when a prop or variant is not exactly what the screen wants.
2. **Missing component: `GapBox`.** Where SUI has no component for a part of the screen, put `GapBox` in its place. Give it `title` (the PascalCase name the new component would have), `nearest` (the closest SUI export), `kind` (`"visual"` or `"behaviour"`: what the nearest one lacks) and `props` (the data the new component would take). Size its slot to the space the real part needs.
3. **Content not designed yet: `Placeholder`.** Where a region exists but its content is still open, use a `Placeholder` variant (`BlockPlaceholder`, `FitPlaceholder`, `SmallPlaceholder` and the others) with a `label` that says what goes there. A `Placeholder` is not a gap.
4. **Hand-build only when the gap is the point.** When the missing part is central to what the design explores (the interaction under review, or the main view), build it from plain markup and `var(--sui-*)` tokens instead of a `GapBox`, so the design can test it. Put a visible `TextSublabel` reading `Not in SUI: <Name>` directly above it. Use `GapBox` for every other gap.
5. **Hand over the hit list.** End the handover with every gap: each `GapBox` and each hand-built part, with its name, its nearest SUI export, and one line on what it must do.

## Using this design system from another tool

- **Claude Code, in this repo or a consumer repo:** read this README and `tokens.json`. Use `components/*/README.md` to find export names. Write code against the package, not against `bundle.css`.
- **A static mockup (HTML):** link `components/bundle.css` and set `data-theme="m3-light"` on `<html>`. Copy markup from a `preview.html`; the class names are the real SUI classes.
- **A clickable design in Claude's design tools:** compose the screen in React from `window.SUI` (for example `<SUI.PrimaryButton onClick={save}>Save</SUI.PrimaryButton>`). Each `window.SUI` component is the real SUI component, so its clicks, states and keyboard work. Choose components from `components.md`, then read the props of only those families in `components/<Family>/<Family>.d.ts`. Pass React elements as children or as element props (`action`, `label`), and functions for render props (`tickFormat`, a cell renderer); pass `className` and a React `style` object as usual. Nest compound parts directly (`<SUI.Chart>` around `<SUI.XAxis>` and `<SUI.LineSeries>`): a SUI child placed straight inside a SUI parent shares the parent's context. A prop typed as a function that returns a value (`options: () => Option[]`) takes a function, not the value.
- **Claude's design tools (Design, Slides):** this folder follows the "Design System" artifact layout, so a person can publish it to their own Claude account. That copy is disposable; the repo stays the source. See `docs/design-system.md`.

## This theme: Material 3

Material 3 Theme — M3 colour roles from seed #2f6690. GENERATED, do not edit. Written by src/themes/m3/generate.ts from the "m3-light" record in src/themes/m3/specs.ts (light, contrast 0). Change the record, then run M3_WRITE=1 npx vitest run src/themes/__tests__/m3.test.ts The M3 colour roles are the token contract; the legacy names below them are aliases of the roles, or custom colours fitted to the same surfaces.

- **Mode:** light. **Theme file:** `src/themes/m3-light.css`. **`data-theme`:** `m3-light`.
- **Fonts:** body: "Roboto Flex", Roboto, system-ui, sans-serif; utility: "Roboto Flex", Roboto, system-ui, sans-serif; mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace.
- **Radii:** `sui-radius-xs` 4px, `sui-radius-sm` 8px, `sui-radius-md` 20px, `sui-radius-lg` 20px, `sui-radius-xl` 20px, `sui-radius-full` 9999px.
- **Clip sizes:** `sui-clip-sm` 8px, `sui-clip-md` 12px, `sui-clip-lg` 16px, `sui-clip-xl` 24px.
- **Density group:** not declared (the legacy spacing applies).

| Token | Role | Value |
| --- | --- | --- |
| `sui-bg-deep` | outermost frame | `#d7dadf` |
| `sui-bg-primary` | page | `#f7f9ff` |
| `sui-bg-secondary` | panel | `#f1f4f9` |
| `sui-bg-elevated` | highest lift | `#e6e8ee` |
| `sui-text-primary` | body text | `#181c20` |
| `sui-text-secondary` | subdued labels | `#42474e` |
| `sui-text-muted` | captions, hints | `#42474e` |
| `sui-border` | hairline | `#c2c7ce` |
| `sui-accent` | accent fill | `#2d628b` |
| `sui-accent-dim` | accent text | `#1d567e` |
| `sui-success` | state: success | `#006d43` |
| `sui-warning` | state: warning | `#775a00` |
| `sui-danger` | state: danger | `#ba1a1a` |
| `sui-highlight` | notable value | `#00696c` |

### Type scale

| Style | Size | Weight | Component |
| --- | --- | --- | --- |
| value | 1.5rem | 600 | `TextValue` |
| label | 1rem | 600 | `TextLabel` |
| title | 1.125rem | 600 | `TextTitle` |
| body | 0.875rem | 400 | `TextBody` |
| units | 0.9rem | 400 | `TextUnits` |
| sublabel | 0.75rem | 400 | `TextSublabel` |

### Rules this theme overrides

No component rules. The components take this theme from its tokens alone.
Page-level rules: `*` (7), `body` (1), `html` (1).

Other themes: [Default](../default/README.md), [HUD](../hud/README.md), [Colorblind-safe](../colorblind/README.md), [Material 3 (dark)](../m3-dark/README.md).

## Not synced

The generator leaves these out. It never invents a value.

- **Theme variables the token format cannot hold.** `components/bundle.css` still declares each one:
  - `--sui-card-line`: value has no place in the token format.
  - `--sui-item-line`: value has no place in the token format.
  - `--sui-table-line`: value has no place in the token format.
  - `--sui-overlay-line`: value has no place in the token format.
  - `--sui-card-radius`: value has no place in the token format.
  - `--sui-card-pad`: value has no place in the token format.
  - `--sui-panel-radius`: value has no place in the token format.
  - `--sui-tray-radius`: value has no place in the token format.
  - `--sui-table-radius`: value has no place in the token format.
  - `--sui-table-clip`: value has no place in the token format.
  - `--sui-table-clip-top`: value has no place in the token format.
  - `--sui-table-clip-bottom`: value has no place in the token format.
  - `--sui-item-radius`: value has no place in the token format.
  - `--sui-tile-radius`: value has no place in the token format.
  - `--sui-btn-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-nav-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-tab-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-tab-foot-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-field-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-badge-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-small-frame-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-small-chip-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-segment-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-segment-end-corner`: references --sui-radius-full, which is not a colour.
  - `--sui-segment-corner`: references --sui-radius-full, which is not a colour.
  - `--sui-segment-chip-frame-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-segment-chip-end-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-segment-chip-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-corner-scale`: value has no place in the token format.
  - `--sui-cut-shape`: value has no place in the token format.
  - `--sui-panel-cut`: value has no place in the token format.
  - `--sui-tile-cut`: value has no place in the token format.
  - `--sui-header-bg`: value has no place in the token format.
  - `--sui-header-rule`: value has no place in the token format.
  - `--sui-subheader-rule`: value has no place in the token format.
  - `--sui-header-icon-size`: value has no place in the token format.
  - `--sui-header-icon-radius`: references --sui-radius-full, which is not a colour.
  - `--sui-page-control-bg`: value has no place in the token format.
  - `--sui-page-control-arrow`: value has no place in the token format.
  - `--sui-bar-control-bg`: value has no place in the token format.
  - `--sui-bar-control-border`: value has no place in the token format.
  - `--sui-bar-control-arrow`: value has no place in the token format.
  - `--sui-avatar-size`: value has no place in the token format.
  - `--sui-avatar-radius`: value has no place in the token format.
  - `--sui-avatar-border`: value has no place in the token format.
  - `--sui-brand-size`: value has no place in the token format.
  - `--sui-brand-weight`: value has no place in the token format.
  - `--sui-brand-stretch`: value has no place in the token format.
  - `--sui-btn-bg`: value has no place in the token format.
  - `--sui-btn-weight`: value has no place in the token format.
  - `--sui-nav-line`: value has no place in the token format.
  - `--sui-nav-weight`: value has no place in the token format.
  - `--sui-segment-outline`: references --sui-border, which is not a colour.
  - `--sui-segment-seam`: value has no place in the token format.
  - `--sui-segment-ridge`: value has no place in the token format.
  - `--sui-segment-selected-bg`: value has no place in the token format.
  - `--sui-segment-selected-ink`: references --sui-on-accent, which is not a colour.
  - `--sui-segment-mark`: value has no place in the token format.
  - `--sui-segment-inset`: value has no place in the token format.
  - `--sui-segment-chip-bg`: references --sui-bg-deep, which is not a colour.
  - `--sui-segment-chip-outline`: references --sui-border, which is not a colour.
  - `--sui-segment-chip-seam`: value has no place in the token format.
  - `--sui-panel-border-width`: value has no place in the token format.
  - `--sui-panel-glow`: value has no place in the token format.
  - `--sui-item-glow`: value has no place in the token format.
  - `--sui-item-edge`: value has no place in the token format.
  - `--sui-selected-line`: value has no place in the token format.
  - `--sui-panel-scope-share`: value has no place in the token format.
  - `--sui-tile-border-width`: value has no place in the token format.
  - `--sui-label-transform`: value has no place in the token format.
  - `--sui-label-tracking`: value has no place in the token format.
  - `--sui-display-weight`: value has no place in the token format.
  - `--sui-display-stretch`: value has no place in the token format.
  - `--sui-tab-height`: value has no place in the token format.
  - `--sui-tab-border-width`: value has no place in the token format.
  - `--sui-tab-line`: value has no place in the token format.
  - `--sui-tab-dot-radius`: value has no place in the token format.
  - `--sui-tab-scope-share`: value has no place in the token format.
  - `--sui-tray-scope-share`: value has no place in the token format.
  - `--sui-gauge-lit-alpha`: value has no place in the token format.
  - `--sui-gauge-dim-alpha`: value has no place in the token format.
  - `--sui-gauge-caution-dim-alpha`: value has no place in the token format.
  - `--sui-gauge-band-gap`: value has no place in the token format.
  - `--sui-gauge-band-gap-color`: references --sui-panel-bg, which is not a colour.
  - `--sui-chart-focus-line`: value has no place in the token format.
  - `--sui-chart-focus-dash`: value has no place in the token format.
  - `--sui-chart-context-dash`: value has no place in the token format.
  - `--sui-table-ring`: value has no place in the token format.
  - `--sui-table-toolbar-foot`: value has no place in the token format.
  - `--sui-table-control-radius`: references --sui-radius-sm, which is not a colour.
  - `--sui-table-check-radius`: references --sui-radius-xs, which is not a colour.
  - `--sui-table-check-clip`: value has no place in the token format.
  - `--sui-table-bar-danger-fill`: value has no place in the token format.
  - `--sui-table-bar-danger-fill-hover`: value has no place in the token format.
  - `--sui-table-glow`: value has no place in the token format.
  - `--sui-accent-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
  - `--sui-danger-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
  - `--sui-success-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
  - `--sui-warning-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
  - `--sui-highlight-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
  - `--sui-cashflow-negative`: references --sui-danger, which is not a colour.
  - `--sui-pnl-bar`: references --sui-text-muted, which is not a colour.
  - `--sui-pnl-on-profit`: references --sui-on-accent, which is not a colour.
  - `--sui-pnl-loss`: references --sui-danger, which is not a colour.
  - `--sui-pnl-on-loss`: references --sui-on-accent, which is not a colour.
  - `--sui-pnl-chart-label`: references --sui-chart-tick-color, which is not a colour.
  - `--sui-pnl-chart-rule-opacity`: value has no place in the token format.
  - `--sui-pnl-chart-season-opacity`: value has no place in the token format.
  - `--sui-pnl-chart-rest-line-opacity`: value has no place in the token format.
  - `--sui-pnl-chart-rest-label-opacity`: value has no place in the token format.
  - `--sui-category-6`: references --sui-text-muted, which is not a colour.
  - `--sui-text`: references --sui-text-primary, which is not a colour.
  - `--sui-text-quiet`: references --sui-text-muted, which is not a colour.
  - `--sui-chart-title-color`: references --sui-text-primary, which is not a colour.
  - `--sui-bg`: references --sui-bg-primary, which is not a colour.
  - `--sui-bg-inset`: references --sui-bg-tertiary, which is not a colour.
  - `--sui-border-subtle`: references --sui-border, which is not a colour.
  - `--sui-border-strong`: references --sui-border-bright, which is not a colour.
  - `--sui-color-accent`: references --sui-accent, which is not a colour.
  - `--sui-color-on-accent`: references --sui-on-accent, which is not a colour.
  - `--status-info`: references --sui-info, which is not a colour.
  - `--sui-trend-down`: references --sui-danger, which is not a colour.
  - `--sui-trend-flat`: references --sui-text-muted, which is not a colour.
  - `--sui-scrub-chart-window-stroke`: references --sui-accent, which is not a colour.
  - `--sui-chart-edge-share`: value has no place in the token format.
  - `--sui-wpc-closed-opacity`: value has no place in the token format.
  - `--sui-cb-danger-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
  - `--sui-cb-success-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
  - `--sui-cb-warning-rgb`: RGB channel triple; used as rgba(var(--x), a) in component CSS.
- **Component families.** 7 of 312 families have a preview: `Button`, `SegmentedControl`, `Checkbox`, `AlertBox`, `StatusLight`, `Divider`, `Text`. Add more in `scripts/design-system/previews.tsx`.
- **Live previews.** The previews are static server-rendered markup. They show appearance, not behaviour. The components in `bundle.js` are live; a design built from them is clickable.
- **Compound parts across plain markup.** A SUI part (`XAxis`, a tab) shares its SUI parent's context only when it sits straight inside that parent. A plain HTML element between them breaks the link.
- **Rule overrides.** `tokens.json` holds tokens only. The Material 3 rule overrides live in `components/bundle.css` and show in the previews.
- **Font files.** A theme that uses a hosted font loads it from Google Fonts by URL. No font files are copied.
