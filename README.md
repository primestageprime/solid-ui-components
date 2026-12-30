# solid-ui-components

PrimeStage's SolidJS UI component library. Atomic + composed components,
curried-variant pattern, themes (Default + HUD dark, Material 3 light and dark).

## Quick start

```bash
npm install
npm run dev          # Vite dev server on :6006 — showcase + sandbox
npm run build        # Builds dist/ for the package
npm run audit:styles # Reports inline `style={…}` repeats — candidates for variants
```

## Design philosophy

**The whole point of SUI is composition** — by exporting enough curried components
we assemble complex components like lego blocks instead of writing custom UI every
time. **Axiom: no component above Depth 1 contains anything but existing SUI
components** — no raw HTML/SVG elements, no CSS file, no inline style, no
third-party primitives; those live only in Depth-1 Primitives. So a **new component
or variant requires justification** that no existing component can do the job:
agents must push back rather than silently add variants. Full rules:
[BEST_PRACTICES §1](docs/BEST_PRACTICES.md#1-two-layers-primitives-and-composites) and [§4](docs/BEST_PRACTICES.md#4-minimal-variant-surface--expansion-is-gated), [STYLE_GUIDE › Depth Rules](STYLE_GUIDE.md#depth-rules).

**Prefer the largest existing component that satisfies the use case.** Peter's
ruling, 2026-09-27: *"Clients should use the largest (highest depth) component
that satisfies their use case. So while you can always build something out of
table parts, if a table exists that has all of the fields that you need, prefer
using that table. While you could always compose a new card, see if the card
already exists (or at least if there's a layout). The speed of SUI that drops
hours to minutes is reducing the amount of code/testing by reusing something
that already works."* `npm run find` (`scripts/catalog.mjs`) ranks search
results depth-descending among comparable text matches for exactly this reason
— a finished composite should surface above the parts it's built from. This is
a search-ORDER rule, not a demotion: Depth-1 Primitives are still full public
API, and a query that names a part specifically still finds it.

## Where each doc lives

| Doc | What's in it | Read it when… |
|---|---|---|
| **`docs/BEST_PRACTICES.md`** | The distilled general expectations for how SUI components work: layers, curried variants, prop split, minimal surface, tokens, naming, lifecycle. | You want the rules on one page before diving into the deeper guides. |
| **`COMPONENTS.md`** | Catalogue of every public component, its key props, and a usage example. | You need to find a component or remember its API. |
| **`STYLE_GUIDE.md`** | Architecture: depth levels (Atomic / Depth 2 / Depth 3), curried-variant pattern, factory rules, when to compose vs extend. | You're authoring a new component. |
| **`AGENT_GUIDE.md`** | Operating instructions for AI agents working in this repo: conventions, do/don'ts, how to add a component. | You're an AI assistant. |
| **`DESIGN_LANGUAGE.md`** | Vocabulary glossary for drafting page mockups in the Sandbox — short phrases like "shrink-wrapped delineated sidebar" mapped to structural definitions and curried implementations. | You're producing or reading mockups (`#/sandbox/...`). |
| **`CHANGELOG.md`** | Release notes per version. | You're cutting or auditing a release. |
| **`docs/local-development.md`** | How to wire a downstream consumer to read SUI from source for readable Solid DevTools names + `autoname` signal labels. | You're iterating on SUI from a local consumer app and want devtools to show real component / signal names. |

## Repo map

```
src/components/        — public components, one folder per component
src/components/Layout  — Stack/Row/Box primitives + curried variants
src/themes/            — _baseline.css + per-theme tokens (default, hud, colorblind, m3-light, m3-dark); registered in manifest.ts
dev/                   — local Vite app: showcase nav + #/sandbox harness
dev/showcases/*.tsx    — one showcase per component
dev/sandbox.tsx        — ephemeral page-mockup harness
dist/                  — build output (gitignored at runtime)
scripts/               — small repo-maintenance scripts
```

## Consuming the CSS (import contract)

A consumer app needs **two** stylesheets, imported once at the app entry
(e.g. `app.tsx`):

```ts
import "solid-ui-components/index.css";          // per-component bundled CSS
import "solid-ui-components/themes/default.css"; // theme tokens + global baseline
```

The theme file is **not just tokens** — each shipped theme
(`default.css`, `hud.css`, `colorblind.css`, `m3-light.css`, `m3-dark.css`) begins with
(`default.css`, `hud.css`, `bronze.css`, `bronze-dark.css`, `planning.css`) begins with
`@import "./_baseline.css";`, so importing one theme also pulls in the global
baseline layer. The baseline supplies page-level rules that are NOT in
`index.css`:

- `body { background-color: var(--sui-bg-primary); color: var(--sui-text-primary); }`
- the box-sizing reset
- baseline styling for native `button`, `input`, scrollbars, and every
  `.sui-*` component class (written purely against `--sui-*` tokens)

So `index.css` alone is **not** enough — without a theme import the page
`<body>` stays unstyled (white background, unstyled native controls). Switch
themes by swapping the second import (`themes/hud.css`, `themes/m3-light.css`, …).

If you need the baseline on its own (e.g. you supply your own token file),
it is also exported directly:

```ts
import "solid-ui-components/themes/_baseline.css";
import "./my-tokens.css"; // your own :root { --sui-*: … } declarations
```

All `./themes/*.css` paths resolve via the package `exports` map.
