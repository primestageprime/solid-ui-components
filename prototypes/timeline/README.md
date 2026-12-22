# Timeline: the page-design kit

The first run of the `sui-page-design` workflow (`.claude/skills/sui-page-design/`),
on Thorcasting's Timeline page (2026-12-21). It is both a worked example and
the kit a new page starts from: copy this folder to `prototypes/<page>/`.

- `blueprint.tsx`, `blueprint.css`: the blueprint box model (BpSplit, BpBox,
  BpRegionGrid), size rules, section letters, option strip, section modal and
  the floating Blueprint switch. Bespoke until SUI has layout parts that draw
  themselves as a blueprint.
- `greyTheme.ts`, `themeOverrides.ts`: the grey M3 theme and the page's theme
  token overrides (data only).
- `main.tsx`: the page's sections. `demos.tsx`: each section's SUI options.
  `compositions.tsx`, `regions.tsx`, `model.ts`, `timelineStore.ts`: sample
  data and compositions.
- `notebook/`, `log.ts`, `friction.ts`: the run notebook (embeds the
  prototype, shows the run log and the friction list).

Build: `npx vite build` (prototype, `dist/`), `TARGET=notebook npx vite build`
(notebook, `dist-notebook/`). Both import SUI from `../../src`, so they show
the SUI of the branch you have checked out (use `staging`).
