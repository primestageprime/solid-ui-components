# The SUI design systems (`design-system/`)

`design-system/` describes SUI as a set of design systems, one per theme: tokens, visual rules and component previews. Agents and people read it before they design or build a screen.

In Claude Code, the `design-system` skill (`.claude/skills/design-system/SKILL.md`) runs each task below. Ask for the task; you do not need to remember the steps.

**The invariant: the repo is the only source.** `npm run design-system` generates every file in `design-system/` from the source. Nobody edits a generated file, and nobody keeps a design system in a Claude account as the source. The team uses more than one Claude account, and an account cannot see another account's artifacts. A copy in an account is a disposable view of the repo.

## How theming works

Each theme registered in `src/themes/manifest.ts` gets its own complete folder, `design-system/<theme>/`. All folders share the components, the component docs, the brand-book rules and the design language. They differ in what the theme file sets: colours, fonts, radii, density, and the component rules the theme restyles (HUD restyles 15 component families; bronze restyles buttons, panels and the DAG chart).

A theme is one CSS file in `src/themes/`. It declares the `--sui-*` tokens at `:root` and may override baseline rules. An app loads one theme at a time and swaps it when the user switches theme. So a screen must work in every theme: design in one, then check the others.

The colorblind theme also works as a modifier on top of another theme (`data-colorblind="true"`). The design systems show it only as a standalone theme.

### All themes in one: `design-system/all/`

`design-system/all/` holds every theme in one design system, so one prototype can switch theme. Its `components/bundle.css` loads the baseline and the component CSS once, then each theme file with every rule scoped to `data-theme` on `<html>`. With no attribute, the first theme in the manifest applies. The scoping uses `:where()`, which adds no specificity, so each rule wins and loses exactly where it does in that theme's own folder. A theme's own `@keyframes` get a `--<id>` suffix, and each shared rule that uses one gets a copy for that theme, so HUD's animations stay in HUD.

A Claude Design canvas cannot switch SUI themes from its Theme tab: that tab rewrites colour values in the artboard markup, and SUI components take theirs from `bundle.css`. The prototype sets `document.documentElement.dataset.theme` from its own logic instead; the folder's README shows how.

`tokens.json` in `all/` carries a colour value per theme, but the token format holds one value for type, spacing and radius, so those entries show the first theme. `scripts/design-system/combined.mjs` does the scoping and `all-themes.mjs` assembles the folder.

The per-theme folders stay. Use one when a design targets a single theme; use `all/` when the design must switch.

## Use it to design or build a screen

1. Read `design-system/README.md` and pick a theme folder.
2. Read `design-system/<theme>/README.md`. It holds the token roles, the rules for building with SUI, and a "This theme" section with the theme's values and overrides.
3. Read `design-system/<theme>/tokens.json` for exact token values and their usage notes. Code uses the token names, never the values.
4. Find components with `npm run find -- "<need>"`. `design-system/<theme>/components/<Family>/README.md` gives the export names for the families that have a preview.
5. For a static HTML mockup, link `design-system/<theme>/components/bundle.css` and set `data-theme="<theme>"` on `<html>`. Copy markup from a `preview.html`; its class names are the real SUI classes.

To see a theme's previews, open `design-system/<theme>/gallery.html` in a browser.

## Regenerate it

Run `npm run design-system` after any change to one of its sources:

| Source | Generated files |
| --- | --- |
| `src/themes/manifest.ts` | the set of theme folders, `design-system/README.md` |
| `src/themes/<theme>.css` | that theme's `tokens.json`, `components/bundle.css`, and its "This theme" section |
| `src/components/Text/Text.css` | the type styles in every `tokens.json` |
| `src/themes/_baseline.css`, component CSS | every `components/bundle.css` |
| `scripts/design-system/README.template.md` | the shared part of every theme `README.md` |
| `DESIGN_LANGUAGE.md` | every `design-language.md` |
| `scripts/design-system/previews.tsx`, `catalog.json` | every `components/<Family>/` |

The command runs `build:client` first, because `bundle.css` includes the built component CSS (`dist/index.css`). Commit the regenerated folder in the same commit as the source change. The one exception is `components/bundle.js`: git ignores it, because it is 1.7 MB in each theme and changes with every component. The command rebuilds it in seconds, and the publish steps run the command first. A diff in `design-system/` that has no source change means someone edited a generated file.

To change the brand-book text, edit `scripts/design-system/README.template.md`. Keep it free of values: it is shared by every theme, so it names token roles only. The generator adds the per-theme values.

## Add a theme

1. Add `src/themes/<id>.css` and register it in `src/themes/manifest.ts`, as `src/themes/README.md` describes.
2. Run `npm run design-system`. The new folder appears with no other change.
3. Open `design-system/<id>/gallery.html` and check every preview.

## Add a component family preview

1. Open the family's `dev/showcases/` file and copy the props of a few states.
2. Add an entry to `PREVIEWS` in `scripts/design-system/previews.tsx`: `name` (the family), `names` (the public exports it renders), `group`, `height`, `subtitle`, `source`, `render`.
3. Render public curried variants only, imported from `../../src/index`. A base component that the package does not export fails the build.
4. Run `npm run design-system`, then open a `gallery.html` in each theme and check the new preview.

The previews are server-rendered once with `renderToString` and written into every theme. They are static: a component that needs the browser to draw (a canvas chart, a measured layout) renders empty. Leave such a family out, or show it through a state that renders on the server.

## Publish a copy to your own Claude account (optional)

Claude's design tools (Design, Slides) use a design system only through a "Design System" artifact in the same account. Each `design-system/<theme>/` follows that artifact's file layout, so each person can publish the themes they need.

1. Run `npm run design-system` so the copy matches the repo.
2. Ask Claude Code: "Publish `design-system/<theme>/` as a Design System artifact." It maps each file to `project/<path>` and publishes it with the Artifact tool. It writes nothing into the repo.
3. Treat that artifact as read-only. To change it, change the repo, regenerate, and publish again to the same artifact.

Each publish stamps the copy's index with the commit it came from (`lastChange.via`: `solid-ui-components@<sha>`). A copy does not update itself, and nothing outside a Claude session can publish one. To find stale copies, ask Claude Code "are my SUI design systems current?". The `design-system` skill compares each stamp with `main` and lists the commits each copy is missing.

The copy has no cover (`components/Cover/preview.html`). Its previews are static, but `components/bundle.js` is live: a design built from `window.SUI` uses the real SUI components and is clickable.

## How the live bundle works

The design agent writes React, and the artifact always loads React 18. `scripts/design-system/bundle-entry.tsx` wraps every public component export (847 at the time of writing) in a small React component that mounts the real Solid component with Solid's `render`. Solid is bundled into `bundle.js`; the product code does not change.

- Props flow through a reactive proxy, so a React re-render updates the Solid component in place.
- The Solid component mounts with the first props already in place, because some components (Chart) read them while they mount.
- A React element passed as `children` or as a prop (`action`, `label`), or returned by a render-function prop, renders in a React root inside the Solid tree, so the two nest both ways.
- A SUI element placed straight inside another SUI element goes to Solid directly, without a React root, so the parent's context reaches it (`Chart` around `LineSeries`).
- `className` becomes `class`, and a React `style` object becomes Solid's kebab-case form with `px` on bare numbers.
- `scripts/design-system/props.mjs` finds every public component in the TypeScript source (a PascalCase export that takes one props object and returns a JSX element) and reads its props.
- The generator writes the props three ways. `components/index.d.ts` holds them all, for tools. `components/<Family>/<Family>.d.ts` holds one family. `components.md` lists each family in one line. An agent reads the list and then only the families it uses; `index.d.ts` read whole costs about 100k tokens.

A new public component joins the bundle on the next `npm run design-system`, with no list to edit.

## What the folders do not cover yet

Each theme `README.md` ends with a generated "Not synced" list: theme variables the token format cannot hold, the families without a preview, and the static previews.
