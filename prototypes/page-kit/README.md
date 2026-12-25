# Page kit: what every page-design prototype imports

Step 0 of the `sui-page-design` skill (`.claude/skills/sui-page-design/`)
copies `prototypes/page-template/` to `prototypes/<page>/`. That folder holds
only the page's own files and imports this kit (`../page-kit/...`). Never copy
the kit: a change here reaches every page at its next build.

- `blueprint.tsx`, `blueprint.css`: the blueprint box model (BpSplit with its
  SUI `place`, BpBox, BpRegionGrid with RegionGrid's tracks or the page's),
  size rules, section letters, option strip, section modal, `BpViewport` (a
  width bar with the Blueprint switch) and `startPage` (the page's search,
  settled picks and moved picks). Bespoke until SUI has layout parts that draw
  themselves as a blueprint.
- `sizes.tsx`: `BpLayouts`, one layout per size class (phone, tablet,
  desktop). A size is listed only when every section is defined for it; any
  other size shows a "This page isn't ready for phones yet" notice.
- `search.mjs`, `searched.tsx`, `vite.page.ts`: every build fetches SUI
  `staging`, reruns SUI's own search (`scripts/find.mjs`) for each need in the
  page's `needs.json` and writes `search.json`. Sections offer what it found;
  a part SUI marks deprecated is never offered.
- `greyTheme.ts`, `themeOverrides.ts`: the grey M3 theme and theme token
  overrides (data only).
- `store.ts`: the prototype store (pure reducers over sample data).
- `constraints/`: step 1, constraints first. `model.ts` (constraints at
  company, app type, app, section and view; overrides only by name, with a
  reason; `overriding` lists them), `narrow.ts` (short rounds: what follows
  from the answers given, and what to ask next), `needs.ts` (needs,
  candidates, status, layouts; pure), `needsPage.tsx` and `rounds.tsx` (the
  page), `kept.ts` (answers kept where Claude can read them back).
  `primestage/` holds every PrimeStage constraint; pages import `VIEWS` from
  `primestage/index.ts`. `node constraints/overrides.mjs` prints every
  override. Both model files are drafts still under design.
- `settled.ts`: `PageState` (`drafting`, or `settled` with who and on which day)
  and `readyToRelease(state, gaps)`: a page goes to a SUI release and the app's
  staging only when the developer has settled it and no gap is `only here`.
- `gaps.tsx`: `Gap` (what the page does that SUI doesn't yet, where it
  belongs in SUI, and its state), `SuiGaps` to show a page's `gaps.ts`, and
  `readyToPort`: false while any entry is still `only here`. A page with no
  constraints page shows it in its notebook (`renderNotebook({ ..., gaps })`).
- `notebook/`: `renderNotebook` (the prototype embedded live, the run log, the
  friction list) and its CSS.

Build from the page folder: `npx vite build` (prototype, `dist/`),
`TARGET=notebook npx vite build` (notebook, `dist-notebook/`),
`TARGET=needs npx vite build` (constraints first, `dist-needs/`); `OUT_DIR`
overrides the folder. Both import SUI from `../../src`, so build on a checkout
of SUI `staging`.
