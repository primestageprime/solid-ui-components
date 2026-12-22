# Timeline: the first page-design run

The first run of the `sui-page-design` workflow (`.claude/skills/sui-page-design/`),
on Thorcasting's Timeline page (2026-12-21): a worked example with every
section picked. A new page starts from `prototypes/page-template/`. Like
every page, this one imports `prototypes/page-kit/` and holds only its own
files.

- `main.tsx`: the page's sections, the sizes it supports (tablet, desktop; the
  phone layout is paused and kept unlisted) and its settled picks.
- `needs.json`: each section's need, searched in SUI on every build.
- `demos.tsx`: a demo per SUI part on sample data. `compositions.tsx`,
  `regions.tsx`, `model.ts`, `timelineStore.ts`: sample data and compositions.
- `log.ts`, `friction.ts`, `notebook/main.tsx`: the run notebook's data.

Build: `npx vite build` (prototype, `dist/`), `TARGET=notebook npx vite build`
(notebook, `dist-notebook/`), on a checkout of SUI `staging`.
