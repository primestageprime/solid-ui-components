# Page kit: the starter for the page-design workflow

Copy this folder to `prototypes/<page>/` at step 0 of the `sui-page-design`
skill (`.claude/skills/sui-page-design/`).

- `blueprint.tsx`, `blueprint.css`: the blueprint box model (BpSplit, BpBox,
  BpRegionGrid with its tracks as data; each region is drawn by the page, so
  it can hold a split), size rules, section letters, option strip, section
  modal, and `BpViewport`: a width bar (a phone size shows on a desktop;
  layouts switch on `pageWidth()`) with the Blueprint switch. Bespoke until SUI has layout parts
  that draw themselves as a blueprint.
- `sizes.tsx`: `BpLayouts`, one layout per size class (phone, tablet,
  desktop). A size is listed only when every section is defined for it; any
  other size shows a "This page isn't ready for phones yet" notice.
- `greyTheme.ts`, `themeOverrides.ts`: the grey M3 theme and the page's theme
  token overrides (data only).
- `store.ts`: the prototype store (pure reducers over sample data).
- `main.tsx`: an example blueprint (Scenarios, step 2); replace its sections.
- `notebook/`, `log.ts`, `friction.ts`: the run notebook (run log, friction
  list, the prototype embedded once it exists).

Build: `TARGET=notebook npx vite build` (notebook, `dist-notebook/`, step 0),
`npx vite build` (prototype, `dist/`, from step 2). Both import SUI from
`../../src`, so they show the SUI of the branch you have checked out (use
`staging`). `prototypes/timeline/` is a finished run to crib from.
